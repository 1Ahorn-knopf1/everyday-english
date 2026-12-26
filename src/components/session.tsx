/** Focused lesson layout: while practicing, hide the app header and menu so the question, choices and answer fit on one screen. */
import { useEffect, type ReactNode } from 'react';
import { getS, update } from '../lib/store';
import { shuffle } from '../lib/util';

/** Hide the header and bottom menu while this component is on screen. */
export function useFocus(on: boolean) {
  useEffect(() => {
    if (!on) return;
    document.body.classList.add('focus');
    scrollTo(0, 0);
    return () => document.body.classList.remove('focus');
  }, [on]);
}

export function SessionTop({ i, n, onClose, label }: { i: number; n: number; onClose: () => void; label?: string }) {
  return (
    <div className="stop">
      <button className="x" onClick={onClose} aria-label="やめる">×</button>
      <div className="bar" role="progressbar" aria-valuenow={i} aria-valuemin={0} aria-valuemax={n} aria-label="進み具合"><i style={{ width: (n ? (i / n) * 100 : 0) + '%' }} /></div>
      <span className="cnt">{label ?? `${Math.min(i + 1, n)}/${n}`}</span>
    </div>
  );
}

/** The answer panel that slides up from the bottom. */
export function Sheet({ ok, title, children, next, nextLabel = '次へ' }: { ok: boolean | null; title: string; children?: ReactNode; next: () => void; nextLabel?: string }) {
  return (
    <>
      <div className="sheet-space" aria-hidden="true" />
      <div className={'sheet ' + (ok == null ? 'neutral' : ok ? 'good' : 'bad')} role="status">
        <b className="st">{title}</b>
        {children}
        <button className="big" onClick={next} autoFocus>{nextLabel}</button>
      </div>
    </>
  );
}

export function Done({ ok, ng, onAgain, onExit, note }: { ok: number; ng: number; onAgain: () => void; onExit: () => void; note?: string }) {
  return (
    <div className="done-box">
      <div className="qcard"><div className="qw">おつかれさま！</div><p>正解 <b>{ok}</b> ／ まちがい <b>{ng}</b></p>{note && <p className="mute small">{note}</p>}</div>
      <button className="big" onClick={onAgain}>もう一回（新しい問題）</button>
      <button className="pill" onClick={onExit}>終わる</button>
    </div>
  );
}

/** Pick n items, the ones seen least often first, so the same questions don't keep coming back. */
export function pickFresh<T>(pool: T[], key: (x: T) => string, n: number): T[] {
  const seen = getS().seen ?? {};
  const groups = new Map<number, T[]>();
  for (const x of pool) { const c = seen[key(x)] ?? 0; groups.set(c, [...(groups.get(c) ?? []), x]); }
  const out: T[] = [];
  for (const c of [...groups.keys()].sort((a, b) => a - b)) { out.push(...shuffle(groups.get(c)!)); if (out.length >= n) break; }
  return out.slice(0, n);
}
export const markSeen = (k: string) => update(s => { s.seen = s.seen ?? {}; s.seen[k] = (s.seen[k] ?? 0) + 1; });
