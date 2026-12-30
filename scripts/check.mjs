import { currentRole } from "../src/profile-facts.mjs";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { navigation, pages, site } from "../src/v2-content.mjs";
import { aiOperatingCases, expandedLibraryCases } from "../src/v4-expansion.mjs";

const root = fileURLToPath(new URL("../dist", import.meta.url));
const files = await walk(root);
const htmlFiles = files.filter(file => file.endsWith(".html"));
const routes = new Set(htmlFiles.map(routeFor));
const errors = [];
const titles = new Map();
const descriptions = new Map();
const jobSignals = [
  /\bavailable for\b.{0,80}\b(?:ceo|executive|leadership|board|role|position|opportunit)/i,
  /\bopen to\b.{0,80}\b(?:ceo|executive|leadership|board|role|position|opportunit)/i,
  /looking for (?:an?|the|my|selected)?\s*(?:ceo|executive|leadership|board|role|position|opportunit)/i,
  /seeking (?:an?|the|my|selected)?\s*(?:ceo|executive|leadership|board|role|position|opportunit)/i,
  /ceo roles?/i,
  /board roles?/i,
  /entrepreneur-in-residence/i,
  /\bEIR\b/i,
  /selected opportunities/i
];
const rejectedLanguage = [
  /what existed\s*\/\s*what was done/i,
  /how I would rebuild this in 2026/i,
  /the constraint behind the work/i,
  /the work is organized around operating problems/i,
  /2026 AI Rebuild/i,
  /executive rule/i,
  /decision model/i
];
const developmentNotes = [
  /missing (?:links?|pages?)/i,
  /recovered content/i,
  /original files/i,
  /preserv(?:ed|ing) pages?/i,
  /source discovery/i
];

const solicitationSignals = [
  /executive[- ]search/i,
  /search firms?/i,
  /recruiter/i,
  /boards?\s*&\s*executive search/i,
  /ceo\s*&\s*advisory mandates?/i,
  /for a serious mandate/i,
  /discuss a(?:\s+[a-z-]+){0,5}\s+mandate/i,
  /advisory engagement/i,
  /leadership fit/i,
  /recruiter search terms?/i,
  /executive titles? (?:are|most|adjacent)/i
];

const positioningRoutes = new Set([
  "/",
  "/about",
  "/gcc-executive-profile",
  "/gcc-growth-transformation",
  "/markets/saudi-arabia",
  "/markets/uae",
  "/contact"
]);
const forbiddenCaseNames = /\bSAB\b|Bank Dhofar|Floward|\bBDO\b|KalSoft|Al Raid|Vodafone|VOPAY|Salman Corporation|Miraq|\bKSM\b/i;
const currentEmployerNames = /MARQA|Vodafone|major telecom operator in Qatar|currently consulting on/i;
const profileRoutes = new Set(["/", "/markets/oman", "/markets/qatar", "/contact"]);
const fullNavigation = [...navigation.filter(([name]) => name !== "AI & Transformation"), ["Telco & Commerce","/telco-digital-transformation-digital-commerce"], ["Expertise","/gcc-executive-profile"]];
const isPreview = process.env.VERCEL_ENV === "preview" || process.env.POSITIONING_PREVIEW === "1";
const redirects = JSON.parse(await readFile(join(root,"../vercel.json"),"utf8")).redirects;
const priorityMap = await readFile(join(root,"sitemap-priority.xml"),"utf8");
const discovery = await readFile(join(root,"llms.txt"),"utf8");
const noPitch = /discuss (your pilot|a marketplace|a retail)|bring your latest|request a quote|book (a |an )?(call|meeting|consultation)|hire me|available for (?:hire|assignments|work|projects|consulting)|consulting services|contact for pricing|start a project|accepting clients/i;
for (const file of htmlFiles) {
  const route = routeFor(file);
  const html = await readFile(file, "utf8");
  if (route !== "/404") {
    const arabic = route.startsWith("/ar/markets/");
    count(html, arabic ? /<html lang="ar" dir="rtl">/gi : /<html lang="en">/gi, 1, route, "language");
    if (/^\/(ar\/)?markets\/(oman|qatar)$/.test(route)) {
      const country = route.split("/").pop();
      for (const [locale,prefix] of [["ar","/ar"],["en",""],["x-default",""]]) {
        if (!html.includes(`hreflang="${locale}" href="${site.origin}${prefix}/markets/${country}"`)) errors.push(route + ": missing language link " + locale);
      }
      for (const token of ['id="calculator"', '/assets/market-math.js', '/assets/market-math.css', 'id="worked-example"', '/contact?market='+country]) {
        if (!html.includes(token)) errors.push(route + ": missing " + token);
      }
    }
    count(html, /<meta name="viewport"/gi, 1, route, "viewport");
    count(html, /<main id="main">/gi, 1, route, "main");
    count(html, /<main\b/gi, 1, route, "main landmark");
    count(html, /class="skip-link"/gi, 1, route, "skip link");
    count(html, /<h1\b/gi, 1, route, "H1");
    count(html, /rel="canonical"/gi, 1, route, "canonical");
    count(html, /application\/ld\+json/gi, 1, route, "JSON-LD");

    const title = capture(html, /<title>(.*?)<\/title>/s);
    const description = capture(html, /<meta name="description" content="(.*?)">/s);
    const canonical = capture(html, /<link rel="canonical" href="(.*?)">/s);
    if (!title || title.length > 65) errors.push(`${route}: title length ${title.length}`);
    if (description.length < 80 || description.length > 190) errors.push(`${route}: description length ${description.length}`);
    if (canonical !== `${site.origin}${route === "/" ? "/" : route}`) errors.push(`${route}: canonical mismatch`);
    unique(titles, title, route, "title");
    unique(descriptions, description, route, "description");

    for (const href of [...html.matchAll(/href="(\/[^"#?]*)/g)].map(match => match[1])) {
      if (href.startsWith("/assets/")) {
        try { await stat(join(root, href.slice(1))); } catch { errors.push(`${route}: missing asset ${href}`); }
      } else if (!routes.has(href)) errors.push(`${route}: broken internal link ${href}`);
    }
    for (const image of [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) {
      if (!/\balt="[^"]*"/.test(image)) errors.push(`${route}: image missing alt`);
      if (!/\bwidth="\d+"/.test(image) || !/\bheight="\d+"/.test(image)) errors.push(`${route}: image missing dimensions`);
    }

    const desktop = capture(html, /<nav class="desktop-nav"[^>]*>(.*?)<\/nav>/s);
    const mobile = capture(html, /<nav class="mobile-panel"[^>]*>(.*?)<\/nav>/s);
    for (const [label, nav] of [["desktop", desktop], ["mobile", mobile]]) {
      for (const [name, href] of (label === "mobile" ? [...fullNavigation,["Business Performance","/business-performance"],["GCC Growth","/gcc-growth-transformation"],["AI & Transformation","/ai-transformation"]] : fullNavigation)) {
        const destination = href === "/contact" && profileRoutes.has(route) && route.startsWith("/markets/") ? "/contact?market=" + route.split("/").pop() : href;
        if (!nav.includes(`href="${destination}"`)) errors.push(`${route}: ${label} navigation missing ${name}`);
      }
      if (nav.includes('href="/ventures"') || nav.includes('href="/work"')) errors.push(`${route}: ${label} has rejected navigation`);
    }

    try {
      const graph = JSON.parse(capture(html, /<script type="application\/ld\+json">(.*?)<\/script>/s));
      if (!Array.isArray(graph["@graph"])) errors.push(`${route}: invalid schema graph`);
      const article = graph["@graph"]?.find(node => node["@type"] === "Article");
      if (article) {
        const h1 = capture(html, /<h1[^>]*>(.*?)<\/h1>/s).replace(/<[^>]+>/g, "").trim();
        if (article.headline !== h1 || !article.datePublished) errors.push(`${route}: article schema mismatch`);
      }
    } catch { errors.push(`${route}: invalid JSON-LD`); }
  }

  for (const regex of jobSignals) if (regex.test(html)) errors.push(`${route}: job-seeking signal ${regex}`);
  if (positioningRoutes.has(route) || profileRoutes.has(route)) {
    for (const regex of solicitationSignals) if (regex.test(html)) errors.push(`${route}: solicitation/recruiter signal ${regex}`);
  }
  for (const regex of rejectedLanguage) if (regex.test(html)) errors.push(`${route}: rejected language ${regex}`);
  for (const regex of developmentNotes) if (regex.test(html)) errors.push(`${route}: public development note ${regex}`);
  if (currentEmployerNames.test(html)) errors.push(`${route}: current-employer name exposed`);
  if (noPitch.test(html)) errors.push(`${route}: invitation to seek work`);
  if (profileRoutes.has(route)) {
    if (!html.includes('class="profile"') || !html.includes('/assets/profile.css')) errors.push(`${route}: profile styles missing`);
    if (/"@type":"(?:Offer|Service|LocalBusiness)"|<form\b/i.test(html)) errors.push(`${route}: commercial markup`);
    for (const href of ["/about", "/use-cases", "/ai-transformation"]) if (!html.includes(`href="${href}"`)) errors.push(`${route}: missing archive link ${href}`);
    if (redirects.some(r=>r.source === route)) errors.push(`${route}: route still redirects`);
    if (route.startsWith("/markets/")) {
      const country = route.split("/").pop();
      for (const token of ['type="radio"', 'id="choice0"', 'id="choice1"', 'Illustrative figures', 'class="lesson"', 'spatialCoverage', '/contact?market='+country, '/assets/profile-'+country+'.webp']) {
        if (!html.includes(token)) errors.push(`${route}: missing ${token}`);
      }
      if (!priorityMap.includes(site.origin+route+"</loc>") || !discovery.includes(site.origin+route+")")) errors.push(`${route}: missing discovery link`);
    }
  }
  if (/[—–]/.test(html)) errors.push(`${route}: em or en dash found`);
  if (html.includes("__bundler") || html.includes("Unpacking...")) errors.push(`${route}: unpacking shell`);
}

if (navigation.length !== 7) errors.push(`navigation must contain seven items, found ${navigation.length}`);
for (const [index, expected] of ["Home", "Track Record", "Use Cases", "AI & Transformation", "Insights", "About", "Contact"].entries()) {
  if (navigation[index]?.[0] !== expected) errors.push(`navigation position ${index + 1}: expected ${expected}`);
}
if (pages.filter(page => page.kind === "track").length !== 4) errors.push("release must have four track-record pages");
if (pages.filter(page => page.kind === "case").length < expandedLibraryCases.length) errors.push(`release must have at least ${expandedLibraryCases.length} public use-case pages`);
const insightPageCount = pages.filter(page => page.kind === "article").length;
if (insightPageCount < 12) errors.push(`release must have at least 12 insight pages, found ${insightPageCount}`);
if (pages.length < 95) errors.push(`release must have at least 95 indexable routes, found ${pages.length}`);

const home = await readFile(join(root, "index.html"), "utf8");
for (const removedNewsMarker of ["Live market feed", "home-live-news", "data-live-news-grid", "/assets/news-feed.js"]) {
  if (home.includes(removedNewsMarker)) errors.push(`home still contains removed live-market-feed marker ${removedNewsMarker}`);
}
for (const socialMarker of [
  'property="og:image" content="https://www.mharisaslam.com/assets/og-telco-commerce.png"',
  'name="twitter:image" content="https://www.mharisaslam.com/assets/og-telco-commerce.png"',
  "Haris Aslam connects telco transformation with hands-on digital commerce, marketplace, P&amp;L and applied AI experience"
]) if (!home.includes(socialMarker)) errors.push(`home missing social-sharing marker ${socialMarker}`);
try {
  const socialImage = await stat(join(root, "assets", "og-telco-commerce.png"));
  if (!socialImage.isFile() || socialImage.size < 10_000) errors.push("home social-sharing image is missing or unexpectedly small");
} catch { errors.push("home social-sharing image is missing"); }
for (const marker of ["Telco Digital Transformation", "Muhammad Haris Aslam", "Qatar first.", "Ideas anchored in operating decisions", "The operating record", "Track Record", "GCC Growth", "Use Cases", "Business Performance", "AI &amp; Transformation", "Browse all 79 cases", "Applied AI", 'href="/markets/oman"', 'href="/markets/qatar"', 'href="/contact"', 'src="/assets/haris-aslam.webp"', 'class="light-btn" href="/track-record"', '"@type":"ProfilePage"']) {
  if (!home.includes(marker)) errors.push(`home missing profile element ${marker}`);
}
if (home.includes("Seventeen years") || home.includes("19+ years")) errors.push("home: do not headline unconfirmed tenure");

const expertisePage = await pageHtml("/gcc-executive-profile");
count(expertisePage, /class="expertise-detail"/g, 4, "/gcc-executive-profile", "expertise areas");
count(expertisePage, /class="expertise-reading"/g, 4, "/gcc-executive-profile", "contextual reading groups");
for (const href of [
  "/track-record/roumaan", "/track-record/salman-miraq", "/track-record/floward-oman", "/track-record/upapp-factory",
  "/insights/marketplace-economics-gmv-revenue-contribution-gcc",
  "/insights/distributor-cash-allocation-operating-system-ai",
  "/insights/saudi-market-entry-retail-commerce-economics",
  "/insights/ai-transformation-gcc-enterprise-operating-model"
]) if (!expertisePage.includes(`href="${href}"`)) errors.push(`/gcc-executive-profile: missing contextual evidence link ${href}`);

const trackIndex = await pageHtml("/track-record");
for (const sentence of ["The work behind the perspective.", "Founder, CEO and country operations experience, now applied to telco commerce transformation."]) {
  if (!trackIndex.includes(sentence)) errors.push(`/track-record: missing required copy ${sentence}`);
}
for (const marker of ["p-track-hero", "p-record-stories", "p-record-story", "p-capital-band"]) {
  if (!trackIndex.includes(marker)) errors.push(`/track-record: existing presentation missing ${marker}`);
}
count(trackIndex, /class="p-record-story/g, 4, "/track-record", "operating stories");

for (const page of pages.filter(page => page.kind === "track")) {
  const html = await pageHtml(page.path);
  if (page.path === "/track-record/floward-oman") {
    for (const marker of ["Role and remit", "Oman Country Manager", "Public company milestones", "May 2021", "November 2022",
      'href="https://floward.co/floward-covers-entire-gcc-with-launch-in-the-sultanate-of-oman/"',
      'href="https://floward.co/floward-inaugurates-new-head-office-in-muscat/"',
      'id="executive-overview"', 'id="market-context"', 'id="role-mandate"', 'id="work"', 'id="commercial"',
      'id="operating-model"', 'id="technology"', 'id="results"', 'id="lessons"'
    ]) if (!html.includes(marker)) errors.push(`${page.path}: missing public evidence or existing anchor ${marker}`);
    const publicTrack = html.match(/<article class="report-main">.*?<\/article>/s)?.[0] || "";
    if (!publicTrack || /performance reporting|margin-to-cash|last-mile execution|[0-9]+[ ]*%|<figure/i.test(publicTrack)) errors.push(`${page.path}: reintroduced unapproved internal detail`);
    continue;
  }
  for (const marker of ["Role and mandate", "What was built or fixed", "Commercial contribution", "Technology and operations", "Business relevance"]) {
    if (!html.includes(marker)) errors.push(`${page.path}: missing track-record field ${marker}`);
  }
  for (const marker of ["report-layout track-report", "report-contents", "report-main", "report-section", "report-exhibit"]) {
    if (!html.includes(marker)) errors.push(`${page.path}: missing documentary module ${marker}`);
  }
  atLeast(html, /class="report-exhibit/g, 6, page.path, "report exhibits");
  atLeast(reportWordCount(html), 600, page.path, "narrative report words");
}

for (const page of pages.filter(page => page.kind === "case")) {
  if (page.path === "/use-cases/leading-saudi-bank-commerce-ecosystem") continue;
  const html = await pageHtml(page.path);
  if (html.includes("report-layout")) {
    for (const marker of ["Executive summary", "Business context", "Business problem", "Commercial", "Technology", "Operating model", "Risks and dependencies"]) {
      if (!html.includes(marker)) errors.push(`${page.path}: missing use-case field ${marker}`);
    }
    if (!/Business impact|Modeled business impact/i.test(html)) errors.push(`${page.path}: missing impact field`);
    for (const marker of ["report-layout", "report-contents", "report-main", "report-section", "report-exhibit", "report-table"]) {
      if (!html.includes(marker)) errors.push(`${page.path}: missing case visual module ${marker}`);
    }
    atLeast(html, /class="report-exhibit/g, 6, page.path, "report exhibits");
    atLeast(reportWordCount(html), 380, page.path, "narrative report words");
  } else if (page.path === "/use-cases/rent-as-a-utility-qatar") {
    for (const marker of ["Executive summary", "Market problem", "Market opportunity", "Commercial model and value pools", "Technology, data and AI layer", "Operating model, exceptions and governance", "Pilot and scale roadmap", "Modeled business impact"]) {
      if (!html.includes(marker)) errors.push(`${page.path}: missing flagship section ${marker}`);
    }
  } else if (aiOperatingCases.some(item => item.href === page.path)) {
    for (const marker of ["Problem and commercial diagnosis", "Operating model", "AI agents and automated workflows", "Technology and data architecture", "Commercial model and KPIs", "Implementation roadmap", "Modeled business impact"]) {
      if (!html.includes(marker)) errors.push(`${page.path}: missing AI case section ${marker}`);
    }
    atLeast(html, /class="v4-ai-exhibit/g, 3, page.path, "AI case exhibits");
    const aiWords = v3WordCount(html);
    // Guard against an empty case, not an SEO word-count target. The source facts,
    // authority, economics and risk sections above carry the content contract.
    if (aiWords < 300) errors.push(`${page.path}: incomplete AI operating case, found ${aiWords} words`);
  } else if (html.includes("v4-note-hero") || (page.path === "/use-cases/telco-led-national-marketplace" && html.includes("case-experience ce-telco"))) {
    for (const marker of ["Executive summary", "Business problem and commercial opportunity", "Solution, technology and operating model", "Implementation, KPIs and risk"]) {
      if (!html.includes(marker)) errors.push(`${page.path}: missing strategy-note section ${marker}`);
    }
    if (!/Modeled business impact|Business impact boundary/i.test(html)) errors.push(`${page.path}: missing strategy-note impact boundary`);
    if (html.includes("case-experience ce-telco")) {
      atLeast(html, /class="v4-case-exhibit/g, 2, page.path, "strategy-note exhibits");
      for (const marker of ['id="case-model"', 'id="ce-scenario-0"', 'id="ce-scenario-1"', 'id="case-plan"', 'id="case-contact"']) {
        if (!html.includes(marker)) errors.push(`${page.path}: missing case interaction ${marker}`);
      }
    } else {
      atLeast(html, /class="v4-case-exhibit/g, 3, page.path, "strategy-note exhibits");
    }
    atLeast(v3WordCount(html), 600, page.path, "strategy-note words");
  } else {
    errors.push(`${page.path}: unknown use-case presentation`);
  }
  if (forbiddenCaseNames.test(html)) errors.push(`${page.path}: client or company name leaked into anonymized use case`);
}

const saudiFlagship = await pageHtml("/use-cases/leading-saudi-bank-commerce-ecosystem");
for (const marker of ["v3-case-hero", "v3-case-nav", "v3-case-section", "v3-exhibit", "v3-kpi-table"]) {
  if (!saudiFlagship.includes(marker)) errors.push(`/use-cases/leading-saudi-bank-commerce-ecosystem: missing V3 module ${marker}`);
}
for (const heading of [
  "Executive summary", "Business problem", "Solution design", "Commercial model",
  "Technology, data and AI", "Operating model and governance", "MVP and scale roadmap",
  "Measurement and modeled impact", "Modeled business impact", "Risks and dependencies"
]) if (!saudiFlagship.includes(heading)) errors.push(`/use-cases/leading-saudi-bank-commerce-ecosystem: missing flagship section ${heading}`);
for (const exhibit of [
  "The bank enters after the commercial decision",
  "A commerce-enabled journey starts at declared intent",
  "Bank, merchant and customer ecosystem",
  "Commercial value pools and cost deductions",
  "Technology and data architecture",
  "AI ranks permitted value; policy controls eligibility",
  "Operating model and decision rights",
  "Twelve-month implementation roadmap"
]) if (!saudiFlagship.includes(exhibit)) errors.push(`/use-cases/leading-saudi-bank-commerce-ecosystem: missing flagship exhibit ${exhibit}`);
for (const term of ["cardholder segmentation", "merchant-funded", "customer consent", "attribution", "merchant settlement", "net incremental contribution", "90-day"]) {
  if (!saudiFlagship.toLowerCase().includes(term.toLowerCase())) errors.push(`/use-cases/leading-saudi-bank-commerce-ecosystem: missing commercial depth ${term}`);
}
count(saudiFlagship, /<figure class="v3-exhibit\b/g, 8, "/use-cases/leading-saudi-bank-commerce-ecosystem", "flagship exhibits");
const saudiWords = v3WordCount(saudiFlagship);
if (saudiWords < 1500 || saudiWords > 3000) errors.push(`/use-cases/leading-saudi-bank-commerce-ecosystem: expected 1500-3000 report words, found ${saudiWords}`);

const rentFlagship = await pageHtml("/use-cases/rent-as-a-utility-qatar");
for (const exhibit of [
  "Current cheque problem map", "Future rent-as-a-utility ecosystem", "Tenant journey from lease to reconciliation",
  "Stakeholder value exchange", "Commercial model and revenue-share logic", "API-first technology and data architecture",
  "Settlement and reconciliation flow", "Operating model and decision rights", "Risk and control matrix",
  "Modeled economics waterfall", "Six-month controlled pilot", "Eighteen-month scale and recurring-payments scenario"
]) if (!rentFlagship.includes(exhibit)) errors.push(`/use-cases/rent-as-a-utility-qatar: missing flagship exhibit ${exhibit}`);
count(rentFlagship, /<figure class="v3-exhibit v4-rent-exhibit/g, 12, "/use-cases/rent-as-a-utility-qatar", "rent flagship exhibits");
const rentWords = v3WordCount(rentFlagship);
if (rentWords < 2000 || rentWords > 3500) errors.push(`/use-cases/rent-as-a-utility-qatar: expected 2000-3500 report words, found ${rentWords}`);

for (const page of pages.filter(page => page.kind === "article")) {
  const html = await pageHtml(page.path);
  for (const marker of ["article-visual-stage", "visual-module", "article-lens"]) {
    if (!html.includes(marker)) errors.push(`${page.path}: missing article visual module ${marker}`);
  }
}
const paymentsInfrastructure = await pageHtml("/insights/payments-financial-infrastructure-gcc-localization");
for (const marker of [
  '<a href="https://www.sama.gov.sa/en-US/payment/Pages/Sarie.aspx" rel="noopener noreferrer">payment-system page</a>',
  '<a href="https://www.qcb.gov.qa/en/Pages/Retail-payment-systems.aspx" rel="noopener noreferrer">retail payment systems overview</a>',
  '<a href="https://www.bis.org/publications/promoting-harmonisation-application-programming-interfaces-enhance-cross-border-payments-recommendations-and-toolkit" rel="noopener noreferrer">harmonising APIs for cross-border payments</a>'
]) if (!paymentsInfrastructure.includes(marker)) errors.push(`/insights/payments-financial-infrastructure-gcc-localization: missing rendered source link ${marker}`);
if (/\[[^\]]+\]\(https?:\/\//.test(paymentsInfrastructure)) errors.push("/insights/payments-financial-infrastructure-gcc-localization: raw Markdown source link remains in rendered article");

for (const [route, markers] of [
  ["/track-record/salman-miraq", ["Salman Corporation / Miraq Lifestyle: operating chain", "Core diagnosis", "Stock and cash reset", "Portfolio choices", "Capital gates", "GCC options"]],
  ["/track-record/roumaan", ["Roumaan: operating chain", "Customer demand", "Curated catalogue", "Digital order", "Fulfilment", "Service learning"]],
  ["/track-record/upapp-factory", ["UpApp Factory: operating chain", "Qualified requirement", "Product design", "Development", "Deployment", "Support"]]
]) {
  const html = await pageHtml(route);
  for (const marker of markers) if (!html.includes(marker)) errors.push(`${route}: missing bespoke visual content ${marker}`);
}

const ai = await pageHtml("/ai-transformation");
for (const target of ["/ai-commerce", "/career-runway", "/use-cases/aeofind"]) {
  if (!ai.includes(`href="${target}"`)) errors.push(`AI & Transformation missing ${target}`);
}
for (const marker of ["v3-ai-ui-command", "v3-ai-ui-runway", "v3-ai-ui-aeo", "v3-agent-stack", "v3-authority-matrix", "v3-ai-delivery"]) {
  if (!ai.includes(marker)) errors.push(`AI & Transformation missing V3 module ${marker}`);
}
count(ai, /class="v4-ai-family-grid"/g, 1, "/ai-transformation", "AI operating-case family");
for (const item of aiOperatingCases) if (!ai.includes(`href="${item.href}"`)) errors.push(`AI & Transformation missing operating case ${item.href}`);

const useCasesIndex = await pageHtml("/use-cases");
count(useCasesIndex, /class="v3-library-entry/g, expandedLibraryCases.length, "/use-cases", "library entries");
for (const marker of ['id="case-query"', 'id="browse"', "case-filters", "data-sector=", "data-problem=", "data-solution=", "case-count", "reset-filters", 'href="/use-cases/leading-saudi-bank-commerce-ecosystem"']) {
  if (!useCasesIndex.includes(marker)) errors.push(`/use-cases: missing library capability ${marker}`);
}
for (const expected of ["Banking &amp; Fintech", "Telecom", "Retail &amp; Consumer", "Marketplaces", "Enterprise Technology", "Logistics", "New Ventures", "Customer Experience", "AI / Automation", "Operating Model"]) {
  if (!useCasesIndex.includes(expected)) errors.push(`/use-cases: missing normalized filter ${expected}`);
}
for (const tag of [...useCasesIndex.matchAll(/<a class="v3-library-entry"([^>]*)>/g)].map(match => match[1])) {
  const href = capture(tag, /href="([^"]+)"/);
  if (!href || href === "#" || href.startsWith("#")) errors.push(`/use-cases: public tile has missing or placeholder href`);
  else if (!routes.has(href)) errors.push(`/use-cases: public tile points to missing route ${href}`);
}
if (/\bHOLD\b|private case/i.test(useCasesIndex)) errors.push(`/use-cases: HOLD or private case rendered publicly`);

const projectRoot = join(root, "..");
const siteUiSource = await readFile(join(projectRoot, "public", "assets", "site-ui.js"), "utf8");
const v2CssSource = await readFile(join(projectRoot, "src", "v2.css"), "utf8");
const v3CssSource = await readFile(join(projectRoot, "src", "v3-pilot.css"), "utf8");
const v4CssSource = await readFile(join(projectRoot, "src", "v4-expansion.css"), "utf8");
if (siteUiSource.includes("IntersectionObserver") || siteUiSource.includes('classList.add("ui-reveal")')) {
  errors.push("site UI must not hide long content behind section-level reveal observation");
}
for (const [name, css] of [["v2", v2CssSource], ["v3", v3CssSource]]) {
  if (css.includes(".ui-reveal{opacity:0")) errors.push(`${name} CSS still contains content-hiding reveal opacity`);
}
if (!siteUiSource.includes('trigger.setAttribute("aria-controls", panel.id)') || !siteUiSource.includes('event.key === "Tab"')) {
  errors.push("mobile navigation focus containment and control relationship are missing");
}
if (v3CssSource.lastIndexOf(".v3-page main{overflow:visible}") < v3CssSource.lastIndexOf(".v3-page main{overflow:hidden}")) {
  errors.push("V3 page-wide overflow clipping still wins the cascade");
}
for (const marker of [
  ".v3-use-index .v3-filter-panel button{min-height:44px",
  ".v3-use-index .v3-library-journey{display:grid",
  ".v3-ai .v3-agent-stack{min-width:0}",
  ".v3-exhibit-pair{grid-template-columns:repeat(2,minmax(0,1fr))}",
  "@media(max-width:900px){.v3-exhibit:has(.v3-roadmap){max-width:100%;overflow-x:auto"
]) if (!v3CssSource.includes(marker)) errors.push(`responsive V3 repair missing ${marker}`);
const pilotCssSource = await readFile(join(projectRoot, "src", "pilot.css"), "utf8");
if (!pilotCssSource.includes(".pilot-page .p-record-copy{grid-template-columns:minmax(96px,.7fr) minmax(0,1.3fr)")) {
  errors.push("track-record card content still lacks shrink-safe columns");
}
for (const rejected of ["transform:scale(.48)", "width:200%;margin-bottom:-320px"]) {
  if (pilotCssSource.includes(rejected)) errors.push(`mobile product mock-up still uses fragile scaled layout ${rejected}`);
}
for (const marker of [
  ".p-product-chapter .p-ai-ui{min-width:0;width:100%;min-height:0;transform:none",
  ".p-commerce-ui-grid,.p-runway-grid,.p-aeo-grid{height:auto;grid-template-columns:1fr}"
]) if (!pilotCssSource.includes(marker)) errors.push(`responsive product mock-up repair missing ${marker}`);
for (const rejected of [".v4-problem-map{min-width:800px}", ".v4-market-funnel{min-width:760px}", ".v4-ai-controls{min-width:720px}"]) {
  if (v4CssSource.includes(rejected)) errors.push(`responsive V4 overflow risk remains ${rejected}`);
}
for (const marker of [
  ".v4-problem-map{grid-template-columns:1fr;min-width:0",
  ".v4-ai-controls{grid-template-columns:1fr;min-width:0}",
  "@media(max-width:900px){\n  .v4-rent-exhibit{max-width:100%;overflow-x:auto"
]) if (!v4CssSource.includes(marker)) errors.push(`responsive V4 repair missing ${marker}`);

const aboutPage = await pageHtml("/about");
for (const [route,html] of [["/about", aboutPage], ["/track-record", trackIndex]]) {
  if (!html.includes(currentRole)) errors.push(route + ": neutral biography missing");
}
if (!aboutPage.includes("MBA, Sikkim Manipal University (2014)")) errors.push("/about: missing verified MBA");
const contactPage = await pageHtml("/contact");
const contactGrid = contactPage.match(/<div class="contact-grid">.*?<p class="contact-note">/s)?.[0] || "";
const contactRoutes = [`mailto:${site.email}`, site.linkedin, "tel:+97433440525", `tel:${site.phone}`, site.whatsapp];
let previousLink = -1;
for (const href of contactRoutes) {
  const position = contactGrid.indexOf(`href="${href}"`);
  if (position <= previousLink) errors.push(`/contact: missing or out-of-order link ${href}`);
  previousLink = position;
}
if (contactGrid.includes("+97472501552")) errors.push("/contact: work phone must not be listed");
for (const marker of [
  `href="tel:${site.phone}"`,
  `href="${site.whatsapp}"`,
  site.phoneDisplay,
  "WhatsApp", 'id="copy-email"', 'id="draft"', 'id="topic"',
  "Nothing is sent from this page", "without message content"
]) if (!contactPage.includes(marker)) errors.push(`/contact: missing ${marker}`);
if (!contactPage.includes("/assets/profile-contact.js")) errors.push("Missing contact subject selection");
const insightsIndex = await pageHtml("/insights");
count(insightsIndex, /class="v4-insight-card"/g, insightPageCount, "/insights", "editorial insight cards");
for (const marker of ["min read", "Read insight", "v4-insight-waterfall", "v4-insight-funnel", "v4-insight-bridge", "v4-insight-ladder", "v4-insight-architecture"]) {
  if (!insightsIndex.includes(marker)) errors.push(`/insights: missing editorial teaser element ${marker}`);
}
for (const [route, name, status] of [
  ["/ai-commerce", "AI Commerce Command Center", "In development"],
  ["/career-runway", "Career Runway AI", "Live"]
]) {
  const html = await pageHtml(route);
  for (const marker of [name, status]) if (!html.includes(marker)) errors.push(`${route}: missing ${marker}`);
  if (!html.includes('"@type":"SoftwareApplication"')) errors.push(`${route}: software schema missing`);
}

const robots = await readFile(join(root, "robots.txt"), "utf8");
const sitemap = await readFile(join(root, "sitemap.xml"), "utf8");
const llms = await readFile(join(root, "llms.txt"), "utf8");
const vercel = JSON.parse(await readFile(join(root, "..", "vercel.json"), "utf8"));
const retiredGmvPath = "/insights/marketplace-gmv-revenue-contribution";
const consolidatedGmvPath = "/insights/marketplace-economics-gmv-revenue-contribution-gcc";
if (routes.has(retiredGmvPath) || sitemap.includes(`${site.origin}${retiredGmvPath}</loc>`)) {
  errors.push("retired GMV note must not be generated or submitted as a separate indexable page");
}
if (!vercel.redirects.some(rule => rule.source === retiredGmvPath && rule.destination === consolidatedGmvPath && rule.permanent === true)) {
  errors.push("retired GMV note must redirect permanently to the complete economics guide");
}
for (const match of sitemap.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(match[1]) || Number.isNaN(Date.parse(match[1]))) errors.push(`invalid sitemap modification date: ${match[1]}`);
}
const expectedRobots = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /tmp/
Disallow: /*.log$
Sitemap: ${site.origin}/sitemap.xml

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /
`;
if (robots !== (isPreview ? "User-agent: *\nDisallow: /\n" : expectedRobots)) errors.push("robots: generated content does not exactly match the approved directives");
if (!llms.startsWith(`# ${site.name}`)) errors.push("llms.txt missing");
for (const route of routes) {
  if (!["/404","/preview-review"].includes(route) && !sitemap.includes(`${site.origin}${route === "/" ? "/" : route}`)) errors.push(`sitemap missing ${route}`);
}
for (const redirect of vercel.redirects || []) {
  if (!redirect.permanent) errors.push(`redirect not permanent: ${redirect.source}`);
  if (!routes.has(redirect.destination)) errors.push(`redirect destination missing: ${redirect.source} -> ${redirect.destination}`);
}

// Positioning must preserve clear current-work status and preview isolation.
for (const route of ["/telco-digital-transformation-digital-commerce","/track-record/telco-commerce-transformation"]) {
  const html = await pageHtml(route);
  if (!html.includes("in progress") && !html.includes("In progress")) errors.push(route + ": current-work status missing");
  if (!html.includes("pos-hero") || !html.includes("/assets/positioning.css")) errors.push(route + ": positioning layout missing");
}
for (const file of htmlFiles.filter(f=>!f.endsWith("404.html"))) {
  const html = await readFile(file,"utf8");
  if (isPreview && !html.includes('content="noindex,nofollow,noarchive"')) errors.push(routeFor(file) + ": preview indexing block missing");
}
if (!isPreview && routes.has("/preview-review")) errors.push("review-only page leaked into production build");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Checks passed: ${htmlFiles.length} HTML files, ${routes.size - 1} indexable routes, 0 broken internal links, ${expandedLibraryCases.length} fully clickable public use cases, ${aiOperatingCases.length} AI operating cases and ${insightPageCount} insights.`);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]))).flat();
}
async function pageHtml(route) {
  return readFile(join(root, route.slice(1), "index.html"), "utf8");
}
function routeFor(file) {
  const rel = relative(root, file).replaceAll("\\", "/");
  return rel === "index.html" ? "/" : rel === "404.html" ? "/404" : `/${rel.replace(/\/index\.html$/, "")}`;
}
function count(html, regex, wanted, route, label) {
  const found = (html.match(regex) || []).length;
  if (found !== wanted) errors.push(`${route}: expected ${wanted} ${label}, found ${found}`);
}
function atLeast(value, regexOrMinimum, minimumOrRoute, routeOrLabel, maybeLabel) {
  if (typeof value === "number") {
    if (value < regexOrMinimum) errors.push(`${minimumOrRoute}: expected at least ${regexOrMinimum} ${routeOrLabel}, found ${value}`);
    return;
  }
  const found = (value.match(regexOrMinimum) || []).length;
  if (found < minimumOrRoute) errors.push(`${routeOrLabel}: expected at least ${minimumOrRoute} ${maybeLabel}, found ${found}`);
}
function reportWordCount(html) {
  const report = capture(html, /<article class="report-main">(.*?)<\/article>/s);
  return [...report.matchAll(/<p\b[^>]*>(.*?)<\/p>/gis)]
    .map(match => match[1])
    .join(" ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}
function v3WordCount(html) {
  const main = capture(html, /<main id="main">(.*?)<\/main>/s);
  return [...main.matchAll(/<p\b[^>]*>(.*?)<\/p>/gis)]
    .map(match => match[1])
    .join(" ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}
function capture(html, regex) { return (html.match(regex) || [])[1] || ""; }
function unique(map, value, route, label) {
  if (map.has(value)) errors.push(`${route}: duplicate ${label} with ${map.get(value)}`);
  else map.set(value, route);
}
