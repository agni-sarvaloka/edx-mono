"use client";

type Props = {
  closesAtIso: string;
  resolveDeadlineIso: string;
  onChange: (closesAtIso: string, resolveDeadlineIso: string) => void;
};

export function DateTimePicker({ closesAtIso, resolveDeadlineIso, onChange }: Props) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return (
    <div className="panel">
      <strong>Dates</strong>
      <p className="status">Timezone: {tz}</p>
      <div className="grid">
        <label>
          Market End Date
          <input type="datetime-local" value={closesAtIso} onChange={(e) => onChange(e.target.value, resolveDeadlineIso)} />
        </label>
        <label>
          Resolution Deadline
          <input type="datetime-local" value={resolveDeadlineIso} onChange={(e) => onChange(closesAtIso, e.target.value)} />
        </label>
      </div>
    </div>
  );
}
