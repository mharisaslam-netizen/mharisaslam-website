// Public archive pages use only published roles, articles and hypothetical examples.
import { ownerBody } from './owner-notes.mjs';
import { marketMath, arabicBody, arabicMarkets } from './market-math.mjs';
import { site } from './v2-content.mjs';
import { expandedLibraryCases } from './v4-expansion.mjs';

const markets = {
  oman: {
    label: 'Oman', city: 'Muscat', subject: 'Retail turnaround and working capital',
    title: 'Retail Turnaround and Working Capital in Oman | Haris Aslam',
    description: 'Haris Aslam on retail operations in Oman, from founding Roumaan to leading a retail group. A worked example separates stock recovery from profit.',
    summary: 'I founded Roumaan in Oman and later led Salman Corporation. Across both businesses, I kept asking the same question. How much cash is sitting on the shelf?',
    question: 'When does a markdown make sense?',
    explanation: 'An item sitting in a Muscat stockroom may be selling well in Sohar. Before reducing the price everywhere, I would compare the cash each option brings in over the same four weeks.',
    detail: 'Suppose 50 units cost OMR 8 each. At full price, 20 sell for OMR 14 each. After a markdown, 40 sell for OMR 10 each. Assume immediate payment and no other selling costs.',
    options: [
      ['Full price', 'OMR 280', '20 × OMR 14', [['Gross profit', 'OMR 120'], ['Stock left at cost', 'OMR 240']]],
      ['Markdown', 'OMR 400', '40 × OMR 10', [['Gross profit', 'OMR 80'], ['Stock left at cost', 'OMR 80']]]
    ],
    metric: 'Cash receipts', conclusion: 'The markdown brings in OMR 120 more cash but earns OMR 40 less gross profit. If the remaining units can sell at full price elsewhere, a transfer may be the better first move.',
    reading: 'From the Oman archive',
    links: [
      ['/use-cases/retail-clearance-stock-profitability','Operating pilot','Clearing slow-moving stock in Oman','How markdowns affected cash and store profitability'],
      ['/track-record/salman-miraq','Career','Leading a retail group in Oman','Salman Corporation · Chief Executive Officer'],
      ['/use-cases/retail-group-transformation','Case study','A 90-day retail turnaround','Store results, stock ageing and weekly cash flow'],
      ['/track-record/roumaan','Career','Building Roumaan','From the first suppliers to day-to-day order fulfilment'],
      ['/track-record/floward-oman','Career','Running local operations at Floward','Product selection, supplier coordination and delivery in Oman']
    ],
    questions: [
      ['Which stock should a retailer review first?', 'Start with the products holding the most cash at cost. Check the last sale date, weeks of cover and demand by branch. A large order that arrived yesterday needs a different decision from a smaller batch that has sat for six months.'],
      ['Why can a profitable store still run short of cash?', 'Supplier invoices can fall due before the stock sells. I would put receipts, supplier payments and purchase commitments on the same weekly calendar, then test what happens if slower lines take another month to sell.']
    ]
  },
  qatar: {
    label: 'Qatar', city: 'Doha', subject: 'E-commerce and marketplace economics',
    title: 'E-commerce and Marketplace Economics in Qatar | Haris Aslam',
    description: 'Writing from Doha by Haris Aslam on e-commerce in Qatar. Compare the cost of delivery with order contribution and explore payment and marketplace design.',
    summary: 'Writing from Doha, I’m interested in what happens between checkout and delivery. A small change to a shipping offer can turn a profitable order into a loss.',
    question: 'What does free delivery really cost?',
    explanation: 'A delivery from a shop in Msheireb to West Bay can cost more than the fee at checkout. I start with what the shop keeps after paying for the goods and fulfilling one order.',
    detail: 'Take a QAR 120 basket with goods costing QAR 90. Payment and packing cost QAR 8 together. A courier charges QAR 25. Compare collecting QAR 10 for delivery with waiving the fee.',
    options: [
      ['Paid delivery', '+QAR 7', '120 + 10 − 90 − 8 − 25', [['Customer pays', 'QAR 130'], ['Variable costs', 'QAR 123']]],
      ['Free delivery', '−QAR 3', '120 − 90 − 8 − 25', [['Customer pays', 'QAR 120'], ['Variable costs', 'QAR 123']]]
    ],
    metric: 'Contribution per order', conclusion: 'At the same 25% product margin and QAR 33 in other costs, free delivery needs a QAR 132 basket to break even before fixed costs. A higher order count alone would deepen the loss on this basket.',
    reading: 'From the Qatar archive',
    links: [
      ['/insights/qatar-ecommerce-licence-2026-merchant-economics','Analysis','Starting an online shop in Qatar','What happens after a merchant gets a licence'],
      ['/insights/marketplace-economics-gmv-revenue-contribution-gcc#worked-contribution-model','Calculator','What a marketplace keeps','Adjust the costs behind a completed order'],
      ['/insights/seller-onboarding-economics','Analysis','When is a seller active?','From listing products to fulfilling the first order'],
      ['/use-cases/rent-as-a-utility-qatar','Concept','Rent as a utility in Qatar','A thought experiment in recurring payments']
    ],
    questions: [
      ['Does the same calculation work for a marketplace?', 'A retailer starts with product margin. A marketplace that handles a sale for another seller starts with the commission and fees it retains. Deduct only the costs the platform bears, including any delivery subsidy or refund loss.'],
      ['How would I compare two delivery promises?', 'Group orders by area and basket size. Compare first-attempt success, delivery cost, refunds and contribution per completed order. A faster option earns its place if the additional orders or fees cover the extra cost.']
    ]
  }
};
const refresh = { profile: true, dateModified:'2026-12-21' };
export const marketPages = Object.entries(markets).map(([key,m]) => ({
  ...refresh, dateModified:'2026-12-22', market:key, path:'/markets/'+key, kind:'market', type:'CollectionPage', title:m.title, description:m.description, h1:m.subject+' in '+m.label
}));
for (const [market,m] of Object.entries(arabicMarkets)) {
  marketPages.push({ ...refresh, dateModified:'2026-12-22', path:'/ar/markets/'+market, lang:'ar', market, kind:'market', type:'CollectionPage', title:m.title, description:m.description, h1:m.h1 });
}
export function withProfile(p) {
  if (p.path === '/') return { ...refresh, path:'/', type:'ProfilePage', kind:'home', h1:'Haris Aslam', title:'Haris Aslam | Retail and Digital Commerce in Oman and Qatar',
    description:'Muhammad Haris Aslam on retail turnaround, e-commerce and marketplaces in Oman and Qatar. Career history, worked examples and writing from Doha.',
    ogImage:site.origin+'/assets/og-card-v2.png', ogImageAlt:'Muhammad Haris Aslam, retail and digital commerce in the Gulf' };
  if (p.path === '/contact') return { ...refresh, path:'/contact', type:'ContactPage', kind:'contact', h1:'Contact', title:'Contact | Muhammad Haris Aslam',
    description:'Personal correspondence with Muhammad Haris Aslam about published articles and examples from Oman, Qatar and the UAE.' };
  return p;
}
const graphic=(d,cls='')=>`<svg class="${cls}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const plus = graphic('<path d="M4 12h16M12 4v16"/>','plus');
const mail = graphic('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>');
const copy = graphic('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>');
const phone = graphic('<path d="M5 3h4l1 5-3 2a14 14 0 0 0 7 7l2-3 5 1v4q0 2-2 2C10 21 3 14 3 5q0-2 2-2Z"/>');
const bubble = graphic('<path d="M21 11a9 9 0 0 1-13 8l-5 2 1-6a9 9 0 1 1 17-4Z"/>');
const logo = `<a href="/" class="signature" translate="no" aria-label="Haris Aslam home"><svg viewBox="0 0 48 36" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true"><path d="M3 3v30M3 18h15M18 3v30l13-30 14 30M25 23h15"/></svg>Haris Aslam</a>`;
const siteLinks = [
  ['/','Home'], ['/gcc-growth-transformation','GCC Growth'], ['/business-performance','Business Performance'],
  ['/gcc-executive-profile','Expertise'], ['/track-record','Track Record'], ['/use-cases','Use Cases'],
  ['/ai-transformation','AI &amp; Transformation'], ['/insights','Insights'], ['/about','About'], ['/contact','Contact']
];
const countries = [['/markets/oman','Oman'],['/markets/qatar','Qatar'],['/markets/saudi-arabia','Saudi Arabia'],['/markets/uae','UAE']];
const resources = [
  ['/use-cases/payments-embedded-finance-growth','Embedded finance'],
  ['/use-cases/enterprise-ai-transformation-practice','Enterprise AI'],
  ['/use-cases/enterprise-software-marketplace','Enterprise software'],
  ['/use-cases/vocational-training-and-employer-platform','Workforce skills'],
  ['/use-cases/telco-commerce-loyalty-and-payments-ecosystem','Commerce and loyalty'],
  ['/use-cases/agent-led-social-commerce','Social commerce']
];
const siteLink = (path,[url,name]) => `<a href="${url}"${path===url||url!=='/'&&path.startsWith(url+'/')||url==='/use-cases'&&['/ai-commerce','/career-runway'].includes(path)?' aria-current="page"':''}>${name}</a>`;
export function header(path) {
  const desktop = siteLinks.map(link=>siteLink(path,link)).join('');
  const mobile = [siteLinks[0],siteLinks[2],['/family-business-turnaround','Family Business'],siteLinks[5],siteLinks[1],siteLinks[3],siteLinks[4],...siteLinks.slice(6,9),...countries,siteLinks[9]].map(link=>siteLink(path,link)).join('');
  return `<header id="ha-head" class="site-header"><div class="ha-inner">${logo}<nav class="desktop-nav" aria-label="Primary">${desktop}</nav>
    <div class="ha-shortcuts">${siteLink(path,siteLinks[2])}${siteLink(path,siteLinks[5])}</div>
    <details class="mobile-nav"><summary aria-label="Open navigation"><span>Menu</span><i></i></summary><nav class="mobile-panel" aria-label="Primary">${mobile}</nav></details></div></header>`;
}
const footerGroup = (name,links)=>`<nav aria-label="${name}"><strong>${name}</strong>${links.map(link=>siteLink('',link)).join('')}</nav>`;
const footer = `<footer class="ha-foot"><div class="wrap"><div class="ha-sitemap">
  <div>${logo}<p>Personal writing on retail and digital commerce in the Gulf.</p></div>
  ${footerGroup('Explore',[siteLinks[2],['/family-business-turnaround','Family Business'],siteLinks[5],siteLinks[6],siteLinks[7],siteLinks[3],['/expertise-index','Expertise Index']])}
  ${footerGroup('Markets',[siteLinks[1],...countries])}
  ${footerGroup('Further reading',resources)}
  ${footerGroup('Profile',[siteLinks[8],siteLinks[4],siteLinks[9],['/privacy','Privacy']])}
  </div><div class="end"><span>© Muhammad Haris Aslam</span><span>Views are my own.</span></div></div></footer>`;
const portrait = '<img src="/assets/haris-aslam.webp" alt="Muhammad Haris Aslam" width="717" height="960" fetchpriority="high">';
const view = (key,primary=false)=>`<img src="/assets/profile-${key}.webp" alt="" width="1672" height="941" ${primary?'fetchpriority="high"':'loading="lazy"'}>`;
const label = text=>`<p class="label">${text}</p>`;
const item = ([href,category,title,note])=>`<a class="item" href="${href}"><span class="category">${category}</span><span><strong>${title}</strong><small>${note}</small></span></a>`;
const questions = list=>list.map(([q,a,href])=>`<details class="answer"><summary>${q}${plus}</summary><p>${a}</p>${href?`<a href="${href}">Read the analysis </a>`:''}</details>`).join('');
function home() {
  const count = expandedLibraryCases.length;
  const topics = [
    ['margin','Profitability','Sales are up. Why is margin falling?'],
    ['cash','Cash flow','Where is cash getting tied up?'],
    ['growth','Growth','Which stores or channels deserve investment?'],
    ['execution','Execution','Who makes the decision and follows it through?']
  ];
  const highlights = [
    ['news-commerce-retail','retail-group-transformation','Retail turnaround','What happens to cash when a retailer marks down slow stock?'],
    ['news-payments-fintech','leading-saudi-bank-commerce-ecosystem','Banking and payments','How can a bank connect a purchase to a relevant offer?'],
    ['news-ai-agentic','ai-marketplace-trust-quality-layer','Marketplace trust','How can a marketplace detect a high-risk listing before it goes live?']
  ];

  return `<section class="hero"><div class="wrap hero-in"><div class="photo">${portrait}</div>
  <div class="intro">${label('Executive profile')}<h1>Haris Aslam</h1>
    <p class="lede">I founded online retailer Roumaan and later led a retail group in Oman. From Doha, I write about business performance, digital commerce and growth across the Gulf.</p>
    <div class="choices"><a class="light-btn" href="/business-performance">Business Performance</a><a class="text-btn" href="/use-cases">View ${count} use cases</a></div>
  </div></div></section>
  <nav class="ha-guides" aria-label="Featured reading"><div class="wrap">
  <a href="/family-business-turnaround">${graphic('<path d="m3 6 9-3 9 3-9 4-9-4Zm0 0v12l9 3 9-3V6m-9 4v11M7 8l9-4"/>')}<span>Family business</span></a>
  <a href="/family-business-turnaround#assessment">${graphic('<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="#eff6f4"/><path d="m8.5 13 2.5 2.5 5-5"/>')}<span>Health assessment</span></a>
  <a href="/markets/uae">${graphic('<path d="M3 20h18M5 20V9l4-1v12m0 0V5l5-2v17m0 0V10l5 2v8"/>')}<span>UAE retail</span></a></div></nav>
  <section class="wrap ha-feature" id="performance">
    <div class="ha-media"><img src="/assets/business-performance-hero.webp" width="1200" height="800" alt="Illustration connecting a retail store, stockroom and fulfilment centre"></div>
    <div class="ha-copy"><h2><a href="/business-performance">Business Performance</a></h2>
      <p>When sales grow faster than profit, I start with four questions.</p>
      <div class="ha-topics">${topics.map(([id,name,q])=>`<a href="/business-performance#tab-${id}"><span>${name}</span><strong>${q}</strong></a>`).join('')}</div>
    </div>
  </section>
  <section class="wash" id="cases"><div class="wrap ha-block">
    <div class="ha-line"><div><h2><a href="/use-cases">Use Cases</a></h2><p>A library of operating experience, worked examples and product concepts.</p></div><a class="ha-all" href="/use-cases#browse">Browse all ${count} cases</a></div>
    <div class="ha-highlights">${highlights.map(([asset,url,name,q])=>`<a href="/use-cases/${url}"><img width="1280" height="800" src="/assets/${asset}.webp" alt="" loading="lazy"><span>${name}</span><h3>${q}</h3></a>`).join('')}</div>
    <div class="ha-extras"><strong>More cases</strong><a href="/use-cases/warehouse-working-capital-3pl">Warehouse capacity</a><a href="/use-cases/rent-as-a-utility-qatar">Rent payments in Qatar</a><a href="/use-cases/saudi-market-entry-distribution">Saudi distribution</a></div>
  </div></section>
  <section class="wrap ha-block" id="markets"><div class="ha-line"><div><h2><a href="/gcc-growth-transformation">GCC Growth</a></h2><p>Market perspectives on expansion, local operations and the cost of serving customers.</p></div><a class="ha-all" href="/gcc-growth-transformation">Explore GCC Growth</a></div><div class="cities ha-country-three">
    ${Object.entries({...markets,uae:{label:'UAE',subject:'Retail growth and purchasing'}}).map(([key,m])=>`<a class="city" href="/markets/${key}">${view(key)}<div><h3>${m.label}</h3><p>${m.subject}</p></div></a>`).join('')}</div>
    <div class="ha-extras"><strong>Across the Gulf</strong><a href="/markets/saudi-arabia">Saudi Arabia</a><a href="/family-business-turnaround">Family businesses across the GCC</a><a href="/insights/saudi-market-entry-retail-commerce-economics">Retail market entry in Saudi Arabia</a></div>
  </section>
  <section class="ha-ai"><div class="wrap ha-block split"><div>${label('Applied AI')}<h2><a href="/ai-transformation">AI &amp; Transformation</a></h2><p>Which tasks can a system handle, and when should a person decide?</p><a class="light-btn" href="/ai-transformation">Explore AI applications</a></div>
    <div>${[
      ['/ai-commerce','Commerce','AI Commerce Command Center','Sales, stock and fulfilment in one operating view'],
      ['/career-runway','Careers','Career Runway AI','How long can a career change be funded?'],
      ['/use-cases/aeofind','Discovery','AEOFind','Which sources do AI answers cite?']
    ].map(item).join('')}</div></div></section>
  <section class="wrap group split"><div>${label('Career history')}<h2><a href="/track-record">Track Record</a></h2><p>From founding a business to leading retail operations in Oman.</p><div class="ha-paths"><a class="ha-all" href="/track-record">Track Record</a><a class="text-link" href="/gcc-executive-profile">Expertise</a></div></div><div>
    ${[['/track-record/salman-miraq','2023 to 2025','Salman Corporation','Chief Executive Officer'],['/track-record/floward-oman','Operations','Floward Oman','Country Manager'],['/track-record/upapp-factory','2019 to 2021','UpApp Factory','Co-founder and operator'],['/track-record/roumaan','2014 to 2018','Roumaan','Founder and operator']].map(item).join('')}</div></section>
  <section class="wash" id="writing"><div class="wrap group split"><div>${label('Selected writing')}<h2>What makes growth profitable?</h2><a class="text-link" href="/insights">All insights</a></div><div>
    ${questions([
      ['Why can sales rise while cash falls?', 'Stock paid for this month may take a season to sell. A weekly view of cash receipts and supplier payments can reveal a problem that a monthly profit statement hides.', '/insights/margin-to-cash-retail-turnaround'],
      ['What does a marketplace actually earn?', 'The full basket value is rarely what the platform keeps. Start with commission and retained fees, then deduct payment costs, discounts, delivery support and expected refunds.', '/insights/marketplace-economics-gmv-revenue-contribution-gcc'],
      ['When should a shop fulfil an online order?', 'Taking the last unit from a busy shop can mean losing a full-price sale. Compare local demand with delivery savings before routing an order to a store.', '/insights/gcc-omnichannel-retail-operating-model'],
      ['Where should AI hand back a decision?', 'An assistant can gather the evidence behind a disputed payment. A named person should decide whether to release the money.', '/insights/ai-agents-payment-exceptions-human-authority']
    ])}</div></div></section>
  <div class="wrap ha-extras ha-reading"><strong>Further insights</strong><a href="/insights/distributor-cash-allocation-operating-system-ai">Distributor cash allocation</a><a href="/insights/ai-transformation-gcc-enterprise-operating-model">Operating models for AI</a><a href="/insights/payments-financial-infrastructure-gcc-localization">Payment infrastructure in the GCC</a></div>`;
}
function market(key) {
  const m = markets[key], other = key==='qatar'?'oman':'qatar';
  return `<section class="scene">${view(key,true)}<div class="wrap"><a class="mc-lang" lang="ar" dir="rtl" href="/ar/markets/${key}">العربية</a>${label(m.city+' / '+m.label)}<h1>${m.subject} in ${m.label}</h1><p>${m.summary}</p></div></section>
  <section class="wrap group work" id="worked-example">
    <div>${label('Worked example')}<h2>${m.question}</h2><p>${m.explanation}</p><p>${m.detail}</p></div>
    <div class="model"><fieldset><legend>Illustrative figures · ${m.label}</legend>
    ${m.options.map(([option],i)=>`<input id="choice${i}" type="radio" name="scenario" value="${i}" ${i?'':'checked'}><label for="choice${i}">${option}</label>`).join('')}
    ${m.options.map(([option,number,math,rows],i)=>`<div class="result choice${i}" aria-live="polite"><span>${m.metric}</span><strong>${number}</strong><small>${math}</small><dl>${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`).join('')}
    </fieldset></div>
    <div class="lesson"><strong>What changes</strong><p>${m.conclusion}</p></div>
  </section>
  ${marketMath(key)}
  ${key==='oman' ? `<section class="wrap group split" id="oman-record">
    <div>${label('Operating experience')}<h2>Retail and delivery in Oman</h2></div>
    <div><p>My experience in Oman spans online retail at Roumaan and local operations at Floward. In gifting, a delivery that misses the occasion can undo the value of having the right product in stock.</p>
    <a class="mc-read" href="https://www.omanobserver.om/ampArticle/47082" rel="noopener noreferrer">Oman Observer · Local sourcing seminar, 2018</a>
    <a class="mc-read" href="https://floward.co/floward-inaugurates-new-head-office-in-muscat/" rel="noopener noreferrer">Floward · Muscat office opening, 2022</a>
    <a class="mc-read" href="https://timesofoman.com/article/123701-floward-to-expand-operations-in-oman-provide-more-jobs-for-omani-youths" rel="noopener noreferrer">Times of Oman · My role as Oman country manager, 2022</a></div>
  </section>` : ''}
  <section class="wash"><div class="wrap group split"><div>${label('Further reading')}<h2>${m.reading}</h2></div><div>${m.links.map(item).join('')}</div></div></section>
  <section class="wrap group split"><div>${label('Field notes')}<h2>Related questions</h2></div><div>${questions(m.questions)}</div></section>
  <div class="wrap next"><a href="/contact?market=${key}">Correspondence about ${m.label} </a><a href="/markets/${other}">Explore ${markets[other].label} </a></div>`;
}
function contact() {
  return `<div class="wrap contact"><div class="contact-bio"><div class="avatar">${portrait}</div>${label('Muhammad Haris Aslam')}<h1>Contact</h1><p>For a question about a published example, mention the country, the decision you are weighing and what makes it difficult. A sentence or two is enough.</p><p class="privacy">Please leave out sensitive information and internal documents.</p></div>
    <div class="contact-grid"><div class="mail-box"><div class="mail-line">${mail} Email</div><div class="mail-row"><a href="mailto:${site.email}">${site.email}</a><button type="button" id="copy-email" aria-label="Copy email address" title="Copy email address" hidden>${copy}</button></div><span class="copy-state" role="status"></span>
    <div id="draft-controls" hidden><label for="topic">Email subject</label><select id="topic"><option value="">General correspondence</option><option value="oman">Oman · Retail and working capital</option><option value="qatar">Qatar · E-commerce and marketplaces</option><option value="uae">UAE · Purchasing and working capital</option><option value="uae-ai">UAE · AI in customer service</option><option value="writing">Comment on an article</option><option value="correction">Correction or source note</option></select>
    <a id="draft" class="light-btn" href="mailto:${site.email}">Open email draft </a></div></div>
    <div class="channels">
      <a href="${site.linkedin}">${graphic('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5m0-9v.4m4 8.6v-5m0 2c0-3 5-3 5 0v3"/>')}<span>LinkedIn</span>Haris Aslam </a>
      <a href="tel:${site.qatarPhone}">${phone}<span>Qatar</span>${site.qatarPhoneDisplay} </a>
      <a href="tel:${site.phone}">${phone}<span>Oman</span>${site.phoneDisplay} </a>
      <a href="${site.whatsapp}">${bubble}<span>WhatsApp</span>Oman number </a>
    </div><p class="contact-note">Email opens in your app. Nothing is sent from this page. Contact links record clicks only, without message content.</p></div></div>`;
}
export function profileBody(page) {
  if (page.lang === 'ar') {
    return `<body class="profile"><a class="skip-link" href="#main">انتقل إلى المحتوى</a>
      <div dir="ltr" lang="en">${header(page.path)}</div>
      <main id="main">${arabicBody(page.market)}</main>
      <div dir="ltr" lang="en">${footer}</div>
      <script src="/assets/site-ui.js" defer></script><script src="/assets/market-math.js" defer></script></body>`;
  }
  const markup = `<body class="profile"><a class="skip-link" href="#main">Skip to content</a>${header(page.path)}<main id="main">${page.owner?ownerBody(page):page.market?market(page.market):page.path==='/contact'?contact():home()}</main>${footer}
  <script src="/assets/site-ui.js" defer></script>${page.owner?'<script src="/assets/owner-notes.js" defer></script>':''}${page.market?'<script src="/assets/market-math.js" defer></script>':''}${page.path==='/contact'?'<script src="/assets/profile-contact.js" defer></script>':''}</body>`;
  return page.market ? markup.replaceAll('href="/contact"', `href="/contact?market=${page.market}"`) : markup;
}
