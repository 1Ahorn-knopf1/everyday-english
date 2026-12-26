/**
 * AI provider: Google Gemini (free tier with an AI Studio key, no billing) or Anthropic Claude (paid, optional).
 * Keys stay on this device only; requests go straight from the browser to the provider.
 */
export interface Msg { role: 'user' | 'assistant'; content: string }
export type Provider = 'gemini' | 'anthropic';

export class AIError extends Error {
  /** detail: what each model answered, for the person to report. */
  constructor(public code: 'no_key' | 'auth' | 'rate' | 'busy' | 'network' | 'other', message: string, public detail = '') { super(message); }
}

export interface AIConfig { provider: Provider; key: string; model: string }
interface Opts { system?: string; maxTokens?: number; json?: boolean; onText?: (text: string) => void; signal?: AbortSignal }

export const DEFAULT_MODEL: Record<Provider, string> = { gemini: 'gemini-flash-lite-latest', anthropic: 'claude-haiku-5-5' };

/** Both providers want turns to alternate; join neighbours from the same speaker. */
const joined = (ms: Msg[]) => ms.reduce<Msg[]>((a, m) => {
  const l = a[a.length - 1];
  if (l && l.role === m.role) a[a.length - 1] = { ...l, content: l.content + '\n' + m.content }; else a.push(m);
  return a;
}, []);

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
    buf = (buf + dec.decode(value, { stream: true })).replace(/\r\n/g, '\n');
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
    if (res.status === 429) throw new AIError('rate', rateMsg('gemini'), /PerDay/i.test(t) ? '429 day' : '429');
    if (res.status >= 500) throw new AIError('busy', 'AIが混み合っています。少し待ってからもう一度どうぞ', String(res.status));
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

/**
 * Free Gemini models sometimes answer 503, hit a small daily limit, or accept a request and then never reply.
 * So one model is never trusted alone: when a model fails, or stays silent for a few seconds, the next one is
 * asked as well, and whichever speaks first wins. Models that failed are skipped for a while.
 */
export const GEMINI_CHAIN = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash'];
const coolUntil: Record<string, number> = {};
function cool(model: string, e: unknown) {
  if (!(e instanceof AIError)) return;
  const ms = e.code === 'rate' ? (/day/.test(e.detail) ? 3600e3 : 60e3) : e.code === 'busy' ? 60e3 : /見つかりません/.test(e.message) ? 24 * 3600e3 : 0;
  if (ms) coolUntil[model] = Date.now() + ms;
}
export function modelsFor(cfg: AIConfig): string[] {
  if (cfg.provider !== 'gemini') return [cfg.model || DEFAULT_MODEL.anthropic];
  const all = [...new Set([cfg.model || DEFAULT_MODEL.gemini, ...GEMINI_CHAIN])];
  const ready = all.filter(m => (coolUntil[m] ?? 0) < Date.now());
  return ready.length ? ready : all;
}

/** Send a conversation; streams through onText when given. Returns the full text. Never waits forever. */
export function ask(cfg: AIConfig, messages: Msg[], o: Opts = {}): Promise<string> {
  if (!cfg.key) return Promise.reject(new AIError('no_key', '設定でAIのキーを入れてください'));
  const call = cfg.provider === 'gemini' ? askGemini : askAnthropic;
  const msgs = joined(messages), chat = !!o.onText;
  const nextAfter = chat ? 5000 : 25000, totalMs = chat ? 25000 : 90000, stallMs = 6000;
  const models = modelsFor(cfg);
  // Second-choice order also includes a plain (not streamed) try, in case the network holds streams back.
  const plan: { model: string; stream: boolean }[] = models.map(model => ({ model, stream: chat }));
  if (chat) plan.splice(Math.min(2, plan.length), 0, { model: models[0], stream: false });

  return new Promise<string>((resolve, reject) => {
    const acs: AbortController[] = [], log: string[] = [];
    let next = 0, running = 0, over = false, winner = -1, text = '', lastErr: unknown;
    let hedge: ReturnType<typeof setTimeout> | undefined, stall: ReturnType<typeof setTimeout> | undefined;
    const pend = new Map<number, number>();   // attempts still silent: id → start time
    /** Models that kept silent while another answered go to the back of the line for a while. */
    const benchSilent = () => pend.forEach((t0, i) => { if (i !== winner && Date.now() - t0 >= nextAfter - 500) coolUntil[plan[i].model] = Date.now() + 5 * 60e3; });
    const finish = (f: () => void) => {
      if (over) return; over = true;
      clearTimeout(hedge); clearTimeout(stall); clearTimeout(total);
      o.signal?.removeEventListener('abort', onAbort);
      acs.forEach(a => a.abort()); f();
    };
    const fail = (e: unknown) => finish(() => {
      const err = e instanceof AIError ? e : new AIError('other', '返事を受け取れませんでした');
      reject(new AIError(err.code, err.message, log.join(' / ')));
    });
    const onAbort = () => finish(() => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
    const total = setTimeout(() => {
      if (text.trim()) finish(() => resolve(text));
      else { log.push(`${totalMs / 1000}秒待っても返事なし`); fail(new AIError('busy', 'AIが混み合っていて、返事が来ませんでした。もう一度試してください')); }
    }, totalMs);
    if (o.signal?.aborted) return onAbort();
    o.signal?.addEventListener('abort', onAbort);

    const launch = () => {
      clearTimeout(hedge);
      if (over || winner >= 0 || next >= plan.length) return;
      const id = next++, { model, stream } = plan[id], ac = new AbortController(), t0 = Date.now();
      acs[id] = ac; running++; pend.set(id, t0);
      call({ ...cfg, model }, msgs, {
        ...o, signal: ac.signal,
        onText: stream ? t => {
          if (over || (winner >= 0 && winner !== id)) return;
          if (winner < 0) { winner = id; benchSilent(); clearTimeout(hedge); acs.forEach((a, i) => { if (i !== id) a.abort(); }); }
          text = t; o.onText!(t);
          // The stream started but then stopped: use what arrived.
          clearTimeout(stall); stall = setTimeout(() => finish(() => resolve(text)), stallMs);
        } : undefined
      }).then(t => {
        if (over || (winner >= 0 && winner !== id)) return;
        if (winner < 0) { winner = id; benchSilent(); } if (chat && !stream) o.onText!(t);
        finish(() => resolve(t));
      }, e => {
        running--; pend.delete(id);
        if (over || (winner >= 0 && winner !== id)) return;
        if (winner === id && text.trim()) return finish(() => resolve(text));
        cool(model, e); lastErr = e;
        log.push(`${model.replace('gemini-', '')}: ${e instanceof AIError ? e.detail || e.code : 'error'} (${((Date.now() - t0) / 1000).toFixed(1)}秒)`);
        if (e instanceof AIError && e.code === 'auth') return fail(e);
        winner = -1;
        if (next < plan.length) launch(); else if (!running) fail(lastErr);
      });
      if (next < plan.length) hedge = setTimeout(launch, nextAfter);
    };
    launch();
  });
}

/** Ask one model once, for the check in the settings. */
export async function probe(cfg: AIConfig, model: string, messages: Msg[], system: string, ms = 12000): Promise<{ ok: boolean; sec: number; note: string }> {
  const ac = new AbortController(), t0 = Date.now(), t = setTimeout(() => ac.abort(), ms);
  const sec = () => (Date.now() - t0) / 1000;
  try { const r = await (cfg.provider === 'gemini' ? askGemini : askAnthropic)({ ...cfg, model }, messages, { system, maxTokens: 700, signal: ac.signal }); return { ok: true, sec: sec(), note: r.slice(0, 40) }; }
  catch (e) { return { ok: false, sec: sec(), note: e instanceof AIError ? e.detail || e.message : '時間内に返事なし' }; }
  finally { clearTimeout(t); }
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
