import { useMemo, useState } from 'react';
import { GRAMMAR } from '../data/content';
import { LevelBar, Say, say, toast } from '../components/ui';
import { useStore, update, st, markDone, aiConfig, hasAI } from '../lib/store';
import { shuffle } from '../lib/util';
import { askJson, AIError } from '../lib/ai';
import { LEVELS } from '../data/content';
import type { GrammarItem } from '../lib/types';

// Extra questions Claude/Gemini made this session, per level.
const extra: Record<number, GrammarItem[]> = {};

function split(en: string) {
  const m = en.match(/^(.*?)([.?!])?$/)!;
  const ws = m[1].split(/\s+/).map((w, i) => i === 0 && !/^I('|$)/.test(w) ? w.charAt(0).toLowerCase() + w.slice(1) : w);
  return { ws, end: m[2] ?? '.' };
}

export default function Grammar() {
  const { S } = useStore();
  const [, force] = useState(0);
  const L = [...GRAMMAR.filter(x => x.lv === S.lv), ...(extra[S.lv] ?? [])];
  const pos = (S.gp[S.lv] ?? 0) % L.length, it = L[pos];
  const { ws, end } = useMemo(() => split(it.en), [it]);
  const chips = useMemo(() => {
    let o = shuffle(ws.map((_, i) => i));
    for (let k = 0; k < 5 && ws.length > 1 && o.every((v, i) => v === i); k++) o = shuffle(o);
    return o;
  }, [ws]);
  const [pick, setPick] = useState<number[]>([]);
  const [done, setDone] = useState<null | 'ok' | 'ng'>(null);
  const [loading, setLoading] = useState(false);
  const reset = () => { setPick([]); setDone(null); };

  const check = () => {
    const ok = pick.map(i => ws[i].toLowerCase()).join(' ') === ws.map(w => w.toLowerCase()).join(' ');
    setDone(ok ? 'ok' : 'ng');
    update(() => { const d = st(); d.gr = (d.gr ?? 0) + 1; if (ok) d.go = (d.go ?? 0) + 1; markDone(); });
    if (ok) say(it.en);
  };
  const more = async () => {
    setLoading(true);
    const lv = S.lv, have = L.map(x => x.en).join(' / ');
    const prompt = `Create 5 new English word-order (sentence reordering) practice questions for a Japanese learner at CEFR level ${LEVELS[lv].c}${lv === 0 ? ' (absolute beginner: 3 to 5 words, very basic words, present tense)' : ''}. Use everyday, useful sentences of 3 to ${[5, 8, 10, 12, 14][lv]} words in American English. Each must have only one natural correct word order. Do not repeat these: ${have}
Return ONLY JSON: {"items":[{"ja":"natural Japanese meaning","en":"the English sentence with final punctuation","pt":"one short grammar point in Japanese explaining the word order (under 60 characters)"}]}`;
    try {
      const r = await askJson<{ items: Partial<GrammarItem>[] }>(aiConfig(), prompt);
      const its = (r.items ?? []).filter(x => typeof x.en === 'string' && typeof x.ja === 'string' && x.en.split(/\s+/).length >= 2)
        .slice(0, 5).map(x => ({ lv, ja: String(x.ja), en: String(x.en).trim(), pt: String(x.pt ?? '') }));
      if (its.length) { (extra[lv] ??= []).push(...its); update(s => { s.gp[lv] = L.length; }); reset(); toast(its.length + '問追加しました'); }
      else toast('問題を作れませんでした');
    } catch (e) { toast(e instanceof AIError ? e.message : '問題を作れませんでした'); }
    setLoading(false); force(x => x + 1);
  };

  return (
    <>
      <LevelBar />
      <div className="qhead"><span className="mute">並べかえ問題 {pos + 1} / {L.length}</span></div>
      <div className="tcard">
        <p className="mute">日本語に合うように、英単語を正しい順番に並べよう</p>
        <div className="sent gja">{it.ja}</div>
        <div className={'gans' + (done ? (done === 'ok' ? ' ok' : ' ng') : '')} aria-live="polite">
          {pick.length ? <>{pick.map((i, k) => <button key={k} className="chip gw on" disabled={!!done} onClick={() => setPick(p => p.filter((_, j) => j !== k))}>{ws[i]}</button>)}<span className="gend">{end}</span></>
            : <span className="mute small">下の単語をタップして並べます</span>}
        </div>
      </div>
      <div className="gpool">
        {chips.map(i => pick.includes(i)
          ? <span key={i} className="chip gw ghost">{ws[i]}</span>
          : <button key={i} className="chip gw" disabled={!!done} onClick={() => setPick(p => [...p, i])}>{ws[i]}</button>)}
      </div>
      {done ? (
        <>
          <div className={'fb ' + (done === 'ok' ? 'good' : 'bad')}>
            <b>{done === 'ok' ? '正解！' : 'おしい！ 正しい語順はこちら'}</b>
            <div className="ex"><Say text={it.en} small /><span className="gen">{it.en}</span></div>
            <p>{it.pt}</p>
          </div>
          <button className="big" onClick={() => { update(s => { s.gp[s.lv] = ((s.gp[s.lv] ?? 0) + 1) % L.length; }); reset(); scrollTo(0, 0); }}>次の問題</button>
          {done === 'ng' && <button className="pill" onClick={reset}>もう一度挑戦</button>}
        </>
      ) : (
        <div className="row">
          <button className="pill" disabled={!pick.length} onClick={() => setPick([])}>やり直す</button>
          <button className="pill" disabled={pick.length !== ws.length} onClick={check}>答え合わせ</button>
        </div>
      )}
      {hasAI() && <button className="big alt" disabled={loading} onClick={more}>{loading ? 'AIが問題を作っています…' : 'このレベルの問題をAIにもっと作ってもらう'}</button>}
      <p className="mute small">このレベルは全{L.length}問。答えたら英文の音声を聞いて、声に出して読むとさらに身につきます。</p>
    </>
  );
}
