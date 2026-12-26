/**
 * AI provider: Google Gemini (free tier with an AI Studio key, no billing) or Anthropic Claude (paid, optional).
 * Keys stay on this device only; requests go straight from the browser to the provider.
 */
export interface Msg { role: 'user' | 'assistant'; content: string }
export type Provider = 'gemini' | 'anthropic';

export class AIError extends Error {
  constructor(public code: 'no_key' | 'auth' | 'rate' | 'network' | 'other', message: string) { super(message); }
}

export interface AIConfig { provider: Provider; key: string; model: string }
interface Opts { system?: string; maxTokens?: number; json?: boolean; onText?: (text: string) => void; signal?: AbortSignal }

export const DEFAULT_MODEL: Record<Provider, string> = { gemini: 'gemini-flash-latest', anthropic: 'claude-haiku-5-5' };

function rateMsg(provider: Provider) {
  return provider === 'gemini' ? '無料枠の回数の上限に達しました。少し待つか、明日また使えます' : '混み合っています。少し待ってからもう一度どうぞ';
}

async function post(url: string, headers: Record<string, string>, body: unknown, signal?: AbortSignal) {
  try {
    return await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new AIError('network', '通信できませんでした');
  }
}

/** Read a server-sent-events body and call onEvent with each JSON data payload. */
async function readSSE(res: Response, onEvent: (data: unknown) => void) {
  const reader = res.body!.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true }).replace(/\r\n/g, '\n');
    let i: number;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const block = buf.slice(0, i); buf = buf.slice(i + 2);
      const data = block.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('');
      if (data && data !== '[DONE]') { try { onEvent(JSON.parse(data)); } catch (e) { if (e instanceof AIError) throw e; } }
    }
  }
}

/**
 * Recent Gemini models "think" before answering, and thinking counts against maxOutputTokens,
 * which can leave the answer empty or cut off. Ask for minimal thinking (fast, good for chat);
 * fall back to a zero thinking budget (Gemini 2.5), then to no setting, per model.
 */
type Think = 'level' | 'budget' | 'none';
const thinkMode: Record<string, Think> = {};
const thinkConfig = (t: Think) => t === 'level' ? { thinkingConfig: { thinkingLevel: 'minimal' } } : t === 'budget' ? { thinkingConfig: { thinkingBudget: 0 } } : {};

async function askGemini(cfg: AIConfig, messages: Msg[], o: Opts): Promise<string> {
  const stream = !!o.onText;
  const model = cfg.model || DEFAULT_MODEL.gemini;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:${stream ? 'streamGenerateContent?alt=sse' : 'generateContent'}`;
  // Leave room for any thinking the model still does.
  const maxOut = Math.max(2048, (o.maxTokens ?? 1024) * 2);
  let res: Response;
  for (;;) {
    const think = thinkMode[model] ?? 'level';
    const body = {
      contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      ...(o.system ? { systemInstruction: { parts: [{ text: o.system }] } } : {}),
      generationConfig: { maxOutputTokens: maxOut, ...thinkConfig(think), ...(o.json ? { responseMimeType: 'application/json' } : {}) }
    };
    res = await post(url, { 'x-goog-api-key': cfg.key }, body, o.signal);
    if (res.status === 400 && think !== 'none') {
      const t = await res.clone().text();
      if (/think/i.test(t)) { thinkMode[model] = think === 'level' ? 'budget' : 'none'; continue; }
    }
    break;
  }
  if (!res.ok) {
    const t = await res.text();
    if (res.status === 400 && /API key/i.test(t)) throw new AIError('auth', 'Gemini APIキーが正しくありません');
    if (res.status === 401 || res.status === 403) throw new AIError('auth', 'Gemini APIキーが使えない状態です。AI Studioで新しいキーを作り直して、もう一度貼り付けてみてください');
    if (res.status === 429) throw new AIError('rate', rateMsg('gemini'));
    if (res.status === 404) throw new AIError('other', `モデル「${model}」が見つかりません。設定でモデルを選び直してください`);
    throw new AIError('other', `エラー ${res.status}: ${t.slice(0, 200)}`);
  }
  type G = { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[] };
  // Skip "thought" parts; keep only the answer.
  const textOf = (j: G) => (j.candidates?.[0]?.content?.parts ?? []).filter(p => !p.thought).map(p => p.text ?? '').join('');
  let text = '', finish = '';
  if (!stream) { const j = await res.json() as G; text = textOf(j); finish = j.candidates?.[0]?.finishReason ?? ''; }
  else await readSSE(res, d => { const j = d as G; const piece = textOf(j); if (piece) { text += piece; o.onText!(text); } finish = j.candidates?.[0]?.finishReason ?? finish; });
  if (!text.trim()) throw new AIError('other', finish === 'MAX_TOKENS' ? 'AIの返事が長すぎて途中で止まりました。もう一度試してください' : finish === 'SAFETY' ? 'AIが返事を控えました。言い方を変えてもう一度どうぞ' : 'AIの返事が空でした。もう一度試してください');
  return text;
}

async function askAnthropic(cfg: AIConfig, messages: Msg[], o: Opts): Promise<string> {
  const stream = !!o.onText;
  const res = await post('https://api.anthropic.com/v1/messages', {
    'x-api-key': cfg.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true'
  }, { model: cfg.model || DEFAULT_MODEL.anthropic, max_tokens: o.maxTokens ?? 1024, ...(o.system ? { system: o.system } : {}), messages, stream }, o.signal);
  if (!res.ok) {
    const t = await res.text();
    if (res.status === 401 || res.status === 403) throw new AIError('auth', 'Anthropic APIキーが正しくありません');
    if (res.status === 429 || res.status === 529) throw new AIError('rate', rateMsg('anthropic'));
    throw new AIError('other', `エラー ${res.status}: ${t.slice(0, 200)}`);
  }
  if (!stream) {
    const j = await res.json() as { content: { type: string; text?: string }[] };
    return j.content.filter(c => c.type === 'text').map(c => c.text).join('');
  }
  let text = '';
  await readSSE(res, d => {
    const ev = d as { type: string; delta?: { type: string; text?: string }; error?: { message: string } };
    if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') { text += ev.delta.text ?? ''; o.onText!(text); }
    if (ev.type === 'error') throw new AIError('other', ev.error?.message ?? 'error');
  });
  return text;
}

/** Send a conversation; streams through onText when given. Returns the full text. */
/**
 * Never wait forever: every call has a time limit. A streamed answer that shows no text quickly
 * (some networks or keys never deliver the stream) falls back to one ordinary request.
 */
export async function ask(cfg: AIConfig, messages: Msg[], o: Opts = {}): Promise<string> {
  if (!cfg.key) throw new AIError('no_key', '設定でAIのキーを入れてください');
  const call = cfg.provider === 'gemini' ? askGemini : askAnthropic;
  const attempt = async (opts: Opts, totalMs: number, firstTextMs?: number) => {
    const ac = new AbortController();
    let why = '' as '' | 'total' | 'first';
    const onOuter = () => ac.abort();
    o.signal?.addEventListener('abort', onOuter);
    const total = setTimeout(() => { why = 'total'; ac.abort(); }, totalMs);
    let first = firstTextMs ? setTimeout(() => { why = 'first'; ac.abort(); }, firstTextMs) : undefined;
    try {
      return await call(cfg, messages, {
        ...opts, signal: ac.signal,
        onText: opts.onText ? (t => { if (first) { clearTimeout(first); first = undefined; } opts.onText!(t); }) : undefined
      });
    } catch (e) {
      if ((why as string) === 'first') throw new AIError('network', 'stream-no-text');
      if ((why as string) === 'total') throw new AIError('network', 'AIの返事が来ませんでした（時間切れ）。通信状態を確かめて、もう一度試してください');
      throw e;
    } finally {
      clearTimeout(total); if (first) clearTimeout(first);
      o.signal?.removeEventListener('abort', onOuter);
    }
  };
  if (!o.onText) return attempt(o, 60000);
  let shown = false;
  try {
    return await attempt({ ...o, onText: t => { shown = true; o.onText!(t); } }, 60000, 15000);
  } catch (e) {
    if (shown || (e instanceof AIError && (e.code === 'auth' || e.code === 'rate' || e.code === 'no_key')) || (e as Error).name === 'AbortError') throw e;
    // Streaming didn't work here: ask once more without streaming.
    const text = await attempt({ ...o, onText: undefined }, 60000);
    o.onText(text);
    return text;
  }
}

/** Ask for JSON and parse the first object in the answer. */
export async function askJson<T>(cfg: AIConfig, prompt: string, o: Opts = {}): Promise<T> {
  const t = await ask(cfg, [{ role: 'user', content: prompt }], { ...o, json: true, maxTokens: o.maxTokens ?? 8000 });
  const m = t.match(/\{[\s\S]*\}/);
  if (!m) throw new AIError('other', 'AIの答えを読み取れませんでした');
  return JSON.parse(m[0]) as T;
}

/** List the Gemini models this key can use for text (for the settings menu). */
export async function listGeminiModels(key: string): Promise<string[]> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200`, { headers: { 'x-goog-api-key': key } });
  if (!res.ok) throw new AIError(res.status === 400 || res.status === 403 ? 'auth' : 'other', 'モデルの一覧を取得できませんでした');
  const j = await res.json() as { models?: { name: string; supportedGenerationMethods?: string[] }[] };
  return (j.models ?? [])
    .filter(m => m.supportedGenerationMethods?.includes('generateContent') && /gemini/i.test(m.name) && !/embed|image|tts|audio|live|vision/i.test(m.name))
    .map(m => m.name.replace(/^models\//, ''));
}

/** Calls spaced out to stay under free-tier per-minute limits. */
export async function throttled<T>(jobs: (() => Promise<T>)[], perMinute: number, onDone?: (n: number) => void): Promise<T[]> {
  const out: T[] = [];
  const gap = 60000 / Math.max(1, perMinute);
  for (let i = 0; i < jobs.length; i++) {
    const t0 = Date.now();
    out.push(await jobs[i]());
    onDone?.(i + 1);
    const wait = gap - (Date.now() - t0);
    if (i < jobs.length - 1 && wait > 0) await new Promise(r => setTimeout(r, wait));
  }
  return out;
}
