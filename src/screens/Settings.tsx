import { useEffect, useState } from 'react';
import { LEVELS } from '../data/content';
import { Chips, Toggle, toast } from '../components/ui';
import { useStore, update, setSecrets, pullAll, sync, aiConfig } from '../lib/store';
import { ask, listGeminiModels, AIError, DEFAULT_MODEL, GEMINI_CHAIN, probe, type Provider } from '../lib/ai';
import { samSystem } from '../lib/chat';
import { canListen, speak } from '../lib/speech';
import { SCENARIOS } from '../data/content';
import { checkRepo } from '../lib/github';
import type { Types } from '../lib/types';

function AISettings() {
  const { SEC } = useStore();
  const [models, setModels] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const key = SEC.provider === 'gemini' ? SEC.geminiKey : SEC.anthropicKey;
  const test = async () => {
    setMsg('確認しています…');
    try {
      if (SEC.provider === 'gemini') { const m = await listGeminiModels(SEC.geminiKey); setModels(m); }
      const t = await ask(aiConfig(), [{ role: 'user', content: 'Reply with just: OK' }], { maxTokens: 50 });
      setMsg(t.trim() ? 'つながりました！' : 'つながりましたが、返事が空でした');
    } catch (e) { setMsg(e instanceof AIError ? e.message : '確認できませんでした'); }
  };
  return (
    <div className="sec" id="ai">
      <h3>AI（会話・発音アドバイス・銀フレ読み込み）</h3>
      <Chips<Provider> opts={[['gemini', 'Gemini（無料枠）'], ['anthropic', 'Claude（有料）']]} cur={SEC.provider} set={v => { setSecrets({ provider: v, model: '' }); setModels([]); setMsg(''); }} />
      <label className="field">
        <span>{SEC.provider === 'gemini' ? 'Gemini APIキー' : 'Anthropic APIキー'}</span>
        <input type="password" autoComplete="off" value={key} onChange={e => setSecrets(SEC.provider === 'gemini' ? { geminiKey: e.target.value.trim() } : { anthropicKey: e.target.value.trim() })} placeholder={SEC.provider === 'gemini' ? 'AQ.… または AIza…' : 'sk-ant-…'} />
        <small>キーはこのスマホのブラウザの中だけに保存され、GitHubには送りません。</small>
      </label>
      <label className="field">
        <span>モデル</span>
        {models.length ? (
          <select value={SEC.model || DEFAULT_MODEL[SEC.provider]} onChange={e => setSecrets({ model: e.target.value })}>
            {[...new Set([SEC.model || DEFAULT_MODEL[SEC.provider], ...models])].map(m => <option key={m}>{m}</option>)}
          </select>
        ) : (
          <input value={SEC.model} placeholder={DEFAULT_MODEL[SEC.provider]} onChange={e => setSecrets({ model: e.target.value.trim() })} />
        )}
        <small>空欄なら {DEFAULT_MODEL[SEC.provider]}。{SEC.provider === 'gemini' ? '「確認する」を押すと、使えるモデルの一覧から選べます。' : ''}</small>
      </label>
      <div className="btnrow"><button className="btn pri" disabled={!key} onClick={test}>確認する</button></div>
      {msg && <p className="small">{msg}</p>}
      {SEC.provider === 'gemini' ? (
        <details><summary>無料のGemini APIキーの作り方</summary>
          <ol className="howto">
            <li>パソコンかスマホで <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio のAPIキーのページ</a> を開き、Googleアカウントでログインします。</li>
            <li>「APIキーを作成」を押し、表示されたキー（「AQ.」か「AIza」で始まる文字。今は「AQ.」が普通です）をコピーします。</li>
            <li>上の欄に貼り付けて「確認する」を押します。</li>
          </ol>
          <p className="mute small">支払い情報を登録しなければ料金はかかりません。そのかわり1分・1日あたりの回数に上限があります。無料枠では、送った内容がGoogleのサービス改善に使われることがあるので、個人情報は話さないでください。</p>
        </details>
      ) : <p className="mute small">Claudeは使った分だけ料金がかかります（Anthropicのコンソールでキーを作成）。</p>}
    </div>
  );
}

function Diagnose() {
  const { S, SEC } = useStore();
  const [out, setOut] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    const lines = [`版: ${__BUILD__}`, `マイクの聞き取り: ${canListen ? '使えます' : 'このブラウザでは使えません'}`];
    setOut([...lines]);
    lines.push(`声: ${await speak('Hi, this is Sam.') ? '再生できました' : '再生が始まりませんでした'}（英語の声 ${speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)).length}種類）`);
    setOut([...lines]);
    const cfg = aiConfig(), models = cfg.provider === 'gemini' ? [...new Set([cfg.model, ...GEMINI_CHAIN])] : [cfg.model];
    for (const m of models) {
      const r = await probe(cfg, m, [{ role: 'user', content: 'Hi Sam! I am good.' }], samSystem(SCENARIOS[0], S));
      lines.push(`${m}: ${r.ok ? 'OK' : '失敗'}（${r.sec.toFixed(1)}秒${r.ok ? '' : '、' + r.note}）`);
      setOut([...lines]);
    }
    setBusy(false);
  };
  return (
    <div className="sec"><h3>会話の診断</h3>
      <p className="small" style={{ margin: 0 }}>マイク・声・AIを順番に調べます。うまく動かないときは、結果をコピーして送ってください（キーは含まれません）。</p>
      <div className="btnrow"><button className="btn pri" disabled={busy || !(SEC.provider === 'gemini' ? SEC.geminiKey : SEC.anthropicKey)} onClick={run}>{busy ? '調べています…' : '診断する'}</button>
        {out.length > 0 && !busy && <button className="btn" onClick={() => navigator.clipboard.writeText(out.join('\n')).then(() => toast('コピーしました'), () => toast('コピーできませんでした'))}>結果をコピー</button>}</div>
      {out.length > 0 && <ul className="howto">{out.map(l => <li key={l}>{l}</li>)}</ul>}
    </div>
  );
}

function SyncSettings() {
  const { SEC } = useStore();
  const [msg, setMsg] = useState('');
  const connect = async () => {
    setMsg('確認しています…');
    const r = await checkRepo({ owner: SEC.ghOwner, repo: SEC.ghRepo, token: SEC.ghToken });
    if (!r.ok) { setMsg(r.message ?? 'つながりませんでした'); return; }
    if (!r.private) { setMsg('このリポジトリは公開されています。学習データは非公開のリポジトリに保存してください。'); return; }
    await pullAll();
    setMsg(sync.state === 'error' ? sync.msg : 'つながりました。これから自動で保存します。');
  };
  const dot = { off: '#999', idle: '#0f9a76', syncing: '#ffc933', error: '#e2472f' }[sync.state];
  return (
    <div className="sec">
      <h3>データの保存（GitHub）</h3>
      <p className="small" style={{ margin: '0 0 6px' }}><span className="syncdot" style={{ background: dot }} />{sync.state === 'off' ? 'このスマホだけに保存中' : sync.state === 'idle' ? `GitHubに保存済み（${new Date(sync.at).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}）` : sync.state === 'syncing' ? '保存中…' : sync.msg}</p>
      <label className="field"><span>GitHubのユーザー名</span><input value={SEC.ghOwner} onChange={e => setSecrets({ ghOwner: e.target.value.trim() })} autoCapitalize="off" /></label>
      <label className="field"><span>データ用リポジトリ（非公開）</span><input value={SEC.ghRepo} onChange={e => setSecrets({ ghRepo: e.target.value.trim() })} autoCapitalize="off" /></label>
      <label className="field"><span>アクセストークン</span><input type="password" autoComplete="off" value={SEC.ghToken} onChange={e => setSecrets({ ghToken: e.target.value.trim() })} placeholder="github_pat_…" />
        <small>このスマホのブラウザの中だけに保存されます。</small></label>
      <div className="btnrow"><button className="btn pri" disabled={!SEC.ghOwner || !SEC.ghRepo || !SEC.ghToken} onClick={connect}>つなぐ・今すぐ同期</button></div>
      {msg && <p className="small">{msg}</p>}
      <details><summary>トークンの作り方</summary>
        <ol className="howto">
          <li>GitHubで <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">新しいトークンの作成ページ</a>（Fine-grained token）を開きます。</li>
          <li>名前は「まいにち英語」など。期限は好きな長さに。</li>
          <li>Repository access で「Only select repositories」を選び、データ用リポジトリ（{SEC.ghRepo || 'eigo-data'}）だけを選びます。</li>
          <li>Permissions の Repository permissions で「Contents」を「Read and write」にします。</li>
          <li>作成されたトークン（github_pat_で始まる文字）をコピーして、上の欄に貼り付けます。</li>
        </ol>
        <p className="mute small">このトークンはデータ用リポジトリしか触れないので、ほかのリポジトリは安全です。</p>
      </details>
    </div>
  );
}

export default function Settings() {
  const { S } = useStore();
  useEffect(() => {
    if (sessionStorage.getItem('go-ai')) { sessionStorage.removeItem('go-ai'); document.getElementById('ai')?.scrollIntoView({ block: 'start' }); }
  }, []);
  const T = S.types;
  const setT = (k: keyof Types) => update(s => { s.types = { ...s.types, [k]: s.types[k] === false }; });
  return (
    <>
      <h2>設定</h2>
      <div className="sec"><h3>レベル</h3>
        <Chips opts={LEVELS.map((l, i) => [i, l.n] as [number, string])} cur={S.lv} set={v => update(s => { s.lv = v; })} />
        <Toggle label="会話から自動で判定" on={S.auto} sub={S.est ? 'サムの見立て：' + S.est : 'サムと話すと、実力を見てレベルを合わせます'} onClick={() => update(s => { s.auto = !s.auto; })} />
        <Toggle label="少しむずかしめにする" on={S.up} sub="今の実力より1段上で練習して、成長をうながします" onClick={() => update(s => { s.up = !s.up; })} />
      </div>
      <div className="sec"><h3>1日の目標</h3><Chips opts={[[10, '10分'], [20, '20分'], [30, '30分']]} cur={S.goal} set={v => update(s => { s.goal = v; })} /></div>
      <div className="sec"><h3>問題の設定</h3>
        <p className="sub">1回の問題数</p><Chips opts={[[5, '5問'], [10, '10問'], [15, '15問']]} cur={S.qn} set={v => update(s => { s.qn = v; })} />
        <p className="sub">単語のむずかしさ</p><Chips opts={[['easy', 'やさしい'], ['normal', 'ふつう'], ['hard', 'むずかしい']]} cur={S.wl} set={v => update(s => { s.wl = v; })} />
        <p className="sub">出す問題</p>
        <Toggle label="単語：意味を選ぶ" on={T.mean !== false} onClick={() => setT('mean')} />
        <Toggle label="単語：聞いて選ぶ" on={T.ear !== false} onClick={() => setT('ear')} />
        <Toggle label="リスニング（音のつながり）" on={T.listen !== false} onClick={() => setT('listen')} />
        <Toggle label="発音" on={T.speak !== false} onClick={() => setT('speak')} />
        <Toggle label="並べかえ（文法）" on={T.gram !== false} onClick={() => setT('gram')} />
        <Toggle label="銀フレ" on={T.gin !== false} onClick={() => setT('gin')} />
        <Toggle label="サムと会話" on={T.talk !== false} onClick={() => setT('talk')} />
      </div>
      <div className="sec"><h3>会話</h3>
        <p className="sub">日本語訳</p><Chips opts={[['auto', '入門・A1だけ'], ['always', 'いつも'], ['off', '出さない']]} cur={S.ja} set={v => update(s => { s.ja = v; })} />
        <p className="sub">話す速さ</p><Chips opts={[['slow', 'ゆっくり'], ['normal', 'ふつう'], ['fast', '速め']]} cur={S.rate} set={v => update(s => { s.rate = v; })} />
        <p className="sub">話し終わったら</p><Chips opts={[['button', '「送信」を押すまで待つ'], ['auto', '3秒黙ったら自動で送る']]} cur={S.talkSend} set={v => update(s => { s.talkSend = v; })} />
        <Toggle label="サムが話し終わったら自動でマイクをオン" on={S.hands} onClick={() => update(s => { s.hands = !s.hands; })} />
        <p className="mute small">サムの声はアメリカ英語です（スマホに入っている英語の音声を使います）。</p>
      </div>
      <AISettings />
      <Diagnose />
      <SyncSettings />
      <div className="sec"><h3>アプリとして使う</h3><p className="small" style={{ margin: 0 }}>AndroidのChromeで開き、メニュー（︙）→「ホーム画面に追加」または「アプリをインストール」を選ぶと、アプリのように使えます。</p>
        <div className="btnrow"><button className="btn" onClick={() => { void pullAll(); toast('最新のデータを読み込みました'); }}>データを読み込み直す</button></div></div>
    </>
  );
}
