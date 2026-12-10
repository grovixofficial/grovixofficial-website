import neetaCover from '../assets/work/neeta.jpg';
import billgenieCover from '../assets/work/billgenie.jpg';
import tallyCover from '../assets/work/tally.jpg';
import invoiceCover from '../assets/work/invoice.jpg';

/**
 * The four systems shown on the page. The work cards (SelectedWork) and the
 * computer on the desk in the hero (components/pc) both read this list.
 *
 * The covers are illustrations of what each system does, drawn for this page.
 */
export const PROJECTS = [
  {
    id: 'neeta',
    category: 'Manufacturing ERP',
    title: 'Neeta Engineering',
    tone: 'surface-dark',
    cover: neetaCover,
    alt: 'Illustration of a stock allocation grid with a delivery challan lifted out of it',
    desc: 'Live inventory, delivery challans and GST invoicing in one manufacturing ERP.',
    pipeline: ['Material inward (CR)', 'Stock allocation', 'Delivery challan', 'GST and bonds'],
    tech: ['React', 'Node.js', 'MongoDB', 'Gemini AI'],
  },
  {
    id: 'billgenie',
    category: 'Cloud ERP for MSMEs',
    title: 'BillGenie',
    tone: 'surface-accent',
    cover: billgenieCover,
    alt: 'Illustration of GST invoices fanned over a double-entry ledger',
    desc: 'GST invoices, BOM manufacturing and double-entry ledgers in one suite.',
    pipeline: ['Order and quotation', 'BOM production', 'GST and SAP B1', 'Ledger sync'],
    tech: ['React', 'Node.js', 'MongoDB', 'REST APIs'],
  },
  {
    id: 'tally',
    category: 'Operations',
    title: 'Logistics and Tally Prime bridge',
    tone: 'surface-light work-face-paper',
    cover: tallyCover,
    alt: 'Illustration of a dispatch manifest syncing both ways with Tally Prime',
    desc: 'Dispatch, GST billing and accounts with a two-way sync to Tally Prime.',
    pipeline: ['Dispatch manifest', 'Stock reservation', 'SAP B1 sync', 'Tally XML write'],
    tech: ['TypeScript', 'FastAPI', 'PostgreSQL', 'Tally XML'],
  },
  {
    id: 'invoice',
    category: 'AI and document OCR',
    title: 'Invoice extraction and PO intake',
    tone: 'surface-dark',
    cover: invoiceCover,
    alt: 'Illustration of a scanned vendor invoice with its fields matched to a purchase order',
    desc: 'AI reads vendor invoices and checks every line against its purchase order.',
    pipeline: ['Invoice intake', 'OCR extraction', 'PO reconciliation', 'ERP posting'],
    tech: ['Python', 'FastAPI', 'Document OCR', 'SAP B1 API'],
  },
];
