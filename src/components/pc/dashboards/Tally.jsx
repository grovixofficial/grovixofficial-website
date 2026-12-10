import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { BUCKETS, Bars, Panel, PanelGrid, SCALE, Segmented, Stats, Status, Switch, num, primaryAction, quietAction } from '../ui';

// Dispatch with a two-way Tally Prime bridge: every change to a dispatch
// becomes a voucher waiting to be written to Tally. All figures are sample data.

export const PANELS = [
  { id: 'kpis', title: 'Headline figures', size: 'full' },
  { id: 'manifest', title: 'Dispatch manifest', size: 'wide' },
  { id: 'sync', title: 'Tally Prime sync', size: 'narrow' },
  { id: 'trend', title: 'Dispatches', size: 'full' },
];

const STEPS = {
  packed: { label: 'Packed', next: 'transit', action: 'Send out', tone: 'wait' },
  transit: { label: 'In transit', next: 'delivered', action: 'Mark delivered', tone: 'wait' },
  delivered: { label: 'Delivered', tone: 'done' },
};

const SEED = [
  { lr: 'LR-2214', party: 'Ambica Steel', to: 'Bhavnagar', vehicle: 'GJ 01 KT 4471', status: 'delivered', synced: true },
  { lr: 'LR-2215', party: 'Vishal Hardware', to: 'Jaipur', vehicle: 'RJ 14 GB 2290', status: 'transit', synced: true },
  { lr: 'LR-2216', party: 'Patel Fabricators', to: 'Rajkot', vehicle: 'GJ 03 BW 8812', status: 'transit', synced: false },
  { lr: 'LR-2217', party: 'Nirmal Agro', to: 'Nashik', vehicle: 'MH 15 HC 1037', status: 'packed', synced: false },
  { lr: 'LR-2218', party: 'Shree Ganesh Auto Parts', to: 'Pune', vehicle: 'MH 12 RT 6604', status: 'packed', synced: false },
];

const TREND = {
  today: [2, 4, 3, 5, 1, 3, 6, 4, 2, 1],
  week: [21, 26, 19, 31, 24, 12, 0],
  month: [98, 112, 104, 121],
};

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'packed', label: 'Packed' },
  { value: 'transit', label: 'In transit' },
  { value: 'delivered', label: 'Delivered' },
];

const clock = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

const VOUCHER = { packed: 'Delivery note', transit: 'Delivery note', delivered: 'Sales voucher' };

const Tally = ({ layout, period }) => {
  const [rows, setRows] = useState(SEED);
  const [filter, setFilter] = useState('all');
  const [syncing, setSyncing] = useState(false);
  const [auto, setAuto] = useState(false);
  const [log, setLog] = useState([]);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  const pending = rows.filter((r) => !r.synced);

  const advance = (lr) =>
    setRows((all) => all.map((r) => (r.lr === lr && STEPS[r.status].next ? { ...r, status: STEPS[r.status].next, synced: false } : r)));

  // Write the waiting vouchers to Tally one at a time, so each lands in the log.
  useEffect(() => {
    if (!syncing) return undefined;
    const timer = setTimeout(() => {
      const next = rowsRef.current.find((r) => !r.synced);
      if (!next) {
        setSyncing(false);
        return;
      }
      setRows((all) => all.map((r) => (r.lr === next.lr ? { ...r, synced: true } : r)));
      setLog((all) => [{ id: `${next.lr}-${all.length}`, time: clock(), text: `${VOUCHER[next.status]} for ${next.lr} written` }, ...all].slice(0, 6));
    }, 520);
    return () => clearTimeout(timer);
  }, [syncing, rows]);

  // With auto sync on, a change starts a sync a moment later.
  useEffect(() => {
    if (!auto || syncing || !pending.length) return undefined;
    const timer = setTimeout(() => setSyncing(true), 900);
    return () => clearTimeout(timer);
  }, [auto, syncing, pending.length]);

  const shown = filter === 'all' ? rows : rows.filter((r) => r.status === filter);
  const count = (s) => rows.filter((r) => r.status === s).length;

  const panels = {
    kpis: (
      <Stats
        items={[
          { label: 'Dispatches', value: num(Math.round(22 * SCALE[period])) },
          { label: 'In transit', value: num(count('transit')) },
          { label: 'Delivered', value: num(count('delivered')) },
          { label: 'Waiting for Tally', value: num(pending.length) },
        ]}
      />
    ),

    manifest: (
      <Panel title="Dispatch manifest" action={<Segmented label="Show dispatches" options={FILTERS} value={filter} onChange={setFilter} small />}>
        <ul className="space-y-2">
          {shown.map((r) => {
            const step = STEPS[r.status];
            return (
              <li key={r.lr} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 rounded-xl border border-line px-3.5 py-3 sm:grid-cols-[1fr_7rem_auto]">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-ink">
                    {r.lr} <span className="font-normal text-muted">to {r.to}</span>
                  </p>
                  <p className="truncate text-[12.5px] text-muted">
                    {r.party}, <span className="font-mono text-[11.5px]">{r.vehicle}</span>
                  </p>
                </div>
                <div className="flex flex-col items-end gap-0.5 sm:items-start">
                  <Status tone={step.tone}>{step.label}</Status>
                  <Status tone={r.synced ? 'done' : 'wait'}>{r.synced ? 'In Tally' : 'Not in Tally yet'}</Status>
                </div>
                {step.next ? (
                  <button type="button" onClick={() => advance(r.lr)} className={`${quietAction} col-span-2 sm:col-span-1`}>
                    {step.action}
                  </button>
                ) : (
                  <span className="hidden sm:block sm:w-[7.5rem]" />
                )}
              </li>
            );
          })}
          {!shown.length && (
            <li className="rounded-xl border border-dashed border-line px-3 py-6 text-center text-[13px] text-muted">
              No dispatches here right now.
            </li>
          )}
        </ul>
      </Panel>
    ),

    sync: (
      <Panel title="Tally Prime sync">
        <p className="font-display text-[2rem] font-semibold leading-none tabular-nums text-ink">{pending.length}</p>
        <p className="mt-1 text-[13px] text-muted">{pending.length === 1 ? 'voucher' : 'vouchers'} waiting to be written</p>
        <button
          type="button"
          onClick={() => setSyncing(true)}
          disabled={syncing || !pending.length}
          className={`${primaryAction} mt-4 w-full`}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden="true" />
          {syncing ? 'Writing to Tally' : 'Sync now'}
        </button>
        <div className="mt-4 flex items-center justify-between gap-3 text-[13px] text-ink">
          <span id="pc-auto-sync">Sync on every change</span>
          <Switch checked={auto} onChange={setAuto} label="Sync on every change" />
        </div>
        <ol aria-live="polite" className="mt-4 space-y-1.5 border-t border-line pt-3">
          {log.map((entry) => (
            <li key={entry.id} className="pc-pop flex gap-2 text-[12px]">
              <span className="font-mono text-muted">{entry.time}</span>
              <span className="text-ink">{entry.text}</span>
            </li>
          ))}
          {!log.length && <li className="text-[12.5px] text-muted">Nothing written yet in this session.</li>}
        </ol>
      </Panel>
    ),

    trend: (
      <Panel title="Dispatches">
        <Bars data={BUCKETS[period].map((label, i) => ({ label, value: TREND[period][i] }))} />
      </Panel>
    ),
  };

  return <PanelGrid layout={layout} meta={PANELS} panels={panels} />;
};

export default Tally;
