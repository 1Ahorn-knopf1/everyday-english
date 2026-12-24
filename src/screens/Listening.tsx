import { useMemo, useState } from 'react';
import { LISTEN, RULES } from '../data/content';
import { LevelBar, Say, SpkIcon, say } from '../components/ui';
import { useStore, update, st, markDone } from '../lib/store';
import { shuffle } from '../lib/util';

export default function Listening() {
  const { S } = useStore();
  const L = LISTEN.filter(x => x.lv === S.lv);
  const pos = (S.lp[S.lv] ?? 0) % L.length, it = L[pos];
  const opts = useMemo(() => shuffle(it.o), [it]);
  const [ans, setAns] = useState<{ it: typeof it; k: number } | null>(null);
  const a = ans && ans.it === it ? ans.k : null;
  const right = a != null && opts[a] === it.c, rule = RULES[it.r];
  const [before, ...rest] = it.s.split(it.c);
  return (
    <>
      <LevelBar />
      <div className="qhead"><span className="mute">問題 {pos + 1} / {L.length}</span></div>
      <div className="tcard">
        <p className="mute">{it.lv === 0 ? '音声を聞いて、聞こえたのはどれ？' : '音声を聞いて、空いているところに入る言葉は？'}</p>
        <div className="sent">{before}{a != null ? <span className="hl">{it.c}</span> : <span className="blank">____</span>}{rest.join(it.c)}</div>
        <div className="row"><Say text={it.s} label="ふつう" /><Say text={it.s} label="ゆっくり" slow /></div>
      </div>
      <div className="opts">
        {opts.map((o, k) => (
          <button key={o} className={'opt' + (a != null ? (o === it.c ? ' ok' : k === a ? ' ng' : '') : '')} disabled={a != null}
            onClick={() => { setAns({ it, k }); update(s => { void s; const d = st(); d.ls++; if (o === it.c) d.lo++; markDone(); }); }}>{o}</button>
        ))}
      </div>
      {a != null && (
        <>
          <div className={'fb ' + (right ? 'good' : 'bad')}>
            <b>{right ? '正解！' : `正解は「${it.c}」`}</b>
            <p>実際の聞こえ方：<span className="kana">{it.k}</span></p>
            <p><span className={'tag t-' + it.r}>{rule.t}</span> {it.n}</p>
            <div className="row"><Say text={it.s} label="もう一度聞く" /></div>
          </div>
          <button className="big" onClick={() => { update(s => { s.lp[s.lv] = ((s.lp[s.lv] ?? 0) + 1) % L.length; }); setAns(null); scrollTo(0, 0); }}>次の問題</button>
        </>
      )}
      <h2>聞き取りのコツ：音の変化</h2>
      <p className="mute">ネイティブは単語を1つずつ区切らず、つなげて話します。このパターンを知っておくと「知っている単語なのに聞き取れない」が減ります。例をタップすると音が出ます。</p>
      <div className="rules">
        {Object.entries(RULES).map(([k, r]) => (
          <details key={k} open={k === it.r && a != null}>
            <summary><span className={'tag t-' + k}>{r.t}</span>{r.s}</summary>
            <p>{r.d}</p>
            {r.ex.map(([e, kk]) => <button key={e} className="exb" onClick={() => say(e)}><SpkIcon /><span>{e}</span><em>{kk}</em></button>)}
          </details>
        ))}
      </div>
      <div className="note"><b>練習のしかた</b><br />1. ふつうの速さで聞く → 2. 答え合わせで「聞こえ方」を確認 → 3. 聞こえ方のまま自分でもまねして言う。自分で言える音は聞き取れるようになります。</div>
    </>
  );
}
