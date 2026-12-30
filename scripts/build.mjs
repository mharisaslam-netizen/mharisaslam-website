import { positioningPages, applyPositioning } from '../src/positioning.mjs';
import { addReaderQuestion } from "../src/reader-question.mjs";
import { gccDecisionGuides, guideLinksFor, guideLinksHtml } from "../src/gcc-decision-guides.mjs";
import { familyPage } from "../src/owner-notes.mjs";
import { header, marketPages, withProfile, profileBody } from "../src/profile.mjs";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages, site } from "../src/v2-content.mjs";
import { advisoryPage } from "../src/advisory-page.mjs";
import { executiveProfilePage } from "../src/executive-profile-page.mjs";
import { uaeMarketPage } from "../src/uae-market-page.mjs";
import { saudiMarketPage } from "../src/saudi-market-page.mjs";
import { businessPerformancePage } from "../src/business-performance-page.mjs";
import { relatedReadingFor, searchUpdateDate, marketExamples } from "../src/search-context.mjs";
import { priorityContentFor } from "../src/priority-case-content.mjs";
import { applySearchPublishing } from "../src/search-publishing.mjs";
import { applyCasePageUpdate, hasCaseExperience, renderCaseExperience } from "../src/case-experience.mjs";

const basePages = [...marketPages, familyPage, businessPerformancePage, advisoryPage, executiveProfilePage, uaeMarketPage, saudiMarketPage, ...pages, ...positioningPages]
  .map(applySearchPublishing)
  .map(applyCasePageUpdate)
  .map(withProfile)
  .map(applyPositioning)
  .map(page => {
    const linked = guideLinksFor(page.path);
    if (!linked.length) return page;
    const dateModified = [page.dateModified, ...linked.map(g => g.datePublished)].filter(Boolean).sort().at(-1);
    return { ...page, dateModified };
  });
const priorityIndexPaths = new Set([
  "/",
  "/about",
  "/gcc-executive-profile",
  "/business-performance",
  "/family-business-turnaround",
  "/gcc-growth-transformation",
  "/ar/markets/oman",
  "/ar/markets/qatar",
  "/markets/oman",
  "/markets/qatar",
  "/markets/saudi-arabia",
  "/markets/uae",
  "/track-record",
  "/track-record/roumaan",
  "/track-record/upapp-factory",
  "/track-record/floward-oman",
  "/track-record/salman-miraq",
  "/use-cases",
  "/use-cases/leading-saudi-bank-commerce-ecosystem",
  "/use-cases/retail-group-transformation",
  "/use-cases/payments-embedded-finance-growth",
  "/use-cases/warehouse-working-capital-3pl",
  "/use-cases/saudi-market-entry-distribution",
  "/use-cases/90-day-margin-to-cash-turnaround",
  "/use-cases/rent-as-a-utility-qatar",
  "/ai-transformation",
  "/ai-commerce",
  "/insights",
  "/insights/payment-volume-versus-net-revenue",
  "/insights/marketplace-economics-gmv-revenue-contribution-gcc",
  "/use-cases/telco-led-national-marketplace",
  "/insights/openai-dots-ecommerce-staff-assistant",
  ...gccDecisionGuides.map(guide => `/insights/${guide.slug}`)
]);
const expertiseIndexPage = {
  path: "/expertise-index",
  type: "CollectionPage",
  kind: "expertise-index",
  title: "GCC Expertise, Use Cases & Insights Index | Haris Aslam",
  description: "Explore GCC operating expertise and use cases from Muhammad Haris Aslam across AI, commerce, fintech, retail, logistics, market entry and transformation.",
  eyebrow: "Expertise index",
  h1: "GCC expertise, operating cases and insights",
  intro: "A structured directory of operating themes, cases, market perspectives and practical insights across the GCC.",
  body: expertiseIndexBody(basePages)
};
const allPages = [...basePages, expertiseIndexPage];
const commercialBridgePaths = new Set(["/", "/about", "/track-record", "/use-cases", "/ai-transformation", "/insights", "/insights/saudi-market-entry-retail-commerce-economics", "/markets/uae"]);

const root = fileURLToPath(new URL("..", import.meta.url));
const isPreview = process.env.VERCEL_ENV === "preview" || process.env.POSITIONING_PREVIEW === "1";
const assetVersion = (process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || "local").slice(0, 12);
const versionUiAssets = html => html
  .replaceAll('/assets/owner-notes.js"', `/assets/owner-notes.js?v=${assetVersion}"`)
  .replaceAll('/assets/owner-notes.css"', `/assets/owner-notes.css?v=${assetVersion}"`)
  .replaceAll('/assets/market-math.js"', `/assets/market-math.js?v=${assetVersion}"`)
  .replaceAll('/assets/market-math.css"', `/assets/market-math.css?v=${assetVersion}"`)
  .replaceAll('/assets/profile-navigation.css"', `/assets/profile-navigation.css?v=${assetVersion}"`)
  .replaceAll('/assets/profile.css"', `/assets/profile.css?v=${assetVersion}"`)
  .replaceAll('/assets/profile-contact.js"', `/assets/profile-contact.js?v=${assetVersion}"`)
  .replaceAll('/assets/site.css"', `/assets/site.css?v=${assetVersion}"`)
  .replaceAll('/assets/v3-pilot.css"', `/assets/v3-pilot.css?v=${assetVersion}"`)
  .replaceAll('/assets/case-experience.css"', `/assets/case-experience.css?v=${assetVersion}"`)
  .replaceAll('/assets/v4-expansion.css"', `/assets/v4-expansion.css?v=${assetVersion}"`)
  .replaceAll('/assets/pilot.css"', `/assets/pilot.css?v=${assetVersion}"`)
  .replaceAll('/assets/site-ui.js"', `/assets/site-ui.js?v=${assetVersion}"`)
  .replaceAll('/assets/order-contribution.js"', `/assets/order-contribution.js?v=${assetVersion}"`)
  .replaceAll('/assets/news-feed.js"', `/assets/news-feed.js?v=${assetVersion}"`)
  .replaceAll('/assets/business-performance.css"', `/assets/business-performance.css?v=${assetVersion}"`)
  .replaceAll('/assets/business-performance.js"', `/assets/business-performance.js?v=${assetVersion}"`);
const out = join(root, "dist");
await rm(out, { recursive: true, force: true });
await mkdir(join(out, "assets"), { recursive: true });
await cp(join(root, "src", "v2.css"), join(out, "assets", "site.css"));
await cp(join(root, "src", "v3-pilot.css"), join(out, "assets", "v3-pilot.css"));
await cp(join(root, "src", "case-experience.css"), join(out, "assets", "case-experience.css"));
await cp(join(root, "src", "v4-expansion.css"), join(out, "assets", "v4-expansion.css"));
await cp(join(root, "src", "pilot.css"), join(out, "assets", "pilot.css"));
try { await cp(join(root, "public", "assets"), join(out, "assets"), { recursive: true }); } catch {}
try { await cp(join(root, "public", "mharisaslam-indexnow-2026-7f3d9a4c2b8e6d1f.txt"), join(out, "mharisaslam-indexnow-2026-7f3d9a4c2b8e6d1f.txt")); } catch {}

for (const page of allPages) {
  const file = page.path === "/" ? join(out, "index.html") : join(out, page.path.slice(1), "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, versionUiAssets(previewMarkup(addReaderQuestion(addGuideLinks(render(page), page), page.path, assetVersion))), "utf8");
}

if (isPreview) {
  const review = {path:"/preview-review",type:"WebPage",kind:"preview-review",title:"Website Positioning Preview | Haris Aslam",description:"Review the proposed business leadership positioning, updated pages and balanced Qatar-first editorial direction before publication.",h1:"Review the proposed website",v3:true,v3Body:`<header class="pos-hero"><div class="pos-shell"><p class="pos-label">Private review</p><h1>Review the proposed website</h1><p class="pos-lead">A personal leadership profile built around business building, growth, performance and transformation. The telco and commerce combination adds a distinctive perspective within that wider story. Production and indexing remain unchanged.</p></div></header><section class="pos-section"><div class="pos-shell"><h2>Explore every part of the change</h2><div class="pos-cards">${[
    ["/","Homepage","Your leadership identity, business building, performance and transformation, supported by operating evidence."],
    ["/telco-digital-transformation-digital-commerce","New: Telco & Digital Commerce","The intersection, commercial scope, applied AI and evidence boundaries."],
    ["/track-record/telco-commerce-transformation","New: Current telco work","An anonymized account of current responsibilities, marked in progress."],
    ["/gcc-executive-profile","Expertise","Four areas: business building, performance, commerce, and enterprise transformation with AI."],
    ["/track-record","Track Record","Current work alongside the four existing named career stories."],
    ["/about","About","The progression from founder and operator to telco commerce transformation."],
    ["/use-cases","Use Cases","Relevant featured work, case status guidance and the complete searchable library."],
    ["/contact","Contact","Professional correspondence, topic selection and existing contact channels."],
    ["/insights/marketplace-economics-gmv-revenue-contribution-gcc","Article & author profile","Existing analysis with the updated professional author description."]
  ].map(([href,title,text])=>`<article><h3>${title}</h3><p>${text}</p><a class="pos-link" href="${href}">Open page →</a></article>`).join('')}</div></div></section><section class="pos-section pos-wash"><div class="pos-shell"><h2>Proposed editorial direction</h2><p>Qatar is the first geographic priority, followed by Oman, then the UAE and Saudi Arabia. Business building, growth and performance guide the agenda across sectors. This proposed brief has not changed the live publishing automation.</p><div class="pos-cards">${[
    ["Business building and growth","Customer propositions, market entry, partnerships, teams and the conditions required to scale a business."],
    ["Performance and turnaround","P&L, pricing, stock, working capital, cost and operating accountability, grounded in commerce and retail experience."],
    ["Digital and enterprise transformation","Commerce platforms, customer operations and applied AI, including the distinctive telco and commerce intersection."]
  ].map(([h,p])=>`<article><h3>${h}</h3><p>${p}</p></article>`).join('')}</div><p>For the existing five-page daily cadence, each new page should add a distinct operating question, substantive analysis and links to relevant evidence. Existing pages should be improved when a new topic would duplicate them.</p><h2>Ready for later review</h2><p>Page titles, descriptions, social previews, author profiles and the shared Person schema have been aligned with the proposed positioning. This preview is blocked from indexing. No search-engine submission has been made.</p></div></section>`};
  await mkdir(join(out,"preview-review"),{recursive:true});
  await writeFile(join(out,"preview-review","index.html"),versionUiAssets(previewMarkup(render(review))),"utf8");
}

await writeFile(join(out, "404.html"), versionUiAssets(render404()), "utf8");
await writeFile(join(out, "robots.txt"), `User-agent: *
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
`, "utf8");
if (isPreview) await writeFile(join(out, "robots.txt"), "User-agent: *\nDisallow: /\n", "utf8");
await writeFile(join(out, "sitemap.xml"), sitemap(), "utf8");
await writeFile(join(out, "sitemap-priority.xml"), prioritySitemap(), "utf8");
await writeFile(join(out, "llms.txt"), llmsTxt(), "utf8");

function previewMarkup(html) {
  if (!isPreview) return html;
  return html.replace('content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"', 'content="noindex,nofollow,noarchive"')
    .replace('<main id="main">', '<main id="main"><div class="pos-preview-bar">Design preview · Changes are not published on mharisaslam.com · <a href="/preview-review">Review all changes</a></div>');
}

function addGuideLinks(html, page) {
  const links = guideLinksHtml(page.path);
  if (links || page.isDecisionGuide) html = html.replace("</head>", `<link rel="stylesheet" href="/assets/gcc-decision-guides.css?v=${assetVersion}"></head>`);
  if (links) html = html.replace("</main>", links + "</main>");
  if (page.isDecisionGuide) html = html.replace("</body>", `<script defer src="/assets/gcc-decision-guides.js?v=${assetVersion}"></script></body>`);
  return html;
}

function render(page) {
  const url = `${site.origin}${page.path === "/" ? "/" : page.path}`;
  const crumbs = breadcrumbItems(page.path);
  const usesCaseExperience = hasCaseExperience(page.path);
  const schema = schemaGraph(page, url, crumbs);
  const priorityContent = priorityContentFor(page.path);
  const caseExperience = usesCaseExperience
    ? renderCaseExperience(page, `${priorityContent}${page.v3 ? page.v3Body : page.body}${relatedReading(page.path)}`)
    : "";
  const socialImage = page.ogImage || `${site.origin}/assets/og-telco-commerce.png`;
  const socialImageAlt = page.ogImageAlt || "Muhammad Haris Aslam, operator, builder and transformation leader";
  const head = `<!doctype html>
${page.lang === 'ar' ? '<html lang="ar" dir="rtl">' : '<html lang="en">'}
<head>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-QW1VSXTK3G"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-QW1VSXTK3G');
  </script>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="msvalidate.01" content="D6BE1FF59A3DD423EC29CD8DDA9C2619">
  <meta name="google-site-verification" content="SXNOIO8hsgfrlYkSNNtLguF_Ow5LgrZFI1n4E6aOyhs" />
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
  <link rel="canonical" href="${url}">${page.path === "/insights/etisalat-eand-strategy-reset-2026" ? '<link rel="stylesheet" href="/assets/service-pilot.css"><script defer src="/assets/service-pilot.js"></script>' : ""}
  ${page.market ? `<link rel="alternate" hreflang="en" href="${site.origin}/markets/${page.market}">
  <link rel="alternate" hreflang="ar" href="${site.origin}/ar/markets/${page.market}">
  <link rel="alternate" hreflang="x-default" href="${site.origin}/markets/${page.market}">
  <link rel="stylesheet" href="/assets/market-math.css">` : ""}
  <meta property="og:type" content="${page.type === "ProfilePage" ? "profile" : page.type === "Article" ? "article" : "website"}">
  <meta property="og:site_name" content="${site.name}">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${socialImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(socialImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.title)}">
  <meta name="twitter:description" content="${escapeHtml(page.description)}">
  <meta name="twitter:image" content="${socialImage}">
  <meta name="theme-color" content="${page.profile ? "#ffffff" : page.v3 ? "#f4f0e7" : page.pilot ? "#071821" : "#ffffff"}">
  ${page.kind === "business-performance" ? '<link rel="preload" as="image" href="/assets/business-performance-hero.webp" type="image/webp" fetchpriority="high">' : ""}
  ${page.profile ? '<link rel="preload" href="/assets/profile-dm.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/profile.css">' : `
  <link rel="stylesheet" href="/assets/site.css">
  <link rel="stylesheet" href="/assets/v3-pilot.css">
  <link rel="stylesheet" href="/assets/v4-expansion.css">
  ${page.kind === "business-performance" ? "" : '<link rel="stylesheet" href="/assets/pilot.css">'}
  ${page.kind === "business-performance" ? '<link rel="stylesheet" href="/assets/business-performance.css">' : ""}
  ${usesCaseExperience ? '<link rel="stylesheet" href="/assets/case-experience.css">' : ""}
`}
  ${page.owner ? '<link rel="stylesheet" href="/assets/owner-notes.css">' : ''}
  <link rel="stylesheet" href="/assets/positioning.css?v=${assetVersion}"><link rel="stylesheet" href="/assets/profile-navigation.css"><link rel="icon" href="/assets/favicon.png" type="image/png">
  <script type="application/ld+json">${safeJson(schema)}</script>
</head>`;
  if (page.profile) return `${head}
${profileBody(page)}
</html>`;
  return `${head}
<body${page.v3 ? ` class="v3-page v3-${page.kind}"` : page.pilot ? ` class="pilot-page pilot-${page.kind}"` : ""}>
  <a class="skip-link" href="#main">Skip to content</a>
  ${header(page.path)}
  ${crumbs.length > 1 && !page.v3 && !page.pilot ? breadcrumbs(crumbs) : ""}
  <main id="main">
    ${usesCaseExperience ? caseExperience : `${page.v3 ? page.v3Body : page.pilot ? page.pilotBody : `<header class="hero${page.heroAside ? "" : " hero-single"}">
      <div class="hero-copy"><p class="eyebrow">${page.eyebrow}</p><h1>${page.h1}</h1><p class="hero-intro">${page.intro}</p></div>
      ${page.heroAside ? `<aside class="hero-aside">${page.heroAside}</aside>` : ""}
    </header>
    ${page.body}`}
    ${priorityContent}
    ${relatedReading(page.path)}`}
  </main>
  ${commercialBridge(page.path)}
  ${usesCaseExperience ? "" : advisoryConversion(page)}
  ${footer()}
  <script src="/assets/site-ui.js" defer></script>
  ${page.kind === "business-performance" ? '<script src="/assets/business-performance.js" defer></script>' : ""}
</body>
</html>`;
}

function relatedReading(path) {
  const items = relatedReadingFor(path);
  if (!items.length) return "";
  return `<section class="section" aria-labelledby="related-reading"><div class="section-heading"><h2 id="related-reading">Related reading</h2></div><div class="report-prose"><ul>${items.map(([href, label]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`).join("")}</ul></div></section>`;
}
function commercialBridge(path) {
  if (["/about", "/track-record"].includes(path)) return "";
  if (!commercialBridgePaths.has(path)) return "";
  return `<section class="section gcc-growth-bridge" aria-labelledby="gcc-growth-bridge"><div class="section-heading"><p class="eyebrow">GCC growth & transformation</p><h2 id="gcc-growth-bridge">How growth, transformation and operating models connect.</h2></div><div class="report-prose"><p>Across Saudi Arabia, the UAE and the wider GCC, the operating lens connects growth, turnaround, digital commerce, AI, marketplaces, fintech, enterprise technology and market entry to commercial economics, ownership and execution.</p><p><strong>Priority operating models:</strong> <a href="/markets/saudi-arabia">Saudi growth & market entry</a> · <a href="/markets/uae">UAE growth and transformation</a> · <a href="/use-cases/payments-embedded-finance-growth">payments and embedded finance</a> · <a href="/use-cases/retail-group-transformation">retail transformation</a> · <a href="/use-cases/enterprise-ai-transformation-practice">enterprise AI transformation</a>.</p><p>For the capability map and named operating record, see the <a href="/gcc-executive-profile">GCC operating profile</a> and <a href="/track-record">track record</a>.</p></div><div class="hero-actions"><a class="button" href="/gcc-growth-transformation">Explore GCC growth & transformation</a><a class="button button-secondary" href="/track-record">Review operating evidence</a></div></section>`;
}
function advisoryConversion(page) {
  if (page.kind !== "advisory") return "";
  return `<section class="section" aria-labelledby="advisory-contact"><div class="section-heading"><p class="eyebrow">Operating perspective</p><h2 id="advisory-contact">From commercial question to operating model.</h2></div><div class="report-prose"><p>The strongest operating questions connect commercial economics, ownership, technology and execution. The public cases show how the value pool, evidence, decision rights and implementation gates can be made explicit.</p></div><div class="hero-actions"><a class="button" href="/use-cases">Explore use cases</a><a class="button button-secondary" href="/track-record">Review operating evidence</a></div></section>`;
}
function footer() {
  return `<footer class="site-footer"><div class="footer-inner"><div class="footer-top"><div class="footer-title">Muhammad Haris Aslam<br>Business building, growth &amp; transformation.</div><nav class="footer-links" aria-label="Explore"><p>Explore</p><a href="/gcc-growth-transformation">GCC Growth</a><a href="/markets/oman">Oman</a><a href="/markets/qatar">Qatar</a><a href="/markets/saudi-arabia">Saudi Growth</a><a href="/markets/uae">UAE Growth</a><a href="/gcc-executive-profile">Expertise</a><a href="/business-performance">Business Performance</a><a href="/family-business-turnaround">Family Business</a><a href="/track-record">Track Record</a><a href="/use-cases">Use Cases</a><a href="/ai-transformation">AI & Transformation</a><a href="/insights">Insights</a><a href="/expertise-index">Expertise Index</a></nav><nav class="footer-links" aria-label="Priority expertise"><p>Priority expertise</p><a href="/telco-digital-transformation-digital-commerce">Telco &amp; Digital Commerce</a><a href="/use-cases/retail-group-transformation">Retail transformation</a><a href="/use-cases/saudi-market-entry-distribution">Saudi market entry</a><a href="/use-cases/enterprise-ai-transformation-practice">Enterprise AI</a><a href="/use-cases/warehouse-working-capital-3pl">Working capital & logistics</a><a href="/use-cases/enterprise-software-marketplace">Enterprise marketplace</a><a href="/use-cases/leading-saudi-bank-commerce-ecosystem">Saudi banking ecosystem</a><a href="/use-cases/vocational-training-and-employer-platform">AI & workforce skills</a><a href="/use-cases/telco-commerce-loyalty-and-payments-ecosystem">Telco commerce & payments</a></nav><nav class="footer-links" aria-label="Connect"><p>Connect</p><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="tel:${site.phone}">Call ${site.phoneDisplay}</a><a href="${site.whatsapp}" rel="noopener">WhatsApp</a><a href="${site.linkedin}" rel="me noopener">LinkedIn</a><a href="mailto:${site.email}">${site.email}</a></nav></div><div class="footer-meta"><span>© ${new Date().getUTCFullYear()} ${site.name}</span><span>GCC operating experience</span></div></div></footer>`;
}
function render404() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | ${site.shortName}</title><meta name="robots" content="noindex,follow"><link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/positioning.css?v=${assetVersion}"><link rel="stylesheet" href="/assets/profile-navigation.css"><link rel="icon" href="/assets/favicon.png" type="image/png"></head><body>${header("")}<main id="main" class="not-found"><p class="error-code">404 · PAGE NOT FOUND</p><h1>Page not found</h1><p>Try the homepage, GCC growth perspective, track record or use cases.</p><p><a class="button" href="/">Return home</a></p></main>${footer()}</body></html>`;
}
function breadcrumbItems(path) {
  if (path === "/business-performance") return [["Home", "/"], ["Business Performance", path]];
  if (path === "/") return [["Home", "/"]];
  if (path === "/ai-commerce" || path === "/career-runway") {
    const page = allPages.find(item => item.path === path);
    return [["Home", "/"], ["Use Cases", "/use-cases"], [page.h1, path]];
  }
  if (path.startsWith("/ar/markets/") || ["/markets/oman","/markets/qatar"].includes(path)) {
    const current = allPages.find(item=>item.path===path);
    return [[current.lang === "ar" ? "الرئيسية" : "Home","/"],[current.h1,path]];
  }
  const parts = path.split("/").filter(Boolean); let acc = "";
  const hubLabels = { "/gcc-growth-transformation":"GCC Growth & Transformation", "/gcc-executive-profile":"Expertise", "/track-record":"Track Record", "/use-cases":"Use Cases", "/ai-transformation":"AI & Transformation", "/insights":"Insights", "/markets/uae":"UAE Growth & Transformation", "/markets/saudi-arabia":"Saudi Arabia Growth & Market Entry" };
  return [["Home","/"], ...parts.map(p => { acc += `/${p}`; const page = allPages.find(item => item.path === acc); return page ? [page.path === path ? page.h1 : hubLabels[page.path] || page.h1, acc] : null; }).filter(Boolean)];
}
function breadcrumbs(items) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${items.map(([name, href], i) => `<li>${i === items.length-1 ? `<span aria-current="page">${name}</span>` : `<a href="${href}">${name}</a>`}</li>`).join("")}</ol></nav>`;
}
function schemaGraph(page, url, crumbs) {
  const person = { "@type":"Person", "@id":`${site.origin}/#person`, name:site.name, url:`${site.origin}/about`, image:`${site.origin}/assets/haris-aslam.webp`, telephone:site.phone, sameAs:[site.linkedin], jobTitle:"Business builder and transformation leader", description:"Founder, former CEO and country leader with experience in business building, growth, P&L performance, digital commerce and enterprise transformation.", knowsAbout:["Telco digital transformation","Agentic commerce","Retail transformation","Marketplace operating models","Digital commerce","GCC growth","Family-business transformation","Venture building","Applied AI","Payments and logistics"] };
  const website = { "@type":"WebSite", "@id":`${site.origin}/#website`, url:`${site.origin}/`, name:site.name, publisher:{"@id":person["@id"]}, inLanguage:"en" };
  const webpage = { "@type":page.type === "Article" ? "WebPage" : page.type, "@id":`${url}#webpage`, url, name:page.title, description:page.description, isPartOf:{"@id":website["@id"]}, about:{"@id":person["@id"]}, inLanguage:page.lang || "en", breadcrumb:{"@id":`${url}#breadcrumb`} };
  if (page.type === "ProfilePage") webpage.mainEntity = {"@id":person["@id"]};
  const breadcrumb = { "@type":"BreadcrumbList", "@id":`${url}#breadcrumb`, itemListElement:crumbs.map(([name, href], index) => ({"@type":"ListItem",position:index+1,name,item:`${site.origin}${href === "/" ? "/" : href}`})) };
  if (page.owner) webpage.author = {"@id":person["@id"]};
  if (page.path === '/markets/uae') webpage.spatialCoverage = {"@type":"Country",name:"United Arab Emirates"};
  if (page.market) {
    webpage.spatialCoverage = {"@type":"Country",name:page.market==="oman"?"Oman":"Qatar"};
    webpage.author = {"@id":person["@id"]};
  }
  const graph = [person, website, webpage, breadcrumb];
  if (page.faq?.length) {
    const faq = { "@type":"FAQPage", "@id":`${url}#faq`, mainEntity:page.faq.map(item => ({"@type":"Question",name:item.question,acceptedAnswer:{"@type":"Answer",text:item.answer}})) };
    webpage.hasPart = [...(webpage.hasPart || []), {"@id":faq["@id"]}];
    graph.push(faq);
  }
  if (page.project) {
    const software = { "@type":"SoftwareApplication", "@id":`${url}#software`, name:page.project.name, description:page.project.description, url, creativeWorkStatus:page.project.status, creator:{"@id":person["@id"]} };
    webpage.mainEntity = {"@id":software["@id"]};
    graph.push(software);
  }
  if (page.type === "Article") {
    const article = { "@type":"Article", "@id":`${url}#article`, headline:page.h1, datePublished:page.datePublished, ...(modifiedDate(page) ? { dateModified: modifiedDate(page) } : {}), description:page.description, image:{"@type":"ImageObject",url:page.ogImage || `${site.origin}/assets/og-card.png`,width:1200,height:675}, author:{"@id":person["@id"]}, publisher:{"@id":person["@id"]}, mainEntityOfPage:{"@id":webpage["@id"]} };
    graph.push(article);
  }
  if (page.kind === "case" && !page.project) {
    const work = { "@type":"CreativeWork", "@id":`${url}#case`, name:page.h1, description:page.description, author:{"@id":person["@id"]}, mainEntityOfPage:{"@id":webpage["@id"]} };
    webpage.mainEntity = {"@id":work["@id"]};
    graph.push(work);
  }
  return { "@context":"https://schema.org", "@graph":graph };
}
function expertiseIndexBody(sourcePages) {
  const visible = sourcePages.filter(page => page.path !== "/privacy");
  const groups = [
    ["Priority authority pages", visible.filter(page => priorityIndexPaths.has(page.path))],
    ["GCC growth and market perspectives", visible.filter(page => ["/gcc-growth-transformation","/gcc-executive-profile","/markets/saudi-arabia","/markets/uae","/about","/contact"].includes(page.path))],
    ["Track record", visible.filter(page => page.path.startsWith("/track-record"))],
    ["AI and transformation", visible.filter(page => page.path === "/ai-transformation" || page.path === "/ai-commerce" || page.path === "/career-runway" || (page.path.startsWith("/use-cases/") && /ai-|enterprise-ai|automation|skills|vocational/i.test(page.path)))],
    ["Retail, commerce and marketplaces", visible.filter(page => page.path.startsWith("/use-cases/") && /retail|commerce|marketplace|gifting|seller|category|pricing|clearance|fragrance|chocolate|store|cvm|loyalty/i.test(page.path))],
    ["Fintech, banking and payments", visible.filter(page => page.path.startsWith("/use-cases/") && /bank|payment|fintech|remittance|card|loyalty|rent-as-a-utility/i.test(page.path))],
    ["Enterprise technology and operating models", visible.filter(page => page.path.startsWith("/use-cases/") && /enterprise|erp|software|app-studio|facilities|construction|oil-and-gas|staffing|technical-resource|partnership/i.test(page.path))],
    ["Logistics, fulfilment and working capital", visible.filter(page => page.path.startsWith("/use-cases/") && /warehouse|logistics|courier|last-mile|fulfilment|working-capital/i.test(page.path))],
    ["Market entry and ventures", visible.filter(page => page.path.startsWith("/use-cases/") && /market-entry|go-to-market|venture|saudi|qatar|oman|wedding|repair|heritage/i.test(page.path))],
    ["Insights", visible.filter(page => page.path.startsWith("/insights"))],
    ["All use cases", visible.filter(page => page.path === "/use-cases" || page.path.startsWith("/use-cases/"))]
  ];
  const seen = new Set();
  const rendered = groups.map(([heading, items]) => {
    const unique = [...new Map(items.map(item => [item.path, item])).values()]
      .filter(item => !seen.has(item.path));
    for (const item of unique) seen.add(item.path);
    if (!unique.length) return "";
    return `<section class="section"><div class="section-heading"><h2>${escapeHtml(heading)}</h2></div><div class="report-prose"><ul>${unique.map(item => `<li><a href="${item.path}"><strong>${escapeHtml(pageLabel(item))}</strong></a> - ${escapeHtml(item.description || item.intro || "")}</li>`).join("")}</ul></div></section>`;
  }).join("");
  return `<div class="hero-actions"><a class="button" href="/use-cases">Browse use cases</a><a class="button button-secondary" href="/insights">Read insights</a></div>${rendered}`;
}

function sitemap() {
  return sitemapXml(allPages);
}
function prioritySitemap() {
  const priorityPages = allPages.filter(page => priorityIndexPaths.has(page.path));
  return sitemapXml(priorityPages);
}
function modifiedDate(page) {
  if (["/", "/expertise-index", "/insights"].includes(page.path)) return gccDecisionGuides.map(guide => guide.dateModified || guide.datePublished).filter(Boolean).sort().at(-1);
  if (page.dateModified && page.dateModified > "2026-12-21") return page.dateModified;
  if (marketExamples[page.path] || page.path === "/expertise-index") return "2026-12-21";
  if (["/about", "/track-record", "/business-performance", "/insights/etisalat-eand-strategy-reset-2026", "/use-cases/telco-led-national-marketplace", "/use-cases/retail-group-transformation"].includes(page.path)) return "2026-12-21";
  // Never stamp every URL with the build date. Only record a known content edit.
  return page.dateModified || (relatedReadingFor(page.path).length ? searchUpdateDate : undefined);
}
function sitemapXml(sourcePages) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sourcePages.map(page => `  <url><loc>${site.origin}${page.path === "/" ? "/" : page.path}</loc>${modifiedDate(page) ? `<lastmod>${modifiedDate(page)}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`;
}
function llmsTxt() {
  const links = allPages.map(p => `- [${pageLabel(p)}](${site.origin}${p.path === "/" ? "/" : p.path}): ${p.description}`).join("\n");
  return `# ${site.name}\n\n> GCC operator, business builder and transformation leader across commerce, retail, marketplaces, enterprise technology and AI.\n\n## GCC Growth & Transformation\n\n- [GCC Growth & Transformation](${site.origin}${advisoryPage.path}): ${advisoryPage.description}\n- [UAE retail growth and working capital](${site.origin}${uaeMarketPage.path}): ${uaeMarketPage.description}\n- [Saudi Arabia Growth & Market Entry](${site.origin}${saudiMarketPage.path}): ${saudiMarketPage.description}\n\n## Public pages\n\n${links}\n`;
}
function pageLabel(page) { return page.path === "/" ? "Home" : page.title.split("|")[0].trim(); }
function safeJson(value) { return JSON.stringify(value).replaceAll("<", "\\u003c"); }
function escapeHtml(value) { return value.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;"); }

