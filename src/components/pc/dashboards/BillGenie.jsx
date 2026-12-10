import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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

// Cloud ERP for MSMEs: raise a GST invoice and watch it post to the ledger.
// The seller is in Gujarat, so a Gujarat buyer pays CGST and SGST and any
// other state pays IGST. All figures are sample data.

export const PANELS = [
  { id: 'kpis', title: 'Headline figures', size: 'full' },
  { id: 'invoice', title: 'New GST invoice', size: 'wide' },
  { id: 'recent', title: 'Recent invoices', size: 'narrow' },
  { id: 'ledger', title: 'Ledger', size: 'half' },
  { id: 'sales', title: 'Sales', size: 'half' },
];

const HOME_STATE = 'Gujarat';

const CUSTOMERS = [
  { id: 'mahavir', name: 'Mahavir Traders', city: 'Ahmedabad', state: 'Gujarat' },
  { id: 'sai', name: 'Sai Packaging', city: 'Surat', state: 'Gujarat' },
  { id: 'om', name: 'Om Industrial Supplies', city: 'Indore', state: 'Madhya Pradesh' },
];

const PRODUCTS = [
  { id: 'box', name: 'Corrugated box, 5 ply', hsn: '4819', rate: 42, gst: 18 },
  { id: 'kraft', name: 'Kraft paper roll', hsn: '4804', rate: 1850, gst: 12 },
  { id: 'film', name: 'Stretch film, 23 micron', hsn: '3920', rate: 165, gst: 18 },
  { id: 'tape', name: 'Packing tape, 48 mm', hsn: '3919', rate: 38, gst: 18 },
];

const SEED = [
  { no: 'INV/26-27/0147', customer: 'Sai Packaging', total: 48380, paid: false },
  { no: 'INV/26-27/0146', customer: 'Om Industrial Supplies', total: 126440, paid: true },
  { no: 'INV/26-27/0145', customer: 'Mahavir Traders', total: 31270, paid: false },
];

const SALES = {
  today: [0, 18400, 31200, 9600, 0, 22800, 41500, 12300, 27900, 6400],
  week: [182400, 214900, 166300, 241700, 198200, 94600, 0],
  month: [812000, 946500, 768200, 1021400],
};

const product = (id) => PRODUCTS.find((p) => p.id === id);

const totalsFor = (lines, interState) => {
  let taxable = 0;
  let tax = 0;
  lines.forEach((l) => {
    const p = product(l.product);
    const value = p.rate * (Number(l.qty) || 0);
    taxable += value;
    tax += (value * p.gst) / 100;
  });
  return { taxable, tax, total: taxable + tax, interState };
};

let lineKey = 0;
const newLine = (productId = 'box', qty = 100) => ({ key: (lineKey += 1), product: productId, qty });

const BillGenie = ({ layout, period }) => {
  const [customerId, setCustomerId] = useState(CUSTOMERS[0].id);
  const [lines, setLines] = useState(() => [newLine('box', 400), newLine('tape', 120)]);
  const [invoices, setInvoices] = useState(SEED);
  const [created, setCreated] = useState({ count: 0, taxable: 0, tax: 0 });

  const customer = CUSTOMERS.find((c) => c.id === customerId);
  const t = totalsFor(lines, customer.state !== HOME_STATE);
  const canSave = lines.length > 0 && t.taxable > 0;

  const update = (key, patch) => setLines((all) => all.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  const save = () => {
    if (!canSave) return;
    const no = `INV/26-27/${String(148 + created.count).padStart(4, '0')}`;
    setInvoices((all) => [{ no, customer: customer.name, total: Math.round(t.total), paid: false, fresh: true }, ...all]);
    setCreated((c) => ({ count: c.count + 1, taxable: c.taxable + t.taxable, tax: c.tax + t.tax }));
    setLines([newLine()]);
  };

  const markPaid = (no) => setInvoices((all) => all.map((inv) => (inv.no === no ? { ...inv, paid: true } : inv)));

  const due = invoices.filter((i) => !i.paid).reduce((s, i) => s + i.total, 0);
  const received = invoices.filter((i) => i.paid).reduce((s, i) => s + i.total, 0);
  const sales = 214000 * SCALE[period] + created.taxable;
  const gst = 38500 * SCALE[period] + created.tax;

  const panels = {
    kpis: (
      <Stats
        items={[
          { label: 'Sales before tax', value: inr(sales) },
          { label: 'GST collected', value: inr(gst) },
          { label: 'To be received', value: inr(due) },
          { label: 'Invoices raised', value: num(Math.round(9 * SCALE[period]) + created.count) },
        ]}
      />
    ),

    invoice: (
      <Panel title="New GST invoice">
        <label className="block text-[13px] font-medium text-ink">
          Bill to
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className={`${fieldClass} mt-1.5`}>
            {CUSTOMERS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}, {c.city} ({c.state})
              </option>
            ))}
          </select>
        </label>

        <div className="mt-4 space-y-2">
          <div aria-hidden="true" className="hidden grid-cols-[1fr_5.5rem_6.5rem_2rem] gap-2 px-0.5 text-xs text-muted sm:grid">
            <span>Item</span>
            <span>Qty</span>
            <span className="text-right">Amount</span>
            <span />
          </div>
          {lines.map((l, i) => {
            const p = product(l.product);
            return (
              <div key={l.key} className="pc-pop grid grid-cols-[1fr_5rem_2rem] items-center gap-2 sm:grid-cols-[1fr_5.5rem_6.5rem_2rem]">
                <select
                  aria-label={`Item on line ${i + 1}`}
                  value={l.product}
                  onChange={(e) => update(l.key, { product: e.target.value })}
                  className={fieldClass}
                >
                  {PRODUCTS.map((pr) => (
                    <option key={pr.id} value={pr.id}>
                      {pr.name} ({inr(pr.rate)}, GST {pr.gst}%)
                    </option>
                  ))}
                </select>
                <input
                  aria-label={`Quantity on line ${i + 1}`}
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={l.qty}
                  onChange={(e) => update(l.key, { qty: e.target.value.replace(/[^\d]/g, '') })}
                  className={`${fieldClass} tabular-nums`}
                />
                <span className="hidden text-right text-[13px] tabular-nums text-ink sm:block">
                  {inr(p.rate * (Number(l.qty) || 0))}
                </span>
                <button
                  type="button"
                  onClick={() => setLines((all) => all.filter((x) => x.key !== l.key))}
                  aria-label={`Remove line ${i + 1}`}
                  className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-line hover:text-ink"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
          <button type="button" onClick={() => setLines((all) => [...all, newLine('film', 20)])} className={quietAction}>
            <Plus className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
            Add a line
          </button>
        </div>

        <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-muted">Taxable value</dt>
            <dd className="tabular-nums text-ink">{inr(t.taxable)}</dd>
          </div>
          {t.interState ? (
            <div className="flex justify-between">
              <dt className="text-muted">IGST, {customer.state}</dt>
              <dd className="tabular-nums text-ink">{inr(t.tax)}</dd>
            </div>
          ) : (
            <>
              <div className="flex justify-between">
                <dt className="text-muted">CGST</dt>
                <dd className="tabular-nums text-ink">{inr(t.tax / 2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">SGST</dt>
                <dd className="tabular-nums text-ink">{inr(t.tax / 2)}</dd>
              </div>
            </>
          )}
          <div className="flex items-baseline justify-between pt-1">
            <dt className="font-semibold text-ink">Invoice total</dt>
            <dd className="font-display text-xl font-semibold tabular-nums text-ink">{inr(t.total)}</dd>
          </div>
        </dl>
        <button type="button" onClick={save} disabled={!canSave} className={`${primaryAction} mt-4 self-end`}>
          Save invoice
        </button>
      </Panel>
    ),

    recent: (
      <Panel title="Recent invoices">
        <ul className="space-y-2.5">
          {invoices.slice(0, 5).map((inv) => (
            <li key={inv.no} className={`rounded-xl border border-line px-3.5 py-3 ${inv.fresh ? 'pc-pop' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[12px] text-muted">{inv.no}</span>
                <Status tone={inv.paid ? 'done' : 'wait'}>{inv.paid ? 'Paid' : 'Due'}</Status>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="truncate text-[13px] font-medium text-ink">{inv.customer}</span>
                <span className="shrink-0 text-[13px] tabular-nums text-ink">{inr(inv.total)}</span>
              </div>
              {!inv.paid && (
                <button type="button" onClick={() => markPaid(inv.no)} className={`${quietAction} mt-2.5 w-full`}>
                  Record payment
                </button>
              )}
            </li>
          ))}
        </ul>
      </Panel>
    ),

    ledger: (
      <Panel title="Ledger">
        <table className="w-full text-[13px]">
          <thead className="text-xs text-muted">
            <tr>
              <th className="pb-2 text-left font-medium">Account</th>
              <th className="pb-2 text-right font-medium">Balance</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {[
              ['Sales', 1842600 + created.taxable],
              ['GST payable', 331700 + created.tax],
              ['Debtors', due],
              ['Bank, HDFC current', 964300 + received],
            ].map(([name, value]) => (
              <tr key={name} className="border-t border-line">
                <td className="py-2.5 text-ink">{name}</td>
                <td className="py-2.5 text-right text-ink">{inr(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-muted">Every saved invoice posts here as it is saved.</p>
      </Panel>
    ),

    sales: (
      <Panel title="Sales before tax">
        <Bars data={BUCKETS[period].map((label, i) => ({ label, value: SALES[period][i] }))} format={inr} />
      </Panel>
    ),
  };

  return <PanelGrid layout={layout} meta={PANELS} panels={panels} />;
};

export default BillGenie;
