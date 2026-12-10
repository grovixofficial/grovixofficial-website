import React from 'react';
import { CircleAlert, CircleCheck, Clock3 } from 'lucide-react';

/**
 * Small pieces the four dashboards on the desk computer share. Colours come
 * from the surface the app window sits on (light or dark, the visitor's
 * choice), so every piece works on both.
 */

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const inr = (n) => rupees.format(Math.round(n));
export const num = (n) => Math.round(n).toLocaleString('en-IN');

export const PERIODS = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

// How much bigger a week or a month is than one day, for the sample figures.
export const SCALE = { today: 1, week: 6.4, month: 26 };

// Labels along the bottom of the bar charts, per period.
export const BUCKETS = {
  today: ['9', '10', '11', '12', '1', '2', '3', '4', '5', '6'],
  week: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  month: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
};

// A panel of the dashboard, with its title and an optional control on the right.
export const Panel = ({ title, action, children, className = '' }) => (
  <section className={`flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-4 sm:p-5 ${className}`}>
    <div className="mb-3.5 flex min-h-8 items-center justify-between gap-3">
      <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
      {action}
    </div>
    {children}
  </section>
);

// A row of headline figures.
export const Stats = ({ items }) => (
  <dl className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
    {items.map(({ label, value, note }) => (
      <div key={label} className="rounded-2xl border border-line bg-surface px-4 py-3.5">
        <dt className="text-[12.5px] font-medium text-muted">{label}</dt>
        <dd className="mt-1 font-display text-[1.35rem] font-semibold leading-tight tracking-[-0.02em] text-ink tabular-nums">
          {value}
        </dd>
        {note && <dd className="mt-0.5 text-xs text-muted">{note}</dd>}
      </div>
    ))}
  </dl>
);

/**
 * One series of bars in the accent colour. Each column is a hit target the
 * full height of the chart; hovering it shows the exact figure. The same
 * figures sit in a table for screen readers.
 */
export const Bars = ({ data, format = num, unit }) => {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <figure>
      <div aria-hidden="true" className="flex h-32 items-end border-b border-line">
        {data.map((d) => (
          <div
            key={d.label}
            className="group relative flex h-full flex-1 cursor-default items-end justify-center px-px"
          >
            <div
              className="pc-bar w-full max-w-[18px] rounded-t-[4px] bg-accent transition-opacity group-hover:opacity-80"
              style={{ height: `${Math.max(2, (d.value / max) * 100)}%` }}
            />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-[11.5px] font-medium text-page opacity-0 transition-opacity group-hover:opacity-100">
              {d.label}: {format(d.value)}
            </span>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1.5 flex">
        {data.map((d) => (
          <span key={d.label} className="flex-1 text-center text-[11px] text-muted">
            {d.label}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.label}</th>
              <td>
                {format(d.value)}
                {unit ? ` ${unit}` : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

// State of a record, always as an icon and a word, never colour alone.
const STATUS = {
  done: { Icon: CircleCheck, className: 'text-accent-ink' },
  wait: { Icon: Clock3, className: 'text-muted' },
  warn: { Icon: CircleAlert, className: 'text-danger' },
};
export const Status = ({ tone = 'wait', children, wrap = false }) => {
  const { Icon, className } = STATUS[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium ${wrap ? '' : 'whitespace-nowrap'} ${className}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
      {children}
    </span>
  );
};

// A pill-shaped group of choices (one of them on).
export const Segmented = ({ label, options, value, onChange, small = false }) => (
  <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border border-line bg-page p-0.5">
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        role="radio"
        aria-checked={value === o.value}
        onClick={() => onChange(o.value)}
        className={`rounded-full font-medium transition-colors ${small ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-[13px]'} ${
          value === o.value ? 'bg-ink text-page' : 'text-muted hover:text-ink'
        }`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

export const Switch = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-line'}`}
  >
    <span
      className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
        checked ? 'translate-x-4' : ''
      }`}
    />
  </button>
);

// Small action buttons used inside the dashboards.
export const actionClass =
  'inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-[background-color,opacity,scale] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45';
export const primaryAction = `${actionClass} bg-accent text-on-accent hover:bg-accent-hover`;
export const quietAction = `${actionClass} border border-line bg-surface text-ink hover:border-ink/30`;

export const fieldClass =
  'h-9 w-full min-w-0 rounded-lg border border-line bg-page px-3 text-sm text-ink placeholder:text-muted focus:border-accent-ink focus:outline-none';

/**
 * The panels of a dashboard in the visitor's order and at their own widths.
 * `layout` is [{ id, on }], `meta` the dashboard's PANELS list (id, title,
 * size) and `panels` maps each id to its content.
 */
// Written out in full so Tailwind keeps the classes (see styles/pc.css).
const WIDTH = { full: 'pc-full', wide: 'pc-wide', narrow: 'pc-narrow', half: 'pc-half' };

export const PanelGrid = ({ layout, meta, panels }) => {
  const sizes = Object.fromEntries(meta.map((p) => [p.id, p.size]));
  const shown = layout.filter((p) => p.on && panels[p.id]);
  if (!shown.length) {
    return (
      <div className="grid min-h-[16rem] place-items-center rounded-2xl border border-dashed border-line p-8 text-center">
        <p className="max-w-[30ch] text-sm text-muted">Every panel is hidden. Turn one back on in Customize.</p>
      </div>
    );
  }
  return (
    <div className="pc-grid">
      {shown.map((p, i) => (
        <div key={p.id} className={`pc-cell ${WIDTH[sizes[p.id]] || WIDTH.half}`} style={{ '--i': i }}>
          {panels[p.id]}
        </div>
      ))}
    </div>
  );
};
