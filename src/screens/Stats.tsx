import { LEVELS } from '../data/content';
import { useStore, streakNow, xpTotal } from '../lib/store';
import { addDays, today } from '../lib/util';

export default function Stats() {
  const { S } = useStore();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const mins = days.map(d => Math.floor((S.st[d]?.sec ?? 0) / 60)), mx = Math.max(10, ...mins);
  const all = Object.values(S.st), sp = all.reduce((a, s) => a + s.sp, 0), ss = all.reduce((a, s) => a + s.ss, 0);
  const lvLabel = LEVELS[S.lv].c + (S.up && S.lv < 4 ? ' → ' + LEVELS[S.lv + 1].c : '');
  return (
    <>
      <h2>記録</h2>
      <div className="kpi">
        <div><b>{streakNow()}日</b>連続</div>
        <div><b>{xpTotal()}</b>ポイント</div>
        <div><b>{Object.keys(S.cards).length}語</b>挑戦した単語</div>
        <div><b>{sp ? Math.round(ss / sp) : '–'}</b>発音の平均点</div>
      </div>
      <div className="sec"><h3>この7日間（分）</h3>
        <div className="bars">{days.map((d, i) => <div key={d}><span>{d.slice(5).replace('-', '/')}</span><i style={{ width: (mins[i] / mx) * 75 + '%' }} /><span>{mins[i]}</span></div>)}</div>
      </div>
      <div className="sec"><h3>レベル</h3><p style={{ margin: 0 }}>いまの設定：<b>{lvLabel}</b>{S.est && <><br />サムの見立て：<b>{S.est}</b></>}</p></div>
    </>
  );
}
