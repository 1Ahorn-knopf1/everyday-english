import { useEffect, useMemo, useState } from 'react';
import { RULES } from '../data/content';
import { LISTEN_ALL } from '../data/pools';
import { LevelBar, SpkIcon, say } from '../components/ui';
import { useFocus, SessionTop, Sheet, Done, pickFresh, markSeen } from '../components/session';
import { useStore, update, st, markDone } from '../lib/store';
import { shuffle } from '../lib/util';
import type { ListenItem } from '../lib/types';

const key = (x: ListenItem) => 'L:' + x.s;

function Session({ items, onExit, onAgain }: { items: ListenItem[]; onExit: () => void; onAgain: () => void }) {
  useFocus(true);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<number | null>(null);
  const [score, setScore] = useState({ ok: 0, ng: 0 });
  const it = items[i];
  const opts = useMemo(() => (it ? shuffle(it.o) : []), [it]);
  useEffect(() => { if (it) { const t = setTimeout(() => say(it.s), 300); return () => clearTimeout(t); } }, [it]);
  if (!it) return <Done ok={score.ok} ng={score.ng} onAgain={onAgain} onExit={onExit} />;

  const right = ans != null && opts[ans] === it.c, rule = RULES[it.r];
  const [before, ...rest] = it.s.split(it.c);
  const pick = (k: number) => {
    if (ans != null) return;
    const ok = opts[k] === it.c;
    setAns(k); setScore(s => ({ ok: s.ok + (ok ? 1 : 0), ng: s.ng + (ok ? 0 : 1) }));
    markSeen(key(it));
    update(() => { const d = st(); d.ls++; if (ok) d.lo++; markDone(); });
  };
  return (
    <>
      <SessionTop i={i} n={items.length} onClose={onExit} />
      <div className="qbox">
        <p className="ask">{it.lv === 0 ? '聞こえたのはどれ？' : '空いているところに入る言葉は？'}</p>
        <div className="tcard">
          {ans == null && !before.trim() && !/[a-z]/i.test(rest.join(it.c))
            ? <div className="qw" aria-label="何と言っているか聞いてみよう">？</div>
            : <div className="sent">{before}{ans != null ? <span className="hl">{it.c}</span> : <span className="blank">____</span>}{rest.join(it.c)}</div>}
          <div className="ibtns">
            <button className="ibtn" onClick={() => say(it.s)} aria-label="ふつうの速さで聞く"><SpkIcon /></button>
            <button className="ibtn slow" onClick={() => say(it.s, true)} aria-label="ゆっくり聞く"><span style={{ fontWeight: 800, fontSize: 13 }}>ゆっくり</span></button>
          </div>
        </div>
        <div className="opts">
          {opts.map((o, k) => (
            <button key={o} className={'opt' + (ans != null ? (o === it.c ? ' ok' : k === ans ? ' ng' : '') : '')} disabled={ans != null} onClick={() => pick(k)}>{o}</button>
          ))}
        </div>
      </div>
      {ans != null && (
        <Sheet ok={right} title={right ? '正解！' : `正解は「${it.c}」`} next={() => { setAns(null); setI(i + 1); }} nextLabel={i + 1 < items.length ? '次へ' : '結果を見る'}>
          <p>聞こえ方：<span className="kana">{it.k}</span>　<button className="link" onClick={() => say(it.s)}>もう一度聞く</button></p>
          <p><span className={'tag t-' + it.r}>{rule.t}</span> {it.n}</p>
        </Sheet>
      )}
    </>
  );
}

export default function Listening() {
  const { S } = useStore();
  const pool = LISTEN_ALL.filter(x => x.lv === S.lv);
  const [items, setItems] = useState<ListenItem[] | null>(null);
  const start = () => setItems(pickFresh(pool, key, S.qn || 10));
  if (items) return <Session key={items.map(key).join('|')} items={items} onExit={() => setItems(null)} onAgain={start} />;
  const seenN = pool.filter(x => (S.seen?.[key(x)] ?? 0) > 0).length;
  return (
    <>
      <LevelBar />
      <div className="startcard">
        <b>リスニング（{Math.min(S.qn || 10, pool.length)}問）</b>
        <p className="mute small" style={{ margin: '4px 0 0' }}>このレベルは全{pool.length}問（{seenN}問に挑戦済み）。まだ出ていない問題から順に出ます。</p>
        <button className="big" onClick={start}>スタート</button>
      </div>
      <h2>聞き取りのコツ：音の変化</h2>
      <p className="mute">ネイティブは単語を1つずつ区切らず、つなげて話します。例をタップすると音が出ます。</p>
      <div className="rules">
        {Object.entries(RULES).map(([k, r]) => (
          <details key={k}>
            <summary><span className={'tag t-' + k}>{r.t}</span>{r.s}</summary>
            <p>{r.d}</p>
            {r.ex.map(([e, kk]) => <button key={e} className="exb" onClick={() => say(e)}><SpkIcon /><span>{e}</span><em>{kk}</em></button>)}
          </details>
        ))}
      </div>
    </>
  );
}
