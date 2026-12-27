import React from 'react';
import { Button } from '@heroui/react';

const days = [...'一二三四五六日'];
const initial = () => ({ start: '08:00', end: '18:00', days: [1, 2, 3, 4, 5, 6, 7] });

export default function RecordingSchedule({ setting, save, busy, draft, setDraft }) {
  // Keep unfinished edits across the panel's periodic settings refresh.
  const mode = draft?.mode ?? (setting.mode || 'all');
  const periods = draft?.periods ?? setting.periods ?? [];
  const scheduled = mode === 'scheduled';
  const edit = (rows) => setDraft({ mode, periods: rows });
  const update = (index, patch) => edit(periods.map((p, i) => i === index ? { ...p, ...patch } : p));
  const invalid = scheduled && (!periods.length || periods.some((p) =>
    !p.start || !p.end || p.start === p.end || !p.days.length));

  return (
    <fieldset className="rec-plan" disabled={busy}>
      <div className="seg" role="group" aria-label="录像模式">
        {['all', 'scheduled'].map((v) => (
          <button key={v} type="button" aria-pressed={mode === v} className={mode === v ? 'on' : ''}
            onClick={() => setDraft({ mode: v, periods: v === 'scheduled' && !periods.length ? [initial()] : periods })}>
            {v === 'all' ? '全天录像' : '定时录像'}
          </button>
        ))}
      </div>
      {scheduled && <>
        {periods.map((p, i) => (
          <div className="rec-period" key={i}>
            <div className="rec-clock">
              <input type="time" aria-label={`开始时间 ${i + 1}`} value={p.start}
                onChange={(e) => update(i, { start: e.target.value })} />
              <span>{p.end && p.end < p.start ? '至次日' : '至'}</span>
              <input type="time" aria-label={`结束时间 ${i + 1}`} value={p.end}
                onChange={(e) => update(i, { end: e.target.value })} />
              <button type="button" aria-label={`删除时段 ${i + 1}`} title="删除时段"
                onClick={() => edit(periods.filter((_, j) => j !== i))}>×</button>
            </div>
            <div className="rec-week" role="group" aria-label={`时段 ${i + 1} 开始日`}>
              {days.map((day, j) => {
                const n = j + 1;
                const on = p.days.includes(n);
                return <button type="button" key={day} aria-label={`星期${day}`} aria-pressed={on}
                  onClick={() => update(i, { days: on ? p.days.filter((d) => d !== n) : [...p.days, n].sort() })}>{day}</button>;
              })}
            </div>
          </div>
        ))}
        <span className="rec-meta">跨午夜的时段归开始日。</span>
        <Button size="sm" variant="outline" isDisabled={busy || periods.length >= 32}
          onPress={() => edit([...periods, initial()])}>+ 添加时段</Button>
        {invalid && <span className="rec-error">至少保留一个时段，每段需选择开始日，起止时间不能相同。</span>}
      </>}
      {draft && <div className="settings-actions">
        <Button size="sm" variant="ghost" isDisabled={busy} onPress={() => setDraft(null)}>取消</Button>
        <Button size="sm" isDisabled={busy || invalid} onPress={async () => {
          if (await save(scheduled ? draft : { mode: 'all' })) setDraft(null);
        }}>保存计划</Button>
      </div>}
    </fieldset>
  );
}
