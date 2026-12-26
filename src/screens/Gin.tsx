import { useEffect, useRef, useState } from 'react';
import { Say, SpkIcon, say, toast, NeedKey } from '../components/ui';
import { useFocus, SessionTop, Sheet, Done } from '../components/session';
import { useStore, update, st, markDone, setGin, aiConfig, hasAI, getSecrets } from '../lib/store';
import { askJson, throttled, AIError } from '../lib/ai';
import { cleanChunks, chunkPrompt, mergeItems } from '../lib/gin';
import { nextCard, shuffle, today } from '../lib/util';
import { speak, stopSpeaking } from '../lib/speech';
import type { GinItem } from '../lib/types';

const UNIT = 50;
type Mode = 'card' | 'quiz' | 'ear';
interface Session { mode: Mode; q: GinItem[]; i: number; ok: number; ng: number; retry: Set<number>; show: boolean; ans: number | null; opts: string[] }

// Import progress survives the app being closed: each finished chunk is saved, and the next run continues from there.
const PKEY = 'mainichi-eigo-gin-import';
interface Progress { key: string; text: string; parts: (unknown[] | null)[] }
const keyOf = (chunks: string[]) => `${chunks.length}:${chunks[0]?.slice(0, 80)}:${chunks[chunks.length - 1]?.slice(-80)}`;
const loadProg = (): Progress | null => { try { return JSON.parse(localStorage.getItem(PKEY) ?? 'null') as Progress | null; } catch { return null; } };
const saveProg = (p: Progress | null) => { try { if (p) localStorage.setItem(PKEY, JSON.stringify(p)); else localStorage.removeItem(PKEY); } catch { /* full */ } };

type WakeLock = { release(): Promise<void> };
async function keepAwake(): Promise<WakeLock | null> {
  try { return await (navigator as unknown as { wakeLock?: { request(t: 'screen'): Promise<WakeLock> } }).wakeLock?.request('screen') ?? null; } catch { return null; }
}

function Import() {
  const saved = loadProg();
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState<[number, number]>(saved ? [saved.parts.filter(Boolean).length, saved.parts.length] : [0, 0]);
  const [err, setErr] = useState('');
  const ta = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (saved && ta.current && !ta.current.value) ta.current.value = saved.text; }, []); // eslint-disable-line

  const run = async () => {
    const txt = (ta.current?.value ?? '').slice(0, 400000);
    if (txt.trim().length < 20) { toast('文字起こしを貼り付けてください'); return; }
    // Bigger pieces = fewer AI calls (kinder to the free tier's daily limit).
    const chunks = cleanChunks(txt, 18);
    if (!chunks.length) { setErr('フレーズが見つかりませんでした。文字起こしのテキストをそのまま貼り付けてください。'); return; }
    const key = keyOf(chunks);
    let p = loadProg();
    if (!p || p.key !== key) p = { key, text: txt, parts: chunks.map(() => null) };
    saveProg(p);
    setBusy(true); setErr('');
    const lock = await keepAwake();
    const gemini = getSecrets().provider === 'gemini';
    // On Gemini, prefer the Lite model for this bulk job (higher free daily limit); fall back to the chosen model.
    let cfg = gemini && !getSecrets().model ? { ...aiConfig(), model: 'gemini-flash-lite-latest' } : aiConfig();
    let stopMsg = '';
    const todo = p.parts.map((x, i) => x ? -1 : i).filter(i => i >= 0);
    setProg([p.parts.length - todo.length, p.parts.length]);
    try {
      await throttled(todo.map(i => async () => {
        if (stopMsg) return;
        for (let t = 0; t < 3; t++) {
          try {
            const r = await askJson<{ items: unknown[] }>(cfg, chunkPrompt(chunks[i]), { maxTokens: 8000 });
            p!.parts[i] = Array.isArray(r.items) ? r.items : [];
            saveProg(p);
            setProg([p!.parts.filter(Boolean).length, p!.parts.length]);
            return;
          } catch (e) {
            if (e instanceof AIError && e.code === 'other' && /見つかりません/.test(e.message) && cfg.model !== aiConfig().model) { cfg = aiConfig(); continue; }
            if (e instanceof AIError && e.code === 'auth') { stopMsg = e.message; return; }
            if (e instanceof AIError && e.code === 'rate' && t === 2) { stopMsg = e.message; return; }
            await new Promise(res => setTimeout(res, e instanceof AIError && e.code === 'rate' ? 30000 : 3000));
          }
        }
      }), gemini ? 6 : 30);
    } finally { void lock?.release(); }
    const done = p.parts.filter(Boolean).length;
    if (done === p.parts.length) {
      const items = mergeItems(p.parts as never[][]);
      if (items.length) { saveProg(null); setGin(items); toast(items.length + 'フレーズを読み込みました'); setBusy(false); return; }
      saveProg(null); setErr('フレーズを取り出せませんでした。もう一度お試しください。');
    } else {
      setErr(`${p.parts.length}回のうち${done}回分まで読み込めました（途中までの分は保存してあります）。${stopMsg ? stopMsg + '。' : ''}時間をおいてから「続きから読み込む」を押すと、残りだけ読み込みます。`);
    }
    setBusy(false);
  };
  const partial = !busy && prog[1] > 0 && prog[0] > 0 && prog[0] < prog[1];
  return (
    <>
      <div className="tcard" style={{ textAlign: 'start' }}>
        <p style={{ margin: 0 }}><b>銀フレのフレーズを読み込もう</b></p>
        <p className="mute small" style={{ margin: '6px 0 0' }}>お持ちの銀のフレーズの音声の文字起こし（YouTubeの文字起こしなど）をそのまま貼り付けてください。AIが聞き取りミスを直して、単語・フレーズ・日本語訳に整理します。読み込んだフレーズは、あなたのスマホと、あなたの非公開のデータ用リポジトリだけに保存されます。</p>
      </div>
      {busy ? (
        <div className="sec"><b>読み込み中… {prog[0]} / {prog[1]}</b><div className="bar" style={{ marginTop: 8 }}><i style={{ width: (prog[1] ? (prog[0] / prog[1]) * 100 : 0) + '%' }} /></div>
          <p className="mute small">1〜2分かかります。できるだけこの画面のままお待ちください（画面は自動で消えないようにしています）。もし途中で止まっても、読み込んだ分は保存されるので、「続きから読み込む」で残りだけ読み込めます。</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {partial && <p className="note"><b>前回の続きがあります（{prog[0]} / {prog[1]}）</b><br />下の「続きから読み込む」を押すと、残りだけ読み込みます。</p>}
          <textarea ref={ta} rows={8} style={{ width: '100%', border: '3px solid var(--edge)', borderRadius: 14, padding: 10, background: 'var(--bg)', color: 'var(--ink)', fontSize: 16 }} placeholder="ここに文字起こしを貼り付け" aria-label="銀フレの文字起こし" />
          <label className="mute small">またはテキストファイルを選ぶ <input type="file" accept=".txt,text/plain" onChange={async e => { const f = e.target.files?.[0]; if (f && ta.current) ta.current.value = (await f.text()).slice(0, 400000); }} /></label>
          <button className="big" disabled={!hasAI()} onClick={run} style={{ margin: '4px 0' }}>{partial ? '続きから読み込む' : '読み込む'}</button>
        </div>
      )}
      {err && <p className="note">{err}</p>}
      {!hasAI() && <NeedKey what="銀フレの読み込み" />}
    </>
  );
}

export default function Gin() {
  const { S, GIN } = useStore();
  const [G, setG] = useState<Session | null>(null);
  const [play, setPlay] = useState<{ i: number; on: boolean } | null>(null);
  const playRun = useRef(0);
  useEffect(() => () => { playRun.current++; stopSpeaking(); }, []);
  useFocus(!!G || !!play);
  if (!GIN.length) return <Import />;

  const gst = (n: number) => S.gin[n];
  const units = Math.ceil(GIN.length / UNIT), u = Math.min(S.gu, units - 1);
  const unitItems = (k: number) => GIN.slice(k * UNIT, k * UNIT + UNIT);
  const due = GIN.filter(x => { const c = gst(x.n); return c && c.d <= today(); });
  const queue = () => [...new Set([...due, ...unitItems(u).filter(x => !gst(x.n))])].slice(0, S.qn || 10);
  const mark = (n: number, ok: boolean) => update(s => { s.gin[n] = nextCard(s.gin[n], ok); if (ok) { const d = st(); d.gn = (d.gn ?? 0) + 1; } markDone(); });
  const optsFor = (x: GinItem, key: 'p' | 'wj') => shuffle([x[key], ...shuffle(GIN.filter(y => y[key] && y[key] !== x[key])).slice(0, 3).map(y => y[key])]);
  const prep = (g: Session): Session => {
    if (g.i >= g.q.length) return g;
    const x = g.q[g.i];
    setTimeout(() => say(x.p), 200);
    return { ...g, ans: null, show: false, opts: g.mode === 'card' ? [] : optsFor(x, g.mode === 'ear' ? 'p' : 'wj') };
  };

  const startMode = (mode: Mode) => { const q = shuffle(queue()); if (!q.length) { toast('このユニットは今日の分が終わっています'); return; } setG(prep({ mode, q, i: 0, ok: 0, ng: 0, retry: new Set(), show: false, ans: null, opts: [] })); scrollTo(0, 0); };
  // Listen-through: headword, then the phrase twice, then the next one.
  const playFrom = async (i: number) => {
    const me = ++playRun.current;
    const list = unitItems(u);
    for (let k = i; k < list.length; k++) {
      if (me !== playRun.current) return;
      setPlay({ i: k, on: true });
      await speak(list[k].w, 0.9);
      for (let r = 0; r < 2 && me === playRun.current; r++) { await new Promise(res => setTimeout(res, 600)); if (me === playRun.current) await speak(list[k].p, S.rate === 'slow' ? 0.82 : S.rate === 'fast' ? 1.1 : 1); }
      await new Promise(res => setTimeout(res, 900));
    }
    if (me === playRun.current) setPlay({ i: list.length, on: false });
  };

  if (play) {
    const list = unitItems(u), it = list[play.i];
    return (
      <>
        <SessionTop i={Math.min(play.i, list.length)} n={list.length} onClose={() => { playRun.current++; stopSpeaking(); setPlay(null); }} label="聞き流し" />
        <div className="qcard">
          <p className="mute">{Math.min(play.i + 1, list.length)} / {list.length}</p>
          {it ? <><div className="qw">{it.w}</div><p className="sent" style={{ fontSize: 20 }}>{it.p}</p><p className="mute">{it.wj}　{it.pj}</p></> : <div className="qw">おわり</div>}
        </div>
        <div className="row">
          <button className="pill" onClick={() => { if (play.on) { playRun.current++; stopSpeaking(); setPlay({ ...play, on: false }); } else void playFrom(play.i); }}>{play.on ? '一時停止' : '再生'}</button>
          <button className="pill" onClick={() => { stopSpeaking(); void playFrom(play.i + 1); }}>次へ</button>
          <button className="pill" onClick={() => { playRun.current++; stopSpeaking(); setPlay(null); }}>やめる</button>
        </div>
      </>
    );
  }

  if (G) {
    if (G.i >= G.q.length) return <Done ok={G.ok} ng={G.ng} onAgain={() => { const m = G.mode; setG(null); setTimeout(() => startMode(m), 0); }} onExit={() => setG(null)} />;
    const x = G.q[G.i], a = G.ans;
    const head = <SessionTop i={G.i} n={G.q.length} onClose={() => setG(null)} />;
    const result = (ok: boolean) => {
      mark(x.n, ok);
      const q = [...G.q]; let retry = G.retry;
      if (!ok && !retry.has(x.n)) { retry = new Set(retry).add(x.n); q.push(x); }
      return { ...G, q, retry, ok: G.ok + (ok ? 1 : 0), ng: G.ng + (ok ? 0 : 1) };
    };
    if (G.mode === 'card') return (
      <>
        {head}
        <div className="qcard">
          <p className="mute">{x.n}</p><div className="qw">{x.w}</div><p className="sent" style={{ fontSize: 20 }}>{x.p}</p>
          <Say text={x.p} label="もう一度聞く" />
          {G.show && <p style={{ margin: '14px 0 0' }}><b>{x.wj}</b><br /><span className="mute">{x.pj}</span></p>}
        </div>
        {G.show
          ? <div className="row"><button className="pill" onClick={() => setG(prep({ ...result(false), i: G.i + 1 }))}>まだ</button><button className="pill" onClick={() => setG(prep({ ...result(true), i: G.i + 1 }))}>覚えた</button></div>
          : <button className="big" onClick={() => setG({ ...G, show: true })}>意味を見る</button>}
      </>
    );
    const ear = G.mode === 'ear', key = ear ? 'p' : 'wj';
    return (
      <>
        {head}
        <div className="qcard">
          <p className="mute">{ear ? '聞こえたフレーズはどれ？' : 'この単語の意味は？'}</p>
          {ear && a == null ? <div className="qw">？</div> : <><div className="qw">{x.w}</div><p className="mute">{x.p}</p></>}
          <Say text={x.p} label={ear ? 'もう一度聞く' : 'フレーズを聞く'} />
        </div>
        <div className="opts">
          {G.opts.map((o, k) => <button key={k} className={'opt' + (a != null ? (o === x[key] ? ' ok' : k === a ? ' ng' : '') : '')} disabled={a != null} onClick={() => setG({ ...result(o === x[key]), ans: k })}>{o}</button>)}
        </div>
        {a != null && (
          <Sheet ok={G.opts[a] === x[key]} title={G.opts[a] === x[key] ? '正解！' : 'おしい！'} next={() => setG(prep({ ...G, i: G.i + 1 }))} nextLabel={G.i + 1 < G.q.length ? '次へ' : '結果を見る'}>
            <p style={{ color: 'var(--ink)' }}><b>{x.w}</b>：{x.wj}<br />{x.p}<br /><span className="mute">{x.pj}</span></p>
          </Sheet>
        )}
      </>
    );
  }

  const known = GIN.filter(x => (gst(x.n)?.b ?? 0) >= 3).length, learning = GIN.filter(x => gst(x.n) && gst(x.n).b < 3).length;
  return (
    <>
      <div className="kpi"><div><b>{GIN.length}</b>フレーズ</div><div><b>{known}</b>覚えた</div><div><b>{learning}</b>学習中</div><div><b>{due.length}</b>今日の復習</div></div>
      <h2>ユニット</h2>
      <div className="scroll" style={{ display: 'flex', gap: 4, paddingBottom: 4 }}>
        {Array.from({ length: units }, (_, i) => {
          const a = i * UNIT + 1, b = Math.min(GIN.length, i * UNIT + UNIT), d = unitItems(i).filter(x => (gst(x.n)?.b ?? 0) >= 3).length;
          return <button key={i} className={'chip' + (i === u ? ' on' : '')} style={{ flex: 'none' }} onClick={() => update(s => { s.gu = i; })}>{a}–{b}<br /><small>{d}/{b - a + 1}</small></button>;
        })}
      </div>
      <div className="opts" style={{ marginTop: 12 }}>
        <button className="opt" onClick={() => startMode('card')}>フレーズカードで覚える<br /><small className="mute">英語 → 意味を思い出す（{queue().length}枚）</small></button>
        <button className="opt" onClick={() => startMode('quiz')}>意味クイズ<br /><small className="mute">単語の意味を4つから選ぶ</small></button>
        <button className="opt" onClick={() => startMode('ear')}>聞いてクイズ<br /><small className="mute">音だけでフレーズを聞き取る</small></button>
        <button className="opt" onClick={() => void playFrom(0)}>聞き流し<br /><small className="mute">単語 → フレーズ×2 を自動で再生（ユニット{u + 1}）</small></button>
      </div>
      <details style={{ marginTop: 16 }}>
        <summary>このユニットのフレーズ一覧</summary>
        {unitItems(u).map(x => <button key={x.n} className="exb" onClick={() => say(x.p)}><SpkIcon /><span><b>{x.n}. {x.w}</b> {x.wj}<br />{x.p}<br /><small className="mute">{x.pj}</small></span></button>)}
      </details>
      <p style={{ marginTop: 16 }}><button className="link" onClick={() => { if (confirmReimport()) setGin([]); }}>フレーズを読み込み直す</button></p>
    </>
  );
}

let armed = 0;
/** Re-import throws away the current list; ask for a second tap within 5 seconds instead of a blocking dialog. */
function confirmReimport() {
  if (Date.now() - armed < 5000) { armed = 0; return true; }
  armed = Date.now(); toast('もう一度押すと、今のフレーズを消して読み込み直します（覚えた記録は残ります）');
  return false;
}
