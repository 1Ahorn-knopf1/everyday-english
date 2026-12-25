import { useEffect, useState, type ReactNode } from 'react';
import { LEVELS } from '../data/content';
import { getS, update } from '../lib/store';
import { speak } from '../lib/speech';

export const IP = {
  book: 'M4 5h7a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-7a2 2 0 00-2 2v12a2 2 0 012-2h7z',
  ear: 'M4 14v-2a8 8 0 0116 0v2M4 14h3v6H5a1 1 0 01-1-1zM20 14h-3v6h2a1 1 0 001-1z',
  mic: 'M9 4a3 3 0 016 0v6a3 3 0 01-6 0zM5 10a7 7 0 0014 0M12 17v4',
  chat: 'M4 5h16v11H9l-5 4z',
  blocks: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  check: 'M5 12l5 5 9-10',
  star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z',
  note: 'M4 4h12l4 4v12H4zM8 12h8M8 16h5',
  home: 'M3 11l9-7 9 7v9h-6v-6H9v6H3z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  stop: 'M7 7h10v10H7z'
};

export const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path d={d} /></svg>
);

const SPK = 'M4 9v6h4l5 4V5L8 9H4zm12.5 3A4.5 4.5 0 0014 8v8a4.5 4.5 0 002.5-4zM14 3.2v2.1a7 7 0 010 13.4v2.1a9 9 0 000-17.6z';
const MIC = 'M12 14a3 3 0 003-3V5a3 3 0 00-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.9V21h2v-3.1A7 7 0 0019 11h-2z';
export const SpkIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true" style={{ fill: 'currentColor' }}><path d={SPK} /></svg>;
export const MicIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true" style={{ fill: 'currentColor' }}><path d={MIC} /></svg>;
export const StopIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true" style={{ fill: 'currentColor' }}><rect x="6" y="6" width="12" height="12" rx="2" /></svg>;

export const rateOf = () => ({ slow: 0.82, normal: 1, fast: 1.12 }[getS().rate] ?? 1);
/** Say English text aloud in the American voice at the user's chosen speed. */
export const say = (text: string, slow = false) => { void speak(text, slow ? 0.7 : rateOf()); };

export function Say({ text, label, small, slow }: { text: string; label?: string; small?: boolean; slow?: boolean }) {
  if (label) return <button className="pill" onClick={() => say(text, slow)}><SpkIcon />{label}</button>;
  return <button className={'spk' + (small ? ' sm' : '')} onClick={() => say(text, slow)} aria-label={`「${text}」を聞く`}><SpkIcon /></button>;
}

export const SamFace = ({ size = 72 }: { size?: number }) => (
  <svg viewBox="0 0 110 120" width={size} height={size * 1.08} aria-hidden="true" className="av">
    <ellipse cx="55" cy="72" rx="46" ry="44" fill="#ffc933" stroke="#141a3a" strokeWidth="5" />
    <path d="M14 58c4-34 78-34 82 0-18-14-64-14-82 0z" fill="#1f3bb3" stroke="#141a3a" strokeWidth="5" />
    <circle cx="40" cy="74" r="6" fill="#141a3a" /><circle cx="70" cy="74" r="6" fill="#141a3a" />
    <path d="M42 92q13 10 26 0" fill="none" stroke="#141a3a" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

export function LevelBar() {
  const S = getS(), l = LEVELS[S.lv];
  return (
    <div className="lv">
      <div className="lvrow" role="group" aria-label="レベル">
        {LEVELS.map((x, i) => (
          <button key={x.c} className={'chip' + (S.lv === i ? ' on' : '')} aria-pressed={S.lv === i} onClick={() => update(s => { s.lv = i; })}>{x.n}</button>
        ))}
      </div>
      <p className="mute small"><b>{l.c}</b>：{l.d}{l.toeic ? `（${l.toeic}）` : ''}</p>
    </div>
  );
}

export function Toggle({ label, on, sub, onClick }: { label: string; on: boolean; sub?: string; onClick: () => void }) {
  return (
    <button className="trow" aria-pressed={on} onClick={onClick}>
      <span>{label}{sub && <><br /><small className="mute">{sub}</small></>}</span>
      <i className={'tg' + (on ? ' on' : '')} aria-hidden="true" />
    </button>
  );
}

export function Chips<T extends string | number>({ opts, cur, set }: { opts: [T, string][]; cur: T; set: (v: T) => void }) {
  return (
    <div className="lvrow">
      {opts.map(([v, l]) => <button key={String(v)} className={'chip' + (cur === v ? ' on' : '')} aria-pressed={cur === v} onClick={() => set(v)}>{l}</button>)}
    </div>
  );
}

let toastSet: ((m: string) => void) | null = null;
export const toast = (m: string) => toastSet?.(m);
export function Toast() {
  const [m, setM] = useState('');
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    toastSet = x => { setM(x); clearTimeout(t); t = setTimeout(() => setM(''), 3500); };
    return () => { toastSet = null; };
  }, []);
  return <div className="toast" role="status">{m}</div>;
}

export const Card = ({ children, className = 'sec' }: { children: ReactNode; className?: string }) => <div className={className}>{children}</div>;

/** Shown where AI is needed but no key is set in this browser. */
export function NeedKey({ what }: { what: string }) {
  return (
    <div className="note">
      <b>{what}にはAIのキーが必要です</b><br />
      このブラウザにはまだキーが入っていません。キーは入れたブラウザの中だけに保存されるので、シークレットウィンドウや別のブラウザで開くと、もう一度入れる必要があります。
      <div className="btnrow"><a className="btn pri" href="#settings" onClick={() => { try { sessionStorage.setItem('go-ai', '1'); } catch { /* ignore */ } }} style={{ textDecoration: 'none' }}>設定を開いてキーを入れる</a></div>
    </div>
  );
}
