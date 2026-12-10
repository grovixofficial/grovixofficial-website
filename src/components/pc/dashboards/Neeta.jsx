import React, { useMemo, useState } from 'react';
import { Plus, Search, Undo2 } from 'lucide-react';
import {
  BUCKETS,
  Bars,
  Panel,
  PanelGrid,
  SCALE,
  Stats,
  Status,
  fieldClass,
  inr,
  num,
  primaryAction,
  quietAction,
} from '../ui';

// Manufacturing ERP: stock is allocated to sales orders, and allocated stock
// goes out on a delivery challan. All figures are sample data.

export const PANELS = [
  { id: 'kpis', title: 'Headline figures', size: 'full' },
  { id: 'stock', title: 'Stock and allocation', size: 'wide' },
  { id: 'challan', title: 'Delivery challan', size: 'narrow' },
  { id: 'orders', title: 'Open sales orders', size: 'half' },
  { id: 'inward', title: 'Material inward', size: 'half' },
];

const ITEMS = [
  { code: 'CR-0.8', name: 'CR coil 0.8 mm', grade: 'IS 513 D', onHand: 18400, reserved: 4200 },
  { code: 'CR-1.2', name: 'CR sheet 1.2 mm', grade: 'IS 513 DD', onHand: 9600, reserved: 2800 },
  { code: 'HR-2.0', name: 'HR plate 2.0 mm', grade: 'IS 2062 E250', onHand: 12800, reserved: 6100 },
  { code: 'GI-0.6', name: 'GI sheet 0.6 mm', grade: 'IS 277 Z120', onHand: 5400, reserved: 900 },
  { code: 'SS-1.0', name: 'SS 304 sheet 1.0 mm', grade: 'ASTM A240', onHand: 2300, reserved: 1500 },
];

const ORDERS = [
  { id: 'SO-2481', party: 'Patel Fabricators, Rajkot', need: 6000, allocated: 2500 },
  { id: 'SO-2486', party: 'Shree Ganesh Auto Parts, Pune', need: 4500, allocated: 0 },
  { id: 'SO-2490', party: 'Krishna Panels, Vadodara', need: 8000, allocated: 1200 },
];

const INWARD = {
  today: [0, 1800, 2400, 0, 3100, 1200, 0, 2600, 900, 400],
  week: [11800, 9400, 14200, 8600, 12900, 6100, 0],
  month: [52800, 61400, 48900, 57300],
};

// The columns of a stock row: name, then (wide screens) three figures, then
// the allocate button.
const STOCK_ROW = 'grid-cols-[1fr_auto] items-center gap-x-3 sm:grid-cols-[1fr_4.5rem_4.5rem_4.5rem_auto]';

const STEP = 500; // kg allocated per click
const RATE = 68; // ₹ per kg, for the sample dispatch value

const Neeta = ({ layout, period }) => {
  const [items, setItems] = useState(ITEMS);
  const [orders, setOrders] = useState(ORDERS);
  const [orderId, setOrderId] = useState(ORDERS[0].id);
  const [drafts, setDrafts] = useState({});
  const [issued, setIssued] = useState([]);
  const [query, setQuery] = useState('');

  const draft = drafts[orderId] || [];
  const order = orders.find((o) => o.id === orderId);

  const changeReserved = (code, kg) =>
    setItems((list) => list.map((it) => (it.code === code ? { ...it, reserved: it.reserved + kg } : it)));
  const changeAllocated = (id, kg) =>
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, allocated: o.allocated + kg } : o)));

  const allocate = (item) => {
    const kg = Math.min(STEP, item.onHand - item.reserved);
    if (kg <= 0) return;
    changeReserved(item.code, kg);
    changeAllocated(orderId, kg);
    setDrafts((all) => {
      const lines = all[orderId] || [];
      const found = lines.find((l) => l.code === item.code);
      const next = found
        ? lines.map((l) => (l.code === item.code ? { ...l, kg: l.kg + kg } : l))
        : [...lines, { code: item.code, name: item.name, kg }];
      return { ...all, [orderId]: next };
    });
  };

  const unallocate = (line) => {
    changeReserved(line.code, -line.kg);
    changeAllocated(orderId, -line.kg);
    setDrafts((all) => ({ ...all, [orderId]: (all[orderId] || []).filter((l) => l.code !== line.code) }));
  };

  const issue = () => {
    const kg = draft.reduce((sum, l) => sum + l.kg, 0);
    if (!kg) return;
    // The stock leaves the yard: on hand and reserved both drop.
    setItems((list) =>
      list.map((it) => {
        const line = draft.find((l) => l.code === it.code);
        return line ? { ...it, onHand: it.onHand - line.kg, reserved: it.reserved - line.kg } : it;
      })
    );
    setIssued((list) => [{ no: `DC-${1043 + list.length}`, order: order.id, party: order.party, kg }, ...list]);
    setDrafts((all) => ({ ...all, [orderId]: [] }));
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((it) => `${it.name} ${it.code} ${it.grade}`.toLowerCase().includes(q)) : items;
  }, [items, query]);

  const onHand = items.reduce((sum, it) => sum + it.onHand, 0);
  const free = items.reduce((sum, it) => sum + it.onHand - it.reserved, 0);
  const challans = Math.round(14 * SCALE[period]) + issued.length;
  const value = 412000 * SCALE[period] + issued.reduce((sum, c) => sum + c.kg * RATE, 0);

  const panels = {
    kpis: (
      <Stats
        items={[
          { label: 'Stock on hand', value: `${(onHand / 1000).toFixed(1)} t` },
          { label: 'Free to allocate', value: `${(free / 1000).toFixed(1)} t` },
          { label: 'Challans issued', value: num(challans) },
          { label: 'Dispatch value', value: inr(value) },
        ]}
      />
    ),

    stock: (
      <Panel
        title="Stock and allocation"
        action={
          <label className="flex items-center gap-2 whitespace-nowrap text-[13px] text-muted">
            <span className="hidden sm:inline">Allocate to</span>
            <select
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className={`${fieldClass} h-8 w-auto pr-7 text-[13px]`}
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id}
                </option>
              ))}
            </select>
          </label>
        }
      >
        <label className="relative mb-3 block">
          <span className="sr-only">Search stock</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by item, code or grade"
            className={`${fieldClass} pl-9`}
          />
        </label>
        {/* Wide screens: columns. Phones: the figures go under the name. */}
        <div aria-hidden="true" className={`${STOCK_ROW} hidden pb-2 text-xs font-medium text-muted sm:grid`}>
          <span>Item</span>
          <span className="text-right">On hand</span>
          <span className="text-right">Reserved</span>
          <span className="text-right">Free</span>
          <span />
        </div>
        <ul className="text-[13px]">
          {shown.map((it) => {
            const freeKg = it.onHand - it.reserved;
            return (
              <li key={it.code} className={`${STOCK_ROW} grid border-t border-line py-2.5`}>
                <div className="min-w-0">
                  <span className="block font-medium text-ink">{it.name}</span>
                  <span className="font-mono text-[11.5px] text-muted">
                    {it.code} {it.grade}
                  </span>
                  <span className="mt-1 block text-xs tabular-nums text-muted sm:hidden">
                    On hand {num(it.onHand)}, reserved {num(it.reserved)},{' '}
                    <span className="font-medium text-ink">free {num(freeKg)}</span>
                  </span>
                </div>
                <span className="hidden text-right tabular-nums text-ink sm:block">{num(it.onHand)}</span>
                <span className="hidden text-right tabular-nums text-muted sm:block">{num(it.reserved)}</span>
                <span className="hidden text-right font-medium tabular-nums text-ink sm:block">{num(freeKg)}</span>
                <button
                  type="button"
                  onClick={() => allocate(it)}
                  disabled={freeKg <= 0}
                  className={`${quietAction} justify-self-end`}
                  aria-label={`Allocate ${num(Math.min(STEP, Math.max(freeKg, 0)))} kg of ${it.name} to ${orderId}`}
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                  {num(Math.min(STEP, Math.max(freeKg, 0)))} kg
                </button>
              </li>
            );
          })}
          {!shown.length && (
            <li className="border-t border-line px-1 py-6 text-center text-muted">No stock matches “{query}”.</li>
          )}
        </ul>
        <p className="mt-2 text-xs text-muted">Weights in kg.</p>
      </Panel>
    ),

    challan: (
      <Panel title="Delivery challan">
        <p className="text-[13px] text-muted">
          <span className="font-medium text-ink">{order.id}</span> {order.party}
        </p>
        <ul className="mt-3 flex-1 space-y-2">
          {draft.map((line) => (
            <li key={line.code} className="pc-pop flex items-center justify-between gap-2 rounded-lg bg-page px-3 py-2 text-[13px]">
              <span className="min-w-0 truncate text-ink">{line.name}</span>
              <span className="flex shrink-0 items-center gap-2 tabular-nums text-ink">
                {num(line.kg)} kg
                <button
                  type="button"
                  onClick={() => unallocate(line)}
                  aria-label={`Take ${line.name} off the challan`}
                  className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-line hover:text-ink"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </span>
            </li>
          ))}
          {!draft.length && (
            <li className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-[13px] text-muted">
              Allocate stock to put it on this challan.
            </li>
          )}
        </ul>
        <button type="button" onClick={issue} disabled={!draft.length} className={`${primaryAction} mt-4 w-full`}>
          Issue challan
          {draft.length > 0 && <span className="tabular-nums">({num(draft.reduce((s, l) => s + l.kg, 0))} kg)</span>}
        </button>
        {issued.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-line pt-3">
            {issued.slice(0, 3).map((c) => (
              <li key={c.no} className="pc-pop flex items-center justify-between gap-2 text-[12.5px]">
                <Status tone="done">{c.no} issued</Status>
                <span className="tabular-nums text-muted">
                  {c.order}, {num(c.kg)} kg
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    ),

    orders: (
      <Panel title="Open sales orders">
        <ul className="space-y-3">
          {orders.map((o) => {
            const ready = o.allocated >= o.need;
            return (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => setOrderId(o.id)}
                  aria-pressed={o.id === orderId}
                  className={`w-full rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    o.id === orderId ? 'border-accent-ink bg-accent-soft' : 'border-line hover:border-ink/25'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-ink">{o.id}</span>
                    <Status tone={ready ? 'done' : 'wait'}>{ready ? 'Ready to dispatch' : 'Part allocated'}</Status>
                  </span>
                  <span className="mt-0.5 block truncate text-[12.5px] text-muted">{o.party}</span>
                  <span className="mt-2 flex items-center gap-2.5">
                    <span className="h-1 rounded-full bg-accent transition-[width] duration-500" style={{ width: `${Math.min(100, (o.allocated / o.need) * 100) * 0.7}%` }} />
                    <span className="shrink-0 text-xs tabular-nums text-muted">
                      {num(o.allocated)} of {num(o.need)} kg
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>
    ),

    inward: (
      <Panel title="Material inward, kg">
        <Bars data={BUCKETS[period].map((label, i) => ({ label, value: INWARD[period][i] }))} unit="kg" />
      </Panel>
    ),
  };

  return <PanelGrid layout={layout} meta={PANELS} panels={panels} />;
};

export default Neeta;
