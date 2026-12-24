const pad = (n: number) => String(n).padStart(2, '0');
export const dateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => dateStr(new Date());
export const addDays = (s: string, n: number) => {
  const [y, m, d] = s.split('-').map(Number);
  return dateStr(new Date(y, m - 1, d + n));
};
export function shuffle<T>(a: readonly T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
/** Spaced-repetition intervals in days, by box (0–5). */
export const INT = [1, 1, 3, 7, 14, 30];
export function nextCard(prev: { b: number } | undefined, ok: boolean, day = today()) {
  if (!ok) return { b: 0, d: addDays(day, 1) };
  const b = prev ? Math.min(prev.b + 1, 5) : 1;
  return { b, d: addDays(day, INT[b]) };
}
export const hasJapanese = (s: string) => /[\u3040-\u30ff\u4e00-\u9fff]/.test(s);
