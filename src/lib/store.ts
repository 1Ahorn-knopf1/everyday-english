/** App state: kept in this browser, and synced to the user's private GitHub repository when set up. */
import { useSyncExternalStore } from 'react';
import type { AppState, DayStat, GinItem, Secrets } from './types';
import { DEFAULT_MODEL, type AIConfig } from './ai';
import { addDays, today } from './util';
import { readJson, writeJson, type Repo } from './github';

const KEY = 'mainichi-eigo-v1', GKEY = 'mainichi-eigo-gin', SKEY = 'mainichi-eigo-secrets';

export const blank = (): AppState => ({
  v: 1, t: 0, per: 10, cards: {}, intro: {}, streak: 0, last: '', st: {}, lv: 0, lp: {}, spp: {}, gp: {},
  auto: true, up: true, goal: 20, qn: 10,
  types: { mean: true, ear: true, listen: true, speak: true, gram: true, talk: true, gin: true },
  ja: 'auto', rate: 'normal', hands: true, talkSend: 'button', shadow: false, est: '', gin: {}, gu: 0, seen: {},
  course: 'start', wl: 'normal', miss: {}, custom: []
});

const read = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T; } catch { return null; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

let S: AppState = { ...blank(), ...(read<AppState>(KEY) ?? {}) };
let GIN: GinItem[] = read<GinItem[]>(GKEY) ?? [];
let SEC: Secrets = { provider: 'gemini', geminiKey: '', anthropicKey: '', model: '', ghToken: '', ghOwner: '', ghRepo: 'eigo-data', ...(read<Secrets>(SKEY) ?? {}) };

let version = 0;
const subs = new Set<() => void>();
const emit = () => { version++; subs.forEach(f => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };

/** Re-render the calling component whenever anything in the store changes. */
export function useStore() { useSyncExternalStore(subscribe, () => version); return { S, GIN, SEC }; }
export const getS = () => S;
export const getGin = () => GIN;
export const getSecrets = () => SEC;
/** The AI settings to use for a call. */
export const aiConfig = (): AIConfig => ({ provider: SEC.provider, key: SEC.provider === 'gemini' ? SEC.geminiKey : SEC.anthropicKey, model: SEC.model || DEFAULT_MODEL[SEC.provider] });
export const hasAI = () => !!(SEC.provider === 'gemini' ? SEC.geminiKey : SEC.anthropicKey);

/** Change state, save it, and schedule a sync. */
export function update(fn: (s: AppState) => void) {
  fn(S); S.t = Date.now(); write(KEY, S); emit(); scheduleSync();
}
export function setGin(items: GinItem[]) { GIN = items; write(GKEY, GIN); emit(); scheduleGinSync(); }
export function setSecrets(p: Partial<Secrets>) { SEC = { ...SEC, ...p }; write(SKEY, SEC); emit(); }
export const touch = () => emit();

export const st = (): DayStat => {
  const d = today();
  return S.st[d] ?? (S.st[d] = { nw: 0, rv: 0, ls: 0, lo: 0, sp: 0, ss: 0 });
};
export function markDone() {
  const d = today();
  if (S.last !== d) { S.streak = S.last === addDays(d, -1) ? S.streak + 1 : 1; S.last = d; }
}
export const streakNow = () => (S.last === today() || S.last === addDays(today(), -1)) ? S.streak : 0;
const xpOf = (s?: DayStat) => s ? s.nw + s.rv + s.lo + (s.go ?? 0) + s.sp + (s.tk ?? 0) + (s.gn ?? 0) : 0;
export const xpTotal = () => Object.values(S.st).reduce((a, s) => a + xpOf(s), 0);

// ---------- GitHub sync ----------
export type SyncState = 'off' | 'idle' | 'syncing' | 'error';
export let sync: { state: SyncState; msg: string; at: number } = { state: 'off', msg: '', at: 0 };
const setSync = (state: SyncState, msg = '') => { sync = { state, msg, at: Date.now() }; emit(); };
let stateSha: string | undefined, ginSha: string | undefined;
let timer: ReturnType<typeof setTimeout> | undefined, ginTimer: ReturnType<typeof setTimeout> | undefined;
let pulled = false;

const repo = (): Repo | null => SEC.ghToken && SEC.ghOwner && SEC.ghRepo ? { token: SEC.ghToken, owner: SEC.ghOwner, repo: SEC.ghRepo } : null;

function scheduleSync() { if (!repo() || !pulled) return; clearTimeout(timer); timer = setTimeout(() => void pushState(), 4000); }
function scheduleGinSync() { if (!repo() || !pulled) return; clearTimeout(ginTimer); ginTimer = setTimeout(() => void pushGin(), 1000); }

async function pushState(retry = true): Promise<void> {
  const r = repo(); if (!r) return;
  setSync('syncing');
  try {
    stateSha = await writeJson(r, 'state.json', S, stateSha, `progress ${today()}`);
    setSync('idle');
  } catch (e) {
    const status = (e as { status?: number }).status;
    if (status === 409 || status === 422) {
      // Someone else (another device) saved first: take theirs if newer, then save again.
      const remote = await readJson<AppState>(r, 'state.json').catch(() => null);
      if (remote) { stateSha = remote.sha; if (remote.data.t > S.t) { S = { ...blank(), ...remote.data }; write(KEY, S); emit(); setSync('idle'); return; } }
      if (retry) return pushState(false);
    }
    setSync('error', status === 401 ? 'トークンが無効です' : '保存できませんでした');
  }
}
async function pushGin() {
  const r = repo(); if (!r) return;
  try { ginSha = await writeJson(r, 'gin.json', GIN, ginSha, `phrases (${GIN.length})`); }
  catch (e) {
    const remote = await readJson<GinItem[]>(r, 'gin.json').catch(() => null);
    if (remote) { ginSha = remote.sha; try { ginSha = await writeJson(r, 'gin.json', GIN, ginSha, `phrases (${GIN.length})`); return; } catch { /* fall through */ } }
    setSync('error', `フレーズを保存できませんでした (${(e as { status?: number }).status ?? ''})`);
  }
}

/** Load from GitHub, keep whichever copy is newer, then upload ours if it is newer. */
export async function pullAll(): Promise<void> {
  const r = repo(); if (!r) { setSync('off'); return; }
  setSync('syncing');
  try {
    const remote = await readJson<AppState>(r, 'state.json');
    stateSha = remote?.sha;
    if (remote && remote.data.t > S.t) { S = { ...blank(), ...remote.data }; write(KEY, S); }
    const g = await readJson<GinItem[]>(r, 'gin.json');
    ginSha = g?.sha;
    if (g && Array.isArray(g.data) && g.data.length && !GIN.length) { GIN = g.data; write(GKEY, GIN); }
    pulled = true;
    setSync('idle');
    if (!remote || S.t > remote.data.t) void pushState();
    if (GIN.length && !g) void pushGin();
  } catch (e) {
    const status = (e as { status?: number }).status;
    setSync('error', status === 401 ? 'トークンが無効です' : status === 404 ? 'リポジトリが見つかりません' : '読み込めませんでした');
  }
  emit();
}
export function flushSync() { if (timer) { clearTimeout(timer); void pushState(); } }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) flushSync(); });
