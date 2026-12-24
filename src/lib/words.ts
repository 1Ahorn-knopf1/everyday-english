import { WORDS } from '../data/content';
import { getS } from './store';
import { today } from './util';

export const WMAP = Object.fromEntries(WORDS.map(w => [w.id, w]));

/** Today's new words (fixed once the day's quiz starts). */
export function todays(): string[] {
  const S = getS(), d = today();
  if (S.intro[d]) return S.intro[d];
  const used = new Set(Object.keys(S.cards));
  Object.values(S.intro).forEach(a => a.forEach(i => used.add(i)));
  return WORDS.filter(x => !used.has(x.id)).slice(0, S.per).map(x => x.id);
}
/** Introduced words never answered yet. */
export function pending(): string[] {
  const S = getS(), s = new Set<string>();
  Object.values(S.intro).forEach(a => a.forEach(i => { if (!S.cards[i] && WMAP[i]) s.add(i); }));
  todays().forEach(i => { if (!S.cards[i]) s.add(i); });
  return [...s];
}
export const dueIds = () => { const S = getS(); return Object.keys(S.cards).filter(i => WMAP[i] && S.cards[i].d <= today()); };
