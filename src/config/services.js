/**
 * The service pages. One entry is one page at /<slug>: its words, its title
 * and description, its questions (shown on the page and repeated as structured
 * data), and its line in sitemap.xml and llms.txt.
 *
 * vite.config.js and scripts/prerender.mjs read this file in Node, so it holds
 * plain data only: no image or component imports. `project` is an id from
 * projects.js and `quote` an id from testimonials.js.
 *
 * `updated` is the day the page's words last changed. It goes into the
 * structured data and sitemap.xml, so change it only when the content does.
 */
export const SERVICES = [
  {
    slug: 'whatsapp-automation',
    updated: '2026-12-24',
    name: 'WhatsApp automation',
    title: 'WhatsApp Automation for Business: Tally, SAP, ERP | Grovix',
    description:
      'Send order confirmations, dispatch updates and payment reminders on WhatsApp straight from Tally, SAP Business One or your ERP. Book a free workflow review.',
    h1: 'WhatsApp automation connected to Tally and your ERP.',
    answer:
      'WhatsApp automation for business sends messages from your own systems without anyone typing them. When an order is saved, goods leave or a payment falls due, the customer gets the right message. Grovix connects WhatsApp to Tally, SAP Business One, spreadsheets or a custom ERP, so the data comes from the records you already keep.',
    flowTitle: 'How a dispatch alert runs',
    flow: [
      { title: 'Dispatch is saved', desc: 'In your ERP, Tally or a sheet.' },
      { title: 'Details are filled in', desc: 'Order number, items, vehicle and date.' },
      { title: 'WhatsApp message goes out', desc: 'From your business number.' },
      { title: 'Reply is logged', desc: 'Against the same order, for your team to see.' },
    ],
    usesTitle: 'What you can send automatically',
    uses: [
      { title: 'Order confirmations', desc: 'The customer sees items, quantities and dates as soon as the order is booked, and can point out a mistake before production starts.' },
      { title: 'Dispatch tracking', desc: 'Vehicle, transporter and challan details go out when the goods do, so fewer people call to ask where the material is.' },
      { title: 'WhatsApp payment reminders', desc: 'Due dates are read from the ledger. Reminders go out on your schedule and stop once the payment is entered.' },
      { title: 'Invoices and documents', desc: 'The GST invoice or delivery challan is attached as a PDF, instead of being downloaded and forwarded by hand.' },
      { title: 'Alerts for your own team', desc: 'A supervisor can be told about low stock, a delayed job or an approval that is waiting.' },
      { title: 'Replies in one place', desc: 'Answers are stored with the order or customer, not left on one employee\'s phone.' },
    ],
    guide: [
      {
        q: 'How does WhatsApp automation work?',
        a: [
          'Messages go through the WhatsApp Business Platform, the official interface Meta provides for software. Your system triggers the message, our connector fills in the details, and WhatsApp delivers it.',
          'When a business writes first, the message has to use a template that Meta has approved. Once the customer replies, a 24-hour window opens in which you can answer freely. We write the templates with you and submit them for approval.',
        ],
      },
      {
        q: 'Can Tally or SAP Business One send WhatsApp messages?',
        a: [
          'Yes, through a connector. A Tally WhatsApp integration watches for new vouchers in Tally and turns them into messages. The same works for new documents in SAP Business One. Your accounts team keeps working exactly as before.',
          'If some of the data lives in Excel or Google Sheets, that can be a source too. The message can combine both, for example an invoice from Tally with a vehicle number from the dispatch sheet.',
        ],
      },
      {
        q: 'What should you automate first?',
        a: [
          'Start with the message your team sends most often and changes least. For many businesses that is the dispatch update or the payment reminder. One working flow shows the value quickly, and the next ones reuse the same connection.',
        ],
      },
    ],
    project: 'tally',
    projectNote: 'Dispatch and billing records like these are where WhatsApp updates start. When dispatch and Tally agree, the message to the customer is right too.',
    quote: 'wholesale',
    faqs: [
      { q: 'How much does WhatsApp automation cost?', a: 'There are two parts: building the connection, and the fee Meta charges per message, which depends on the message type and the country. The build depends on how many flows you need and which systems they read from. We go through both in the free 30-minute workflow review.' },
      { q: 'Is this the same as the WhatsApp Business app?', a: 'No. The app is made for a person replying on a phone. The WhatsApp Business Platform is made for software, so messages can be sent from your ERP or Tally, shared across a team and recorded. It is the right choice when volumes or the number of staff grow.' },
      { q: 'Can we use our existing phone number?', a: 'Often, yes. It depends on how the number is registered on WhatsApp today. We check this at the start, because it decides whether you keep the current number or add a second one for automated messages.' },
      { q: 'Will customers see these messages as spam?', a: 'Not if they asked for them and they are useful. WhatsApp expects businesses to have the customer\'s permission first. Order, dispatch and payment messages about a real transaction are usually welcome; bulk promotions are where businesses get blocked.' },
      { q: 'Do we have to change our ERP or Tally?', a: 'No. Tally and SAP Business One stay as they are. The automation reads from them and, where you want it, writes a status back.' },
    ],
  },
  {
    slug: 'tally-integration',
    updated: '2026-12-24',
    name: 'Tally integration',
    title: 'Tally Prime Integration with ERP and Software | Grovix',
    description:
      'Connect Tally Prime to your ERP, dispatch, website or SAP Business One with a two-way sync. No double entry, no replacing Tally. Book a free workflow review.',
    h1: 'Tally Prime integration with ERP and other software.',
    answer:
      'Tally integration connects Tally Prime to the other software you use, so a sale, purchase or payment is entered once and appears in both places. Grovix builds two-way connections between Tally and ERPs, dispatch systems, web apps and SAP Business One. Tally remains your book of accounts, and your accountant keeps working in it.',
    flowTitle: 'How an invoice reaches Tally',
    flow: [
      { title: 'Dispatch manifest', desc: 'Goods are packed and confirmed.' },
      { title: 'Stock is reserved', desc: 'Quantities are checked before billing.' },
      { title: 'Voucher is prepared', desc: 'Party, items, GST and ledgers are matched.' },
      { title: 'Tally is updated', desc: 'The entry is written, and its status comes back.' },
    ],
    usesTitle: 'What can stay in sync with Tally',
    uses: [
      { title: 'Sales and GST invoices', desc: 'Invoices made in your own software are posted to Tally as vouchers, with the right ledgers and tax split.' },
      { title: 'Purchases', desc: 'Vendor bills can be read by OCR, checked and then posted, so nobody retypes them.' },
      { title: 'Stock items and quantities', desc: 'Item masters and stock movement match between the warehouse system and Tally.' },
      { title: 'Customers and suppliers', desc: 'A new party is created once. Names, GSTINs and addresses match on both sides.' },
      { title: 'Receipts and outstanding', desc: 'Sales staff can see what a customer owes without asking the accounts team.' },
      { title: 'Management reports', desc: 'Tally figures feed a live dashboard next to orders and dispatches.' },
    ],
    guide: [
      {
        q: 'How does Tally Prime connect to other software?',
        a: [
          'Tally Prime can act as a server and exchange data as XML over HTTP on your network. Other software sends a request, Tally creates or returns the records, and answers with the result. This is what people usually mean by Tally API integration.',
          'For this to work, Tally Prime has to be running with the right company loaded. A good connector plans for the times it is closed: entries wait in a queue and are posted when Tally is back.',
        ],
      },
      {
        q: 'One-way or two-way sync?',
        a: [
          'One-way is enough when Tally only needs to receive entries, for example invoices from a billing app. It is simpler and there is less to go wrong.',
          'Two-way is needed when people change records on both sides. Then each field needs an owner: prices from the ERP, say, and ledger balances from Tally. We agree that list with your team before writing code.',
        ],
      },
      {
        q: 'How do you avoid duplicate or wrong entries?',
        a: [
          'Every record carries a reference number, so a repeated request updates the entry instead of adding a second one. Anything that fails, such as a missing ledger or a wrong tax rate, is listed for a person to fix. We test on a copy of your company data before touching the live books.',
        ],
      },
    ],
    project: 'tally',
    projectNote: 'We built this bridge with a two-way sync to Tally Prime. Dispatch, GST billing and accounts read from the same records.',
    faqs: [
      { q: 'Do we have to replace Tally?', a: 'No. Tally stays as your accounting system. The integration adds the parts Tally does not cover, such as dispatch, production or a customer portal, and keeps the two in step.' },
      { q: 'Does it work with Tally on our office computer?', a: 'Yes. Tally Prime is often installed on an office PC or a local server. A small connector runs on the same network and passes data to your other software, so Tally itself does not have to be opened to the internet.' },
      { q: 'Can Tally be connected to SAP Business One?', a: 'Yes. A common case is a group where one company runs SAP Business One and another runs Tally. Invoices or ledgers can move between them, with a mapping that says which account matches which.' },
      { q: 'Can you integrate Tally with our website or online store?', a: 'Yes, if the website can share its orders through an API or an export. Orders then become sales vouchers, and stock can be sent back so that you do not sell what you do not have.' },
      { q: 'What does Tally integration cost?', a: 'It depends on the number of record types, whether the sync is one-way or two-way, and how many companies you run. The free 30-minute workflow review is enough to see which of those apply to you.' },
    ],
  },
  {
    slug: 'sap-business-one-add-ons',
    updated: '2026-12-24',
    name: 'SAP Business One add-ons',
    title: 'SAP Business One Add-ons and Integration | Grovix',
    description:
      'Custom SAP Business One (SAP B1) add-ons, reports and integrations with Tally, WhatsApp, websites and mobile apps. Book a free 30-minute workflow review.',
    h1: 'SAP Business One add-ons built for your process.',
    answer:
      'An SAP Business One add-on is extra software that runs with SAP B1 and adds a screen, rule, report or connection it does not have. Grovix builds add-on modules, custom reports and integrations around the way your team works, so SAP B1 fits your process and people stop keeping side records in Excel.',
    flowTitle: 'How a vendor invoice reaches SAP B1',
    flow: [
      { title: 'Invoice arrives', desc: 'By email, as a scan or a photo.' },
      { title: 'Lines are read', desc: 'Document OCR picks up items and amounts.' },
      { title: 'Purchase order is checked', desc: 'Every line is compared with the PO.' },
      { title: 'Entry is posted', desc: 'Through the SAP B1 API, ready for review.' },
    ],
    usesTitle: 'What we add to SAP Business One',
    uses: [
      { title: 'Add-on modules', desc: 'Screens and steps SAP B1 does not include, such as job work, gate entry or quality checks, saved with your other SAP data.' },
      { title: 'Custom reports', desc: 'The reports your management asks for every week, taken straight from SAP B1 with no Excel work in between.' },
      { title: 'Approval rules', desc: 'Requests go to the right person by amount, branch or item group, and the decision is recorded.' },
      { title: 'Tally and banking links', desc: 'Entries move between SAP B1 and Tally or a payment gateway without retyping.' },
      { title: 'SAP B1 WhatsApp and email updates', desc: 'Customers and staff are told when a SAP B1 document is created, approved or overdue.' },
      { title: 'Mobile access', desc: 'Light apps for field sales and the warehouse that read and write the records they need.' },
    ],
    guide: [
      {
        q: 'How is an SAP Business One add-on built?',
        a: [
          'SAP provides official ways in. The Service Layer is a web interface suited to integrations, portals and mobile apps. The DI API reads and writes business documents from code, and the UI API adds or changes screens in the Windows client.',
          'Which one fits depends on your version, your database (Microsoft SQL Server or SAP HANA), and whether the new feature lives inside SAP B1 or beside it. We settle that in the design step.',
        ],
      },
      {
        q: 'Will an add-on survive an SAP upgrade?',
        a: [
          'It has the best chance when it uses SAP\'s own interfaces and user-defined fields and tables, and never writes directly to SAP\'s database tables. That is how we build. It should still be tested on a copy of your system before each upgrade, and we can do that with you.',
        ],
      },
      {
        q: 'Add-on, integration or separate app?',
        a: [
          'Choose an add-on when the people using it already work in SAP B1 all day. Choose an SAP B1 integration when two systems only need to share data. Choose a separate app when the users are drivers, sales staff or customers who should not need a SAP screen, and let it exchange data with SAP B1 in the background.',
        ],
      },
    ],
    project: 'invoice',
    projectNote: 'AI reads vendor invoices, checks them against the purchase order and posts through the SAP B1 API.',
    faqs: [
      { q: 'Can SAP Business One be connected to Tally?', a: 'Yes. We map the accounts, items and parties on both sides, then move the documents you choose, such as invoices or ledger entries. Most companies start with one direction and one document type, then widen it.' },
      { q: 'Can SAP Business One send WhatsApp messages?', a: 'Yes, with a connector. When a document is created or approved in SAP B1, the connector fills a WhatsApp template with its details and sends it. Payment reminders and dispatch updates are the usual first choices.' },
      { q: 'Do you work alongside our SAP partner?', a: 'Yes. Your partner keeps handling licences, support and the core setup. We build the add-on or integration and share the technical details they need.' },
      { q: 'Does it work with both SQL Server and HANA?', a: 'SAP Business One runs on either, and the interfaces differ slightly by version. Tell us your version and database, and we will confirm the approach before any work starts.' },
      { q: 'How does an SAP B1 add-on project start?', a: 'With a free 30-minute workflow review. You show us the step that hurts, we look at how it runs today, and we tell you whether it needs an add-on, an integration or just a change in settings.' },
    ],
  },
  {
    slug: 'custom-erp-software',
    updated: '2026-12-24',
    name: 'Custom ERP software',
    title: 'Custom ERP Software for Manufacturers and MSMEs | Grovix',
    description:
      'Custom ERP software for manufacturers and MSMEs: live inventory, delivery challans, GST invoicing, BOM and ledgers, connected to Tally. Free workflow review.',
    h1: 'Custom ERP software for manufacturers and MSMEs.',
    answer:
      'Custom ERP software runs your orders, stock, production, dispatch and billing in one system built around how your business already works. Grovix builds ERPs for manufacturers, traders and growing MSMEs, with GST invoicing, delivery challans and live inventory. If you use Tally or SAP Business One for accounts, the ERP connects to it.',
    flowTitle: 'How material moves through the ERP',
    flow: [
      { title: 'Material inward', desc: 'Receipts are recorded at the gate.' },
      { title: 'Stock allocation', desc: 'Material is set aside for each job.' },
      { title: 'Delivery challan', desc: 'Goods leave with the right paperwork.' },
      { title: 'GST invoice', desc: 'Billing uses the same quantities.' },
    ],
    usesTitle: 'What the system can include',
    uses: [
      { title: 'Live inventory', desc: 'Raw material, work in progress and finished goods, updated as material moves and not at month end.' },
      { title: 'Production and BOM', desc: 'Bills of material, job cards and consumption, so you know what each order really used.' },
      { title: 'Delivery challans and job work', desc: 'Material sent out for processing stays on record until it comes back.' },
      { title: 'GST invoicing', desc: 'Invoices are made from the order and challan, with tax worked out from the item and the party.' },
      { title: 'Accounts and ledgers', desc: 'Double-entry ledgers inside the ERP, or a sync with Tally if your accountant prefers it.' },
      { title: 'Dashboards and mobile apps', desc: 'Sales, dispatches and stock in one live view, with simple screens for the shop floor and field staff.' },
    ],
    guide: [
      {
        q: 'When does a custom ERP make sense?',
        a: [
          'When your process is the reason customers choose you, and standard software would force you to change it. Job work with customer-owned material, unusual units, or pricing that depends on several conditions are common examples.',
          'If a standard product covers nearly everything you do, use it. A small integration or add-on is then cheaper than a whole new system, and we will say so in the review.',
        ],
      },
      {
        q: 'Do you have to move everything at once?',
        a: [
          'No. It is safer to begin with one area, often inventory or dispatch, and run it beside the old method until the numbers match. The next module starts after that. Staff learn one screen at a time, and the business never stops for a switch-over.',
        ],
      },
      {
        q: 'What happens to the data in Excel and Tally?',
        a: [
          'Item lists, customers, suppliers and opening stock are cleaned and imported. Tally can stay as the accounting system, with invoices and receipts passed to it from the ERP. Old spreadsheets are kept as a reference and no longer updated by hand.',
        ],
      },
    ],
    project: 'neeta',
    projectNote: 'Material inward, stock allocation, delivery challans and GST invoicing run in one system built for this manufacturer.',
    quote: 'manufacturing',
    faqs: [
      { q: 'How much does custom ERP software cost?', a: 'It depends on the number of modules, users and connections to other systems. Starting with one module keeps the first step small. After the free 30-minute workflow review we can tell you which module to begin with and what drives the cost.' },
      { q: 'How long does it take to build an ERP?', a: 'A single module is ready far sooner than a full system, which is why we build in stages. The time depends on how clear the process is and how clean the existing data is. You see a clickable prototype before development starts.' },
      { q: 'Is an ERP for small business worth it?', a: 'It is when several people need the same live figures and the same order is typed more than once. If one person can manage the work in Excel or Tally, stay with that for now. A small business can begin with one module, such as stock or dispatch.' },
      { q: 'How do you choose an ERP development company?', a: 'Ask to see a system they have built for work like yours, a written scope before the price, and who will support you after launch. Check that you will own your data and can export it. A good company also tells you when you do not need a custom ERP.' },
      { q: 'Is a custom ERP better than off-the-shelf software?', a: 'Only when your process does not fit the standard product. Off-the-shelf software is quicker to start and suits common needs. A custom ERP suits work that is specific to you, and there is no paying for modules you never open.' },
      { q: 'Can the ERP work with Tally or SAP Business One?', a: 'Yes. The ERP can handle operations while Tally or SAP Business One keeps the accounts. Invoices, receipts and parties are synced between them, so nothing is entered twice.' },
      { q: 'Who trains our staff?', a: 'The engineers who built the system. We train your team at launch, watch how the system is used, fix what gets in the way and keep adding features.' },
    ],
  },
  {
    slug: 'invoice-ocr-automation',
    updated: '2026-12-24',
    name: 'Invoice OCR automation',
    title: 'Invoice OCR Software with PO Matching | Grovix',
    description:
      'AI reads vendor invoices, checks every line against the purchase order and posts to Tally, SAP Business One or your ERP. Book a free 30-minute workflow review.',
    h1: 'Invoice OCR that checks every line against the PO.',
    answer:
      'Invoice OCR software reads a vendor invoice from a scan, photo or PDF and turns it into data your system can use. Grovix goes one step further: each line is checked against its purchase order, differences are flagged for a person, and the approved invoice is posted to Tally, SAP Business One or your ERP.',
    flowTitle: 'How an invoice is processed',
    flow: [
      { title: 'Invoice intake', desc: 'Email, scan or phone photo.' },
      { title: 'OCR extraction', desc: 'Vendor, GSTIN, items, tax and totals.' },
      { title: 'PO reconciliation', desc: 'Price and quantity, line by line.' },
      { title: 'ERP posting', desc: 'Once the differences are settled.' },
    ],
    usesTitle: 'What the system takes over',
    uses: [
      { title: 'Reading the invoice', desc: 'Vendor name, GSTIN, invoice number, dates, item lines, tax and totals are picked up from different layouts.' },
      { title: 'Matching the purchase order', desc: 'Prices and quantities are compared line by line, so an overcharge shows up before payment.' },
      { title: 'Catching duplicates', desc: 'The same invoice sent by email and again on paper is spotted by vendor, number and amount.' },
      { title: 'Sending exceptions to a person', desc: 'Only the lines that do not match, or could not be read clearly, need someone to look at them.' },
      { title: 'Purchase bill data entry', desc: 'Approved invoices become purchase entries in Tally, SAP Business One or your own ERP.' },
      { title: 'Keeping the document', desc: 'The original file stays linked to the entry, which makes audits and vendor queries quicker.' },
    ],
    guide: [
      {
        q: 'What is the difference between OCR and AI extraction?',
        a: [
          'Plain OCR turns a picture into text. It does not know which number is the total and which is the phone number. AI extraction understands the layout, so it can find the invoice number or an item line even on a format it has not seen before.',
          'We use both. OCR reads the characters, AI gives them meaning, and simple arithmetic checks that lines, tax and total add up.',
        ],
      },
      {
        q: 'How accurate is invoice OCR?',
        a: [
          'It depends on the documents. A clean PDF is read more reliably than a creased bill photographed in poor light, and handwriting is harder still. Any figure quoted without seeing your invoices is a guess.',
          'That is why the checks matter more than the headline number. A line that does not match the purchase order, or a total that does not add up, goes to a person and is never posted quietly.',
        ],
      },
      {
        q: 'What is PO matching?',
        a: [
          'Two-way matching compares the invoice with the purchase order. Three-way matching also compares it with what was actually received. You can allow a small tolerance, for example for freight or rounding, and send everything else for approval.',
        ],
      },
    ],
    project: 'invoice',
    projectNote: 'Invoices are read, every line is checked against its purchase order, and the result is posted to the ERP.',
    faqs: [
      { q: 'Can it read GST invoices?', a: 'Yes. GSTIN, HSN codes, and CGST, SGST or IGST amounts can be extracted and checked against the taxable value, so a wrong tax split is seen before the entry is made.' },
      { q: 'Can it post an invoice to Tally?', a: 'Yes. The approved invoice is written to Tally Prime as a purchase voucher, with the party, items and tax ledgers matched. Anything without a matching ledger waits for your accountant.' },
      { q: 'Does it work with SAP Business One?', a: 'Yes. Purchase orders are read from SAP B1 and approved invoices are posted back through its API, so your team reviews them on the screens they know.' },
      { q: 'What about handwritten or poor-quality bills?', a: 'They can be tried, but they will need more checking. Uncertain fields are marked so a person can confirm them beside the original image. We test with a sample of your real invoices first.' },
      { q: 'Is it worth it for a small number of invoices?', a: 'Not always. If you receive only a few invoices a week, typing them may be fine. It starts to pay off when entry takes hours each week, or when price differences are being missed. We will tell you which it is in the free review.' },
    ],
  },
  {
    slug: 'ai-voice-agent',
    updated: '2026-12-24',
    name: 'AI voice agents',
    title: 'AI Voice Agent in Hindi, Gujarati and English | Grovix',
    description:
      'An AI voice agent that answers and makes customer calls in English, Hindi and Gujarati, qualifies leads and logs every call. Book a free workflow review.',
    h1: 'AI voice agents in Hindi, Gujarati and English.',
    answer:
      'An AI voice agent, or AI calling agent, is software that talks to people on the phone in natural speech. It answers incoming calls, makes follow-up calls, asks the questions your team would ask and passes the call to a person when needed. Grovix builds voice agents that speak English, Hindi and Gujarati and write every call into your CRM, ERP or sheet.',
    flowTitle: 'How an enquiry call runs',
    flow: [
      { title: 'Customer calls', desc: 'The agent picks up, in or out of office hours.' },
      { title: 'Questions are asked', desc: 'What they need, how much and by when.' },
      { title: 'Staff take over if needed', desc: 'When the caller asks, or the agent is unsure.' },
      { title: 'Call is logged', desc: 'A note in the CRM or sheet, and a WhatsApp message.' },
    ],
    usesTitle: 'What an AI voice agent can do for your business',
    uses: [
      { title: 'Incoming enquiries', desc: 'The agent answers when a customer calls, including after hours and when every line is busy, so fewer enquiries end as a missed call.' },
      { title: 'Follow-up calls', desc: 'It calls customers on your schedule, for example after an enquiry or a quotation, and notes what they said.' },
      { title: 'Lead qualification', desc: 'It asks about the requirement, the quantity and the timing, so your sales team starts with the people who are ready to talk.' },
      { title: 'Handover to your team', desc: 'When a caller asks for a person, or the agent is not sure of the answer, the call is passed to your staff.' },
      { title: 'Notes in your CRM or ERP', desc: 'Each call ends with a short summary and its result, saved against the customer or as a row in a Google Sheet.' },
      { title: 'WhatsApp after the call', desc: 'The customer or your team gets a WhatsApp message with what was discussed, so nothing depends on memory.' },
    ],
    guide: [
      {
        q: 'How does an AI voice agent work?',
        a: [
          'The agent is connected to a phone number. It turns the caller\'s speech into text, a language model works out the reply from your script and your business data, and a synthetic voice says it. Newer models listen and speak in one step, which shortens the pause before the answer.',
          'What it may say is set by you: the questions to ask, the answers it is allowed to give, and the point at which it must hand over. It is told not to quote prices or make promises that are outside its instructions, and we test for that before it takes live calls.',
        ],
      },
      {
        q: 'Voice agent or IVR menu?',
        a: [
          'An IVR makes the caller listen to a list and press a key. A voice agent lets them say what they want in their own words, and it can ask a question back. That suits callers who would otherwise hang up at “press 1 for sales”.',
          'An IVR is still fine when there are only two or three fixed choices. A voice agent earns its place when callers need to explain something, or when the same questions are asked many times a day.',
        ],
      },
      {
        q: 'Which calls should you give it first?',
        a: [
          'Start with the calls that follow the same pattern every time: the first response to a new enquiry, or the follow-up after a quotation. Keep complaints and negotiations with your staff. Once the first flow works on real calls, the next one reuses the same number, voice and connections.',
        ],
      },
    ],
    project: 'voice',
    projectNote: 'This agent answers and places customer calls in English, Hindi and Gujarati, qualifies the lead, and leaves a note in the CRM with a WhatsApp message to follow.',
    faqs: [
      { q: 'How much does an AI voice agent cost?', a: 'There are two parts: building the agent, and the running cost of each call, which covers the phone line and the AI model and grows with the minutes used. The build depends on how many call flows you need and which systems they read from and write to. We go through both in the free 30-minute workflow review.' },
      { q: 'Which languages can the voice agent speak?', a: 'English, Hindi and Gujarati. Callers often mix languages in one sentence, so we test the agent on the way your customers really speak before it takes live calls.' },
      { q: 'Will callers know they are talking to an AI?', a: 'We recommend that the agent says so at the start of the call. People are more patient with it when they know, and they can ask for a person at any point.' },
      { q: 'What happens when the agent does not understand?', a: 'It asks once more, and if it is still unsure it passes the call to your staff. Noisy lines and unusual requests do happen, which is why the handover is part of the design from the first day and not an afterthought.' },
      { q: 'Does it work with our CRM, ERP or Google Sheets?', a: 'Yes. At the end of each call the agent writes the result back: a note on the customer in your CRM or ERP, or a new row in a Google Sheet. A WhatsApp message can follow from the same record.' },
    ],
  },
];

export const servicePath = (slug) => `/${slug}`;
export const findService = (slug) => SERVICES.find((service) => service.slug === slug);
