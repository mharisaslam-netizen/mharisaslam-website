const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const paragraphs = items => items.map(text => `<p>${text}</p>`).join("");
const table = (caption, headers, rows) => `<div class="report-table-wrap"><table class="report-table"><caption>${esc(caption)}</caption><thead><tr>${headers.map(text => `<th scope="col">${esc(text)}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((text, index) => index ? `<td>${esc(text)}</td>` : `<th scope="row">${esc(text)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const section = (id, heading, html) => `<section class="section priority-content" id="${id}"><div class="v3-shell"><div class="section-heading"><h2>${heading}</h2></div>${html}</div></section>`;
const prose = items => `<div class="report-prose">${paragraphs(items)}</div>`;
const exhibit = (number, title, labels) => `<figure class="v4-case-exhibit"><figcaption><span>${number}</span><strong>${title}</strong></figcaption><div class="v4-case-chain">${labels.map(label => `<div><span>Decision</span><b>${label}</b></div>`).join("<i></i>")}</div></figure>`;
const questions = items => `<div class="report-prose">${items.map(([question, answer]) => `<h3>${esc(question)}</h3><p>${esc(answer)}</p>`).join("")}</div>`;

export function telcoMarketplaceBody() {
  return `${section("executive-summary", "Executive summary", prose([
    "Start with one customer segment, one category and one delivery promise. Test whether telecom distribution brings incremental completed orders, whether sellers fulfil the promise and whether the platform earns a positive contribution after delivery, payments, returns, support and incentives. Expand one variable at a time after finance and operations agree that the evidence supports it.",
    "Pick a measurable advantage. For example, compare an eligible subscriber cohort offered a compatible device accessory with a comparable cohort receiving business-as-usual treatment. Record completed orders, retained fees and subsidy per eligible subscriber. Observe repeat purchasing after the introductory benefit ends.",
    "This blueprint is written by Muhammad Haris Aslam, a GCC commerce operator based in Doha. The pilot design and numbers are illustrative. <a href=\"/about\">See the author's operating background</a>."
  ]))}
  ${section("pilot-decision", "A worked pilot decision in QAR", prose([
    "In this illustrative agency-model order, the customer buys QAR 250 of merchandise. A 12% take rate earns the platform QAR 30. QAR 8 of retained delivery revenue brings order revenue to QAR 38. Fulfilment, packaging, processing, care, expected returns and incentives together cost QAR 31. The resulting contribution is QAR 7 before fixed costs and any acquisition cost outside the order ledger."
  ]) + table("Illustrative contribution per completed order", ["Order line", "QAR", "Treatment"], [
    ["Merchandise value", "250", "GMV for the seller transaction"],
    ["Platform commission", "30", "250 × 12% retained commission"],
    ["Delivery revenue retained", "8", "Customer charge kept by the platform"],
    ["Fulfilment and packaging", "−12", "Courier and packaging together"],
    ["Payment processing", "−4", "Weighted payment cost"],
    ["Support and expected returns", "−8", "3 support plus 5 expected returns"],
    ["Platform-funded incentive", "−7", "Incremental cost of the offer"],
    ["Contribution before fixed costs", "7", "38 retained revenue less 31 variable cost"],
    ["Contribution with free delivery", "−1", "Remove 8 of delivery revenue with other assumptions held constant"]
  ]) + prose([
    "When waived delivery flips the order to a loss, test a minimum basket, seller co-funding or the price of the service before widening the offer. Record any separate acquisition cost and fixed operating commitments at cohort level. <a href=\"/insights/marketplace-economics-gmv-revenue-contribution-gcc#worked-contribution-model\">Open the marketplace contribution calculator</a> to model your costs."
  ]))}
  ${section("commercial-opportunity", "Business problem and commercial opportunity", prose([
    "A marketplace introduces a different operating obligation from selling a telecom product. The platform may own discovery and checkout while a seller owns stock and product rights, a courier owns transit and a payment partner owns processing. Customers still experience one promise. Unclear responsibility turns seller or courier failures into the platform's support cost and reputational problem.",
    "Start with an identifiable customer need rather than the largest possible assortment. A device customer may need a compatible accessory or dependable installation; a business customer may need a verified software subscription. Those examples imply different product rights, fulfilment, returns, support and accounting. Combining them in one broad launch hides the cost of complexity.",
    "Compare each category against the customer's existing alternatives. The platform needs a reason to win: availability, relevance, trusted supply, convenience, an eligible benefit or a better resolved service problem. A discount can stimulate a first purchase, but repeat use must be tested after the discount is removed. Consent, eligibility and financial-product approvals remain separate from marketing reach."
  ]) + table("Select the first category", ["Question", "Evidence to collect", "Decision"], [
    ["Is there relevant demand?", "Customer intent, existing category purchases and a controlled offer test", "Choose one purchase need and customer cohort"],
    ["Can sellers fulfil the promise?", "Available stock, preparation cutoffs, product rights and test orders", "Activate a small ready seller cohort"],
    ["Can the order earn its cost?", "Retained fees less delivery, payments, care, returns and incentives", "Set price, service and subsidy limits"],
    ["Does demand repeat?", "Repeat completed orders and contribution after introductory offers", "Expand only when the cohort remains viable"]
  ]))}
  ${section("responsibilities", "Solution, technology and operating model", prose([
    "Write the customer promise and responsibility matrix before choosing the integration architecture. A customer must know who sells the product, when it should arrive, how to request a remedy and which party handles the issue. Seller agreements, customer policies and operating procedures should describe the same model. Legal, accounting and regulated-payment decisions require their respective qualified owners.",
    "A shared order reference should connect the customer order, seller acknowledgement, stock reservation, payment, collection, delivery, return and settlement. Record the party responsible for the next event and the time at which an exception becomes visible. Customer care needs the same facts, rather than asking the customer to reconstruct the journey."
  ]) + table("Who owns the transaction?", ["Party", "Operating responsibility", "Evidence"], [
    ["Platform", "Customer journey, order orchestration, policy presentation and exception routing", "Order, consent, promise and case history"],
    ["Seller", "Product rights, accurate offers, inventory and agreed preparation", "Offer version, stock acknowledgement and handover"],
    ["Delivery partner", "Agreed collection, custody, transit and delivery events", "Scan trail and delivery or exception evidence"],
    ["Payment and finance owners", "Processing, refunds, seller liabilities and reconciliation", "Provider references, ledger and settlement records"]
  ]) + exhibit("02", "The operational handoff", ["Seller accepts", "Stock reserved", "Order handed over", "Delivery reconciled"]))}
  ${section("order-economics", "What does a completed order contribute?", prose([
    "For a third-party agency model, begin with retained platform commission and charged services. Gross merchandise value is transaction activity, not automatically platform revenue. Deduct payment processing, fulfilment, packaging, customer care, expected claims, returns and platform-funded incentives. Compare the remainder with acquisition cost, fixed capacity and the cash needed before fees and obligations settle.",
    "Keep the delivery view explicit. Customer delivery charges and seller funding may offset the courier and packaging cost; a shortfall is a subsidy that needs an owner and a measurable objective. Failed attempts, return collection and support should not disappear outside the order model. The correct treatment depends on the actual customer promise and commercial agreements.",
    "The <a href=\"/insights/marketplace-economics-gmv-revenue-contribution-gcc#worked-contribution-model\">worked contribution model</a> illustrates the calculation with editable assumptions. Its values are examples, not GCC benchmarks or a current programme's business case. Use finance-approved realized revenue and cost definitions when replacing those examples with operating data."
  ]))}
  ${section("seller-readiness", "Release sellers by trade readiness", prose([
    "Registration, verification and a large catalogue do not establish usable supply. Check legal identity, product rights, listing and variant quality, available stock, preparation capacity, returns responsibility and settlement configuration separately. A clean product image cannot compensate for an unresolved right to sell or a seller that cannot keep stock current.",
    "Before exposing the first offer, run the operating journey with test orders and realistic exceptions. Include an unavailable item, a rejected order, a late collection, a cancellation, a failed delivery and a return. Confirm the resulting customer message, fee, refund, seller liability and finance record. A launch rehearsal should test the unhappy paths as carefully as checkout.",
    "Measure onboarding by time to the first completed order, first-pass offer quality, manual review effort and subsequent seller contribution. Keep commercial activation separate from payment release. A seller may be ready to trade while a particular payout remains subject to reconciliation or an unresolved dispute."
  ]) + table("Seller release checklist", ["Gate", "Proof to retain", "Sign-off"], [
    ["Trading identity and product rights", "Legal seller match, authorised categories and product rights where relevant", "Seller operations"],
    ["Offer, price and stock", "Verified product and variant, stock acknowledgement and an approved price", "Category and catalogue"],
    ["Preparation and handover", "Test order and exception show the seller can meet the agreed cut-off", "Fulfilment"],
    ["Remedy and settlement", "A cancellation and a return reconcile to customer refund and seller ledger", "Care and finance"]
  ]) + prose(["<a href=\"/insights/seller-onboarding-economics\">Read the seller-onboarding economics</a> or review <a href=\"/use-cases/ai-marketplace-trust-quality-layer\">seller trust and quality controls</a>."]))}
  ${section("technology-decisions", "Connect the minimum reliable systems", prose([
    "The initial architecture needs a commerce and order layer, seller and catalogue services, stock interfaces, payment-provider references, courier events, a care queue and a reconciled finance view. The platform should retain the history of the offer and promise shown at purchase. Otherwise a later product edit or policy change can make a dispute impossible to reconstruct.",
    "Treat retries as normal. An order notification may arrive twice, an API may be unavailable and a refund event may arrive before settlement. Use idempotent actions, explicit states and a visible exception queue. Do not infer that money moved because a screen displays a successful instruction; reconcile the payment or refund against the authoritative provider record.",
    "AI can prepare catalogue drafts, collect case evidence and rank exceptions for review. It should not certify a seller, invent an attribute, approve a refund or override a financial control. Start with an assisted workflow over known sources and expand permissions only after the business owner evaluates error, service consequence and operating cost."
  ]))}
  ${section("launch-gates", "Implementation, KPIs and risk", prose([
    "Use a sequenced pilot with explicit stop conditions. The timing below is an illustrative work plan, not a public launch commitment. One accountable programme owner should bring commercial, operations, technology, finance and control decisions into the same weekly review. Unresolved settlement or returns treatment is a launch dependency, not a detail to defer.",
    "The executive scorecard should connect completed orders, effective retained revenue, variable cost, contribution, seller readiness, cancellation, delivery performance, returns, repeat demand and cash after liabilities. Read results by seller and category cohort. Averages can hide profitable categories funding persistent service failures elsewhere.",
    "Before widening the launch, test the downside: weaker conversion, lower basket size, higher returns, more support, slower seller settlement or a larger delivery subsidy. Expand only when the permitted investment, service obligations and loss limits remain explicit. A larger catalogue is not a successful scale decision if the operating burden grows faster than retained contribution."
  ]) + table("Illustrative 90-day pilot and release decisions", ["Stage", "Work", "Gate"], [
    ["Days 1 to 15 · Design", "Customer need, seller cohort, promise, policies and per-order model", "Commercial and finance owners approve the loss cap and assumptions"],
    ["Days 16 to 30 · Rehearse", "Normal orders, cancellation, return, care and reconciliation", "Critical exceptions have a tested route and named owner"],
    ["Days 31 to 60 · Pilot", "Limited cohort, matched comparison where feasible and daily exception review", "Service and downside stay within approved limits"],
    ["Days 61 to 90 · Review", "Repeat demand after launch incentives and reconciled contribution by cohort", "Finance and operations approve the next category or agree a change"]
  ]) + exhibit("03", "The scale gate", ["Repeat purchase", "Service reliability", "Contribution", "Cash after liabilities"]) + prose([
    "Public reference: <a href=\"https://www.ooredoo.com/en/media/news_view/ooredoo-to-launch-digital-marketplace-to-accelerate-business-transformation-across-mena-partners-with-kloudville/\" rel=\"noopener noreferrer\">Ooredoo's published B2B digital-marketplace announcement</a> illustrates a separate telecom marketplace proposition."
  ]) + `<div class="v4-impact-note"><span>Modeled business impact</span><p>The commercial figures and time boxes are illustrative assumptions for evaluating a proposed pilot.</p></div>`)}
  ${section("launch-questions", "Questions before committing to a telco marketplace pilot", questions([
    ["How do you tell whether subscriber distribution is working?", "Compare incremental completed orders and contribution per eligible subscriber against a relevant comparison. Read the result again after introductory incentives expire."],
    ["When should the pilot pause?", "Pause expansion when contribution misses the approved floor, recurring service failures breach the agreed limit or refunds and seller liabilities fail to reconcile. Give each exception a decision owner."],
    ["What should a marketplace readiness review cover?", "Review demand, the category and seller roster, fulfilment and returns, payments and settlement, governance and the downside business case. The output is a scoped pilot plan and explicit scale criteria."]
  ]) + prose(["For a board-level launch or operating-model review, <a href=\"/contact\">discuss a marketplace pilot with Haris</a>."]))}`;
}

const trustControls = () => section("seller-risk-decisions", "How should marketplace seller-risk evidence change the decision?", prose([
  "A seller-risk model should prepare an evidence-backed review route, not issue a verdict from a score alone. Separate identity, rights, listing quality, fulfilment and payment concerns. A missing courier scan, an inaccurate stock feed and a counterfeit complaint require different checks and different owners.",
  "The following is a proposed control matrix. Adapt it to the platform's categories, contracts and applicable rules. A flag opens a case; it does not establish misconduct. Preserve the source, customer promise, reviewer decision, remedy and any appeal so false positives can be measured and corrected."
]) + table("Signal, evidence and permitted response", ["Concern", "Evidence to inspect", "Review route", "Remedy or appeal"], [
  ["Identity mismatch", "Submitted company records, authorized representative and verified account details", "Verification owner resolves the mismatch before activation", "Explain the missing or conflicting evidence and allow correction"],
  ["Product rights or authenticity concern", "Supplier invoice, brand authorization where relevant, product provenance and the listing shown at purchase", "Category and policy owners review the specific offer", "Use a proportionate temporary restriction where permitted; retain an appeal route"],
  ["Incorrect listing or variant", "Source specification, offered variant, image and customer order", "Catalogue reviewer distinguishes an error from a rights concern", "Correct the offer and remedy affected orders under policy"],
  ["Repeated late fulfilment", "Stock acknowledgement, seller preparation time, courier handover and promised delivery", "Operations separates seller and carrier causes", "Agree a corrective plan; review repeated failures with evidence"],
  ["Return or dispute pattern", "Reason codes, order cohort, customer contacts, inspection and refunds", "Disputes owner checks the denominator and alternative explanations", "Record the outcome and any overturned decision"],
  ["Payout anomaly", "Beneficiary change, seller ledger, provider references and settlement history", "Finance and risk review before an authorized release", "Keep any permitted hold bounded, documented and reviewable"]
]) + prose([
  "Use category-appropriate evidence. A serial identifier may be relevant for an electronic device; it is not a universal authenticity test for fragrance, apparel or accessories. Document which evidence applies to the product rather than requiring an invented identifier.",
  "Before automating a review route, test a labelled case set across seller sizes and categories. Measure missed cases, false positives, reviewer overrides, resolution time and appeals upheld. Reduced case volume is not success if legitimate sellers are suppressed or customers cannot report a problem."
]));

const retailActions = () => section("weekly-recovery-framework", "The first 90 days of a retail turnaround", prose([
  "Start with a weekly 13-week cash forecast and a store-by-category contribution baseline. Use stock age, demand and open purchase commitments to identify where cash is trapped. Test the smallest viable intervention first and reconcile bank receipts, gross profit and remaining stock after each test.",
  "This management plan draws on an anonymized Oman retail operating case. The time boxes and worked example describe an illustrative intervention. The historical case and its evidence are documented in the sections below."
]) + table("90-day margin and cash reset", ["When", "Owner", "Decision and deliverable"], [
  ["Days 1 to 14", "CFO and retail director", "Reconcile POS, landed cost, stock age, open orders, store P&L and cash obligations. Issue one cash forecast and an exception list."],
  ["Days 15 to 30", "Merchandising and procurement", "Choose the first store and stock cohorts. Set margin floors, agree purchase controls and assign remedies to aged lines."],
  ["Days 31 to 60", "Stores and category teams", "Run price, transfer or supplier-return tests with a comparison where feasible. Record receipts, returns, stock left and direct execution cost."],
  ["Days 61 to 90", "CEO and CFO", "Review full store contribution, realized cash and stock availability. Extend the interventions that reconcile and reverse or adjust the others."]
]) + prose([
  "Keep stores selling through the reset. Limit buying holds to weak cohorts. Protect replenishment for products that earn their space and pay back quickly. For each action record the baseline, owner, customer or availability risk, target date and reconciled result."
]) + questions([
  ["How do you release cash from aged stock without a blanket discount?", "Compare targeted markdown, transfer, supplier return, holding and reduced replenishment by SKU cohort. Choose using expected net cash timing, gross profit and availability risk. Require an owner and a margin floor."],
  ["How do you measure cash released from a clearance?", "Track collected receipts less incremental cash costs and refunds. Report inventory value relieved, write-downs, avoided commitments and supplier timing as separate measures."]
]) + table("Illustrative aged-stock decision in OMR", ["Measure", "Amount", "Reading"], [
  ["Opening inventory", "100 units at OMR 10", "OMR 1,000 carrying cost"],
  ["Sell 60 units at OMR 12", "OMR 720 collected", "Assumes immediate collection and no returns in this scenario"],
  ["Historical product cost on units sold", "OMR 600", "60 × OMR 10"],
  ["Incremental selling cash cost", "OMR 30", "Direct execution cost for the test"],
  ["Gross profit and contribution before fixed costs", "OMR 120 and OMR 90", "Contribution deducts the OMR 30 selling cost"],
  ["Net cash collected from the test", "OMR 690", "OMR 720 receipts less OMR 30 new cash cost. Supplier cash flows are separate."],
  ["Stock still held", "40 units, OMR 400 at original cost", "Finance reviews any valuation adjustment separately."]
]) + prose([
  "The operating scorecard should track store contribution, gross profit, stock age, availability on core lines and forecast-to-actual cash. A transfer changes the location of inventory. A supplier extension moves cash timing. A stock write-down affects valuation. Finance reconciles these effects separately.",
  "For inventory valuation, see <a href=\"https://www.ifrs.org/issued-standards/list-of-standards/ias-2-inventories/\" rel=\"noopener noreferrer\">IAS 2 Inventories</a>. See Haris's <a href=\"/track-record\">operating track record</a> for separate named roles and published evidence.",
  "For an owner or CFO review, bring 13 weeks of cash movements, an aged-stock report and your latest store P&amp;L. <a href=\"/contact\">Discuss a retail margin and cash diagnostic with Haris</a>."
]));

const modelInputs = [
  ["aov", "Completed-order value", 250, "1"], ["takeRate", "Effective retained commission (%)", 12, "0.1"],
  ["deliveryRevenue", "Customer delivery charge retained", 10, "0.1"], ["fulfilment", "Fulfilment cost", 12, "0.1"],
  ["packaging", "Packaging cost", 2, "0.1"], ["payments", "Payment-processing cost", 5, "0.1"],
  ["care", "Customer-care cost", 2, "0.1"], ["claims", "Expected returns and claims cost", 3, "0.1"],
  ["incentives", "Platform-funded incentive", 6, "0.1"], ["monthlyOrders", "Completed orders per month", 1000, "1"],
  ["fixedCost", "Monthly fixed operating cost", 20000, "1"]
];
const contributionModel = () => section("worked-contribution-model", "Worked marketplace contribution model", prose([
  "This example models a third-party marketplace acting as an agent, using one common monetary unit for all amounts. An order value of 250 at a retained commission of 12% produces 30 of commission. Add 10 of retained delivery revenue: platform revenue is 40, not the order's GMV of 250.",
  "Fulfilment of 12, packaging of 2, processing of 5, care of 2, expected returns and claims of 3, and incentives of 6 total 30 of variable cost. Contribution is therefore 10 per completed order, equivalent to 25% of retained platform revenue or 4% of GMV. Those percentages use different denominators and should be labelled accordingly."
]) + table("Illustrative completed-order waterfall", ["Item", "Amount", "Calculation"], [
  ["Completed GMV", "250.00", "Transaction activity; not platform revenue"],
  ["Retained commission", "30.00", "250 x 12%"], ["Delivery revenue", "10.00", "Retained customer charge"],
  ["Platform revenue", "40.00", "30 + 10"], ["Variable cost", "30.00", "12 + 2 + 5 + 2 + 3 + 6"],
  ["Order contribution", "10.00", "40 - 30"], ["Contribution / platform revenue", "25.0%", "10 / 40"],
  ["Contribution / GMV", "4.0%", "10 / 250"]
]) + `<div class="contribution-tool" data-contribution-model><h3>Test your own assumptions</h3><p>Illustrative defaults, not market benchmarks or a disclosed operating business case. All monetary inputs must use the same currency and tax basis.</p><div class="contribution-inputs">${modelInputs.map(([key, label, value, step]) => `<label>${label}<input type="number" name="${key}" value="${value}" min="0"${key === "takeRate" ? ' max="100"' : ""} step="${step}" inputmode="decimal"></label>`).join("")}</div><div class="contribution-results" aria-live="polite" aria-atomic="true"><p><strong>Order contribution: <span data-model-output="contribution">10.00</span></strong></p><p>Retained revenue: <span data-model-output="revenue">40.00</span> · Variable cost: <span data-model-output="variableCost">30.00</span></p><p>Monthly result after entered fixed cost: <span data-model-output="monthlyResult">-10,000.00</span></p><p>Orders to cover entered fixed cost: <span data-model-output="breakEvenOrders">2,000</span></p></div><p class="contribution-error" data-model-error role="alert" hidden></p><button type="button" class="button" data-model-download>Download scenario (.csv)</button><p class="source-note">The export is a snapshot of your entered scenario. Calculations run in this browser; inputs are not sent to a server.</p></div>` + prose([
  "At the default assumptions, 1,000 orders produce 10,000 of contribution. With fixed monthly operating cost of 20,000, the result is negative 10,000. It takes 2,000 completed orders to cover that fixed cost at unchanged positive order contribution. If contribution is zero or negative, additional volume does not produce a break-even order count.",
  "The effective commission assumption should reflect the revenue actually retained after cancellations, refunds and fee reversals. Expected returns and claims should capture additional unrecovered cost, without counting those same revenue reversals twice. This simplified model excludes inventory ownership, VAT differences, financing, capital expenditure and cash timing. It is not a full accounting model or cash forecast."
])) + '<script type="module" src="/assets/order-contribution.js"></script>';

export function priorityContentFor(path) {
  if (path === "/use-cases/ai-marketplace-trust-quality-layer") return trustControls();
  if (path === "/use-cases/retail-group-transformation") return retailActions();
  if (path === "/insights/marketplace-economics-gmv-revenue-contribution-gcc") return contributionModel();
  if (path === "/track-record") return section("responsibility-and-evidence", "Operating responsibility and evidence", prose([
    "Each record distinguishes the work Haris was responsible for from financial or operating outcomes that can be publicly supported. An operating role does not establish every business result, and a strategy blueprint is not presented as a deployed client programme."
  ]) + table("Read the record by responsibility", ["Business", "Responsibility", "Public evidence boundary"], [
    ["Roumaan", "Founder and operator: customer proposition, catalogue, trading, orders and fulfilment", "Live online retail operation; no unpublished revenue or third-party marketplace outcome claimed"],
    ["Salman Corporation / Miraq Lifestyle", "Operating and investment leadership: store and category economics, stock, procurement and portfolio choices", "Documented commercial and operating reset; no group-wide financial uplift claimed"],
    ["Floward Oman", "Country launch and operating leadership: local trading, assortment and fulfilment", "Local operating setup and responsibility; no market-share percentage published"],
    ["UpApp Factory", "Co-founder and operator: scope, partner delivery, testing and handover", "Contracted digital-product delivery; no client financial gains or studio profitability published"]
  ]));
  return "";
}
