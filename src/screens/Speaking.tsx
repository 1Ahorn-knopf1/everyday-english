import { useEffect, useRef, useState } from 'react';
import { SPEAK, TIPS } from '../data/content';
import { LevelBar, MicIcon, Say, SamFace, StopIcon } from '../components/ui';
import { useStore, update, st, markDone, aiConfig, hasAI } from '../lib/store';
import { judge, type Judged } from '../lib/score';
import { canListen, listen, MicError, type Listening } from '../lib/speech';
import { ask, AIError } from '../lib/ai';

type Result = Judged & { heard: string; target: string; coach: string; busy: boolean };

function localCoach(r: Result): string {
  if (!r.misses.length) return 'ちゃんと全部伝わっています！ ネイティブにもこのまま通じますよ。次は、単語どうしをつなげて、少し速めに読んでみましょう。';
  const t = r.misses[0], more = r.misses.length > 1 ? `ほかに ${r.misses.slice(1).map(x => x.w).join('、')} も聞き取られませんでした。` : '';
  return (t.h ? `「${t.w}」が「${t.h}」に聞こえたようです。` : `「${t.w}」が聞き取られませんでした。`) + TIPS[t.k] + more + 'お手本を聞いてから、もう一度どうぞ。';
}

export default function Speaking() {
  const { S } = useStore();
  const [own, setOwn] = useState('');
  const [peek, setPeek] = useState(false);
  const [R, setR] = useState<Result | null>(null);
  const [live, setLive] = useState('');
  const [rec, setRec] = useState(false);
  const L = useRef<Listening | null>(null);
  const coachRef = useRef<HTMLDivElement>(null);
  const list = SPEAK.filter(x => x.lv === S.lv);
  const it = own ? { t: own, f: '自分の文', tip: '強く言う単語（名詞・動詞・形容詞）と、弱く流す単語（a, the, to など）を意識して読みましょう。', lv: S.lv } : list[(S.spp[S.lv] ?? 0) % list.length];
  const res = R && R.target === it.t ? R : null;
  useEffect(() => () => L.current?.cancel(), []);

  const evaluate = async (alts: string[]) => {
    if (!alts.length || !alts[0].trim()) { setLive('声が聞こえませんでした。マイクを押して、もう一度読んでみてください'); return; }
    setLive('');
    const j = judge(it.t, alts);
    const r: Result = { ...j, target: it.t, coach: '', busy: hasAI() };
    setR(r);
    update(() => { const d = st(); d.sp++; d.ss += j.score; markDone(); });
    requestAnimationFrame(() => coachRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    if (!hasAI()) { setR({ ...r, coach: localCoach(r) }); return; }
    const prompt = `あなたは日本人の英語学習者に寄りそう、やさしくて正直な発音コーチです。学習者がスマホに向かって英文を読み、音声認識がそれを文字にしました。ネイティブ（アメリカ英語）の耳にどう聞こえたかの目安として使ってください。
目標の英文: "${it.t}"
音声認識が聞き取った英語: "${j.heard}"
一致した単語の割合: ${j.score}%
練習テーマ: ${it.f}

次のように、話しかけるような自然な日本語で答えてください（3〜5文、箇条書きや見出しや記号の装飾は使わない）:
- まず正直に結果を伝える。全部伝わったなら素直にほめる。ずれた単語があれば「◯◯が△△に聞こえました」と具体的に言う。
- ずれの原因になりやすい日本人のくせを1つにしぼり、舌・唇・息・音の長さなど、すぐ試せる直し方を1つだけ伝える。
- 最後に、次にどう読めばいいかをひとこと。
英単語は英語のまま書いてよい。`;
    try {
      const text = await ask(aiConfig(), [{ role: 'user', content: prompt }], { maxTokens: 500, onText: t => setR(p => p && p.target === r.target ? { ...p, coach: t } : p) });
      setR(p => p && p.target === r.target ? { ...p, coach: text || localCoach(r), busy: false } : p);
    } catch (e) {
      setR(p => p && p.target === r.target ? { ...p, coach: localCoach(r) + (e instanceof AIError && e.code === 'rate' ? `（${e.message}）` : ''), busy: false } : p);
    }
  };

  const mic = async () => {
    if (rec) { L.current?.stop(); return; }
    setR(null); setLive(''); setRec(true);
    const l = listen({ lang: 'en-US', silenceMs: 1500, maxWaitMs: 12000, onPartial: setLive });
    L.current = l;
    try { const alts = await l.done; setRec(false); await evaluate(alts); }
    catch (e) { setRec(false); setLive(e instanceof MicError && e.code === 'not_allowed' ? 'マイクが許可されていません。ブラウザの設定でこのサイトのマイクを許可してください' : 'マイクを開始できませんでした'); }
  };

  const hide = S.shadow && !res && !peek;
  const label = rec ? '聞いています… 読み終わって少し待つと、自動で判定します' : res?.busy ? '判定しています…' : res ? 'もう一度読むなら、マイクをタップ' : 'マイクをタップして、英文を読んでください';
  const next = (d: number) => { setOwn(''); setPeek(false); setR(null); update(s => { const n = list.length; s.spp[s.lv] = (((s.spp[s.lv] ?? 0) + d) % n + n) % n; }); };

  return (
    <>
      <LevelBar />
      <div className="qhead">
        <span className="mute">{own ? '自分の文' : `文 ${((S.spp[S.lv] ?? 0) % list.length) + 1} / ${list.length}`}</span>
        <span style={{ flex: 1 }} />
        <button className={'chip' + (S.shadow ? ' on' : '')} aria-pressed={S.shadow} onClick={() => { setPeek(false); update(s => { s.shadow = !s.shadow; }); }}>文字を隠す</button>
      </div>
      <div className="tcard">
        <span className="tag">{it.f}</span>
        {hide ? (
          <><p className="target hid">？？？</p><p className="mute small">お手本を聞いて、聞こえたとおりにまねしよう</p><button className="link" onClick={() => setPeek(true)}>文字を見る</button></>
        ) : (
          <p className="target">{res ? res.al.map((x, i) => <span key={i}><span className={'w ' + (x.ok ? 'ok' : 'ng')}>{x.w}</span> </span>) : it.t}</p>
        )}
        <div className="row"><Say text={it.t} label="お手本" /><Say text={it.t} label="ゆっくり" slow /></div>
      </div>
      <div className="micwrap">
        <button className={'mic' + (rec ? ' rec' : '')} onClick={mic} disabled={!canListen} aria-label={rec ? '録音を止める' : '読み上げる'}>{rec ? <StopIcon /> : <MicIcon />}</button>
        <p className="mstat">{canListen ? label : 'このブラウザでは音声認識が使えません。AndroidのChromeで開いてください'}</p>
        <p className="live">{live}</p>
      </div>
      {res && (
        <div className="coach" ref={coachRef}>
          <div className="cs">
            <div className="ring" style={{ ['--p' as string]: res.score }}><b>{res.score}</b></div>
            <div><p className="cv">{res.score === 100 ? '全部伝わりました' : res.score >= 70 ? 'ほぼ伝わりました' : res.score >= 40 ? '一部だけ伝わりました' : 'まだ伝わりにくいです'}</p><p className="mute small">聞こえた英語：「{res.heard}」</p></div>
          </div>
          <div className="msg a"><SamFace size={36} /><div className="bub"><p className="ctext">{res.coach || <span className="mute">考え中…</span>}</p></div></div>
          <div className="row"><button className="pill" onClick={mic}><MicIcon />もう一度</button><button className="pill" onClick={() => next(1)}>次の文へ</button></div>
        </div>
      )}
      <div className="note"><b>この文のポイント</b><br />{it.tip}</div>
      {!res && <div className="row"><button className="pill" onClick={() => next(-1)}>前の文</button><button className="pill" onClick={() => next(1)}>次の文</button></div>}
      <h2>自分の文で練習</h2>
      <form className="own" onSubmit={e => { e.preventDefault(); const v = (new FormData(e.currentTarget).get('own') as string).trim(); if (/[a-z]/i.test(v)) { setOwn(v.slice(0, 200)); setR(null); } }}>
        <input name="own" placeholder="例：Where is the station?" autoComplete="off" aria-label="練習したい英文" /><button>この文で練習</button>
      </form>
      <p className="mute small">判定のしくみ：スマホの音声認識が、あなたの英語をどの単語として聞き取ったかで採点します（いくつかの聞き取り候補のうち、いちばん近いもので採点）。ネイティブに伝わるかの目安です。{!hasAI() && ' 設定でAIのキーを入れると、AIのくわしいアドバイスも出ます。'}</p>
    </>
  );
}
