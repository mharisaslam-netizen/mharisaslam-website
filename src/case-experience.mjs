const telco = {
  name: "telco",
  label: "Marketplace design",
  headline: "Can a telco marketplace pilot turn a profit?",
  lede: "On this illustrative QAR 250 order, paid delivery leaves QAR 7 before fixed costs. Free delivery loses QAR 1. A profitable pilot needs enough completed orders to cover its fixed costs too.",
  panel: "Order contribution",
  detail: "Illustrative QAR 250 order",
  scenarios: [
    { label: "Paid delivery", amount: "+7", currency: "QAR", unit: "contribution per completed order", lines: [["Commission", "+30"], ["Delivery fee", "+8"], ["Variable costs", "−31"]], takeaway: "The order covers its direct variable costs." },
    { label: "Free delivery", amount: "−1", currency: "QAR", unit: "contribution per completed order", lines: [["Commission", "+30"], ["Delivery fee", "0"], ["Variable costs", "−31"]], takeaway: "Waiving delivery turns the order contribution negative." }
  ],
  methodHeading: "Four decisions in 90 days",
  steps: [
    ["Days 1–15", "Choose the segment", "Define one purchase need, one seller cohort and the service promise."],
    ["Days 16–30", "Rehearse the exceptions", "Run a normal order, a cancellation, a refund and a failed handover end to end."],
    ["Days 31–60", "Test real demand", "Track completed orders, seller reliability and contribution in a limited cohort."],
    ["Days 61–90", "Make the scale decision", "Review repeat demand after offers end and reconcile each category with finance."]
  ],
  callTitle: "About this example",
  callCopy: "These figures illustrate the method. Comments and corrections can be sent to the author.",
  callAction: "Correspondence",
  primary: "See the pilot plan",
  libraryTitle: "Marketplace operating playbook",
  libraryCopy: "Seller release checks, responsibility mapping, technology and finance controls."
};

const retail = {
  name: "retail",
  label: "Retail turnaround",
  headline: "Can a lower unit cost leave less cash?",
  lede: "A 90-day retail turnaround in Oman. Compare the cash a markdown releases with the gross profit it costs, then test the next supplier offer.",
  panel: "Stock recovery decision",
  detail: "Illustrative OMR scenario · 100 units in stock",
  scenarios: [
    { label: "Targeted markdown", amount: "+90", currency: "OMR", unit: "contribution before fixed costs", lines: [["Net cash collected", "690"], ["Gross profit", "120"], ["Units still held", "40"]], takeaway: "Sell 60 units at OMR 12. Direct selling costs are OMR 30." },
    { label: "Deeper clearance", amount: "−40", currency: "OMR", unit: "contribution before fixed costs", lines: [["Net cash collected", "760"], ["Gross profit", "0"], ["Units still held", "20"]], takeaway: "Sell 80 units at OMR 10. Direct selling costs are OMR 40." }
  ],
  methodHeading: "The first 90 days of a retail turnaround",
  steps: [
    ["Days 1–14", "Reconcile cash and trading", "Bring the store P&L, stock age, open commitments and 13-week cash forecast together."],
    ["Days 15–30", "Choose one stock cohort", "Set a contribution floor and test markdown, transfer or supplier return."],
    ["Days 31–60", "Read the actual result", "Reconcile receipts, margin and remaining stock separately each week."],
    ["Days 61–90", "Protect what works", "Keep availability on core lines and scale only the interventions the cash and P&L support."]
  ],
  callTitle: "About this example",
  callCopy: "These figures illustrate the method. Comments and corrections can be sent to the author.",
  callAction: "Correspondence",
  primary: "See the 90-day plan",
  libraryTitle: "Operating case and diagnostic method",
  libraryCopy: "The original Oman operating case, the worked example and what finance should reconcile."
};

const cases = new Map([
  ["/use-cases/telco-led-national-marketplace", telco],
  ["/use-cases/retail-group-transformation", retail]
]);

const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
export const hasCaseExperience = path => cases.has(path);

const pageUpdates = new Map([
  ["/use-cases/telco-led-national-marketplace", {
    title: "Can a Telco Marketplace Pilot Turn a Profit? | Haris Aslam",
    description: "Compare paid and free delivery on a QAR 250 order. Calculate how many completed orders cover the fixed costs of a 90-day telco marketplace pilot."
  }],
  ["/use-cases/retail-group-transformation", {
    title: "Retail Turnaround, COGS and Cash Flow in Oman | Haris Aslam",
    description: "A retail turnaround in Oman. See how procurement, finance and store teams reduce cost of goods sold, compare supplier terms and protect working capital."
  }]
]);

export function applyCasePageUpdate(page) {
  const update = pageUpdates.get(page.path);
  if (!update) return page;
  const content = cases.get(page.path);
  return { ...page, ...update, h1: content.headline, intro: content.lede, dateModified: content.name === "retail" ? "2026-12-22" : "2026-12-21" };
}

function scenarioResult(item, index) {
  const heading = escape(item.label);
  const rows = item.lines.map(([name, value]) => `<div><dt>${escape(name)}</dt><dd>${escape(value)}</dd></div>`).join("");
  return `<div class="ce-scenario ce-scenario-${index}"><p class="ce-sr">Scenario: ${heading}</p><p class="ce-amount${index === 1 ? " ce-amount-negative" : ""}">${escape(item.amount)} <small>${escape(item.currency)}</small></p><p class="ce-unit">${escape(item.unit)}</p><dl class="ce-breakdown">${rows}</dl><p class="ce-takeaway">${escape(item.takeaway)}</p></div>`;
}

function scenarioPanel(content) {
  const options = content.scenarios.map((item, i) => `<input class="ce-sr ce-choice ce-choice-${i}" type="radio" name="case-scenario" id="ce-scenario-${i}"${i === 0 ? " checked" : ""}>`).join("");
  const labels = content.scenarios.map((item, i) => `<label for="ce-scenario-${i}">${escape(item.label)}</label>`).join("");
  return `<aside id="case-model" class="ce-model"><h2>${escape(content.panel)}</h2><p class="ce-model-context">${escape(content.detail)}</p><fieldset class="ce-fieldset"><legend class="ce-sr">Compare operating assumptions</legend>${options}<div class="ce-switch">${labels}</div><div class="ce-results">${content.scenarios.map(scenarioResult).join("")}</div></fieldset></aside>`;
}

function decisionNote(content) {
  if (content.name === 'retail') return `<section class="ce-note" aria-labelledby="cogs-question"><div class="ce-container">
    <h2 id="cogs-question">How can a retailer cut the cost of goods sold without tying up more cash?</h2>
    <div><p>Start with the units sold. In the illustrative targeted markdown, 60 units cost OMR 10 each. Cost of goods sold (COGS) is OMR 600. Sales of OMR 720 leave OMR 120 gross profit, a 16.7% gross margin. Deduct OMR 30 in direct selling costs and the contribution is OMR 90.</p>
    <p>Deeper clearance brings in OMR 70 more cash after selling costs. Yet selling 80 units at cost leaves no gross profit. The OMR 40 selling cost becomes a loss on those sales.</p>
    <p>If the next order costs OMR 9 per unit, selling the same 60 units at the same price adds OMR 60 to gross profit. But if the supplier requires 150 units instead of 100, the upfront payment rises from OMR 1,000 to OMR 1,350. Ask whether the supplier will split delivery and payment before accepting the discount.</p>
    <div class="ce-links"><a href="/markets/oman#calculator">Compare markdowns in OMR</a><a lang="ar" dir="rtl" href="/ar/markets/oman#calculator">حاسبة تصريف المخزون في عُمان</a><a href="/markets/uae#order-test">Compare supplier offers in AED</a></div></div>
  </div></section>
  <section class="ce-note" id="procurement" aria-labelledby="procurement-question"><div class="ce-container">
    <h2 id="procurement-question">Who owns a retail procurement turnaround?</h2>
    <div><p>I would give the buyer, the store manager and finance one purchase order to reconcile. In the example above, a saving of OMR 1 on each of 60 sales adds OMR 60 to gross profit. The new order also leaves OMR 810 in stock, compared with OMR 400 before. That OMR 410 increase explains why the cheaper offer needs OMR 350 more cash.</p>
    <p><strong>Buying</strong> checks the landed unit cost, minimum order, rebate conditions and payment dates. Ask for two deliveries at the same unit price and record whether the second order can be cancelled.</p>
    <p><strong>Store managers</strong> check stock by branch and expected sales before the next delivery. A transfer can cover a shortage without increasing the group’s stock.</p>
    <p><strong>Finance</strong> approves the peak cash commitment. At month end, reconcile the savings on units sold to cost of goods sold (COGS), the cost of remaining stock to inventory and supplier settlements to cash. A promised rebate needs its own eligibility check.</p>
    <div class="ce-links"><a href="/markets/oman#cost-of-goods">Split an Oman order</a><a href="/markets/uae#supplier-rebates">Follow a UAE supplier rebate</a><a href="/markets/qatar#cost-of-goods">Set a Qatar buying limit</a><a href="/use-cases/ai-procurement-supplier-negotiation-copilot">Review the supplier evidence</a></div></div>
  </div></section>`;
  return `<section class="ce-note" aria-labelledby="delivery-question"><div class="ce-container">
    <h2 id="delivery-question">Can this marketplace afford free delivery?</h2>
    <div><p>In the illustrative order above, QAR 30 of commission falls QAR 1 short of QAR 31 in variable costs. With free delivery, every extra order at those rates adds QAR 1 to the loss before fixed costs. A QAR 1 delivery fee would only break even on variable costs.</p>
    <p>At QAR 7 per completed order, a pilot with QAR 35,000 in fixed costs needs 5,000 orders just to break even. This assumes the same commission and costs on every order, with no other income or losses.</p>
    <p>A retailer selling its own stock starts with gross profit instead of commission. The Qatar example shows how to calculate the basket size that covers delivery for that retailer.</p>
    <div class="ce-links"><a href="/markets/qatar#calculator">Calculate a retail delivery threshold in QAR</a><a lang="ar" dir="rtl" href="/ar/markets/qatar#calculator">حاسبة الحد الأدنى للتوصيل المجاني في قطر</a></div></div>
  </div></section>`;
}

export function renderCaseExperience(page, supportingHtml, contact = "/contact") {
  const content = cases.get(page.path);
  const steps = content.steps.map(([period, title, description]) => `<li><p class="ce-period">${escape(period.replaceAll("–", " to "))}</p><h3>${escape(title)}</h3><p>${escape(description)}</p></li>`).join("");
  return `<div class="case-experience ce-${content.name}">
    <section class="ce-hero" aria-labelledby="case-heading"><div class="ce-container ce-hero-grid">
      <div class="ce-intro"><p class="ce-kicker">${escape(content.label)}</p><h1 id="case-heading">${escape(page.h1 || content.headline)}</h1><p class="ce-lede">${escape(page.intro || content.lede)}</p>
      <div class="ce-actions"><a class="ce-button ce-button-primary" href="#case-plan">${escape(content.primary)} <span aria-hidden="true">↓</span></a><a class="ce-button ce-button-secondary" href="#case-contact">${escape(content.callAction)}</a></div></div>
      ${scenarioPanel(content)}
    </div></section>
    <nav class="ce-nav" aria-label="Page sections"><div class="ce-container"><a href="#case-model">Worked example</a><a href="#case-plan">90-day plan</a><a href="#case-details">Full method</a><a href="#case-contact">Correspondence</a></div></nav>
    ${page.recoverySummary || ""}
    ${decisionNote(content)}
    <section class="ce-plan" id="case-plan" aria-labelledby="case-plan-heading"><div class="ce-container"><h2 id="case-plan-heading">${escape(content.methodHeading)}</h2><ol class="ce-steps">${steps}</ol></div></section>
    <section class="ce-reference" id="case-details" aria-label="Detailed method"><div class="ce-container"><details class="ce-disclosure"><summary><span><strong>${escape(content.libraryTitle)}</strong><small>${escape(content.libraryCopy)}</small></span><span class="ce-disclosure-icon" aria-hidden="true">+</span></summary><div class="ce-detail-body">${supportingHtml}</div></details></div></section>
    <section class="ce-contact" id="case-contact" aria-labelledby="case-contact-heading"><div class="ce-container"><div class="ce-contact-inner"><div><h2 id="case-contact-heading">${escape(content.callTitle)}</h2><p>${escape(content.callCopy)}</p></div><a class="ce-button ce-button-inverse" href="${escape(contact)}">${escape(content.callAction)} <span aria-hidden="true">→</span></a></div></div></section>
  </div>`;
}
