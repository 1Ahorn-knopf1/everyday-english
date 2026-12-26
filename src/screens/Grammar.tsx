import { useMemo, useState } from 'react';
import { GRAMMAR_ALL } from '../data/pools';
import { LEVELS } from '../data/content';
import { LevelBar, Say, say, toast } from '../components/ui';
import { useFocus, SessionTop, Sheet, Done, pickFresh, markSeen } from '../components/session';
import { useStore, update, st, markDone, aiConfig, hasAI } from '../lib/store';
import { shuffle } from '../lib/util';
import { askJson, AIError } from '../lib/ai';
import type { GrammarItem } from '../lib/types';

// Extra questions the AI made this session, per level.
const extra: Record<number, GrammarItem[]> = {};
const key = (x: GrammarItem) => 'G:' + x.en;

function split(en: string) {
  const m = en.match(/^(.*?)([.?!])?$/)!;
  const ws = m[1].split(/\s+/).map((w, i) => i === 0 && !/^I('|$)/.test(w) ? w.charAt(0).toLowerCase() + w.slice(1) : w);
  return { ws, end: m[2] ?? '.' };
}

function Question({ it, onResult }: { it: GrammarItem; onResult: (ok: boolean) => void }) {
  const { ws, end } = useMemo(() => split(it.en), [it]);
  const chips = useMemo(() => {
    let o = shuffle(ws.map((_, i) => i));
    for (let k = 0; k < 5 && ws.length > 1 && o.every((v, i) => v === i); k++) o = shuffle(o);
    return o;
  }, [ws]);
  const [pick, setPick] = useState<number[]>([]);
  const [done, setDone] = useState<null | boolean>(null);
  const check = () => {
    const ok = pick.map(i => ws[i].toLowerCase()).join(' ') === ws.map(w => w.toLowerCase()).join(' ');
    setDone(ok);
    if (ok) say(it.en);
  };
  return (
    <>
      <div className="qbox grow">
        <p className="ask">英語の順番に並べよう</p>
        <div className="tcard">
          <div className="sent gja">{it.ja}</div>
          <div className={'gans' + (done == null ? '' : done ? ' ok' : ' ng')} aria-live="polite">
            {pick.length ? <>{pick.map((i, k) => <button key={k} className="chip gw on" disabled={done != null} onClick={() => setPick(p => p.filter((_, j) => j !== k))}>{ws[i]}</button>)}<span className="gend">{end}</span></>
              : <span className="mute small">下の単語をタップ</span>}
          </div>
        </div>
        <div className="gpool">
          {chips.map(i => pick.includes(i)
            ? <span key={i} className="chip gw ghost">{ws[i]}</span>
            : <button key={i} className="chip gw" disabled={done != null} onClick={() => setPick(p => [...p, i])}>{ws[i]}</button>)}
        </div>
      </div>
      {done == null && (
        <div className="row" style={{ marginTop: 8 }}>
          <button className="pill" disabled={!pick.length} onClick={() => setPick([])}>やり直す</button>
          <button className="big" style={{ flex: 2, margin: 0 }} disabled={pick.length !== ws.length} onClick={check}>答え合わせ</button>
        </div>
      )}
      {done != null && (
        <Sheet ok={done} title={done ? '正解！' : 'おしい！ 正しい語順は'} next={() => onResult(done)}>
          <div className="ex"><Say text={it.en} small /><b style={{ fontSize: 18, color: 'var(--ink)' }}>{it.en}</b></div>
          <p>{it.pt}</p>
        </Sheet>
      )}
    </>
  );
}

function Session({ items, onExit, onAgain }: { items: GrammarItem[]; onExit: () => void; onAgain: () => void }) {
  useFocus(true);
  const [i, setI] = useState(0);
  const [score, setScore] = useState({ ok: 0, ng: 0 });
  const it = items[i];
  if (!it) return <Done ok={score.ok} ng={score.ng} onAgain={onAgain} onExit={onExit} />;
  return (
    <>
      <SessionTop i={i} n={items.length} onClose={onExit} />
      <Question key={i} it={it} onResult={ok => {
        markSeen(key(it));
        update(() => { const d = st(); d.gr = (d.gr ?? 0) + 1; if (ok) d.go = (d.go ?? 0) + 1; markDone(); });
        setScore(s => ({ ok: s.ok + (ok ? 1 : 0), ng: s.ng + (ok ? 0 : 1) }));
        setI(i + 1);
      }} />
    </>
  );
}

export default function Grammar() {
  const { S } = useStore();
  const [items, setItems] = useState<GrammarItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const pool = [...GRAMMAR_ALL.filter(x => x.lv === S.lv), ...(extra[S.lv] ?? [])];
  const start = () => setItems(pickFresh(pool, key, S.qn || 10));
  const more = async () => {
    setLoading(true);
    const lv = S.lv, have = pool.map(x => x.en).join(' / ');
    const prompt = `Create 10 new English word-order (sentence reordering) practice questions for a Japanese learner at CEFR level ${LEVELS[lv].c}${lv === 0 ? ' (absolute beginner: 3 to 5 words, very basic words, present tense)' : ''}. Use everyday, useful sentences of 3 to ${[5, 8, 10, 12, 14][lv]} words in American English. Each must have only one natural correct word order. Do not repeat these: ${have}
Return ONLY JSON: {"items":[{"ja":"natural Japanese meaning","en":"the English sentence with final punctuation","pt":"one short grammar point in Japanese explaining the word order (under 60 characters)"}]}`;
    try {
      const r = await askJson<{ items: Partial<GrammarItem>[] }>(aiConfig(), prompt);
      const its = (r.items ?? []).filter(x => typeof x.en === 'string' && typeof x.ja === 'string' && x.en.split(/\s+/).length >= 2)
        .slice(0, 10).map(x => ({ lv, ja: String(x.ja), en: String(x.en).trim(), pt: String(x.pt ?? '') }));
      if (its.length) { (extra[lv] ??= []).push(...its); toast(its.length + '問追加しました'); } else toast('問題を作れませんでした');
    } catch (e) { toast(e instanceof AIError ? e.message : '問題を作れませんでした'); }
    setLoading(false);
  };
  if (items) return <Session key={items.map(key).join('|')} items={items} onExit={() => setItems(null)} onAgain={start} />;
  const seenN = pool.filter(x => (S.seen?.[key(x)] ?? 0) > 0).length;
  return (
    <>
      <LevelBar />
      <div className="startcard">
        <b>並べかえ問題（{Math.min(S.qn || 10, pool.length)}問）</b>
        <p className="mute small" style={{ margin: '4px 0 0' }}>このレベルは全{pool.length}問（{seenN}問に挑戦済み）。まだ出ていない問題から順に出ます。</p>
        <button className="big" onClick={start}>スタート</button>
      </div>
      {hasAI() && <button className="big alt" disabled={loading} onClick={more}>{loading ? 'AIが問題を作っています…' : 'このレベルの問題をAIで10問ふやす'}</button>}
    </>
  );
}
