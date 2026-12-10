import React, { useEffect, useRef, useState } from 'react';
import { Mail, MessageCircle, ScanLine } from 'lucide-react';
import { prefersStill } from '../../../lib/media';
import { Panel, PanelGrid, SCALE, Stats, Status, inr, num, primaryAction, quietAction } from '../ui';

// AI invoice reading: a vendor invoice arrives, its fields are read off the
// page, and every line is checked against the purchase order before it is
// posted to SAP Business One. All documents and figures are sample data.

export const PANELS = [
  { id: 'kpis', title: 'Headline figures', size: 'full' },
  { id: 'document', title: 'Invoice reader', size: 'wide' },
  { id: 'inbox', title: 'Inbox', size: 'narrow' },
  { id: 'match', title: 'Purchase order check', size: 'full' },
];

const DOCS = [
  {
    id: 'bb',
    vendor: 'Bharat Bearings Pvt Ltd',
    gstin: '24AABCB4471K1ZQ',
    no: 'BB/2026/3381',
    date: '08 Dec 2026',
    po: 'PO-7712',
    via: 'mail',
    lines: [
      { item: 'Ball bearing 6205 ZZ', qty: 200, rate: 96, poQty: 200, poRate: 96 },
      { item: 'Taper roller bearing 30206', qty: 60, rate: 412, poQty: 60, poRate: 398 },
      { item: 'Oil seal 35 x 52 x 7', qty: 150, rate: 18, poQty: 150, poRate: 18 },
    ],
  },
  {
    id: 'sc',
    vendor: 'Sunrise Chemicals',
    gstin: '24AAKFS2290M1Z5',
    no: 'SC-1129',
    date: '09 Dec 2026',
    po: 'PO-7698',
    via: 'whatsapp',
    lines: [
      { item: 'Industrial degreaser, 20 L', qty: 12, rate: 2350, poQty: 12, poRate: 2350 },
      { item: 'Cutting oil, 26 L', qty: 8, rate: 3180, poQty: 8, poRate: 3180 },
    ],
  },
  {
    id: 'gf',
    vendor: 'Gujarat Fasteners',
    gstin: '24AAGCG8812P1ZK',
    no: 'GF/26/0912',
    date: '10 Dec 2026',
    po: 'PO-7720',
    via: 'mail',
    lines: [
      { item: 'Hex bolt M12 x 50', qty: 1000, rate: 7.4, poQty: 1000, poRate: 7.4 },
      { item: 'Spring washer M12', qty: 1000, rate: 0.9, poQty: 1000, poRate: 0.9 },
      { item: 'Hex nut M12', qty: 950, rate: 2.1, poQty: 1000, poRate: 2.1 },
    ],
  },
];

const GST = 0.18;
const subtotal = (doc) => doc.lines.reduce((s, l) => s + l.qty * l.rate, 0);
const total = (doc) => subtotal(doc) * (1 + GST);

// What the check found on one line.
const verdict = (l) => {
  if (l.rate !== l.poRate) return { tone: 'warn', text: `Rate ${inr(l.rate)}, PO says ${inr(l.poRate)}` };
  if (l.qty !== l.poQty) return { tone: 'warn', text: `${num(l.qty)} billed, PO says ${num(l.poQty)}` };
  return { tone: 'done', text: 'Matches the PO' };
};

const READ_TIME = 1700;

// Columns of the purchase order check on wide screens.
const MATCH_ROW = 'md:grid-cols-[1.3fr_7.5rem_1.5fr_auto] md:items-center md:gap-x-4';

const Invoice = ({ layout, period }) => {
  const [docId, setDocId] = useState(DOCS[0].id);
  // Per document: 'new' | 'reading' | 'read' | 'posted'
  const [state, setState] = useState({ bb: 'new', sc: 'new', gf: 'new' });
  // Per document and line: 'accept' | 'hold'
  const [decisions, setDecisions] = useState({});
  const [posted, setPosted] = useState({});

  const doc = DOCS.find((d) => d.id === docId);
  const stage = state[docId];

  // Each read finishes on its own timer, so switching to another invoice
  // part way through does not leave the first one stuck.
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const read = () => {
    const id = docId;
    if (prefersStill()) {
      setState((s) => ({ ...s, [id]: 'read' }));
      return;
    }
    setState((s) => ({ ...s, [id]: 'reading' }));
    timers.current.push(setTimeout(() => setState((s) => ({ ...s, [id]: 'read' })), READ_TIME));
  };

  const decide = (i, value) => setDecisions((d) => ({ ...d, [`${docId}:${i}`]: value }));
  const flagged = doc.lines.map((l, i) => [l, i]).filter(([l]) => verdict(l).tone === 'warn');
  const allDecided = flagged.every(([, i]) => decisions[`${docId}:${i}`]);
  const held = flagged.filter(([, i]) => decisions[`${docId}:${i}`] === 'hold').length;

  const post = () => {
    setState((s) => ({ ...s, [docId]: 'posted' }));
    setPosted((p) => ({ ...p, [docId]: { doc: 5001240 + Object.keys(p).length, held } }));
  };

  const postedCount = Object.keys(posted).length;
  const waiting = DOCS.filter((d) => state[d.id] === 'read').length;
  const known = stage === 'read' || stage === 'posted';

  const fields = [
    ['Vendor', doc.vendor],
    ['GSTIN', doc.gstin],
    ['Invoice number', doc.no],
    ['Invoice date', doc.date],
    ['PO reference', doc.po],
    ['Total with GST', inr(total(doc))],
  ];

  const panels = {
    kpis: (
      <Stats
        items={[
          { label: 'Invoices read', value: num(Math.round(31 * SCALE[period]) + postedCount) },
          { label: 'Lines checked', value: num(Math.round(118 * SCALE[period])) },
          { label: 'Waiting for review', value: num(waiting) },
          { label: 'Posted to SAP B1', value: num(Math.round(29 * SCALE[period]) + postedCount) },
        ]}
      />
    ),

    document: (
      <Panel
        title="Invoice reader"
        action={
          stage === 'new' ? (
            <button type="button" onClick={read} className={primaryAction}>
              <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
              Read invoice
            </button>
          ) : (
            <Status tone={stage === 'reading' ? 'wait' : 'done'}>{stage === 'reading' ? 'Reading the page' : 'Read'}</Status>
          )
        }
      >
        <div className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
          {/* The page as it came in. Paper stays white in either theme. */}
          <div className={`pc-paper relative overflow-hidden rounded-lg bg-[#FDFDFC] p-4 text-[#14161A] shadow-[0_1px_0_rgba(20,22,26,0.06),0_8px_24px_-12px_rgba(20,22,26,0.25)] ${stage === 'reading' ? 'is-reading' : ''}`}>
            <p className="text-[13px] font-semibold">{doc.vendor}</p>
            <p className="font-mono text-[10.5px] text-[#585B64]">GSTIN {doc.gstin}</p>
            <div className="mt-3 flex justify-between text-[11px] text-[#585B64]">
              <span>
                Tax invoice <span className="font-mono text-[#14161A]">{doc.no}</span>
              </span>
              <span>{doc.date}</span>
            </div>
            <p className="text-[11px] text-[#585B64]">
              Against <span className="font-mono text-[#14161A]">{doc.po}</span>
            </p>
            <table className="mt-3 w-full text-[11px]">
              <tbody>
                {doc.lines.map((l) => (
                  <tr key={l.item} className="border-t border-[#E3E3DE]">
                    <td className="py-1.5 pr-2">{l.item}</td>
                    <td className="py-1.5 text-right tabular-nums">{num(l.qty)}</td>
                    <td className="py-1.5 text-right tabular-nums">{inr(l.qty * l.rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 border-t border-[#14161A] pt-1.5 text-right text-[12px] font-semibold tabular-nums">
              {inr(total(doc))} incl. GST
            </p>
            {stage === 'reading' && <span aria-hidden="true" className="pc-scan" />}
          </div>

          {/* What was read off it. */}
          <dl className="space-y-2.5" aria-live="polite">
            {fields.map(([label, value], i) => (
              <div key={label} className="rounded-lg border border-line px-3 py-2">
                <dt className="text-[11.5px] text-muted">{label}</dt>
                <dd className="mt-0.5 min-h-[1.25rem] text-[13px] font-medium text-ink">
                  {known ? (
                    <span className="pc-field" style={{ '--i': i }}>
                      {value}
                    </span>
                  ) : stage === 'reading' ? (
                    <span className="pc-skeleton block h-4 w-3/4 rounded" />
                  ) : (
                    <span className="text-muted">Not read yet</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Panel>
    ),

    inbox: (
      <Panel title="Inbox">
        <ul className="space-y-2">
          {DOCS.map((d) => {
            const s = state[d.id];
            const Icon = d.via === 'whatsapp' ? MessageCircle : Mail;
            return (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => setDocId(d.id)}
                  aria-pressed={d.id === docId}
                  className={`w-full rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    d.id === docId ? 'border-accent-ink bg-accent-soft' : 'border-line hover:border-ink/25'
                  }`}
                >
                  <span className="flex items-center gap-2 text-[12px] text-muted">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {d.via === 'whatsapp' ? 'WhatsApp' : 'Email'}, {d.date}
                  </span>
                  <span className="mt-1 block truncate text-[13px] font-semibold text-ink">{d.vendor}</span>
                  <span className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-[12.5px] tabular-nums text-ink">{inr(total(d))}</span>
                    <Status tone={s === 'posted' ? 'done' : s === 'read' ? 'warn' : 'wait'}>
                      {s === 'posted' ? 'Posted' : s === 'read' ? 'Review' : s === 'reading' ? 'Reading' : 'New'}
                    </Status>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>
    ),

    match: (
      <Panel title={`Check against ${doc.po}`}>
        {!known ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-[13px] text-muted">
            Read the invoice first. Each line is then checked against the purchase order.
          </p>
        ) : (
          <>
            {/* Wide screens: columns. Phones: one line under the other. */}
            <div aria-hidden="true" className={`${MATCH_ROW} hidden pb-2 text-xs font-medium text-muted md:grid`}>
              <span>Line</span>
              <span className="text-right">Billed</span>
              <span>Check</span>
              <span className="text-right">Decision</span>
            </div>
            <ul className="text-[13px]">
              {doc.lines.map((l, i) => {
                const v = verdict(l);
                const choice = decisions[`${docId}:${i}`];
                return (
                  <li key={l.item} className={`${MATCH_ROW} pc-field grid gap-y-1.5 border-t border-line py-2.5`} style={{ '--i': i + 2 }}>
                    <span className="text-ink">
                      {l.item}
                      <span className="block text-xs tabular-nums text-muted md:hidden">
                        Billed {num(l.qty)} x {inr(l.rate)}
                      </span>
                    </span>
                    <span className="hidden text-right tabular-nums text-ink md:block">
                      {num(l.qty)} x {inr(l.rate)}
                    </span>
                    <Status tone={v.tone} wrap>
                      {v.text}
                    </Status>
                    <span className="md:text-right">
                      {v.tone === 'warn' && stage !== 'posted' ? (
                        <span className="inline-flex gap-1.5">
                          {['accept', 'hold'].map((value) => (
                            <button
                              key={value}
                              type="button"
                              aria-pressed={choice === value}
                              onClick={() => decide(i, value)}
                              className={choice === value ? primaryAction : quietAction}
                            >
                              {value === 'accept' ? 'Accept' : 'Hold'}
                            </button>
                          ))}
                        </span>
                      ) : v.tone === 'warn' ? (
                        <span className="text-[12.5px] text-muted">{choice === 'hold' ? 'Held' : 'Accepted'}</span>
                      ) : (
                        <span className="hidden text-[12.5px] text-muted md:inline">Nothing to do</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {stage === 'posted' ? (
                <Status tone="done" wrap>
                  Posted to SAP B1 as document {posted[docId].doc}
                  {posted[docId].held
                    ? `, ${posted[docId].held} ${posted[docId].held === 1 ? 'line' : 'lines'} held for the buyer`
                    : ''}
                </Status>
              ) : (
                <p className="text-[13px] text-muted">
                  {flagged.length
                    ? allDecided
                      ? 'Every flagged line has a decision.'
                      : `${flagged.length} ${flagged.length === 1 ? 'line needs' : 'lines need'} a decision.`
                    : 'Every line matches. Ready to post.'}
                </p>
              )}
              {stage !== 'posted' && (
                <button type="button" onClick={post} disabled={!allDecided} className={primaryAction}>
                  Post to SAP B1
                </button>
              )}
            </div>
          </>
        )}
      </Panel>
    ),
  };

  return <PanelGrid layout={layout} meta={PANELS} panels={panels} />;
};

export default Invoice;
