import { useState } from 'react';
import { WORDS } from '../data/content';
import { Say, SpkIcon, say } from '../components/ui';
import { useFocus, SessionTop, Sheet, Done } from '../components/session';
import { useStore, update, st, markDone } from '../lib/store';
import { nextCard, shuffle, today } from '../lib/util';
import { WMAP, todays, pending, dueIds } from '../lib/words';

interface Quiz { q: string[]; i: number; ans: number | null; retry: Set<string>; ok: number; ng: number; opts: string[]; listen: boolean }

function prep(Q: Quiz, types: { mean?: boolean; ear?: boolean }): Quiz {
  if (Q.i >= Q.q.length) return Q;
  const x = WMAP[Q.q[Q.i]];
  const opts = shuffle([x.m, ...shuffle(WORDS.filter(w => w.m !== x.m)).slice(0, 3).map(w => w.m)]);
  const listen = types.mean === false ? true : types.ear === false ? false : Q.i % 2 === 1;
  if (listen) setTimeout(() => say(x.w), 250);
  return { ...Q, opts, listen, ans: null };
}

export default function Words() {
  const { S } = useStore();
  const [Q, setQ] = useState<Quiz | null>(null);
  useFocus(!!Q);
  const ids = todays(), due = dueIds(), n = new Set([...pending(), ...due]).size;

  const start = () => {
    update(s => { const d = today(); if (!s.intro[d]) s.intro[d] = todays(); });
    const q = shuffle([...new Set([...pending(), ...dueIds()])]).slice(0, S.qn || 10);
    setQ(prep({ q, i: 0, ans: null, retry: new Set(), ok: 0, ng: 0, opts: [], listen: false }, S.types));
  };

  if (Q) {
    if (Q.i >= Q.q.length) return <Done ok={Q.ok} ng={Q.ng} onAgain={() => { setQ(null); setTimeout(start, 0); }} onExit={() => setQ(null)} note="まちがえた単語は明日また出てきます。" />;
    const x = WMAP[Q.q[Q.i]], a = Q.ans, right = a != null && Q.opts[a] === x.m;
    const answer = (k: number) => {
      if (Q.ans != null) return;
      const ok = Q.opts[k] === x.m;
      const q = { ...Q, ans: k, ok: Q.ok + (ok ? 1 : 0), ng: Q.ng + (ok ? 0 : 1), q: [...Q.q] };
      update(s => {
        const c = s.cards[x.id], d = st();
        s.cards[x.id] = nextCard(c, ok);
        if (ok) { if (c) d.rv++; else d.nw++; }
        markDone();
      });
      if (!ok && !Q.retry.has(x.id)) { q.retry = new Set(Q.retry).add(x.id); q.q.push(x.id); }
      setQ(q);
      if (Q.listen) say(x.w);
    };
    return (
      <>
        <SessionTop i={Q.i} n={Q.q.length} onClose={() => setQ(null)} />
        <div className="qbox">
          <p className="ask">{Q.listen ? '聞こえた単語の意味は？' : 'この単語の意味は？'}</p>
          <div className="qcard">
            <div className="qw">{!Q.listen || a != null ? x.w : '？'}</div>
            <div className="ibtns"><button className="ibtn" onClick={() => say(x.w)} aria-label="音を聞く"><SpkIcon /></button></div>
          </div>
          <div className="opts">
            {Q.opts.map((o, k) => (
              <button key={k} className={'opt' + (a != null ? (o === x.m ? ' ok' : k === a ? ' ng' : '') : '')} disabled={a != null} onClick={() => answer(k)}>{o}</button>
            ))}
          </div>
        </div>
        {a != null && (
          <Sheet ok={right} title={right ? '正解！' : `正解は「${x.m}」`} next={() => setQ(prep({ ...Q, i: Q.i + 1 }, S.types))} nextLabel={Q.i + 1 < Q.q.length ? '次へ' : '結果を見る'}>
            <div className="ex"><Say text={x.e} small /><span style={{ color: 'var(--ink)' }}>{x.e}</span></div>
          </Sheet>
        )}
      </>
    );
  }

  return (
    <>
      <section className="sum">
        <div><b>{ids.filter(i => S.cards[i]).length}<small> / {ids.length}</small></b><span>今日の新しい単語</span></div>
        <div><b>{due.length}</b><span>今日の復習</span></div>
      </section>
      <button className="big" disabled={!n} onClick={start}>{n ? `クイズで覚える（${Math.min(n, S.qn || 10)}問）` : '今日の分は完了。また明日！'}</button>
      <h2>今日の{ids.length}語</h2>
      <p className="mute">スピーカーを押して音を聞き、例文ごと声に出してからクイズへ。</p>
      <ul className="wl">
        {ids.map(i => {
          const x = WMAP[i];
          return (
            <li key={i}>
              <div className="wt"><button className="spk" onClick={() => say(x.w)} aria-label={`${x.w}を聞く`}><SpkIcon /></button><b>{x.w}</b>{S.cards[i] && <i className="done">チェック済み</i>}</div>
              <div className="wm">{x.m}</div>
              <div className="ex"><Say text={x.e} small /><span>{x.e}</span></div>
            </li>
          );
        })}
      </ul>
      <p className="mute small">全{WORDS.length}語のうち {Object.keys(S.cards).length}語に挑戦済み。まちがえた単語は翌日、正解した単語は1日→3日→1週間→2週間→1か月後にまた出てきます。</p>
    </>
  );
}
