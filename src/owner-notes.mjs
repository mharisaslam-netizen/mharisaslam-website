// Operating notes for the personal archive. All commercial scenarios are illustrative.
const family = '/family-business-turnaround';
const entry = (path,title,h1,description,asset,alt)=>({
  path,title,h1,description,profile:true,owner:true,type:'WebPage',kind:'owner-note',
  dateModified:path === '/markets/uae' ? '2026-12-22' : '2026-12-21',ogImage:'https://www.mharisaslam.com/assets/'+asset+'.webp',ogImageAlt:alt
});
export const familyPage=entry(family,'Family Business Turnaround in the GCC | Haris Aslam','Family business turnaround in the GCC',
  'Review family business turnaround and succession planning with a 13-week cash flow forecast, a branch closure example and a private self-assessment.',
  'family-owners','Illustration of two generations looking across a warehouse');
export const uaePage=entry('/markets/uae','UAE Retail Growth, Purchasing & Cash Flow | Haris Aslam','Retail growth in the UAE',
  'Compare supplier discounts, rebate timing and working capital in UAE retail. Test a purchase order in AED and see a calculation from Spinneys’ FY2025 accounts.',
  'profile-uae','Illustration of Dubai Creek and the city skyline');
const decisions=[
 ['Profitability','Sales are growing. Why is profit flat?','Can the team explain last month’s change in gross profit by product, price and cost?',
 'Rebuild one category from last month’s gross profit. Show the separate effects of units sold, mix, selling price after discounts and landed unit cost. Then subtract the costs of serving each channel. A volume increase can hide a loss on every delivery.',
 'Ask the commercial lead to reconcile one category to the accounts, including returns and rebates.','/use-cases/retail-group-transformation','Retail turnaround case'],
 ['Stock','Why does a successful buying season leave less cash?','Does the buyer check slow stock and open orders before approving a new purchase?',
 'Put stock at cost, confirmed orders and recent sales on one sheet. A product with six months of cover may still have a reorder due tomorrow. Compare a transfer, a smaller order and a markdown before accepting another volume discount.',
 'List the five largest commitments due this month and compare them with demand by branch.','/markets/uae#order-test','Compare two orders in AED'],
 ['Cash flow','Can we cover the next supplier payment?','Can finance show the lowest expected cash balance over the next 13 weeks?',
 'Start with the bank balance. Add receipts on the dates customers are likely to pay. Deduct payroll, supplier invoices, rent and scheduled repayments in the weeks they fall due. Move the largest uncertain receipt back two weeks and find the first shortfall.',
 'Have finance identify the first tight week and confirm the dates of its three largest payments.','/insights/distributor-cash-allocation-operating-system-ai','Stock, collections and cash'],
 ['Delegation','Why does every decision return to the founder?','Can an operating manager approve routine exceptions within written limits?',
 'Trace the last ten decisions that reached the founder. Separate unusual commitments from recurring matters such as stock transfers. Give one manager a written limit, a backup and a date to report exceptions.',
 'Choose one routine approval and agree who can make it when the founder is away.','/business-performance#tab-execution','Operating responsibility'],
 ['Owner alignment','What if the family disagrees about a branch?','Do the owners agree on the evidence and deadline for a difficult decision?',
 'Write down what the family wants to protect. Then put a price on each alternative. Keeping a landmark store can be a deliberate choice if everyone knows what it costs, who funds it and when the choice will be revisited.',
 'Put the alternatives on one page and agree on the decision date before debating the outcome.','#branch','A branch decision in numbers'],
 ['Succession','Is the next generation ready to lead?','Has a successor run a part of the business with real authority and a review date?',
 'Start with a category, store or region. Name the decisions the successor can take, the budget they control and the results the family will review. A handover is hard to judge if the founder still approves each order.',
 'Define a 90-day assignment with one decision the successor can make independently.','#agenda','A format for the owners’ meeting'],
 ['Systems and people','Do we need a new system or a clearer process?','Can someone other than the usual manager run the weekly review from the same records?',
 'Ask a second manager to reproduce last week’s stock report. If the numbers differ, trace the definition, source and cut-off first. Once the records agree, test automation on one task, such as flagging duplicate purchase orders. A buyer should still approve the order.',
 'Reproduce one report with a backup manager and document where manual corrections enter.','/use-cases/ai-working-capital-inventory-agent','An inventory review with AI'],
 ['Continuity','Should we fix the business, scale back or exit?','Have the owners agreed how much time and cash to commit before reconsidering a loss-making activity?',
 'Compare the cash needed to recover with the costs that would remain if the activity stopped. Separate commitments that expire naturally from those requiring negotiation. Set a review date and record the assumptions that would change the decision.',
 'Compare the next 90 days under two options, including exit costs, and agree which evidence would change the choice.','/use-cases/90-day-margin-to-cash-turnaround','A 90-day operating plan']
];
const tag=t=>`<p class="on-label">${t}</p>`;
const hero=(page,eyebrow,lede,buttons)=>`<section class="on-hero"><div class="wrap on-top"><div class="on-hero-copy">
${tag(eyebrow)}<h1>${page.h1}</h1><p>${lede}</p>
<div class="on-actions">${buttons.map(([href,title],i)=>`<a class="${i?'on-txt':'on-button'}" href="${href}">${title}</a>`).join('')}</div>
</div><figure><img width="1536" height="1024" fetchpriority="high" src="${page.ogImage.split('.com')[1]}" alt="${page.ogImageAlt}"></figure></div></section>`;
const reads=(list)=>`<section class="wrap on-section on-grid"><div>${tag('From the archive')}<h2>Related reading</h2></div><div class="on-links">${list.map(([href,name,note])=>`<a href="${href}"><b>${name}</b><span>${note}</span></a>`).join('')}</div></section>`;
const assessment=`<section class="on-shade" id="assessment"><div class="wrap on-section on-grid on-health">
<div>${tag('Self-assessment')}<h2>Family business health assessment</h2>
<p>Think about the last month. For each question, choose what the team can demonstrate today. Your answers become an agenda for the next owners’ meeting.</p>
<div class="on-private"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg><span>Private to this page. No names or figures. Answers clear when you reload.</span></div>
<p class="on-small">Eight questions · About two minutes</p></div>
<div class="on-card" id="health-check">
<div id="health-step">
<div class="on-meta"><span id="health-theme">Profitability</span><span id="health-count">1 of 8</span></div>
<progress max="8" value="1" aria-label="Current question"></progress>
${decisions.map(([name,heading,q,copy,task,href,label],i)=>`<fieldset data-task="${task}" data-topic="${name}" data-link="${href}" data-label="${label}" ${i?'hidden':''}><legend tabindex="-1">${q}</legend>
${['Yes, consistently','Partly or sometimes','No','I’m unsure'].map((t,j)=>`<label><input name="item${i}" type="radio" value="${j}"><span>${t}</span></label>`).join('')}</fieldset>`).join('')}
<div class="on-row"><button class="on-txt" id="health-prev" disabled>Back</button><button class="on-button" id="health-next" disabled>Next question</button></div></div>
<div id="health-summary" hidden><div id="health-results"></div><div class="on-actions"><button id="health-edit" class="on-txt">Review answers</button><button id="health-print" class="on-button">Print summary</button></div></div>
<button id="health-reset" class="on-reset" hidden>Clear answers</button>
<noscript>The interactive summary needs JavaScript. The eight questions and review actions appear in the reading section below.</noscript>
</div></div></section>`;
// Roll forward the same supplier payment with two different receipt dates.
function cashForecast() {
  const balance = (week, receiptWeek) => 30000 - 1000 * week + (week >= receiptWeek ? 16000 : 0) - (week >= 5 ? 22000 : 0);
  const rows = Array.from({length:13}, (_,i) => {
    const week = i+1;
    return `<tr><th scope="row">${week}</th>${[4,6].map(d => {
      const cash = balance(week, d);
      const amount = cash.toLocaleString('en-US');
      return `<td>${cash < 5000 ? `<mark>${amount}</mark>` : amount}</td>`;
    }).join('')}</tr>`;
  }).join('');
  return `<section class="wrap on-section on-grid" id="cash-forecast">
    <div>${tag('Working capital · Illustrative example')}
      <h2>A 13-week cash flow forecast for a family business</h2>
      <p>Can a Doha retailer pay a supplier in week five if a customer pays two weeks late? Start with QAR 30,000 in available cash and keep QAR 5,000 aside for unexpected costs.</p>
      <p>Routine payments exceed receipts by QAR 1,000 each week. Separately, a customer owes QAR 16,000 in week four and a supplier is due QAR 22,000 in week five.</p>
      <p>Both forecasts finish at QAR 11,000. The late receipt leaves only QAR 3,000 in week five. Before committing, check whether at least QAR 2,000 can be collected earlier or moved to a later payment date by agreement.</p>
      <p><b>Run it for your business.</b> Add receipts to opening cash and subtract payments on their expected dates. Carry the closing balance into the next week. Replace estimates with actual cash movements each week and add a new week at the end. Check daily balances around payroll and large payments.</p>
      <p>Use settlement dates for <a class="on-txt" href="/markets/qatar#local-decisions">Qatar delivery costs</a> and expected collection dates for <a class="on-txt" href="/markets/oman#local-decisions">Oman stock transfers</a>.</p>
    </div>
    <div class="on-card on-calc"><div class="on-meta"><b>Closing cash</b><span>QAR</span></div>
      <table><caption>Forecast closing cash in Qatari riyals by week of customer payment</caption>
      <thead><tr><th scope="col">Week</th><th scope="col">Paid in<br>week 4</th><th scope="col">Paid in<br>week 6</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <div class="on-sum"><span>Week 5 gap to reserve</span><strong>QAR 2,000</strong></div>
      <p>Week five in the late case starts with QAR 26,000. Deduct QAR 1,000 for operations and QAR 22,000 for the supplier. The customer’s money arrives the following week.</p>
    </div></section>`;
}
const familyContent=()=>hero(familyPage,'Family ownership · Gulf region','A family’s first shop can be its least profitable one. What should the next generation protect, and what can it afford to change?', [['#assessment','Take the assessment'],['#branch','Read the example'],['#cash-forecast','See the cash forecast']])+`
<section class="wrap on-section on-grid" id="branch"><div>${tag('An illustrative decision')}<h2>Should the first shop stay open?</h2>
<p>Imagine a family that wants to keep its original shop. The accounts show a monthly loss of AED 19,000. Closing it would save less than that.</p>
<p>I would start by asking which costs would actually disappear and how much business would move to another branch.</p>
</div>
<div class="on-ledger"><div class="on-meta"><b>Original shop</b><span>AED per month</span></div>
<dl><div><dt>Gross profit</dt><dd>46,000</dd></div><div><dt>Costs that would stop on closure</dt><dd>−53,000</dd></div><div><dt>Head office costs that would stay</dt><dd>−12,000</dd></div><div><dt>Reported loss</dt><dd>−19,000</dd></div></dl>
<div class="on-sum"><span>Monthly saving if closed</span><strong>AED 7,000</strong></div><p>Before exit costs, with no sales transferred. At AED 84,000 in one-off closure costs, the saving would take 12 months to recover the outlay.</p></div>
</section>
${assessment}
<section class="wrap on-section on-grid" id="questions"><div>${tag('Eight operating questions')}<h2>What needs the owners’ attention?</h2><p>I separate the choices a manager can make this week from the commitments only the owners can make.</p></div>
<div class="on-details">${decisions.map(([name,heading,q,copy,task,href,label],i)=>`<details ${i?'':'open'}><summary><span><small>${name}</small>${heading}</span></summary><p>${copy}</p><a href="${href}">${label}</a></details>`).join('')}</div></section>
${cashForecast()}
<section id="agenda" class="on-night"><div class="wrap on-section"><div>${tag('At the table')}<h2>One decision in 30 minutes</h2></div>
<div class="on-thirds"><article><small>First 5 minutes</small><h3>Agree on the facts</h3><p>Finance brings the branch figures. The manager marks which costs stop, which stay and which are uncertain.</p></article>
<article><small>Next 15 minutes</small><h3>Compare the options</h3><p>Compare closing, relocating and a shorter lease. Write down the monthly cash effect and the one-off commitments for each.</p></article>
<article><small>Final 10 minutes</small><h3>Record the decision</h3><p>Name the person who can act, the spending limit and the date the family will review the actual outcome.</p></article></div></div></section>`+reads([
['/business-performance','Business performance','Explore four questions about margin, cash, growth and execution.'],
['/use-cases/retail-group-transformation','Inside a family-owned retail group','How store contribution, aged stock and cash shape a 90-day review.'],
['/track-record/salman-miraq','My retail operating experience in Oman','Responsibilities and context from my time leading a retail group.'],
['/markets/uae','Purchasing and cash flow in the UAE','Test the cost of a supplier discount in dirhams.'],
['/markets/oman','Retail turnaround in Oman','Compare the cash and gross profit from a markdown.']]);
export function ownerBody(p){return p.path===family?familyContent():uaeContent();}

const uaeContent=()=>hero(uaePage,'United Arab Emirates · Retail and distribution','A Dubai buyer gets a lower price for a larger order. The saving is real, but so is the extra cash sitting in the stockroom.',[['#order-test','Compare orders'],['#channels','Explore the trade-offs']])+`
<section class="wrap on-section on-grid" id="order-test">
<div>${tag('Purchasing and working capital')}<h2>Is the supplier discount worth it?</h2>
<p>Take a retailer buying for stores in Dubai and Sharjah. The normal order is 500 units at AED 80. The supplier offers a discount on 800 units. Both orders are paid in full on delivery.</p>
<p>Adjust the offer and the number of units sold. See what happens to the cost of goods sold, cash paid and unsold stock at cost.</p>
<div class="on-small">Illustrative AED figures · Same selling price and sales volume in both cases. Gross profit excludes holding costs. The separate comparison deducts the extra costs you enter. Tax and future markdowns are excluded.</div>
</div>
<div class="on-card on-calc">
<div class="on-meta"><b>Supplier offer</b><button type="button" id="order-reset">Reset</button></div>
<label for="order-disc">Volume discount <output id="pct" for="order-disc">10%</output></label>
<input id="order-disc" type="range" min="0" max="40" step="1" value="10">
<label for="order-sold">Units sold in 90 days <output id="sold" for="order-sold">400</output></label>
<input id="order-sold" type="range" min="0" max="500" step="10" value="400">
<label for="order-cost">Extra costs over 90 days <output id="extra-cost" for="order-cost">AED 2,000</output></label>
<input id="order-cost" type="range" min="0" max="15000" step="100" value="2000" aria-describedby="cost-help">
<p class="on-small" id="cost-help">Include only the extra storage, financing and handling costs of the larger order. Leave out the cost of the stock itself.</p>
<table><caption>Order comparison in AED</caption><thead><tr><th scope="col">AED</th><th scope="col">500 units</th><th scope="col">800 units</th></tr></thead>
<tbody>
<tr><th scope="row">Unit cost</th><td>80</td><td id="uc">72</td></tr>
<tr><th scope="row">Cash paid</th><td>40,000</td><td id="oc">57,600</td></tr>
<tr><th scope="row">Cost of sales</th><td id="basecost">32,000</td><td id="bigcost">28,800</td></tr>
<tr><th scope="row">Stock left</th><td id="leftA">8,000</td><td id="leftB">28,800</td></tr>
</tbody></table>
<div class="on-verdict" role="status" aria-atomic="true"><p id="gain">AED 3,200 more gross profit</p><span id="cash">The larger order takes AED 17,600 more cash up front and leaves AED 20,800 more in stock.</span>
<p id="net-gain">AED 1,200 ahead after extra costs</p><span id="cost-recovery">At AED 8 saved per unit, 250 sales cover the extra costs.</span></div>
<noscript>Enable JavaScript to change the assumptions. The table shows the original offer.</noscript>
<a class="on-txt" href="/contact?market=uae">Write to Haris about a purchasing decision</a>
</div></section>
<section class="on-shade" id="channels"><div class="wrap on-section">${tag('Across the Emirates')}<h2>Three checks before buying more</h2>
<p class="on-lead">At the starting discount, 400 sales earn AED 3,200 more gross profit while the order requires AED 17,600 more cash up front. If the larger order adds AED 3,200 in storage, financing and markdown losses over the same period, it uses up that advantage. I would ask the buyer to estimate those costs before signing.</p>
<div lang="ar" dir="rtl" class="on-ar"><h3>متى يستحق خصم المورد شراء كمية أكبر؟</h3>
<p>في المثال أعلاه، ينخفض سعر الوحدة من ٨٠ إلى ٧٢ درهمًا عند طلب ٨٠٠ وحدة بدلًا من ٥٠٠. يدفع المتجر ١٧٬٦٠٠ درهم إضافية مقدمًا. إذا بلغت تكاليف التخزين والتمويل والمناولة الإضافية ٢٬٠٠٠ درهم خلال ٩٠ يومًا، فيجب بيع ٢٥٠ وحدة لتغطيتها. وعند بيع ٤٠٠ وحدة تبقى وفورات قدرها ١٬٢٠٠ درهم قبل أي تخفيض لاحق في سعر المخزون المتبقي.</p>
<a class="on-txt" href="/contact?market=uae">مراسلة الكاتب حول قرار الشراء</a></div>
<div class="on-thirds">
<article><small>Procurement</small><h3>Negotiate delivery dates</h3><p>I would ask whether 500 units can arrive now and 300 later, with payment on each delivery. Check any cancellation terms before counting this as flexibility.</p><a href="/use-cases/90-day-margin-to-cash-turnaround">Margin and cash</a></article>
<article><small>Stores</small><h3>Check demand by branch</h3><p>Suppose one Dubai branch runs out while Sharjah has twelve weeks of cover. Compare the cost of moving ten units with the margin lost if customers leave empty-handed.</p><a href="/use-cases/retail-clearance-stock-profitability">Clearance and transfers</a></article>
<article><small>Digital commerce</small><h3>Follow a delivered order</h3><p>A sale online may need picking, packaging, a courier and a return trip. Compare the margin left after these costs with what the same unit earns in a store.</p><a href="/insights/gcc-omnichannel-retail-operating-model">Store and online economics</a></article>
</div></div></section>
<section class="wrap on-section on-grid" id="supplier-rebates">
<div>${tag('UAE retail research · 22 December 2026')}<h2>When does a supplier rebate reach gross profit?</h2></div>
<div><p class="on-lead">Spinneys 1961 Holding reported AED 275.64 million in rebates and other supplier benefits for 2025. For scale, that is AED 7.56 for every AED 100 of group revenue.</p>
<p>My calculation divides AED 275.64 million by AED 3,646.759 million of consolidated revenue, including rental income, and multiplies by 100. This comparison describes the size of the benefits. A buyer cannot use 7.56% as a target discount or assume that the group collected the amount in cash.</p>
<p>The group deducts benefits related to unsold inventory from its cost. Those amounts enter cost of sales when the goods sell. The timing matters when a supplier makes the rebate conditional on buying more.</p>
<a class="on-txt" href="https://investors.spinneys.com/pdf/earning-pack/Spinneys%201961%20FY25%20AFS%20English.pdf#page=5" rel="noopener noreferrer">Spinneys FY2025 financial statements · auditor’s report, profit or loss and Note 2 (PDF)</a>
<h3>Trace one credit through a store</h3>
<p>Take a separate, illustrative order of 800 units with an earned AED 3 rebate on every unit. If the shop sells 400, AED 1,200 reduces cost of sales and AED 1,200 reduces the cost of the stock left. Check the supplier statement for the settlement date before including the credit in the cash forecast.</p>
<div lang="ar" dir="rtl"><h3>متى يظهر خصم المورد في مجمل الربح؟</h3>
<p>في مثال افتراضي، استحق متجر خصمًا قدره ٣ دراهم عن كل قطعة من أصل ٨٠٠ قطعة. إذا باع نصف الكمية، انخفضت تكلفة المبيعات بمقدار ١٬٢٠٠ درهم وانخفضت تكلفة المخزون المتبقي بالمقدار نفسه. يعتمد أثر الخصم على السيولة على موعد التسوية مع المورد.</p></div>
<a class="on-txt" href="/use-cases/retail-group-transformation#procurement">See how the buyer and finance team reconcile a purchase</a>
</div></section>
<section class="wrap on-section on-grid"><div>${tag('Family ownership')}<h2>Who can sign the order?</h2></div><div><p class="on-lead">A buyer may have authority to agree a unit price while the owners still need to approve the total cash commitment.</p><p>In the original example, the price falls from AED 80 to AED 72, yet the invoice rises from AED 40,000 to AED 57,600. A useful approval rule covers both margin and the value of outstanding orders.</p><a class="on-txt" href="/family-business-turnaround">Family business turnaround in the GCC</a></div></section>
<section class="on-night"><div class="wrap on-section on-grid"><div>${tag('A question for the weekly review')}<h2>How much stock is already on the way?</h2></div><div><p class="on-lead">Add open orders to stock on hand before asking a system to recommend another purchase.</p><p>For a distributor with several warehouses, an automated exception report can flag duplicate orders. A named buyer still needs to check seasonal demand, shipment dates and supplier minimums.</p><a class="on-txt" href="/use-cases/ai-working-capital-inventory-agent">Inventory checks with AI</a></div></div></section>`+reads([
['/business-performance','Business performance','Follow the operating questions behind sales, margin and cash.'],
['/use-cases/retail-group-transformation','Retail group turnaround','How to compare store contribution with stock and cash.'],
['/use-cases/warehouse-working-capital-3pl','Using spare warehouse space','When additional throughput earns a contribution.'],
['/gcc-growth-transformation','Growth across the GCC','Compare market entry and operating decisions.'],
['/insights/marketplace-economics-gmv-revenue-contribution-gcc','The economics of a marketplace','Reconcile merchandise value, revenue and contribution.'],
['/use-cases/saudi-market-entry-distribution','Distribution in Saudi Arabia','Consider a second market from a UAE base.'],
['/use-cases/enterprise-ai-transformation-practice','AI in the operating model','Data quality, practical controls and decision ownership.'],
['/use-cases/payments-embedded-finance-growth','Payments and embedded finance','How settlement changes the cash cycle.'],
['/use-cases/telco-led-national-marketplace','Marketplace design','Commercial tests before scaling a new digital channel.']]);
