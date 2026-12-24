import React, { useState } from 'react';

export interface Day { date: string; views: number; visitors: number }
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

// One bar per day. Hover or tap a day for its numbers; the table has them all.
export const VisitorChart: React.FC<{ days: Day[] }> = ({ days }) => {
  const [active, setActive] = useState<number | null>(null);
  const top = Math.max(4, ...days.map((d) => d.visitors));
  if (!days.some((d) => d.views)) return <p className="text-sm text-ink-muted">No visits counted yet. A chart appears here after the first one.</p>;
  const shown = active === null ? null : days[active];
  return (
    <figure>
      <figcaption className="flex justify-between gap-4 text-sm text-ink-muted mb-3 h-5">
        <span>Visitors per day</span>
        <span aria-live="polite">{shown && <><b className="text-ink-text">{shown.visitors}</b> visitors, {shown.views} page views, {day(shown.date)}</>}</span>
      </figcaption>
      <div className="relative h-36 border-b border-ink-line" onMouseLeave={() => setActive(null)}>
        <div className="absolute inset-x-0 top-0 border-t border-ink-line/60 text-xs text-ink-muted"><span className="absolute left-0 top-1">{top}</span></div>
        <div className="absolute inset-0 flex items-end">
          {days.map((d, i) => (
            <div key={d.date} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} className={`flex-1 h-full flex items-end justify-center px-px ${active === i ? 'bg-ink-raised' : ''}`}>
              <div className="w-full max-w-[18px] rounded-t bg-midnight" style={{ height: `${(d.visitors / top) * 85}%` }} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-between text-xs text-ink-muted mt-2"><span>{day(days[0].date)}</span><span>{day(days[days.length - 1].date)}</span></div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-ink-muted hover:text-ink-text w-fit">Show as a table</summary>
        <div className="max-h-64 overflow-y-auto mt-2">
          <table className="w-full max-w-md text-left tabular-nums">
            <thead className="text-ink-muted"><tr><th className="font-medium py-1">Day</th><th className="font-medium">Visitors</th><th className="font-medium">Page views</th></tr></thead>
            <tbody>{[...days].reverse().map((d) => <tr key={d.date} className="border-t border-ink-line"><td className="py-1">{day(d.date)}</td><td>{d.visitors}</td><td>{d.views}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </figure>
  );
};
