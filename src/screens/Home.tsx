import { MODES } from '../App';
import { Icon, IP, SamFace } from '../components/ui';
import { useStore, st, getS, getGin } from '../lib/store';
import { todays } from '../lib/words';

interface Task { t: string; n: string; sub: string; done: boolean; ic: string; bg: string }

export function tasks(): Task[] {
  const S = getS(), GIN = getGin();
  const s = st(), n = S.qn || 10, ids = todays(), T = S.types;
  const L: Task[] = [];
  if (T.mean !== false || T.ear !== false) L.push({ t: 'words', n: '単語クイズ', sub: `今日の${ids.length}語`, done: ids.length > 0 && ids.every(i => S.cards[i]), ic: IP.book, bg: '#ffc933' });
  if (T.listen !== false) L.push({ t: 'listening', n: 'リスニング', sub: `${Math.min(s.ls, n)} / ${n}問`, done: s.ls >= n, ic: IP.ear, bg: '#7fd6ff' });
  if (T.speak !== false) L.push({ t: 'speaking', n: '発音', sub: `${Math.min(s.sp, 5)} / 5文`, done: s.sp >= 5, ic: IP.mic, bg: '#ff9a85' });
  if (T.gram !== false) L.push({ t: 'grammar', n: '並べかえ', sub: `${Math.min(s.gr ?? 0, n)} / ${n}問`, done: (s.gr ?? 0) >= n, ic: IP.blocks, bg: '#a8eccb' });
  if (GIN.length && T.gin !== false) L.push({ t: 'gin', n: '銀フレ', sub: `${Math.min(s.gn ?? 0, n)} / ${n}フレーズ`, done: (s.gn ?? 0) >= n, ic: IP.note, bg: '#d9dee8' });
  if (T.talk !== false) L.push({ t: 'talk', n: 'サムと会話', sub: `${Math.min(s.tk ?? 0, 6)} / 6回やりとり`, done: (s.tk ?? 0) >= 6, ic: IP.chat, bg: '#b7c4ff' });
  return L;
}

export default function Home() {
  const { S } = useStore();
  const L = tasks(), next = L.find(x => !x.done);
  return (
    <>
      <div className="modes">
        {MODES.map(m => (
          <a key={m.t} href={'#' + m.t}><span className="mi" style={{ background: m.bg }}><Icon d={m.ic} /></span>{m.n}</a>
        ))}
      </div>
      <h2>今日のレッスン</h2>
      <div className="path">
        {L.map(x => {
          const cur = x === next;
          return (
            <a key={x.t} className="node" href={'#' + x.t}>
              <span className="dot" style={{ background: x.done ? '#ffc933' : cur ? '#1f3bb3' : x.bg }} data-cur={cur ? '' : undefined}>
                <Icon d={x.done ? IP.check : cur ? IP.star : x.ic} />
              </span>
              <span><b>{x.n}</b><small>{x.done ? 'クリア！' : x.sub}</small></span>
            </a>
          );
        })}
      </div>
      <div className="sam">
        <SamFace />
        <p className="say">{next ? `次は「${next.n}」。${S.up ? '少しむずかしめにしてあるよ！' : 'がんばろう！'}` : '今日の分はぜんぶクリア！ また明日ね。'}</p>
      </div>
      {next && <a className="big" href={'#' + next.t} style={{ textAlign: 'center', textDecoration: 'none' }}>続きから始める</a>}
    </>
  );
}
