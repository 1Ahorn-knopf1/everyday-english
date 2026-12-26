import { useEffect, useRef, useState, type FormEvent } from 'react';
import { COURSES, LEVEL_ORDER, type Course } from '../data/vocab';
import { Chips, NeedKey, Say, SpkIcon, say, toast } from '../components/ui';
import { useFocus, SessionTop, Sheet, Done } from '../components/session';
import { useStore, update, st, markDone, aiConfig, hasAI } from '../lib/store';
import { addDays, nextCard, shuffle, today } from '../lib/util';
import { askJson, AIError } from '../lib/ai';
import { allCourses, cloze, courseOf, courseWords, dueWords, learned, options, plan, spelled, weakWords, type Step } from '../lib/words';
import type { Word } from '../lib/types';

// ---------- One session ----------
function Match({ ws, onDone }: { ws: Word[]; onDone: () => void }) {
  const [cells] = useState(() => [shuffle(ws).map(w => ({ id: w.id, t: w.w, en: true })), shuffle(ws).map(w => ({ id: w.id, t: w.m, en: false }))]);
  const [sel, setSel] = useState<{ id: string; en: boolean } | null>(null);
  const [ok, setOk] = useState<string[]>([]);
  const [bad, setBad] = useState('');
  const tap = (c: { id: string; t: string; en: boolean }) => {
    if (c.en) say(c.t);
    if (!sel || sel.en === c.en) { setSel(c); setBad(''); return; }
    if (sel.id === c.id) setOk([...ok, c.id]); else setBad(c.id + c.en);
    setSel(null);
  };
  return (
    <div className="qbox grow">
      <p className="ask">英語と意味のペアを見つけよう</p>
      <div className="pairs">{cells.map((col, k) => <div key={k}>{col.map(c => (
        <button key={c.id} className={'opt' + (ok.includes(c.id) ? ' ok' : bad === c.id + c.en ? ' ng' : sel?.id === c.id && sel.en === c.en ? ' sel' : '')} disabled={ok.includes(c.id)} onClick={() => tap(c)}>{c.t}</button>
      ))}</div>)}</div>
      <div className="grow" />
      <button className="big" disabled={ok.length < ws.length} onClick={onDone}>結果を見る</button>
    </div>
  );
}

const ASK = { mean: 'この単語の意味は？', ear: '聞こえた単語の意味は？', rev: '英語で何と言う？', cloze: '空いているところに入るのは？', spell: '英語で書いてみよう' };

function Session({ first, onExit, onAgain }: { first: Step[]; onExit: () => void; onAgain: () => void }) {
  useFocus(true);
  const [steps, setSteps] = useState(first);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [score, setScore] = useState({ ok: 0, ng: 0 });
  const missed = useRef(new Set<string>());
  const s = steps[i];
  useEffect(() => { if (s && (s.k === 'intro' || s.k === 'ear')) { const t = setTimeout(() => say(s.w.w), 250); return () => clearTimeout(t); } }, [s]);
  if (!s) return <Done ok={score.ok} ng={score.ng} onAgain={onAgain} onExit={onExit} note="まちがえた単語は明日、正解した単語は少しずつ間をあけてまた出ます。" />;
  const next = () => { setAns(null); setTyped(''); setI(i + 1); };
  const top = <SessionTop i={i} n={steps.length} onClose={onExit} />;

  if (s.k === 'match') return <>{top}<Match ws={s.ws} onDone={next} /></>;
  const { w } = s;
  if (s.k === 'intro') return (
    <>
      {top}
      <div className="qbox grow">
        <p className="ask">新しい単語</p>
        <div className="qcard">
          <div className="qw">{w.w}</div>
          <p className="wmean">{w.m}</p>
          <div className="ibtns"><button className="ibtn" onClick={() => say(w.w)} aria-label="単語を聞く"><SpkIcon /></button></div>
        </div>
        <div className="note" style={{ margin: 0 }}><div className="ex"><Say text={w.e} small /><span style={{ color: 'var(--ink)', fontSize: 17 }}>{w.e}</span></div></div>
        <div className="grow" />
        <button className="big" style={{ margin: 0 }} onClick={next}>覚える</button>
        <button className="pill" style={{ justifyContent: 'center' }} onClick={() => {
          // Already known: skip its questions and check again in a week.
          update(x => { x.cards[w.id] = { b: 3, d: addDays(today(), 7) }; markDone(); });
          setSteps(steps.filter((x, k) => k <= i || x.k === 'match' || x.w.id !== w.id)); next();
        }}>もう知っている（とばす）</button>
      </div>
    </>
  );

  const right = s.k === 'mean' || s.k === 'ear' ? w.m : w.w;
  const ok = ans != null && (s.k === 'spell' ? spelled(ans, w.w) : ans === right);
  const hole = s.k === 'cloze' ? cloze(w) : null;
  const answer = (a: string) => {
    if (ans != null) return;
    const good = s.k === 'spell' ? spelled(a, w.w) : a === right;
    setAns(a);
    setScore(x => ({ ok: x.ok + (good ? 1 : 0), ng: x.ng + (good ? 0 : 1) }));
    if (!good) {
      // Ask it again later in this session, once.
      if (!missed.current.has(w.id)) { const again = [...steps]; again.splice(steps[steps.length - 1].k === 'match' ? steps.length - 1 : steps.length, 0, { ...s, last: false }); setSteps(again); }
      missed.current.add(w.id);
    }
    update(x => {
      const d = st(); d.wq = (d.wq ?? 0) + 1;
      if (!good) x.miss[w.id] = (x.miss[w.id] ?? 0) + 1;
      if (s.last || !good) {
        if (good && !missed.current.has(w.id)) { if (x.cards[w.id]) d.rv++; else d.nw++; }
        x.cards[w.id] = nextCard(x.cards[w.id], good && !missed.current.has(w.id));
      }
      markDone();
    });
    if (s.k !== 'mean') say(w.w);
  };
  return (
    <>
      {top}
      <div className="qbox grow">
        <p className="ask">{ASK[s.k]}</p>
        <div className="qcard">
          {s.k === 'mean' || s.k === 'ear' ? (
            <><div className="qw">{s.k === 'mean' || ans != null ? w.w : '？'}</div>
              <div className="ibtns"><button className="ibtn" onClick={() => say(w.w)} aria-label="音を聞く"><SpkIcon /></button></div></>
          ) : hole ? (
            <><div className="sent">{hole[0]}{ans != null ? <span className="hl">{hole[1]}</span> : <span className="blank">____</span>}{hole[2]}</div><p className="mute" style={{ margin: 0 }}>{w.m}</p></>
          ) : <div className="qw" style={{ fontSize: 28 }}>{w.m}</div>}
          {s.k === 'spell' && <p className="mute" style={{ margin: 0 }}>ヒント：{w.w.split(' ').map(x => x[0] + ' _'.repeat(x.length - 1)).join('　')}</p>}
        </div>
        {s.k === 'spell' ? (
          <form className="own" onSubmit={(e: FormEvent) => { e.preventDefault(); if (typed.trim()) { (document.activeElement as HTMLElement | null)?.blur(); answer(typed); } }}>
            <input value={typed} onChange={e => setTyped(e.target.value)} disabled={ans != null} lang="en" autoFocus autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="英語を入力" aria-label="英語を入力" />
            <button disabled={!typed.trim() || ans != null}>答え合わせ</button>
          </form>
        ) : (
          <div className="opts">{s.opts.map(o => <button key={o} className={'opt' + (ans != null ? (o === right ? ' ok' : o === ans ? ' ng' : '') : '')} disabled={ans != null} onClick={() => answer(o)}>{o}</button>)}</div>
        )}
        {s.k === 'spell' && ans == null && <button className="link" onClick={() => answer('')}>わからない</button>}
      </div>
      {ans != null && (
        <Sheet ok={ok} title={ok ? '正解！' : `正解は「${right}」`} next={next}>
          <p><b>{w.w}</b>：{w.m}</p>
          <div className="ex"><Say text={w.e} small /><span style={{ color: 'var(--ink)' }}>{w.e}</span></div>
        </Sheet>
      )}
    </>
  );
}

// ---------- Level check ----------
function Placement({ onExit }: { onExit: () => void }) {
  useFocus(true);
  const [qs] = useState(() => LEVEL_ORDER.flatMap(id => { const ws = courseWords(courseOf(id)); return shuffle(ws).slice(0, 2).map(w => ({ id, w, opts: options(w, ws, false) })); }));
  const [i, setI] = useState(0);
  const [hits, setHits] = useState<Record<string, number>>({});
  const q = qs[i];
  if (!q) {
    // The first course where a word was missed is the right place to start.
    const best = courseOf(LEVEL_ORDER.find(id => (hits[id] ?? 0) < 2) ?? 'native');
    return (
      <div className="done-box">
        <div className="qcard"><p className="mute" style={{ margin: 0 }}>あなたにおすすめ</p><div className="qw">{best.n}</div><p>{Object.values(hits).reduce((a, b) => a + b, 0)} / {qs.length}問 正解</p></div>
        <button className="big" onClick={() => { update(s => { s.course = best.id; }); onExit(); }}>このコースにする</button>
        <button className="pill" onClick={onExit}>自分で選ぶ</button>
      </div>
    );
  }
  const go = (o: string | null) => { if (o === q.w.m) setHits(h => ({ ...h, [q.id]: (h[q.id] ?? 0) + 1 })); setI(i + 1); };
  return (
    <>
      <SessionTop i={i} n={qs.length} onClose={onExit} />
      <div className="qbox"><p className="ask">レベルチェック：意味は？</p>
        <div className="qcard"><div className="qw">{q.w.w}</div></div>
        <div className="opts">{q.opts.map(o => <button key={o} className="opt" onClick={() => go(o)}>{o}</button>)}</div>
        <button className="pill" style={{ justifyContent: 'center' }} onClick={() => go(null)}>わからない</button>
      </div>
    </>
  );
}

// ---------- Make a course with AI ----------
function Maker({ onMade }: { onMade: (id: string) => void }) {
  const { S } = useStore();
  const [theme, setTheme] = useState('');
  const [busy, setBusy] = useState(false);
  if (!hasAI()) return <NeedKey what="自分用コースを作るの" />;
  const make = async () => {
    const t = theme.trim().slice(0, 60); if (!t) return;
    setBusy(true);
    const lv = { easy: 'A1 to A2', normal: 'A2 to B1', hard: 'B1 to B2' }[S.wl];
    try {
      const r = await askJson<{ items?: Partial<Word>[] }>(aiConfig(), `Make a vocabulary list of 16 useful American English words and short phrases for a Japanese learner (CEFR ${lv}). Theme, written by the learner: "${t}". Pick what people really say in that situation, all different in meaning.
Return ONLY JSON: {"items":[{"w":"word or short phrase","m":"short Japanese meaning","e":"one natural example sentence of up to 10 words that contains the word exactly as written in w"}]}`);
      const seen = new Set<string>();
      const ws = (r.items ?? []).filter(x => x && typeof x.w === 'string' && typeof x.m === 'string' && typeof x.e === 'string' && x.w.trim() && x.m.trim() && !seen.has(x.w) && seen.add(x.w))
        .slice(0, 16).map(x => ({ id: `my:${t}:${x.w!.trim()}`, w: x.w!.trim().slice(0, 40), m: x.m!.trim().slice(0, 40), e: x.e!.trim().slice(0, 160) }));
      if (ws.length < 4) throw new AIError('other', '単語を作れませんでした。言い方を変えて試してください');
      const c: Course = { id: 'my:' + Date.now(), n: t, sub: `AIで作った${ws.length}語`, g: '自分用', tag: 'MY', color: '#ffe08a', units: [{ n: 'その1', words: ws.slice(0, 8) }, { n: 'その2', words: ws.slice(8) }].filter(u => u.words.length) };
      update(s => { s.custom = [...(s.custom ?? []), c]; s.course = c.id; });
      setTheme(''); onMade(c.id);
    } catch (e) { toast(e instanceof AIError ? e.message : '作れませんでした'); }
    setBusy(false);
  };
  return (
    <form className="own" onSubmit={e => { e.preventDefault(); void make(); }}>
      <input value={theme} onChange={e => setTheme(e.target.value)} placeholder="例：美容院で使う英語" aria-label="コースのテーマ" /><button disabled={busy || !theme.trim()}>{busy ? '作っています…' : 'コースを作る'}</button>
    </form>
  );
}

// ---------- Screens ----------
export default function Words() {
  const { S } = useStore();
  const [run, setRun] = useState<{ steps: Step[]; again: () => void; key: number } | null>(null);
  const [test, setTest] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [del, setDel] = useState(false);
  const n = S.qn || 10;

  const begin = (pick: () => Word[], pool: Word[]) => {
    const steps = plan(pick(), pool, n);
    if (!steps.length) { toast('今はここに出す単語がありません'); setRun(null); return; }
    setRun({ steps, key: Date.now(), again: () => begin(pick, pool) });
  };
  /** New words of the course first; when all are done, the ones due soonest. */
  const lesson = (ws: Word[]) => () => {
    const c = S.cards, fresh = ws.filter(w => !c[w.id]);
    return [...fresh, ...ws.filter(w => c[w.id]).sort((a, b) => c[a.id].d < c[b.id].d ? -1 : 1)];
  };
  const enter = (id: string | null) => { setOpen(id); setDel(false); scrollTo(0, 0); };

  if (test) return <Placement onExit={() => setTest(false)} />;
  if (run) return <Session key={run.key} first={run.steps} onExit={() => setRun(null)} onAgain={run.again} />;

  if (open) {
    const c = courseOf(open), all = courseWords(c);
    return (
      <>
        <button className="link" onClick={() => enter(null)}>← コース一覧</button>
        <div className="ctop" style={{ background: c.color }}><b>{c.n}</b><span>{c.tag}・{learned(all)} / {all.length}語</span></div>
        {c.units.map((u, k) => {
          const d = learned(u.words);
          return (
            <div key={u.n + k} className="startcard unit">
              <div className="uh"><div><b>{k + 1}. {u.n}</b><span className="mute small">{d} / {u.words.length}語</span></div>
                <button className="btn pri" onClick={() => { update(s => { s.course = c.id; }); begin(lesson(u.words), all); }}>{d === 0 ? 'はじめる' : d < u.words.length ? '続ける' : 'もう一度'}</button></div>
              <div className="bar"><i style={{ width: (d / u.words.length) * 100 + '%' }} /></div>
              <details><summary>単語を見る</summary>{u.words.map(w => <button key={w.id} className="exb" onClick={() => say(w.w)}><SpkIcon /><span><b>{w.w}</b>　{w.m}<br /><small className="mute">{w.e}</small></span></button>)}</details>
            </div>
          );
        })}
        {c.g === '自分用' && <button className="link" onClick={() => { if (!del) { setDel(true); return; } update(s => { s.custom = s.custom.filter(x => x.id !== c.id); if (s.course === c.id) s.course = 'start'; }); enter(null); }}>{del ? 'もう一度押すと、このコースを消します' : 'このコースを消す'}</button>}
      </>
    );
  }

  const cur = courseOf(S.course), words = courseWords(cur), due = dueWords(), weak = weakWords();
  const at = cur.units.find(u => u.words.some(w => !S.cards[w.id])) ?? cur.units[0];
  const everything = COURSES.flatMap(courseWords);
  return (
    <>
      <div className="startcard" style={{ marginTop: 0 }}>
        <span className="mute small">いまのコース</span>
        <div className="uh"><div><b style={{ fontSize: 20 }}>{cur.n}</b><span className="mute small">{at.n}・{learned(words)} / {words.length}語</span></div></div>
        <div className="bar"><i style={{ width: (learned(words) / words.length) * 100 + '%' }} /></div>
        <button className="big" onClick={() => begin(lesson(at.words), words)}>つづきを始める（{n}問）</button>
      </div>
      <div className="two">
        <button className="opt" disabled={!due.length} onClick={() => begin(dueWords, everything)}>今日の復習<br /><small className="mute">{due.length}語</small></button>
        <button className="opt" disabled={!weak.length} onClick={() => begin(weakWords, everything)}>苦手な単語<br /><small className="mute">{weak.length}語</small></button>
      </div>
      <p className="sub">むずかしさ</p>
      <Chips opts={[['easy', 'やさしい'], ['normal', 'ふつう'], ['hard', 'むずかしい']]} cur={S.wl} set={v => update(s => { s.wl = v; })} />
      <p className="mute small" style={{ margin: '2px 0 0' }}>{{ easy: '選ぶ問題が中心です。', normal: '覚えるほど、選ぶ → 穴うめ → 書く問題に変わります。', hard: '最初から穴うめや、つづりを書く問題が出ます。' }[S.wl]}</p>
      <button className="big alt" onClick={() => setTest(true)}>レベルチェックでコースを決める（12問）</button>
      {[...new Set(allCourses().map(c => c.g))].map(g => (
        <div key={g}><h2>{g}</h2>
          <div className="courses">{allCourses().filter(c => c.g === g).map(c => { const ws = courseWords(c); return (
            <button key={c.id} className={c.id === cur.id ? 'cur' : ''} onClick={() => enter(c.id)}>
              <span className="ctag" style={{ background: c.color }}>{c.tag}</span><b>{c.n}</b><small className="mute">{c.sub}</small>
              <span className="bar"><i style={{ width: (learned(ws) / ws.length) * 100 + '%' }} /></span><small>{learned(ws)} / {ws.length}語</small>
            </button>); })}</div>
        </div>
      ))}
      <h2>自分用のコースを作る</h2>
      <p className="mute small" style={{ marginTop: 0 }}>使いたい場面を書くと、AIが16語のコースを作ります。</p>
      <Maker onMade={enter} />
    </>
  );
}
