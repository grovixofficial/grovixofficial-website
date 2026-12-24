import neetaCover from '../assets/work/neeta.jpg';
import billgenieCover from '../assets/work/billgenie.jpg';
import tallyCover from '../assets/work/tally.jpg';
import invoiceCover from '../assets/work/invoice.jpg';
import neeta640 from '../assets/work/neeta-640.webp';
import neeta960 from '../assets/work/neeta-960.webp';
import neeta1200 from '../assets/work/neeta-1200.webp';
import billgenie640 from '../assets/work/billgenie-640.webp';
import billgenie960 from '../assets/work/billgenie-960.webp';
import billgenie1024 from '../assets/work/billgenie-1024.webp';
import tally640 from '../assets/work/tally-640.webp';
import tally960 from '../assets/work/tally-960.webp';
import tally1024 from '../assets/work/tally-1024.webp';
import invoice640 from '../assets/work/invoice-640.webp';
import invoice960 from '../assets/work/invoice-960.webp';
import invoice1024 from '../assets/work/invoice-1024.webp';
import voiceCover from '../assets/work/voice.jpg';
import voice640 from '../assets/work/voice-640.webp';
import voice960 from '../assets/work/voice-960.webp';
import voice1024 from '../assets/work/voice-1024.webp';

// The same covers as WebP at a few widths, for <img srcset>.
const widths = (files) => Object.entries(files).map(([w, url]) => `${url} ${w}w`).join(', ');

/**
 * The systems shown on the page. The work cards (SelectedWork) read this
 * list, and so does the computer on the desk in the hero (components/pc),
 * which opens the ones it has a dashboard for.
 *
 * The covers show what each system does. Neeta is a real screenshot of the
 * client's ERP (user name and an expired-key banner removed). BillGenie,
 * Tally, invoice and voice are generated device mockups whose screens are
 * placeholder UI, not the real software.
 */
export const PROJECTS = [
  {
    id: 'neeta',
    category: 'Manufacturing ERP',
    title: 'Neeta Engineering',
    tone: 'surface-dark',
    cover: neetaCover,
    coverSet: widths({ 640: neeta640, 960: neeta960, 1200: neeta1200 }),
    alt: 'The Neeta Engineering ERP dashboard, with its operations and inventory menu shown up close',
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
    coverSet: widths({ 640: billgenie640, 960: billgenie960, 1024: billgenie1024 }),
    alt: 'Laptop showing an invoice screen, beside a debit and credit ledger card',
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
    coverSet: widths({ 640: tally640, 960: tally960, 1024: tally1024 }),
    alt: 'Tablet with a dispatch checklist syncing both ways with accounts on a laptop',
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
    coverSet: widths({ 640: invoice640, 960: invoice960, 1024: invoice1024 }),
    alt: 'Phone scanning a paper vendor invoice, its lines checked off against a purchase order',
    desc: 'AI reads vendor invoices and checks every line against its purchase order.',
    pipeline: ['Invoice intake', 'OCR extraction', 'PO reconciliation', 'ERP posting'],
    tech: ['Python', 'FastAPI', 'Document OCR', 'SAP B1 API'],
  },
  {
    id: 'voice',
    category: 'AI voice agent',
    title: 'Voice agent for customer calls',
    tone: 'surface-accent',
    cover: voiceCover,
    coverSet: widths({ 640: voice640, 960: voice960, 1024: voice1024 }),
    alt: 'Phone on a voice call showing a sound wave, linked to a checklist of call results',
    desc: 'Answers and makes customer calls in English, Hindi and Gujarati, and qualifies leads.',
    pipeline: ['Call answered or placed', 'Lead questions asked', 'Staff handover if needed', 'CRM note and WhatsApp'],
    tech: ['Python', 'Node.js', 'Gemini AI', 'OpenAI'],
  },
];
