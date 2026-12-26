import { useEffect, useRef, useState } from 'react';
import { TIPS } from '../data/content';
import { SPEAK_ALL } from '../data/pools';
import { LevelBar, MicIcon, Say, SamFace, StopIcon } from '../components/ui';
import { useFocus, SessionTop, Sheet, Done, pickFresh, markSeen } from '../components/session';
import { useStore, update, st, markDone, aiConfig, hasAI } from '../lib/store';
import { judge, type Judged } from '../lib/score';
import { canListen, listen, MicError, type Listening } from '../lib/speech';
import { ask, AIError } from '../lib/ai';
import type { SpeakItem } from '../lib/types';

type Result = Judged & { heard: string; coach: string; busy: boolean };
const key = (x: SpeakItem) => 'S:' + x.t;
const PER = 5;

function localCoach(r: Result): string {
  if (!r.misses.length) return 'ちゃんと全部伝わっています！ ネイティブにもこのまま通じますよ。次は、単語どうしをつなげて、少し速めに読んでみましょう。';
  const t = r.misses[0], more = r.misses.length > 1 ? `ほかに ${r.misses.slice(1).map(x => x.w).join('、')} も聞き取られませんでした。` : '';
  return (t.h ? `「${t.w}」が「${t.h}」に聞こえたようです。` : `「${t.w}」が聞き取られませんでした。`) + TIPS[t.k] + more + 'お手本を聞いてから、もう一度どうぞ。';
}

function Reading({ it, hide, onNext, last }: { it: SpeakItem; hide: boolean; onNext: (score: number) => void; last: boolean }) {
  const [peek, setPeek] = useState(false);
  const [R, setR] = useState<Result | null>(null);
  const [live, setLive] = useState('');
  const [rec, setRec] = useState(false);
  const L = useRef<Listening | null>(null);
  useEffect(() => () => L.current?.cancel(), []);

  const evaluate = async (alts: string[]) => {
    if (!alts.length || !alts[0].trim()) { setLive('声が聞こえませんでした。もう一度マイクを押して読んでください'); return; }
    setLive('');
    const j = judge(it.t, alts);
    const r: Result = { ...j, coach: '', busy: hasAI() };
    setR(r);
    update(() => { const d = st(); d.sp++; d.ss += j.score; markDone(); });
    if (!hasAI()) { setR({ ...r, coach: localCoach(r), busy: false }); return; }
    const prompt = `あなたは日本人の英語学習者に寄りそう、やさしくて正直な発音コーチです。学習者がスマホに向かって英文を読み、音声認識がそれを文字にしました。ネイティブ（アメリカ英語）の耳にどう聞こえたかの目安として使ってください。
目標の英文: "${it.t}"
音声認識が聞き取った英語: "${j.heard}"
一致した単語の割合: ${j.score}%
練習テーマ: ${it.f}

次のように、話しかけるような自然な日本語で、短く答えてください（2〜4文、箇条書きや見出しや記号の装飾は使わない）:
- まず正直に結果を伝える。全部伝わったなら素直にほめる。ずれた単語があれば「◯◯が△△に聞こえました」と具体的に言う。
- ずれの原因になりやすい日本人のくせを1つにしぼり、舌・唇・息・音の長さなど、すぐ試せる直し方を1つだけ伝える。
英単語は英語のまま書いてよい。`;
    try {
      const text = await ask(aiConfig(), [{ role: 'user', content: prompt }], { maxTokens: 400, onText: t => setR(p => p ? { ...p, coach: t } : p) });
      setR(p => p ? { ...p, coach: text || localCoach(r), busy: false } : p);
    } catch (e) {
      setR(p => p ? { ...p, coach: localCoach(r) + (e instanceof AIError && e.code === 'rate' ? `（${e.message}）` : ''), busy: false } : p);
    }
  };

  const mic = async () => {
    if (rec) { L.current?.stop(); return; }
    setR(null); setLive(''); setRec(true);
    const l = listen({ lang: 'en-US', silenceMs: 1800, maxWaitMs: 15000, onPartial: setLive });
    L.current = l;
    try { const alts = await l.done; setRec(false); await evaluate(alts); }
    catch (e) { setRec(false); setLive(e instanceof MicError && e.code === 'not_allowed' ? 'マイクが許可されていません。ブラウザの設定でこのサイトのマイクを許可してください' : 'マイクを開始できませんでした'); }
  };
  const hidden = hide && !R && !peek;
  return (
    <>
      <div className="qbox grow">
        <p className="ask">英文を声に出して読もう <span className="tag">{it.f}</span></p>
        <div className="tcard">
          {hidden
            ? <><p className="target hid">？？？</p><button className="link" onClick={() => setPeek(true)}>文字を見る</button></>
            : <p className="target" style={{ margin: '4px 0 10px' }}>{R ? R.al.map((x, i) => <span key={i}><span className={'w ' + (x.ok ? 'ok' : 'ng')}>{x.w}</span> </span>) : it.t}</p>}
          <div className="row"><Say text={it.t} label="お手本" /><Say text={it.t} label="ゆっくり" slow /></div>
        </div>
        <p className="mute small" style={{ margin: 0 }}>{it.tip}</p>
        <div className="micwrap">
          <button className={'mic' + (rec ? ' rec' : '')} onClick={mic} disabled={!canListen} aria-label={rec ? '止める' : '読み上げる'}>{rec ? <StopIcon /> : <MicIcon />}</button>
          <p className="mstat">{!canListen ? 'このブラウザでは音声認識が使えません。AndroidのChromeで開いてください' : rec ? '聞いています… 読み終わったら少し待つと判定します' : 'マイクを押して読む'}</p>
          <p className="live">{live}</p>
        </div>
      </div>
      {R && (
        <Sheet ok={R.score >= 70} title={`${R.score}点　${R.score === 100 ? '全部伝わりました' : R.score >= 70 ? 'ほぼ伝わりました' : R.score >= 40 ? '一部だけ伝わりました' : 'まだ伝わりにくいです'}`} next={() => onNext(R.score)} nextLabel={last ? '結果を見る' : '次の文へ'}>
          <p className="mute small">聞こえた英語：「{R.heard}」</p>
          <div className="msg a" style={{ marginTop: 8 }}><SamFace size={32} /><div className="bub" style={{ maxWidth: 'none', flex: 1, paddingRight: 14 }}><p className="ctext">{R.coach || <span className="mute">考え中…</span>}</p></div></div>
          <button className="pill" style={{ marginTop: 10 }} onClick={mic}><MicIcon />もう一度読む</button>
        </Sheet>
      )}
    </>
  );
}

function Session({ items, hide, onExit, onAgain }: { items: SpeakItem[]; hide: boolean; onExit: () => void; onAgain: () => void }) {
  useFocus(true);
  const [i, setI] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const it = items[i];
  if (!it) {
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    return <Done ok={scores.filter(s => s >= 70).length} ng={scores.filter(s => s < 70).length} onAgain={onAgain} onExit={onExit} note={`平均 ${avg}点（70点以上を正解として数えています）`} />;
  }
  return (
    <>
      <SessionTop i={i} n={items.length} onClose={onExit} />
      <Reading key={i} it={it} hide={hide} last={i + 1 >= items.length} onNext={sc => { markSeen(key(it)); setScores(s => [...s, sc]); setI(i + 1); }} />
    </>
  );
}

export default function Speaking() {
  const { S } = useStore();
  const pool = SPEAK_ALL.filter(x => x.lv === S.lv);
  const [items, setItems] = useState<SpeakItem[] | null>(null);
  const start = () => setItems(pickFresh(pool, key, PER));
  if (items) return <Session key={items.map(key).join('|')} items={items} hide={S.shadow} onExit={() => setItems(null)} onAgain={start} />;
  return (
    <>
      <LevelBar />
      <div className="startcard">
        <b>発音（{Math.min(PER, pool.length)}文）</b>
        <p className="mute small" style={{ margin: '4px 0 0' }}>このレベルは全{pool.length}文。読み終わって少し黙ると、自動で判定とアドバイスが出ます。</p>
        <button className={'chip' + (S.shadow ? ' on' : '')} aria-pressed={S.shadow} onClick={() => update(s => { s.shadow = !s.shadow; })} style={{ marginTop: 8 }}>シャドーイング（文字を隠して、聞いてまねする）：{S.shadow ? 'オン' : 'オフ'}</button>
        <button className="big" onClick={start}>スタート</button>
      </div>
      <h2>自分の文で練習</h2>
      <form className="own" onSubmit={e => { e.preventDefault(); const v = (new FormData(e.currentTarget).get('own') as string).trim(); if (/[a-z]/i.test(v)) setItems([{ lv: S.lv, t: v.slice(0, 200), f: '自分の文', tip: '強く言う単語（名詞・動詞・形容詞）と、弱く流す単語（a, the, to など）を意識して読みましょう。' }]); }}>
        <input name="own" placeholder="例：Where is the station?" autoComplete="off" aria-label="練習したい英文" /><button>この文で練習</button>
      </form>
      <p className="mute small">判定のしくみ：スマホの音声認識が、あなたの英語をどの単語として聞き取ったかで採点します（いくつかの聞き取り候補のうち、いちばん近いもので採点）。ネイティブに伝わるかの目安です。{!hasAI() && ' 設定でAIのキーを入れると、AIのくわしいアドバイスも出ます。'}</p>
    </>
  );
}
