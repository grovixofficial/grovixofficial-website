/**
 * The guides: answers to problems business owners search for. One entry is one
 * page at /guides/<slug>. This file has only what lists and links need, so any
 * page can import it cheaply; the articles themselves are in guideBodies.js.
 *
 * `service` is the slug of the related page in services.js. `updated` is the
 * day the words last changed: it goes into the structured data and sitemap.xml.
 */
export const GUIDES = [
  {
    slug: 'tally-payment-reminder-whatsapp',
    service: 'whatsapp-automation',
    published: '2026-12-24',
    updated: '2026-12-24',
    name: 'Send payment reminders from Tally on WhatsApp',
    title: 'How to Send Payment Reminders from Tally on WhatsApp',
    description:
      'Three ways to send Tally payment reminders on WhatsApp, from free to fully automatic, with message templates you can copy and the rules that keep you safe.',
    h1: 'How to send payment reminders from Tally on WhatsApp.',
    answer:
      'You can copy the outstanding list and message customers yourself, use the WhatsApp feature inside TallyPrime, or connect Tally to WhatsApp so reminders go out on a schedule. By hand works for a few overdue bills a week. When you remind many customers, or keep forgetting to, connect the two.',
  },
  {
    slug: 'match-purchase-bills-with-gstr-2b',
    service: 'invoice-ocr-automation',
    published: '2026-12-24',
    updated: '2026-12-24',
    name: 'Match purchase bills with GSTR-2B',
    title: 'GSTR-2B Reconciliation with Purchase Register: Steps',
    description:
      'A monthly routine for matching your purchase register with GSTR-2B: what to compare, why bills do not match, and what to do about each kind of mismatch.',
    h1: 'How to match purchase bills with GSTR-2B.',
    answer:
      'GSTR-2B reconciliation means comparing your purchase register with GSTR-2B every month on four things: supplier GSTIN, invoice number, taxable value and tax. Every bill then falls into one of four groups: matched, amounts differ, only in your books, or only on the portal. Fix the last three before you file GSTR-3B.',
  },
  {
    slug: 'when-to-move-from-excel-to-erp',
    service: 'custom-erp-software',
    published: '2026-12-24',
    updated: '2026-12-24',
    name: 'When to move from Excel to an ERP',
    title: 'When Should You Move from Excel to an ERP? 8 Signs',
    description:
      'Excel is fine until several people need the same figures. Eight signs you have outgrown it, when to stay on Excel, and how to move without stopping work.',
    h1: 'When should you move from Excel to an ERP?',
    answer:
      'Move when several people need the same live figures and nobody is sure which file is right. One person with one file does not need an ERP. A business where sales, stores and accounts each keep their own sheet, and type the same order again, usually does.',
  },
  {
    slug: 'tally-vs-custom-erp',
    service: 'custom-erp-software',
    published: '2026-12-24',
    updated: '2026-12-24',
    name: 'Tally or a custom ERP?',
    title: 'Tally vs Custom ERP: What Is the Difference?',
    description:
      'Tally keeps your accounts. A custom ERP runs the work before the accounts. See what each does well, which one you need, and why many businesses use both.',
    h1: 'Tally or a custom ERP: which do you need?',
    answer:
      'Tally is accounting software: it records sales, purchases, stock and GST. A custom ERP runs the work that happens before the entry, such as quotations, production, approvals and dispatch. Many manufacturers need both, connected, so an order is entered once and the bill still reaches Tally.',
  },
  {
    slug: 'custom-erp-cost-india',
    service: 'custom-erp-software',
    published: '2026-12-24',
    updated: '2026-12-24',
    name: 'What decides the cost of a custom ERP',
    title: 'Custom ERP Cost in India: What Decides the Price',
    description:
      'What makes a custom ERP cost more or less: modules, users, integrations, old data and support. With questions to ask before you accept any quotation.',
    h1: 'What does a custom ERP cost in India?',
    answer:
      'There is no single price, because the cost follows the work: how many processes you put in it, how many systems it connects to, how clean your old data is and what support you want. The best way to keep it low is to build one process first, use it, and then add the next.',
  },
  {
    slug: 'track-material-with-contractors',
    service: 'custom-erp-software',
    published: '2026-12-24',
    updated: '2026-12-24',
    name: 'Track material lying with contractors',
    title: 'How to Track Material with Contractors and Job Workers',
    description:
      'Know how much of your material is with each contractor. The simple ledger that answers it, a worked example, the GST time limits and common mistakes.',
    h1: 'How to track material lying with contractors.',
    answer:
      'For job work material tracking, keep one ledger for each contractor, item by item. Balance with the contractor is what you issued, minus what was used in finished work, minus what came back, minus agreed scrap. Write every issue on a challan, record every receipt against it, and count the balance with the contractor each month.',
  },
];

export const GUIDES_PATH = '/guides';
export const guidePath = (slug) => `${GUIDES_PATH}/${slug}`;
export const findGuide = (path) => GUIDES.find((guide) => guidePath(guide.slug) === path);

// The page that lists them all.
export const GUIDES_INDEX = {
  name: 'Guides',
  title: 'Guides for Business Owners: Tally, GST, ERP | Grovix',
  description:
    'Plain guides to everyday business problems: payment reminders from Tally, GSTR-2B matching, moving off Excel, ERP cost and tracking contractor material.',
  h1: 'Everyday business problems, worked out.',
  answer: 'Short guides you can use today, with or without new software.',
};
