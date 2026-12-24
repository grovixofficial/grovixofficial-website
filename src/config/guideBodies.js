/**
 * The words of each guide, by slug (see guides.js).
 *
 * A section is { h, body }, and body is a list of blocks:
 *   'text'                 a paragraph; [words](/address) makes a link
 *   { list: [] }           bullets
 *   { steps: [] }          numbered steps
 *   { checks: [] }         a checklist the reader can tick
 *   { copy, label }        a message with a copy button
 *   { table: { head, rows } }
 *
 * Tax and platform rules change. Each one stated here is backed by a page in
 * `sources`; check them again when you edit a guide.
 */
export const GUIDE_BODIES = {
  'tally-payment-reminder-whatsapp': {
    sections: [
      {
        h: 'First, make the outstanding list correct',
        body: [
          'A reminder for a bill that is already paid does more harm than no reminder. Before you send anything, open Bills Receivable in TallyPrime and check three things.',
          {
            checks: [
              'Every receipt is entered and set against the right bill, not left "on account".',
              'Each customer has a credit period, so the due date is right.',
              'Each customer ledger has the WhatsApp number of the person who pays, not only the person who orders.',
            ],
          },
        ],
      },
      {
        h: 'Way 1: send it by hand',
        body: [
          'This costs nothing and suits a business with a few overdue bills a week.',
          {
            steps: [
              'In TallyPrime, open Bills Receivable and look at the bills past their due date.',
              'Start with the oldest and the largest.',
              'Send a short message with the bill number, the date and the amount. Attach the invoice.',
              'Write down the reply, with the date they promised to pay.',
            ],
          },
          'The weak point is the person. When they are busy or on leave, no reminders go out.',
        ],
      },
      {
        h: 'Way 2: use WhatsApp inside TallyPrime',
        body: [
          'TallyPrime can send invoices, reports and reminder letters on WhatsApp. According to Tally\'s help pages it works through a provider called Interakt. You sign up with them, verify your business, add your number and get message templates approved by Meta.',
          {
            steps: [
              'Press Alt+G (Go To) and open Bills Receivable.',
              'Press Alt+M (Share) and choose Current under WhatsApp.',
              'Press C (Configure), set Report Type to Reminder Letter and pick the age of the bills.',
              'Choose the template and press W to send.',
            ],
          },
          'This is a good step up from typing. The steps in Tally\'s help are started by a person, so somebody still has to remember to do it.',
        ],
      },
      {
        h: 'Way 3: let it run on a schedule',
        body: [
          'Here a connector reads the outstanding bills from Tally and sends the right message on the day you choose. When the receipt is entered in Tally, the reminders for that bill stop.',
          'A schedule many owners would recognise: a polite note three days before the due date, one on the due date, one a week later, and then a call from a person. Do not automate the angry message. That one needs judgement.',
          'We build this as part of [WhatsApp automation](/whatsapp-automation). Tally stays as it is.',
        ],
      },
      {
        h: 'Messages you can copy',
        body: [
          'Say which bill, how much and by when. Keep offers out of it: Meta treats promotional wording as marketing, which is a different category of message.',
          { label: 'Before the due date', copy: 'Hello {name}, this is a reminder that invoice {number} dated {date} for ₹{amount} is due on {due date}. The invoice is attached. If you have already paid, please ignore this message. Thank you, {company}' },
          { label: 'After the due date', copy: 'Hello {name}, invoice {number} for ₹{amount} was due on {due date} and still shows as unpaid in our books. Could you tell us when to expect the payment? If it is already paid, please send the reference number so we can update our records. {company}' },
        ],
      },
      {
        h: 'Which way should you choose?',
        body: [
          {
            table: {
              head: ['', 'By hand', 'Inside TallyPrime', 'Connected'],
              rows: [
                ['Best for', 'A few bills a week', 'Regular reminders sent by your accounts team', 'Many customers, fixed schedule'],
                ['Who starts it', 'A person', 'A person', 'The system'],
                ['Cost', 'Your time', 'Provider and message charges', 'Building it, plus message charges'],
                ['Main risk', 'It gets forgotten', 'It gets forgotten', 'Wrong entries in Tally send wrong reminders'],
              ],
            },
          },
        ],
      },
    ],
    faqs: [
      { q: 'Does WhatsApp charge for payment reminders?', a: 'On the WhatsApp Business Platform, yes. Meta charges for each delivered template message, and the rate depends on the category and the country. Messages you type yourself in the ordinary WhatsApp Business app are not billed this way.' },
      { q: 'Can the reminder stop by itself once the customer pays?', a: 'Yes, if WhatsApp is connected to Tally. The bill leaves the outstanding list when the receipt is entered against it, so the next reminder is not sent. This is why receipts must be entered promptly.' },
      { q: 'Do I need the customer\'s permission?', a: 'Yes. WhatsApp expects businesses to have permission before messaging someone. The simplest way is to ask for it when you open the account or take the first order.' },
    ],
    sources: [
      { name: 'Tally help: share documents using WhatsApp for Business', url: 'https://help.tallysolutions.com/tally-prime/tallyprime-with-whatsapp/share-documents-using-whatsapp-for-business/' },
      { name: 'Meta: pricing on the WhatsApp Business Platform', url: 'https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing' },
      { name: 'Meta: template categories', url: 'https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization' },
    ],
  },

  'match-purchase-bills-with-gstr-2b': {
    sections: [
      {
        h: 'Why this matters every month',
        body: [
          'GSTR-2B is the monthly statement of the input tax credit available to you, built from what your suppliers have filed. If a supplier has not reported your invoice, the credit does not appear, even though you hold the bill and have paid the tax to them.',
          'So the purchase register in your books is only half of the answer. Matching the two tells you which credit is safe to claim, and which supplier to call.',
        ],
      },
      {
        h: 'The monthly routine',
        body: [
          {
            steps: [
              'Finish entering all purchase bills and debit notes for the month.',
              'Download GSTR-2B from the GST portal. It is normally available from the 14th of the next month.',
              'Match on supplier GSTIN first, then on invoice number.',
              'For each pair, compare the taxable value and the tax. Allow a rupee or so for rounding.',
              'Put every bill into one of the four groups below and act on it.',
              'Keep the finished sheet with your GSTR-3B papers.',
            ],
          },
          'TallyPrime has a GSTR-2B reconciliation report that sorts bills into similar groups, so if you keep purchases in Tally, start there.',
        ],
      },
      {
        h: 'The four groups, and what to do',
        body: [
          {
            table: {
              head: ['Group', 'Usual reason', 'What to do'],
              rows: [
                ['Matched', 'Both sides agree', 'Nothing more. Claim it if it is otherwise eligible.'],
                ['Amounts differ', 'Typing mistake, freight or discount treated differently', 'Check the paper bill. Correct your entry, or ask the supplier to amend theirs.'],
                ['Only in your books', 'Supplier has not filed, or used a wrong GSTIN', 'Send the supplier the invoice number and ask them to report it. Follow up next month.'],
                ['Only on the portal', 'Bill never reached accounts, or is not yours', 'Look for the bill and enter it. If it is not your purchase, do not claim it.'],
              ],
            },
          },
        ],
      },
      {
        h: 'Why correct bills still do not match',
        body: [
          'Often the bill is right and only the typing differs. These are the first things to check:',
          {
            list: [
              'Invoice number written differently: "INV/0045", "INV-45" and "45".',
              'Invoice date in one month and entry in the next.',
              'A supplier with two GSTINs, one for each state.',
              'CGST and SGST entered where the supplier charged IGST.',
              'One bill entered as two lines, or two bills entered as one.',
            ],
          },
          'Compare invoice numbers after removing spaces, slashes, dashes and leading zeros. In a spreadsheet, do this in an extra column so the original stays untouched.',
        ],
      },
      {
        h: 'Where the Invoice Management System fits in',
        body: [
          'The GST portal also has an Invoice Management System (IMS), where you can accept, reject or keep pending the invoices your suppliers report. What you do there affects your GSTR-2B. An invoice you take no action on is treated as accepted, so look through the list for bills that are not yours.',
          'The rules around IMS have been changing. Ask your accountant how to handle pending and rejected invoices for the month you are filing.',
        ],
      },
      {
        h: 'How to spend less time on it',
        body: [
          {
            list: [
              'Enter bills as they arrive, not in the last week.',
              'Copy the invoice number exactly as printed.',
              'Check the supplier\'s GSTIN once, when you add them, and lock it.',
              'Keep a list of suppliers who file late, and look at it before you give them the next order.',
            ],
          },
          'If most of the time goes in typing bills, [invoice OCR](/invoice-ocr-automation) can read the supplier, number, date and tax from the bill and show it to your team to check. If the time goes in comparing, the match itself can be done by software, leaving only the exceptions for a person.',
        ],
      },
    ],
    faqs: [
      { q: 'What is the difference between GSTR-2A and GSTR-2B?', a: 'GSTR-2A keeps changing as suppliers file. GSTR-2B is a fixed statement for the month, which makes it the one to match against.' },
      { q: 'Can I claim credit for a bill that is not in GSTR-2B?', a: 'As a rule, no: the supplier has to have reported the invoice for the credit to be available to you. Follow up with the supplier and take it in a later month, within the time limit. Your accountant can confirm individual cases.' },
      { q: 'Can I do this in Excel?', a: 'Yes. Put both lists in one workbook, make a cleaned invoice number column on each side, and look up GSTIN and number together. It works well until the number of bills makes the checking itself a full day\'s job.' },
    ],
    sources: [
      { name: 'GST portal', url: 'https://www.gst.gov.in/' },
      { name: 'Tally help: GSTR-2B reconciliation', url: 'https://help.tallysolutions.com/tally-prime/gst-reports/india-gst-status-gstr-2b-reconciliation-tally-2/' },
    ],
    note: 'This guide is general information, not tax advice. Confirm your own case with your accountant.',
  },

  'when-to-move-from-excel-to-erp': {
    sections: [
      {
        h: 'Eight signs you have outgrown Excel',
        body: [
          'Tick the ones that happened in your business in the last month.',
          {
            checks: [
              'There are two versions of the same file, and people argue about which is right.',
              'The same order is typed in more than one place.',
              'You phone someone to find out how much stock is left.',
              'Work stops when the person who keeps the sheet is on leave.',
              'A formula broke and nobody noticed for days.',
              'You learn about an overdue payment only when you ask.',
              'Nobody can say who changed a figure, or when.',
              'The monthly report takes a day or more to prepare.',
            ],
          },
          'One or two ticks: tidy the sheets. Three or four: start planning. Five or more: the sheets are probably already costing you more than you can see.',
        ],
      },
      {
        h: 'When you should stay on Excel',
        body: [
          'Excel is still the right tool when one person owns the data, when the process changes every few weeks, or when you are only working something out once. An ERP fixes a process in place. If the process is not settled yet, settle it on a sheet first.',
        ],
      },
      {
        h: 'Try this before you buy anything',
        body: [
          {
            steps: [
              'Keep one shared file for each subject, online, and delete the copies.',
              'Give each file one owner.',
              'Use drop-down lists for customers and items, so one name is spelled one way.',
              'Give every order one number and use it everywhere.',
            ],
          },
          'If this solves the problem, you have saved the money. If it does not, the work is not wasted: clean lists and one order number are exactly what an ERP needs on its first day.',
        ],
      },
      {
        h: 'What to move first',
        body: [
          'Not everything. Choose the one process where a mistake costs the most, or where most typing is repeated. For many manufacturers that is order to dispatch, or stock.',
          'Leave accounts in Tally if your accountant is happy there. The two can be connected: see [Tally or a custom ERP](/guides/tally-vs-custom-erp).',
        ],
      },
      {
        h: 'How to change over without stopping work',
        body: [
          {
            steps: [
              'Clean the lists of customers, suppliers and items. Remove duplicates.',
              'Count the stock on a fixed day and enter that as the opening balance.',
              'Run the sheet and the ERP side by side for a short, fixed period, and compare every day.',
              'When they agree, make the sheet read-only. Do not keep both alive.',
              'Only then start on the next process.',
            ],
          },
          'The usual reason a new system fails is not the software. It is that the old sheet stays open "just in case", and people go back to it.',
        ],
      },
    ],
    faqs: [
      { q: 'Can an ERP import our Excel data?', a: 'Yes. Lists such as customers, suppliers and items are usually imported from Excel. Clean them first, because duplicates and spelling differences come across too.' },
      { q: 'Will staff who only know Excel manage?', a: 'Usually, if the screens follow the way they already work and they have a say early on. Start with the two or three people who use it most and let them teach the others.' },
      { q: 'Can we still export to Excel?', a: 'A good ERP lets you export any list to Excel. The difference is that the export is a copy for study, and the ERP remains the one place where data is changed.' },
    ],
  },

  'tally-vs-custom-erp': {
    sections: [
      {
        h: 'Tally vs ERP: the difference in one example',
        body: [
          'A customer asks for 200 brackets. Someone quotes a price, gets it approved, checks the steel in stock, plans the work, sends part of it to a contractor, inspects the lot and dispatches it. Then a bill is made.',
          'Tally begins at the bill. A custom ERP covers the steps before it.',
        ],
      },
      {
        h: 'Side by side',
        body: [
          {
            table: {
              head: ['', 'Tally', 'Custom ERP'],
              rows: [
                ['Main job', 'Accounts, GST and statutory reports', 'Orders, production, approvals and dispatch'],
                ['Main user', 'The accounts team', 'Sales, stores, production, managers and owner'],
                ['Fits your process', 'You follow its way of working', 'It is built around yours'],
                ['Ready to use', 'Straight away', 'After it has been built and tested'],
                ['Cost', 'A known licence price', 'Depends on what you build'],
                ['GST changes', 'Updated by Tally', 'Someone has to maintain it'],
              ],
            },
          },
          'TallyPrime does include inventory, orders and basic manufacturing entries. If those cover your work, use them before you pay for anything else.',
        ],
      },
      {
        h: 'Tally alone is enough when',
        body: [
          {
            list: [
              'You mostly buy and sell, with little happening in between.',
              'Only the accounts team needs to look at the figures.',
              'Few people take part in an order from start to finish.',
            ],
          },
        ],
      },
      {
        h: 'You need more than Tally when',
        body: [
          {
            list: [
              'Production, job work or quality checks are tracked on paper or in Excel.',
              'Quotations and purchases need approval, and it happens on phone calls.',
              'Sales or site staff need live stock or outstanding figures on a phone.',
              'The owner cannot see the day\'s position without asking three people.',
            ],
          },
        ],
      },
      {
        h: 'Why many businesses keep both',
        body: [
          'Your accountant knows Tally, and it is kept up to date with GST. Rebuilding accounting inside a custom ERP is costly, and there is rarely a good reason to do it.',
          'The practical way is to run daily work in the ERP and send finished invoices and purchases to Tally. Each figure is typed once. This is what a [Tally integration](/tally-integration) does.',
          'Agree in advance which side owns each figure. For example, the ERP owns prices and stock, and Tally owns ledger balances. Without that rule, the two slowly drift apart.',
        ],
      },
    ],
    faqs: [
      { q: 'Is Tally an ERP?', a: 'Tally describes TallyPrime as business management software, and it covers accounts, inventory, GST and payroll. It is not built around the special steps of one company, such as contractor material or quality checks. That is the gap a custom ERP fills.' },
      { q: 'Do we have to stop using Tally to use a custom ERP?', a: 'No. The ERP can send invoices, purchases and receipts to Tally. Your accountant keeps working in Tally as before.' },
      { q: 'What about ready-made ERPs?', a: 'They are worth a look, and often cheaper, if your process is a common one. They become expensive when you have to pay to change them, or change your work to suit them. List the five things that make your business different and ask the seller to show each one.' },
    ],
  },

  'custom-erp-cost-india': {
    sections: [
      {
        h: 'Six things that decide the price',
        body: [
          {
            table: {
              head: ['What', 'Costs less', 'Costs more'],
              rows: [
                ['Processes', 'One, such as dispatch', 'Sales to production to accounts, all at once'],
                ['Rules', 'The same for everyone', 'Different by branch, customer or item'],
                ['Connections', 'None, or Tally only', 'Tally, SAP, WhatsApp, payment gateway and machines'],
                ['Old data', 'Clean lists, opening balances only', 'Years of history from many files'],
                ['Access', 'Office computers', 'Phones that must also work without internet'],
                ['Support', 'Fixes when you ask', 'Fast response, training and regular new features'],
              ],
            },
          },
          'The number of screens matters less than people think. Rules and connections take most of the work.',
        ],
      },
      {
        h: 'Costs that are often left out of the quotation',
        body: [
          {
            list: [
              'Hosting and backups, paid every month or year.',
              'Changes after launch. There will be some, so ask how they are charged.',
              'Message and AI charges, if the system sends WhatsApp messages or reads documents.',
              'Your own team\'s time for cleaning data, testing and training.',
            ],
          },
          'Add these up for three years before you compare two quotations. A low building price with high yearly charges can cost more.',
        ],
      },
      {
        h: 'How to keep the cost down',
        body: [
          {
            steps: [
              'Write your process on one page, step by step, as it happens today.',
              'Mark the one step that wastes the most time or money.',
              'Build that first and put it into daily use.',
              'Leave accounts in Tally and connect it.',
              'Decide the next part from what you learned, not from the first wish list.',
            ],
          },
          'You also spread the payment, and you can stop after the first part if it does not work for you.',
        ],
      },
      {
        h: 'Questions to ask before you say yes',
        body: [
          'Take this list to every seller, including us.',
          {
            checks: [
              'Who owns the source code and the data when the work is finished?',
              'Can I export all my data at any time, in a form I can open?',
              'What exactly is included, written as a list of features?',
              'What happens if I ask for a change half way?',
              'What does support cost after the first year, and how fast do you reply?',
              'Where are the backups, and have you tested restoring one?',
              'Can I speak to a customer who uses a system you built?',
            ],
          },
        ],
      },
      {
        h: 'Custom, ready-made or neither?',
        body: [
          'A ready-made ERP usually costs less to start with if your process is a common one. A custom ERP makes sense when the way you work is part of why customers choose you, or when you would have to change a ready-made one heavily.',
          'And sometimes the answer is neither. If the only problem is typing the same thing twice, connecting the tools you already have may be enough. [When to move from Excel to an ERP](/guides/when-to-move-from-excel-to-erp) helps you decide.',
        ],
      },
    ],
    faqs: [
      { q: 'Why will nobody give a price on the phone?', a: 'Because two businesses can both say "stock and billing" and mean very different amounts of work. A good seller asks about your process first and then gives a written scope. A price given before any questions usually changes later.' },
      { q: 'How does Grovix price an ERP?', a: 'We start with a free 30-minute workflow review. It shows which process to begin with and what drives the cost, before any code is written.' },
      { q: 'Is it cheaper to hire a developer?', a: 'It can be, if you have enough work for one person all year and someone who can guide them. The risk is that one person holds all the knowledge. Whoever builds it, make sure the code and its notes belong to you.' },
    ],
  },

  'track-material-with-contractors': {
    sections: [
      {
        h: 'The sum that answers the question',
        body: [
          'Say you give a contractor steel angle to make frames. For each contractor and each item, keep these columns:',
          {
            table: {
              head: ['Item', 'Issued', 'Used in work received', 'Returned', 'Scrap agreed', 'Balance with contractor'],
              rows: [
                ['Angle 65 x 65 x 6', '1,000 kg', '720 kg', '100 kg', '20 kg', '160 kg'],
                ['Side clamp', '400 pcs', '310 pcs', '0', '5 pcs', '85 pcs'],
              ],
            },
          },
          'For the angle: 1,000 - 720 - 100 - 20 = 160 kg. That is what the contractor should be able to show you today. These figures are only an example.',
        ],
      },
      {
        h: 'Where the "used" figure comes from',
        body: [
          'Most registers record what went out and forget to record what was used. Contractors return frames, not angle, so you need to convert one into the other.',
          'Write down once how much of each item goes into one finished piece. If one frame needs 12 kg of angle, then 60 frames received means 720 kg used. When a design changes, change this figure on the same day.',
        ],
      },
      {
        h: 'The routine',
        body: [
          {
            steps: [
              'Issue material only against a numbered challan with the item, quantity and contractor.',
              'When finished work comes in, record the pieces accepted and rejected.',
              'Work out the material used from the accepted pieces.',
              'Record returned material and scrap separately. Do not mix them.',
              'Once a month, count what is lying with the contractor and compare it with the balance.',
              'Have both sides sign the balance before you settle the contractor\'s bill.',
            ],
          },
          'The last step matters most. A difference found this month can be explained. A difference found after a year becomes an argument.',
        ],
      },
      {
        h: 'GST time limits for job work',
        body: [
          'If you send material for job work without charging tax, GST law gives you time limits. Inputs have to come back, or be supplied from the job worker\'s place, within one year. For capital goods it is three years. After that the goods can be treated as if you had supplied them on the day you sent them, and tax can become payable.',
          'You also report the movement in form ITC-04: half-yearly if your turnover in the previous year was above ₹5 crore, and yearly if it was up to ₹5 crore. So a register that shows the date of each challan is useful for more than stock.',
        ],
      },
      {
        h: 'Mistakes that hide a shortage',
        body: [
          {
            list: [
              'Issuing in kilos and receiving in pieces, with no conversion written down.',
              'Moving material from one contractor to another without a challan.',
              'Adding the material at the contractor\'s place to your own store stock.',
              'Deducting scrap by guess instead of an agreed percentage.',
              'Paying the bill before the balance is agreed.',
            ],
          },
        ],
      },
      {
        h: 'When a register is not enough',
        body: [
          'With two contractors and ten items, a spreadsheet does this well. It gets hard when there are many contractors, several sites, or items issued every day.',
          'In an ERP, the challan reduces your stock and increases the contractor\'s balance in one entry, and receiving finished work reduces it again. You open one screen and see the balance for every contractor. This can be one part of the [custom ERP software](/custom-erp-software) we build.',
        ],
      },
    ],
    faqs: [
      { q: 'Is material with a contractor still my stock?', a: 'If you own it and only sent it for work, yes. Show it as your stock lying with that contractor, separate from the stock in your own store.' },
      { q: 'How much scrap should I allow?', a: 'It depends on the material and the shape, so measure it. Cut one normal lot, weigh the waste, and agree that percentage with the contractor in writing before the work starts.' },
      { q: 'Can TallyPrime do this?', a: 'Tally can keep stock by location, so you can make a location for each contractor and move stock to it. That works for simple cases. Working out material used from finished pieces, and approvals before payment, is where many businesses need something more.' },
    ],
    sources: [
      { name: 'GST portal: form ITC-04 manual', url: 'https://tutorial.gst.gov.in/userguide/inputtaxcredit/Manual_itc04.htm' },
      { name: 'Tally Solutions: job work under GST', url: 'https://tallysolutions.com/gst/job-work-transactions-under-gst/' },
    ],
    note: 'This guide is general information, not tax advice. Confirm your own case with your accountant.',
  },
};
