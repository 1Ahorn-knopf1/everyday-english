import { COURSES, type Course } from '../data/vocab';
import { getS } from './store';
import { shuffle, today } from './util';
import type { Word } from './types';

const BUILT_IN: Record<string, Word> = {};
COURSES.forEach(c => c.units.forEach(u => u.words.forEach(w => { BUILT_IN[w.id] ??= w; })));

export const allCourses = (): Course[] => [...COURSES, ...(getS().custom ?? [])];
export const courseWords = (c: Course) => c.units.flatMap(u => u.words);
export const courseOf = (id: string) => allCourses().find(c => c.id === id) ?? COURSES[0];
export function wordById(id: string): Word | undefined {
  if (BUILT_IN[id]) return BUILT_IN[id];
  for (const c of getS().custom ?? []) for (const u of c.units) for (const w of u.words) if (w.id === id) return w;
}

/** Words to review today, longest overdue first. */
export const dueWords = (): Word[] => {
  const S = getS(), t = today();
  return Object.entries(S.cards).filter(([, c]) => c.d <= t).sort((a, b) => a[1].d < b[1].d ? -1 : 1).map(([id]) => wordById(id)).filter(w => !!w);
};
/** Words missed at least twice, or missed the last time. */
export const weakWords = (): Word[] => {
  const S = getS();
  return Object.keys(S.cards).filter(id => S.cards[id].b < 3 && ((S.miss[id] ?? 0) >= 2 || S.cards[id].b === 0)).sort((a, b) => (S.miss[b] ?? 0) - (S.miss[a] ?? 0)).map(id => wordById(id)).filter(w => !!w);
};
export const learned = (ws: Word[]) => { const S = getS(); return ws.filter(w => (S.cards[w.id]?.b ?? 0) >= 1).length; };

export type Kind = 'mean' | 'ear' | 'rev' | 'cloze' | 'spell';
export type Step = { k: 'intro'; w: Word } | { k: 'match'; ws: Word[] } | { k: Kind; w: Word; opts: string[]; last: boolean };

const parts = (m: string) => m.replace(/[（(].*?[）)]/g, '').split(/[・、]/).map(x => x.trim()).filter(Boolean);
/** Do two meanings overlap? Then they can't be right and wrong choices in the same question. */
export const overlaps = (a: Word, b: Word) => a.w === b.w || parts(a.m).some(x => parts(b.m).includes(x));

const rx = (w: string) => new RegExp(`(^|[^A-Za-z])(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![A-Za-z])`, 'i');
/** Split the example around the word, for fill-in-the-blank. Null when the word appears in another form. */
export function cloze(w: Word): [string, string, string] | null {
  const m = w.e.match(rx(w.w));
  if (!m || m.index == null) return null;
  const i = m.index + m[1].length;
  return [w.e.slice(0, i), m[2], w.e.slice(i + m[2].length)];
}

/** Three wrong choices from nearby words. */
export function options(w: Word, pool: Word[], en: boolean): string[] {
  const out: Word[] = [];
  for (const x of [...shuffle(pool), ...shuffle(Object.values(BUILT_IN))]) {
    if (out.length === 3) break;
    if (overlaps(x, w) || out.some(y => overlaps(x, y))) continue;
    out.push(x);
  }
  return shuffle([w, ...out]).map(x => en ? x.w : x.m);
}

/** The question gets harder as the word is learned: choose the meaning → choose the English → fill the blank → write it. */
export function kindFor(w: Word, stage: number): Kind {
  const S = getS(), T = S.types, n = stage + (S.wl === 'hard' ? 2 : S.wl === 'easy' ? -1 : 0);
  const seen: Kind = T.mean === false ? 'ear' : T.ear === false ? 'mean' : Math.random() < 0.5 ? 'mean' : 'ear';
  if (n <= 0) return seen;
  if (n === 1) return 'rev';
  if (n === 2 || (S.wl === 'easy')) return cloze(w) ? 'cloze' : 'rev';
  return w.w.length <= 14 ? 'spell' : cloze(w) ? 'cloze' : 'rev';
}

const ask = (w: Word, k: Kind, pool: Word[], last: boolean): Step => ({ k, w, last, opts: k === 'spell' ? [] : options(w, pool, k === 'rev' || k === 'cloze') });

/** One session: n questions. New words get a card and two questions; words seen before get one. */
export function plan(ws: Word[], pool: Word[], n: number): Step[] {
  const S = getS(), steps: Step[] = [], second: Step[] = [], used: Word[] = [];
  let left = n;
  for (const w of ws) {
    const c = S.cards[w.id], need = c ? 1 : 2;
    if (left < need) continue;
    left -= need; used.push(w);
    if (c) second.push(ask(w, kindFor(w, c.b), pool, true));
    else { steps.push({ k: 'intro', w }, ask(w, kindFor(w, 0), pool, false)); second.push(ask(w, kindFor(w, 1), pool, true)); }
  }
  const pairs = used.filter((w, i) => !used.slice(0, i).some(x => overlaps(x, w))).slice(0, 4);
  return [...steps, ...shuffle(second), ...(pairs.length === 4 ? [{ k: 'match', ws: pairs } as Step] : [])];
}

/** Compare a typed answer, forgiving case, extra spaces and curly apostrophes. */
const plain = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' -]/g, '').replace(/\s+/g, ' ').trim();
export const spelled = (typed: string, w: string) => plain(typed) === plain(w);
