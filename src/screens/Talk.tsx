import { useEffect, useRef, useState } from 'react';
import { LEVELS, SCENARIOS } from '../data/content';
import { LevelBar, MicIcon, SamFace, Say, StopIcon, rateOf } from '../components/ui';
import { useStore, update, st, markDone, aiConfig, hasAI, getS } from '../lib/store';
import { ask, AIError, type Msg } from '../lib/ai';
import { samSystem, parseOut, estToLv, EST, nz } from '../lib/chat';
import { canListen, listen, speak, stopSpeaking, MicError, type Listening } from '../lib/speech';
import type { Scenario } from '../lib/types';

interface Line { r: 'a' | 'u'; t: string; raw?: string; ja?: string; hints?: string[]; help?: boolean; cl?: string; note?: string; fix?: string; native?: string; tip?: string }
type Phase = 'idle' | 'thinking' | 'speaking' | 'listening';

export default function Talk() {
  const { S } = useStore();
  const [sc, setSc] = useState<Scenario | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [stream, setStream] = useState('');
  const [live, setLive] = useState('');
  const [err, setErr] = useState('');
  const [paused, setPaused] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [text, setText] = useState('');
  const run = useRef(0);               // bumps to cancel whatever the loop was doing
  const linesRef = useRef<Line[]>([]);
  const L = useRef<Listening | null>(null);
  const pausedRef = useRef(false);
  const scRef = useRef<Scenario | null>(null);
  const sendNow = useRef<string | null>(null);   // set when the learner presses 送信 while the mic is on
  const bottom = () => requestAnimationFrame(() => scrollTo(0, document.body.scrollHeight));
  const setAll = (ls: Line[]) => { linesRef.current = ls; setLines(ls); };

  useEffect(() => () => { run.current++; L.current?.cancel(); stopSpeaking(); }, []);
  useEffect(() => {
    const vis = () => { if (document.hidden) { L.current?.cancel(); stopSpeaking(); } };
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, []);

  /** Listen for the learner's turn, then send it. */
  const turn = async (lang: 'en-US' | 'ja-JP' = 'en-US', help = false) => {
    const me = ++run.current;
    const manual = getS().talkSend !== 'auto';
    stopSpeaking();
    sendNow.current = null;
    setPhase('listening'); setLive(''); if (manual) setText(''); bottom();
    const l = listen({ lang, manual, silenceMs: 3000, maxWaitMs: 30000, onPartial: t => { setLive(t); if (manual) setText(t); } });
    L.current = l;
    try {
      const alts = await l.done;
      if (me !== run.current) return;
      setLive('');
      if (manual) {
        // Only the 送信 button sends; stopping the mic just leaves the words in the box.
        const typed = sendNow.current as string | null; sendNow.current = null;
        if (typed !== null) { const v = typed.trim() || alts[0] || ''; setText(''); if (v || help) { void send(v, help); return; } }
        else if (alts[0]) setText(alts[0]);
        setPhase('idle'); return;
      }
      if (!alts.length) { setPhase('idle'); return; }
      void send(alts[0], help);
    } catch (e) {
      if (me !== run.current) return;
      setPhase('idle');
      setErr(e instanceof MicError && e.code === 'not_allowed' ? 'マイクが許可されていません。ブラウザの設定でこのサイトのマイクを許可してください' : 'マイクを開始できませんでした');
    }
  };

  /** Ask Sam for the next line, show it as it streams, speak it, then listen again. */
  const callSam = async (first: boolean) => {
    const scn = scRef.current; if (!scn) return;
    const me = ++run.current;
    setPhase('thinking'); setErr(''); setStream(''); bottom();
    const msgs: Msg[] = [{ role: 'user', content: '(Start the conversation now with your first line.)' }];
    linesRef.current.slice(-30).forEach(m => msgs.push(m.r === 'a' ? { role: 'assistant', content: m.raw ?? m.t } : { role: 'user', content: m.t }));
    try {
      const raw = await ask(aiConfig(), msgs, { system: samSystem(scn, getS()), maxTokens: 700, onText: t => { if (me === run.current) setStream(parseOut(t).reply); } });
      if (me !== run.current) return;
      const { reply, meta } = parseOut(raw);
      const ls = [...linesRef.current];
      const u = ls[ls.length - 1];
      if (!first && u?.r === 'u') {
        const h = String(meta.heard ?? '').toLowerCase();
        const upd: Line = { ...u, cl: h.startsWith('ok') ? 'clear' : h.startsWith('part') ? 'barely' : h.startsWith('no') ? 'unclear' : '', note: meta.note ?? '' };
        if (meta.fix && nz(meta.fix) !== nz(u.t)) { upd.fix = meta.fix; upd.tip = meta.tip; }
        else if (meta.native && nz(meta.native) !== nz(u.t)) { upd.native = meta.native; upd.tip = meta.tip; }
        ls[ls.length - 1] = u.help ? u : upd;
        if (meta.level && EST.includes(meta.level) && !u.help) update(s => {
          s.est = meta.level!;
          if (s.auto) { const lv = estToLv(meta.level!); if (lv != null) s.lv = lv; }
        });
      }
      const say = reply || 'Sorry, could you say that again?';
      ls.push({ r: 'a', t: say, raw: raw || say, ja: meta.ja ?? '', hints: (meta.hints ?? []).slice(0, 3).map(String) });
      setAll(ls); setStream(''); setShowHints(false);
      update(() => { const d = st(); d.tk = (d.tk ?? 0) + 1; markDone(); });
      setPhase('speaking'); bottom();
      await speak(say, rateOf());
      if (me !== run.current) return;
      if (getS().hands && !pausedRef.current && canListen) void turn(); else setPhase('idle');
    } catch (e) {
      if (me !== run.current) return;
      setPhase('idle'); setStream('');
      setErr(e instanceof AIError ? e.message : '返事を受け取れませんでした');
    }
  };

  const send = async (t: string, help = false) => {
    const v = t.trim(); if (!v && !help) return;
    const line: Line = help ? { r: 'u', t: '[HELP] ' + (v || "I'm stuck. Please help me in Japanese with what I could say next."), help: true } : { r: 'u', t: v };
    setAll([...linesRef.current, line]);
    await callSam(false);
  };

  const start = (s: Scenario) => {
    run.current++; L.current?.cancel(); stopSpeaking();
    scRef.current = s; setSc(s); setAll([]); setPaused(false); pausedRef.current = false; setErr('');
    void callSam(true);
  };
  const end = () => { run.current++; L.current?.cancel(); stopSpeaking(); scRef.current = null; setSc(null); setAll([]); setPhase('idle'); scrollTo(0, 0); };

  const micTap = () => {
    if (phase === 'listening') { setPaused(true); pausedRef.current = true; sendNow.current = null; L.current?.stop(); return; }
    setPaused(false); pausedRef.current = false;
    void turn();
  };
  const help = () => {
    if (phase === 'thinking') return;
    if (phase === 'listening') { sendNow.current = text; L.current?.stop(); return; }
    if (text.trim()) { const v = text; setText(''); void send(v, true); return; }
    // Speak Japanese for one turn.
    void turn('ja-JP', true);
  };

  if (!sc) {
    const groups = [...new Set(SCENARIOS.map(s => s.g))];
    return (
      <>
        <LevelBar />
        <div className="tcard talkintro"><SamFace size={64} /><p><b>アメリカ人の「サム」と英会話</b><br />英語でふつうに話すだけでOK。聞き取れなかったときは聞き返してくれます。不自然な表現は「より自然な言い方」「ネイティブなら」で教えてくれます。言葉に詰まったら「日本語でヘルプ」を押して日本語で話してください。</p></div>
        {!hasAI() && <p className="note">会話にはAIのキーが必要です。<a href="#settings">設定</a>で、無料のGemini APIキーを入れてください。</p>}
        {groups.map(g => (
          <div key={g}>
            <h2>{g}</h2>
            <div className="scn">{SCENARIOS.filter(s => s.g === g).map(s => <button key={s.n} className="opt" disabled={!hasAI()} onClick={() => start(s)}>{s.n}</button>)}</div>
          </div>
        ))}
        <p className="mute small">レベル「{LEVELS[S.lv].n}」{S.up ? 'の1段上' : ''}に合わせて、サムの言葉のむずかしさが変わります。サムが話しているあいだはマイクを止め、話し終わると自動でマイクがオンになります。</p>
      </>
    );
  }

  const easy = S.ja === 'always' || (S.ja !== 'off' && S.lv <= 1), noja = S.ja === 'off';
  const last = lines[lines.length - 1];
  const status = phase === 'thinking' ? ['wait', 'サムが返事をしています…'] : phase === 'speaking' ? ['sam', 'サムが話しています'] : phase === 'listening' ? ['you', S.talkSend !== 'auto' ? 'あなたの番です。話し終わったら「送信」を押してください' : 'あなたの番です。英語で話してください（3秒黙ると送ります）'] : ['tap', paused ? 'マイクはオフです。タップすると再開します' : 'マイクをタップして話す'];
  return (
    <>
      <div className="qhead"><div style={{ flex: 1 }}><b>{sc.n}</b><br /><span className="mute small">サム：{sc.samJ}／{sc.meJ}</span></div><button className="link" onClick={end}>場面を変える</button></div>
      <div className="chat">
        {lines.map((m, i) => m.r === 'a' ? (
          <div key={i} className="msg a"><SamFace size={36} /><div className="bub">
            <div className="en">{m.t}</div><Say text={m.t} small />
            {!noja && m.ja && (easy ? <div className="ja">{m.ja}</div> : <details className="ja"><summary>日本語訳</summary>{m.ja}</details>)}
          </div></div>
        ) : m.help ? (
          <div key={i} className="msg u"><div className="bub help">{m.t.replace(/^\[HELP\]\s*/, '').replace(/^I'm stuck\. Please help me in Japanese with what I could say next\.$/, '（日本語でヘルプ）')}</div></div>
        ) : (
          <div key={i} className="msg u">
            <div className="bub">{m.t}</div>
            {m.cl && <div className={'cl c-' + m.cl}><b>{m.cl === 'clear' ? '伝わった' : m.cl === 'barely' ? '一部だけ伝わった' : '伝わらなかった'}</b>{m.note && <span>{m.note}</span>}</div>}
            {m.native && <div className="native"><b>ネイティブなら</b><div className="ex"><Say text={m.native} small /><span style={{ color: 'var(--ink)' }}>{m.native}</span></div>{m.tip && <span className="mute small">{m.tip}</span>}</div>}
            {m.fix && <div className="fix"><b>より自然な言い方</b><div className="ex"><Say text={m.fix} small /><span style={{ color: 'var(--ink)' }}>{m.fix}</span></div>{m.tip && <span className="mute small">{m.tip}</span>}</div>}
          </div>
        ))}
        {phase === 'thinking' && <div className="msg a"><SamFace size={36} /><div className="bub"><div className="en">{stream}</div>{!stream && <span className="mute">…</span>}</div></div>}
        {err && <p className="note">{err} <button className="link" onClick={() => void callSam(linesRef.current.length === 0)}>もう一度</button></p>}
      </div>
      {last?.r === 'a' && last.hints?.length && phase !== 'thinking' ? (
        easy || showHints
          ? <div className="hints"><span className="mute small">答え方の例（タップで入力）</span>{last.hints.map(h => <button key={h} className="chip" onClick={() => setText(h)}>{h}</button>)}</div>
          : <button className="link" onClick={() => setShowHints(true)}>ヒントを見る</button>
      ) : null}
      <p className={'turn t-' + status[0]} role="status">{status[1]}{phase === 'listening' && live && S.talkSend === 'auto' ? `：${live}` : ''}</p>
      <form className="chatf" onSubmit={e => {
        e.preventDefault();
        if (phase === 'thinking') return;
        if (phase === 'listening' && S.talkSend !== 'auto') { sendNow.current = text; L.current?.stop(); return; }
        if (text.trim()) { const v = text; setText(''); run.current++; L.current?.cancel(); void send(v); }
      }}>
        <button type="button" className="chelp" onClick={help} disabled={phase === 'thinking'}>日本語で<br />ヘルプ</button>
        <button type="button" className={'mic sm' + (phase === 'listening' ? ' rec' : '')} onClick={micTap} disabled={!canListen || phase === 'thinking'} aria-label={phase === 'listening' ? 'マイクを止める' : '話す'}>{phase === 'listening' ? <StopIcon /> : <MicIcon />}</button>
        <input value={text} onChange={e => setText(e.target.value)} lang="en" autoComplete="off" autoCapitalize="off" placeholder="英語で入力" aria-label="英語で入力" />
        <button className="send" disabled={phase === 'thinking'} style={phase === 'listening' && S.talkSend !== 'auto' ? { background: 'var(--sun)', color: '#141a3a', border: '3px solid var(--edge)' } : undefined}>送信</button>
      </form>
      <p className="mute small">{S.talkSend !== 'auto' ? '話した言葉は入力欄に入ります。途中で止まっても待っているので、言い終わったら「送信」を押してください（送る前に直すこともできます）。' : ''}「日本語でヘルプ」は、入力欄に日本語を書いてから押すか、そのまま押して日本語で話し、もう一度「日本語でヘルプ」を押すと送ります。</p>
    </>
  );
}
