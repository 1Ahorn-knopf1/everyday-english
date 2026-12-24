import { useEffect, useState } from 'react';
import { LEVELS } from './data/content';
import { useStore, st, streakNow, xpTotal, touch, sync } from './lib/store';
import { Icon, IP, Toast } from './components/ui';
import Home from './screens/Home';
import Words from './screens/Words';
import Listening from './screens/Listening';
import Speaking from './screens/Speaking';
import Talk from './screens/Talk';
import Grammar from './screens/Grammar';
import Gin from './screens/Gin';
import Settings from './screens/Settings';
import Stats from './screens/Stats';

export const MODES = [
  { t: 'gin', n: '銀フレ', ic: IP.note, bg: '#d9dee8' },
  { t: 'words', n: '単語', ic: IP.book, bg: '#ffc933' },
  { t: 'listening', n: '聞く', ic: IP.ear, bg: '#7fd6ff' },
  { t: 'speaking', n: '発音', ic: IP.mic, bg: '#ff9a85' },
  { t: 'talk', n: '会話', ic: IP.chat, bg: '#b7c4ff' },
  { t: 'grammar', n: '文法', ic: IP.blocks, bg: '#a8eccb' }
] as const;
const TABS = ['home', 'settings', 'stats', ...MODES.map(m => m.t)];
const tabFromHash = () => { const h = location.hash.slice(1); return TABS.includes(h) ? h : 'home'; };

function Header() {
  const { S } = useStore();
  const s = st(), min = Math.floor((s.sec ?? 0) / 60), g = S.goal || 20, pct = Math.min(100, Math.round((min / g) * 100));
  const lvLabel = LEVELS[S.lv].c + (S.up && S.lv < 4 ? ' → ' + LEVELS[S.lv + 1].c : '');
  return (
    <header>
      <div className="hw">
        <div className="hrow">
          <a className="lvc" href="#settings" aria-label={`レベル ${lvLabel}（設定へ）`}>{lvLabel}</a>
          <span style={{ flex: 1 }} />
          {sync.state === 'error' && <a href="#settings" className="stat" style={{ color: '#ffd0c7', fontSize: 13 }}>同期エラー</a>}
          <span className="stat" title="連続学習日数">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4-3 6-3 10a3 3 0 006 0c0-1-.5-2-1-3 2 1 4 3.5 4 6.5A6 6 0 016 15.5C6 10 12 8 12 2z" fill="#ffc933" stroke="#141a3a" strokeWidth="1.5" /></svg>
            {streakNow()}日
          </span>
          <span className="stat" title="これまでのポイント">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z" fill="#7fd6ff" stroke="#141a3a" strokeWidth="1.5" /></svg>
            {xpTotal()}
          </span>
        </div>
        <div className="goal">
          <div className="gb" role="progressbar" aria-label="今日の目標" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: pct + '%' }} /></div>
          <span>{min} / {g}分</span>
        </div>
      </div>
    </header>
  );
}

const NAV = [
  { t: 'home', n: 'ホーム', ic: IP.home },
  { t: 'talk', n: '会話', ic: IP.chat },
  { t: 'stats', n: '記録', ic: IP.chart },
  { t: 'settings', n: '設定', ic: IP.gear }
];

export default function App() {
  const [tab, setTab] = useState(tabFromHash);
  useEffect(() => {
    const on = () => { setTab(tabFromHash()); scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);

  // Count practice time: 15-second ticks while the app is visible, on a practice screen, and used in the last 90 seconds.
  useEffect(() => {
    let last = Date.now();
    const act = () => { last = Date.now(); };
    addEventListener('pointerdown', act, true); addEventListener('keydown', act, true);
    const iv = setInterval(() => {
      if (document.hidden || ['home', 'settings', 'stats'].includes(tabFromHash()) || Date.now() - last > 90000) return;
      const s = st(); s.sec = (s.sec ?? 0) + 15; touch();
    }, 15000);
    return () => { clearInterval(iv); removeEventListener('pointerdown', act, true); removeEventListener('keydown', act, true); };
  }, []);

  const M = MODES.find(m => m.t === tab && m.t !== 'talk');
  const screen = (() => {
    switch (tab) {
      case 'words': return <Words />;
      case 'listening': return <Listening />;
      case 'speaking': return <Speaking />;
      case 'talk': return <Talk />;
      case 'grammar': return <Grammar />;
      case 'gin': return <Gin />;
      case 'settings': return <Settings />;
      case 'stats': return <Stats />;
      default: return <Home />;
    }
  })();
  return (
    <>
      <Header />
      <main>
        {M && (
          <div className="mhead">
            <a className="back" href="#home">← ホーム</a>
            <span className="mi" style={{ width: 40, height: 40, borderRadius: 12, background: M.bg }}><Icon d={M.ic} /></span>
            <h2>{M.n}</h2>
          </div>
        )}
        {screen}
      </main>
      <nav>
        {NAV.map(n => (
          <a key={n.t} href={'#' + n.t} aria-current={tab === n.t ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={n.ic} /></svg>{n.n}
          </a>
        ))}
      </nav>
      <Toast />
    </>
  );
}
