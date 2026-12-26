/** Browser speech: recognition (microphone → text) and synthesis (American English voice). */
import { hasJapanese } from './util';

type SR = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null; onstart: (() => void) | null;
};
const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
export const canListen = !!Ctor;
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

export class MicError extends Error { constructor(public code: string) { super(code); } }

export interface ListenOpts {
  lang?: string;
  /** Live text while speaking. */
  onPartial?: (text: string) => void;
  /** Finish the turn after this much silence once something was said. */
  silenceMs?: number;
  /** Keep the mic open this long waiting for speech before giving up. */
  maxWaitMs?: number;
  /** Keep listening through pauses until stop() is called (no automatic end). */
  manual?: boolean;
}

export interface Listening { done: Promise<string[]>; stop(): void; cancel(): void }

/** Listen for one turn. Resolves with the heard text and the recognizer's alternatives (best first), or [] if nothing was said. */
export function listen(o: ListenOpts = {}): Listening {
  if (!Ctor) return { done: Promise.reject(new MicError('unsupported')), stop() {}, cancel() {} };
  let rec: SR | null = null, finished = false, cancelled = false, stopping = false;
  let finals: string[] = [], lastAlts: string[] = [], interim = '', prior = '';
  let silence: ReturnType<typeof setTimeout> | undefined;
  const started = Date.now();
  let sessionAt = 0, quick = 0;
  let resolve!: (v: string[]) => void, reject!: (e: Error) => void;
  const done = new Promise<string[]>((res, rej) => { resolve = res; reject = rej; });
  const text = () => (prior + ' ' + finals.join(' ') + ' ' + interim).replace(/\s+/g, ' ').trim();
  const finish = () => {
    if (finished) return; finished = true; clearTimeout(silence);
    try { rec?.abort(); } catch { /* ignore */ }
    if (cancelled) return resolve([]);
    const t = text();
    if (!t) return resolve([]);
    const head = (prior + ' ' + finals.slice(0, -1).join(' ')).trim();
    const alts = lastAlts.length && !interim ? lastAlts.map(a => (head + ' ' + a).trim()) : [t];
    resolve([t, ...alts.filter(a => a !== t)]);
  };
  const begin = () => {
    rec = new Ctor!();
    rec.lang = o.lang ?? 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    rec.onresult = e => {
      // Rebuild from the whole result list each time: avoids the duplicated results some Android builds send.
      const f: string[] = []; let it = '';
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) { f.push(r[0].transcript.trim()); lastAlts = Array.from({ length: r.length }, (_, k) => r[k].transcript.trim()); }
        else it += r[0].transcript;
      }
      finals = f; interim = it.trim();
      o.onPartial?.(text());
      clearTimeout(silence);
      if (!o.manual) silence = setTimeout(() => { stopping = true; finish(); }, o.silenceMs ?? 1500);
    };
    rec.onerror = e => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { finished = true; reject(new MicError('not_allowed')); }
      else if (e.error === 'audio-capture') { finished = true; reject(new MicError('no_mic')); }
    };
    rec.onend = () => {
      if (finished) return;
      if (stopping || cancelled) return finish();
      // Chrome (especially on Android) ends a session by itself after a short pause.
      // Keep what was said and start a new session, so a pause mid-answer doesn't end the turn.
      const said = text();
      if (said || o.manual || Date.now() - started < (o.maxWaitMs ?? 30000)) {
        prior = said; finals = []; interim = ''; lastAlts = [];
        // Sessions that die at once mean the recognizer isn't working (no network, mic in use): stop instead of looping.
        quick = Date.now() - sessionAt < 800 ? quick + 1 : 0;
        if (quick >= 5) { if (said) return finish(); finished = true; return reject(new MicError('unavailable')); }
        setTimeout(() => { if (finished) return; try { begin(); } catch { finish(); } }, 250);
      } else finish();
    };
    sessionAt = Date.now();
    rec.start();
  };
  try { begin(); } catch (e) { reject(e as Error); }
  return {
    done,
    stop() { stopping = true; finish(); },
    cancel() { cancelled = true; finish(); }
  };
}

let voices: SpeechSynthesisVoice[] = [];
const loadVoices = () => { voices = canSpeak ? speechSynthesis.getVoices() : []; };
if (canSpeak) { loadVoices(); speechSynthesis.addEventListener?.('voiceschanged', loadVoices); }
const pickVoice = (lang: 'en' | 'ja') => {
  if (lang === 'ja') return voices.find(v => /^ja/i.test(v.lang));
  return voices.find(v => /^en[-_]US/i.test(v.lang) && /google/i.test(v.name)) ?? voices.find(v => /^en[-_]US/i.test(v.lang)) ?? voices.find(v => /^en/i.test(v.lang));
};

let speakToken = 0;
export function stopSpeaking() { speakToken++; if (canSpeak && (alive.size || speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); alive.clear(); }

// Chrome can drop an utterance that nothing refers to, and then never reports its end.
const alive = new Set<SpeechSynthesisUtterance>();

/** Resolves true when the phone really started speaking. */
function speakOne(text: string, lang: 'en' | 'ja', rate: number, token: number): Promise<boolean> {
  return new Promise(res => {
    if (!canSpeak || token !== speakToken) return res(false);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'ja' ? 'ja-JP' : 'en-US';
    const v = pickVoice(lang); if (v) u.voice = v;
    u.rate = rate;
    let began = false;
    const done = () => { clearTimeout(lim); clearTimeout(silent); alive.delete(u); res(began); };
    const lim = setTimeout(done, Math.max(4000, text.length * 160 / rate));
    const silent = setTimeout(() => { if (!began) done(); }, 3500);
    u.onstart = () => { began = true; };
    u.onend = () => { began = true; done(); };
    u.onerror = done;
    alive.add(u);
    speechSynthesis.resume?.();
    speechSynthesis.speak(u);
  });
}

/** Speak English (American voice); Japanese sentences in the text are read with a Japanese voice. */
export async function speak(text: string, rate = 1): Promise<boolean> {
  stopSpeaking();
  const token = speakToken;
  const parts = hasJapanese(text) ? text.split(/(?<=[。！？!?.])\s*/).filter(Boolean) : [text];
  let heard = false;
  for (const p of parts) {
    if (token !== speakToken) return true;
    heard = await speakOne(p, hasJapanese(p) ? 'ja' : 'en', rate, token) || heard;
  }
  return heard || token !== speakToken;
}
