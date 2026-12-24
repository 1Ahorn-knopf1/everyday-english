import { NUM } from '../data/content';

/** Lowercase words without punctuation; digits become words ("3" → "three"). */
export const norm = (s: string): string[] =>
  s.toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean)
    .map(w => NUM[w] ?? w.replace(/^'+|'+$/g, '')).filter(Boolean);

export interface Aligned { w: string; ok: boolean; h?: string }

/** Align target words with heard words (longest common subsequence). Missed target words get the heard word that took their place. */
export function align(a: string[], b: string[]): Aligned[] {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: Aligned[] = [];
  let i = 0, j = 0, miss: number[] = [], extra: string[] = [];
  const flush = () => { miss.forEach((k, x) => { out[k].h = extra[x] ?? ''; }); miss = []; extra = []; };
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { flush(); out.push({ w: a[i], ok: true }); i++; j++; }
    else if (j >= m || (i < n && dp[i + 1][j] >= dp[i][j + 1])) { out.push({ w: a[i], ok: false, h: '' }); miss.push(out.length - 1); i++; }
    else { extra.push(b[j]); j++; }
  }
  flush();
  return out;
}

/** Guess which typical Japanese-speaker sound issue explains a misheard word. */
export function diag(t: string, h?: string): string {
  if (!h) return 'MISS';
  if (/th/.test(t) && !/th/.test(h)) return 'TH';
  if (/l/.test(t) && /r/.test(h) && !/r/.test(t)) return 'L';
  if (/r/.test(t) && /l/.test(h) && !/l/.test(t)) return 'R';
  if (/v/.test(t) && /b/.test(h)) return 'V';
  if (/f/.test(t) && /h/.test(h) && !/f/.test(h)) return 'F';
  if (h.length < t.length && t.startsWith(h)) return 'END';
  if (t.slice(0, -1) === h.slice(0, -1) && t !== h) return 'END';
  return 'OTHER';
}

export interface Judged { al: Aligned[]; score: number; misses: { w: string; h?: string; k: string }[] }

/** Score a reading: use the best of the recognizer's alternatives. */
export function judge(target: string, heardAlts: string[]): Judged & { heard: string } {
  const a = norm(target);
  let best: (Judged & { heard: string }) | null = null;
  for (const heard of heardAlts.length ? heardAlts : ['']) {
    const al = align(a, norm(heard));
    const ok = al.filter(x => x.ok).length;
    const score = a.length ? Math.round((ok / a.length) * 100) : 0;
    if (!best || score > best.score) {
      best = { al, score, heard, misses: al.filter(x => !x.ok).map(x => ({ w: x.w, h: x.h, k: diag(x.w, x.h) })) };
    }
  }
  return best!;
}

/** True when a recognized line mostly repeats Sam's last line (the mic heard the speaker). */
export function isEcho(heard: string, lastSam: string): boolean {
  const a = new Set(norm(lastSam)), b = norm(heard);
  if (b.length < 3) return false;
  return b.filter(w => a.has(w)).length / b.length >= 0.75;
}
