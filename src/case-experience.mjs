const telco = {
  name: "telco",
  label: "Marketplace design",
  headline: "Prove your telco marketplace before you scale.",
  lede: "Run a 90-day pilot that tests demand, seller readiness and what you earn on every completed order.",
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
  callTitle: "Planning a marketplace launch?",
  callCopy: "Bring the proposed category, delivery promise and target launch window to a discussion with Haris.",
  callAction: "Discuss your pilot",
  primary: "See the pilot plan",
  libraryTitle: "Marketplace operating playbook",
  libraryCopy: "Seller release checks, responsibility mapping, technology and finance controls."
};

const retail = {
  name: "retail",
  label: "Retail turnaround",
  headline: "Release cash tied up in stock.",
  lede: "A 90-day plan for retail owners and CFOs to protect store contribution, address aged stock and regain a weekly view of cash.",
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
  callTitle: "Need a clear view of retail cash?",
  callCopy: "Bring your latest store P&L, aged-stock report and the cash decision facing management.",
  callAction: "Discuss a retail diagnostic",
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
    title: "Telco Marketplace Pilot & Unit Economics | Haris Aslam",
    description: "A GCC telecom marketplace pilot plan with a worked QAR contribution model, seller readiness checklist and 90-day scale decisions."
  }],
  ["/use-cases/retail-group-transformation", {
    title: "Retail Turnaround: 90-Day Margin & Cash Plan | Haris Aslam",
    description: "A 90-day retail turnaround plan for GCC family businesses: store contribution, aged stock, weekly cash forecasts and a worked Oman example."
  }]
]);

export function applyCasePageUpdate(page) {
  const update = pageUpdates.get(page.path);
  if (!update) return page;
  const content = cases.get(page.path);
  return { ...page, ...update, h1: content.headline, intro: content.lede, dateModified: "2026-12-21" };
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

export function renderCaseExperience(page, supportingHtml, contact = "/contact") {
  const content = cases.get(page.path);
  const steps = content.steps.map(([period, title, description]) => `<li><p class="ce-period">${escape(period.replaceAll("–", " to "))}</p><h3>${escape(title)}</h3><p>${escape(description)}</p></li>`).join("");
  return `<div class="case-experience ce-${content.name}">
    <section class="ce-hero" aria-labelledby="case-heading"><div class="ce-container ce-hero-grid">
      <div class="ce-intro"><p class="ce-kicker">${escape(content.label)}</p><h1 id="case-heading">${escape(content.headline)}</h1><p class="ce-lede">${escape(content.lede)}</p>
      <div class="ce-actions"><a class="ce-button ce-button-primary" href="#case-plan">${escape(content.primary)} <span aria-hidden="true">↓</span></a><a class="ce-button ce-button-secondary" href="#case-contact">${escape(content.callAction)}</a></div></div>
      ${scenarioPanel(content)}
    </div></section>
    <nav class="ce-nav" aria-label="Page sections"><div class="ce-container"><a href="#case-model">Worked example</a><a href="#case-plan">90-day plan</a><a href="#case-details">Full method</a><a href="#case-contact">Get in touch</a></div></nav>
    <section class="ce-plan" id="case-plan" aria-labelledby="case-plan-heading"><div class="ce-container"><h2 id="case-plan-heading">${escape(content.methodHeading)}</h2><ol class="ce-steps">${steps}</ol></div></section>
    <section class="ce-reference" id="case-details" aria-label="Detailed method"><div class="ce-container"><details class="ce-disclosure"><summary><span><strong>${escape(content.libraryTitle)}</strong><small>${escape(content.libraryCopy)}</small></span><span class="ce-disclosure-icon" aria-hidden="true">+</span></summary><div class="ce-detail-body">${supportingHtml}</div></details></div></section>
    <section class="ce-contact" id="case-contact" aria-labelledby="case-contact-heading"><div class="ce-container"><div class="ce-contact-inner"><div><h2 id="case-contact-heading">${escape(content.callTitle)}</h2><p>${escape(content.callCopy)}</p></div><a class="ce-button ce-button-inverse" href="${escape(contact)}">${escape(content.callAction)} <span aria-hidden="true">→</span></a></div></div></section>
  </div>`;
}
