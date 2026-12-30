import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:4173";
const sitemap = await readFile(new URL("../dist/sitemap.xml", import.meta.url), "utf8");
const routes = [...sitemap.matchAll(/<loc>https:\/\/www\.mharisaslam\.com([^<]*)<\/loc>/g)].map(match => match[1] || "/");
const viewports = [
  { name: "phone-320", width: 320, height: 800 },
  { name: "phone-390", width: 390, height: 844 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1366", width: 1366, height: 768 }
];
const engines = { chromium, firefox, webkit };
const failures = [];
const passes = [];
await mkdir(new URL("../artifacts", import.meta.url), { recursive: true });

const slug = value => value.replace(/^\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";

async function inspect(page) {
  await page.waitForLoadState("load", { timeout: 3000 }).catch(() => {});
  return page.evaluate(() => {
    const root = document.documentElement;
    const main = document.querySelector("main");
    const hidden = [...document.querySelectorAll("main section, main article")].filter(element => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return rect.height > 40 && (element.innerText || "").trim().length > 80 &&
        (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0);
    }).map(element => ({ tag: element.tagName, className: element.className, opacity: getComputedStyle(element).opacity }));
    const brokenImages = [...document.images].filter(image => image.complete && image.naturalWidth === 0).map(image => image.currentSrc || image.src);
    return {
      title: document.title,
      mainTextLength: (main?.innerText || "").trim().length,
      clientWidth: root.clientWidth,
      scrollWidth: root.scrollWidth,
      hidden,
      brokenImages
    };
  });
}

async function runInteractions(page, viewport, engineName) {
  const issues = [];
  for (const route of ['/family-business-turnaround','/insights/gcc-omnichannel-retail-operating-model']) {
    let submits = 0;
    let sdk = 0;
    const {GET} = await import('../api/enquiry.js');
    const receiptRoute = '**/api/enquiry?receipt=1*';
    const receiptPage=async r=>{
      const doc=await GET(new Request(r.request().url()));
      await r.fulfill({status:doc.status,headers:Object.fromEntries(doc.headers),body:await doc.text()});
    };
    await page.route(receiptRoute,receiptPage);
    const mock = async r => {
      const req=r.request();
      if(req.method()==='GET') return r.fulfill({json:{ready:true,receiptPixel:'test_only'}});
      const body=req.postDataJSON();
      submits++;
      await r.fulfill({json:{accepted:submits>1, fresh:true, id:body.id}});
    };
    await page.route('**/api/enquiry',mock);
    await page.route('https://bzrcdn.openai.com/sdk/oaiq.min.js',r=>{
      sdk++;
      return r.fulfill({contentType:'application/javascript',body:''});
    });
    await page.goto(baseUrl+route+'?oppref=mock_ref_1&debug=unrelated#ask-haris');
    await page.evaluate(()=>{
      const gtag=window.gtag;
      window.gtag=(...args)=>{
        if(args[1]==='generate_lead') sessionStorage.setItem('test_ga',JSON.stringify(args));
        gtag?.(...args);
      };
      sessionStorage.removeItem('test_ga');
    });
    const form=page.locator('#reader-form');
    await form.waitFor({state:'visible',timeout:5000});
    if (await form.evaluate(el=>el.scrollWidth>el.clientWidth+2)) issues.push(route+' form overflow');
    const opt=page.locator('#reader-consent');
    if(await opt.isChecked()) issues.push(route+' nonoptional tracking');
    if(route.includes('family')) await opt.check();
    await page.locator('#reader-name').fill('Synthetic reader');
    await page.locator('#reader-email').fill('reader@example.org');
    await page.locator('#reader-question').fill('A synthetic question for the isolated test');
    await form.locator('button').click();
    await page.locator('.reader-status[data-error]').waitFor({timeout:4000});
    const signals=()=>page.evaluate(()=>({
      ga: (window.dataLayer||[]).filter(r=>r[1]==='generate_lead'),
      pixel: Array.from(window.oaiq?.q||[]).filter(r=>r[1]==='lead_created')
    }));
    const failed=await signals();
    if (failed.ga.length || failed.pixel.length || sdk) issues.push(route+' counted failed submit');
    await form.locator('button').click();
    const consented=route.includes('family');
    await page.getByRole('heading',{name:'Thank you for your question.',exact:true}).waitFor({timeout:6000});
    await page.waitForLoadState('load');
    if(await page.locator('input,form,textarea').count() || page.url().includes('oppref=mock_ref_1')!==consented || page.url().includes('unrelated')) issues.push(route+' data isolation');
    if(!await page.locator('#sent-mark').isVisible() || await page.locator('#return-link').getAttribute('href')!==route ||
       await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1 || sessionStorage.getItem('reader-receipt')!==null)) issues.push(route+' thank you page');
    const ok=await signals();
    const ga=await page.evaluate(()=>sessionStorage.getItem('test_ga'));
    if(submits!==2 || !ga || ok.pixel.length!==(consented?1:0) || /reader@example.org|Synthetic reader|synthetic question/.test(JSON.stringify({ok,ga}))) issues.push(route+' event gate');
    await page.reload();
    if(sdk!==(consented?1:0) || (await signals()).pixel.length || page.url().includes('oppref') ||
      !await page.locator('#sent-mark').isVisible()) issues.push(route+' repeated receipt');
    await page.goto('about:blank');
    await page.goto(baseUrl+'/api/enquiry?receipt=1');
    if(await page.locator('#sent-mark').isVisible() || sdk!==(consented?1:0)) issues.push(route+' direct receipt');
    await page.unroute(receiptRoute,receiptPage);
    await page.unroute('**/api/enquiry',mock);
    await page.unroute('https://bzrcdn.openai.com/sdk/oaiq.min.js');
    await page.goto(baseUrl+route+'?draft=1#ask-haris');
    await page.getByRole('button',{name:'Open email draft'}).waitFor({timeout:5000});
    if (await opt.isVisible() || await page.locator('#reader-email').isVisible()) issues.push(route+' draft-only fields');
    await page.locator('#reader-question').fill('سؤال'.repeat(100));
    await form.locator('button').click();
    await page.getByText(/too long for some email apps/).waitFor({timeout:3000});
    const draftSignals=await signals();
    if (draftSignals.ga.length || draftSignals.pixel.length || submits!==2) issues.push(route+' counted draft');
  }
  const guideChecks = [
    ["qatar-minimum-order-conversion-test", "QAR 1,060.00"],
    ["qatar-retail-checkout-queue-staffing", "QAR 40.00"],
    ["oman-supplier-early-payment-discount-cash-floor", "OMR 143.342"],
    ["uae-ai-customer-service-arabic-english-release-test", "Arabic 87.0%"],
    ["saudi-retail-pos-cutover-reconciliation-test", "SAR 6,000.00"],
    ["retail-cogs-cost-vs-product-mix-qatar", "3,400 QAR"],
    ["qatar-grocery-substitution-or-refund", "QAR 60.00"],
    ["oman-retail-branch-closure-test", "8,400 OMR"],
    ["salalah-khareef-overflow-storage-cost", "OMR -360.000"],
    ["enterprise-ai-build-or-buy-uae", "15,600"],
    ["uae-retail-second-supplier-risk", "AED -1,800.00"],
    ["saudi-retail-procurement-branch-replenishment", "424 SAR"],
    ["jeddah-pop-up-permanent-store-test", "SAR -4,230.00"],
    ["family-business-delegation-approval-limits", "102 min"],
    ["gcc-payment-gateway-higher-fee-break-even", "SAR 1,100.00"]
  ];
  for (const [slug, defaultResult] of guideChecks) {
    await page.goto(baseUrl + "/insights/" + slug, { waitUntil: "load", timeout: 30000 });
    const calculator = page.locator("[data-calc25], [data-calc26], [data-calc27]");
    const result = calculator.locator(".value, output");
    const initial = await result.innerText();
    if (!initial.includes(defaultResult)) issues.push(slug + ": calculator default " + initial);
    const alternative = calculator.locator('button[data-mode="alt"],button[data-values]').last();
    await alternative.click();
    if ((await result.innerText()) === initial) issues.push(slug + ": alternative did not change result");
    await calculator.locator('button[data-mode="reset"],button[data-values]').first().click();
    if ((await result.innerText()) !== initial) issues.push(slug + ": reset did not restore result");
    if (await calculator.evaluate(el => el.scrollWidth > el.clientWidth + 2)) issues.push(slug + ": calculator overflows");
  }
  const caseChecks = [
    ["telco-led-national-marketplace", "+7 QAR", "−1 QAR"],
    ["retail-group-transformation", "+90 OMR", "−40 OMR"]
  ];
  for (const [caseSlug, initial, alternative] of caseChecks) {
    await page.goto(`${baseUrl}/use-cases/${caseSlug}`, { waitUntil: "domcontentloaded", timeout: 30000 });
    const model = page.locator("#case-model");
    const initialResult = model.locator(".ce-scenario-0 .ce-amount");
    const alternativeResult = model.locator(".ce-scenario-1 .ce-amount");
    if (!await initialResult.isVisible() || (await initialResult.innerText()).trim() !== initial) issues.push(`${caseSlug}: incorrect initial contribution`);

    const option = model.locator('label[for="ce-scenario-1"]');
    if (viewport.width < 768) await option.tap();
    else await option.click();
    if (!await alternativeResult.isVisible() || (await alternativeResult.innerText()).trim() !== alternative || await initialResult.isVisible()) {
      issues.push(`${caseSlug}: contribution did not change after selecting the alternative`);
    }

    await page.locator(".ce-disclosure summary").click();
    if (!await page.locator(".ce-detail-body").isVisible()) issues.push(`${caseSlug}: detailed method did not open`);
    const expanded = await inspect(page);
    if (expanded.scrollWidth > expanded.clientWidth + 2) issues.push(`${caseSlug}: expanded method overflows ${expanded.scrollWidth}/${expanded.clientWidth}`);

    await page.locator('.ce-actions a[href="#case-contact"]').click();
    const cta = page.locator("#case-contact .ce-button");
    if (!new URL(page.url()).hash.endsWith("case-contact") || await cta.getAttribute("href") !== "/contact") {
      issues.push(`${caseSlug}: contact action does not reach the contact link`);
    }
  }

  await page.goto(`${baseUrl}/insights/marketplace-economics-gmv-revenue-contribution-gcc`, { waitUntil: "load", timeout: 30000 });
  await page.getByLabel("Platform-funded incentive", { exact: true }).fill("16");
  if (await page.locator('[data-model-output="contribution"]').innerText() !== "0.00") issues.push("calculator did not update the zero-contribution scenario");
  if (!(await page.locator('[data-model-output="breakEvenOrders"]').innerText()).includes("No finite break-even")) issues.push("calculator reported break-even without positive contribution");
  await page.getByLabel("Completed orders per month", { exact: true }).fill("1.5");
  if (!await page.locator("[data-model-error]").isVisible() || await page.locator("[data-model-download]").isEnabled()) issues.push("calculator allowed invalid order counts");
  await page.getByLabel("Platform-funded incentive", { exact: true }).fill("6");
  await page.getByLabel("Completed orders per month", { exact: true }).fill("1000");
  if (await page.locator('[data-model-output="monthlyResult"]').innerText() !== "-10,000.00" || !await page.locator("[data-model-download]").isEnabled()) issues.push("calculator did not recover after input correction");

  await page.goto(`${baseUrl}/use-cases`, { waitUntil: "domcontentloaded", timeout: 30000 });
  const initialCount = Number(await page.locator("#case-count").innerText());
  await page.locator("#case-query").fill("inventory");
  const searched = Number(await page.locator("#case-count").innerText());
  if (searched < 1 || searched >= initialCount) issues.push("case search did not narrow results");
  await page.locator("#reset-filters").click();
  if (await page.locator("#case-query").inputValue()) issues.push("search not reset");
  const firstFilter = page.locator('#case-filters button[data-filter-value]:not([data-filter-value="All"])').first();
  await firstFilter.click();
  const filteredCount = Number(await page.locator("#case-count").innerText());
  if (initialCount !== 79 || filteredCount < 1 || filteredCount >= initialCount) issues.push(`use-case filter count ${initialCount} -> ${filteredCount}`);
  await page.locator("#reset-filters").click();
  if (Number(await page.locator("#case-count").innerText()) !== 79) issues.push("use-case reset did not restore 79 cases");

  await page.goto(`${baseUrl}/business-performance`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.locator("#tab-cash").click();
  if (await page.locator("#tab-cash").getAttribute("aria-selected") !== "true") issues.push("Business Performance cash tab not selected");
  if (!await page.locator("#panel-cash").isVisible()) issues.push("Business Performance cash panel not visible");

  for (const [market, original, alternate] of [["oman", "OMR 280", "OMR 400"], ["qatar", "+QAR 7", "−QAR 3"]]) {
    await page.goto(`${baseUrl}/markets/${market}`, { waitUntil: "domcontentloaded", timeout: 30000 });
    const reading = page.locator(".result:visible strong");
    if ((await reading.innerText()).trim() !== original) issues.push(market + ": initial example");
    await page.locator('label[for="choice1"]').click();
    if ((await reading.innerText()).trim() !== alternate) issues.push(market + ": switched example");
    await page.locator(".next a").first().click();
    await page.waitForSelector("#topic");
    if (await page.locator("#topic").inputValue() !== market) issues.push(market + ": lost subject");
    const address = new URL(await page.locator("#draft").getAttribute("href"));
    if (address.protocol !== "mailto:" || !address.searchParams.get("subject")?.toLowerCase().startsWith(market)) issues.push(market + ": email draft");
  }

  // Follow each case to its local example, including the Arabic links. Never open a mail app.
  const follow = async link => {
    if (viewport.width < 768) await link.tap({timeout:6000});
    else await link.click({timeout:6000});
  };
  for (const [source,market,locale] of [
    ["retail-group-transformation","oman",""], ["retail-group-transformation","oman","/ar"],
    ["telco-led-national-marketplace","qatar",""], ["telco-led-national-marketplace","qatar","/ar"],
    ["retail-group-transformation","uae",""]
  ]) {
    const path = locale + "/markets/" + market;
    const anchor = market === "uae" ? "#order-test" : "#calculator";
    await page.goto(baseUrl + "/use-cases/" + source);
    await follow(page.locator('.ce-note a[href="' + path + anchor + '"]'));
    await page.waitForURL(baseUrl + path + anchor, {timeout:10000});
    const box = page.locator(anchor);
    await box.waitFor({state:"visible",timeout:6000});
    const dims = await box.boundingBox();
    if (!dims || dims.y >= viewport.height || dims.y + dims.height <= 0) issues.push(path + ": calculator not in view after link");
    if (market === "uae") {
      await page.locator("#order-disc").press("End");
      if (!(await page.locator("#gain").innerText()).includes("12,800")) issues.push(path + ": discount change");
      await follow(page.locator("#order-reset"));
      if (!(await page.locator("#gain").innerText()).includes("3,200")) issues.push(path + ": order reset");
    } else {
      const first = box.locator(".mc-output bdi").first();
      const initial = market === "oman" ? "OMR 120" : "QAR 160";
      const changed = market === "oman" ? "OMR 20" : "QAR 132";
      const limit = box.locator(".mc-output bdi").last();
      if ((await limit.textContent()).trim() !== (market === "oman" ? "OMR 11" : "QAR 15")) issues.push(path + ": starting limit");
      const lastInput = box.locator("input").last();
      if ((await first.textContent()).trim() !== initial) issues.push(path + ": default amount");
      await lastInput.fill(market === "oman" ? (locale ? "٣٠" : "30") : (locale ? "٠" : "0"));
      if ((await limit.textContent()).trim() !== (market === "oman" ? "OMR 12" : "QAR 22")) issues.push(path + ": changed limit");
      if ((await first.textContent()).trim() !== changed) issues.push(path + ": edited amount");
      await follow(box.locator("button"));
      if ((await first.textContent()).trim() !== initial) issues.push(path + ": reset");
    }
    await follow(box.locator('a[href="/contact?market=' + market + '"]'));
    await page.waitForSelector("#topic",{timeout:6000});
    const draftURL = new URL(await page.locator("#draft").getAttribute("href"));
    if (await page.locator("#topic").inputValue() !== market || draftURL.protocol !== "mailto:" ||
        !draftURL.searchParams.get("subject")?.toLowerCase().startsWith(market)) issues.push(path + ": missing market on email draft");
  }
  // Tap the newly published region links. Do not send any correspondence.
  for (const [market,anchor] of [["oman","calculator"],["qatar","calculator"],["uae","order-test"]]) {
    await page.goto(baseUrl + "/gcc-growth-transformation");
    const href = "/markets/" + market + "#" + anchor;
    const card = page.locator('#growth-tests a[href="' + href + '"]');
    if (viewport.width < 600 && (await card.boundingBox())?.width < viewport.width * .70)
      issues.push(market + ": mobile comparison card too narrow");
    await follow(card);
    await page.waitForURL(baseUrl + href, {timeout:10000});
    if (!await page.locator("#" + anchor).isVisible()) issues.push(market + ": example unavailable");
    if (market === "uae") {
      const costs = page.locator("#order-cost");
      const net = page.locator("#net-gain");
      await costs.press("End");
      if (!(await net.innerText()).includes("11,800 behind")) issues.push("UAE extra costs");
      await follow(page.locator("#order-reset"));
      if (!(await net.innerText()).includes("1,200 ahead")) issues.push("UAE net reset");
    }
  }
  await page.goto(baseUrl + "/insights/gcc-omnichannel-retail-operating-model");
  await follow(page.locator('#platform-tests a[href="/ar/markets/qatar#calculator"]'));
  await page.waitForURL(baseUrl + "/ar/markets/qatar#calculator", { timeout:10000 });
  if (await page.locator("html").getAttribute("dir") !== "rtl") issues.push("Arabic retail link");
  for (const [route, anchor] of [
    ["/markets/oman", "cost-of-goods"], ["/markets/qatar", "cost-of-goods"],
    ["/ar/markets/oman", "cost-of-goods"], ["/ar/markets/qatar", "cost-of-goods"],
    ["/markets/uae", "supplier-rebates"], ["/use-cases/retail-group-transformation","procurement"]
  ]) {
    await page.goto(baseUrl + route + "#" + anchor);
    const section = page.locator("#" + anchor);
    await section.waitFor({state:"visible",timeout:6000});
    if (await section.evaluate(el => el.scrollWidth > el.clientWidth + 2)) issues.push("overflow " + route);
    if (engineName === "chromium" && [390,1366].includes(viewport.width)) {
      await section.screenshot({path:"artifacts/" + slug(route) + "-" + viewport.name + ".png"});
    }
    if (anchor === "cost-of-goods") {
      await follow(section.locator('a[href="/use-cases/retail-group-transformation#procurement"]'));
      await page.waitForURL(baseUrl + "/use-cases/retail-group-transformation#procurement", {timeout:6000});
    }
  }
  await page.goto(baseUrl + "/insights/etisalat-eand-strategy-reset-2026");
  const pilot = page.locator("#service-test");
  const checkFit = async locator => {
    const overflow = await locator.evaluate(node => {
      const bounds = node.getBoundingClientRect();
      return bounds.left < -1 || bounds.right > document.documentElement.clientWidth + 2 ||
        node.scrollWidth > node.clientWidth + 2 ||
        [...node.querySelectorAll('input,select,button')].some(control => {
          const r = control.getBoundingClientRect();
          return r.width > 0 && (r.height < 42 || r.left < bounds.left - 1 || r.right > bounds.right + 1);
        });
    });
    if (overflow) issues.push("pilot has a clipped or undersized control");
  };
  if (await page.locator("#sp-change").innerText() !== "2.9% higher" ||
      !(await page.locator("#sp-goal").innerText()).includes("720")) issues.push("pilot defaults");
  await checkFit(pilot);
  const capture = engineName === "chromium" && [390, 1366].includes(viewport.width);
  if (capture) await pilot.screenshot({path:"artifacts/pilot-en-" + viewport.name + ".png"});
  await follow(page.locator("[data-pilot-ar]"));
  if (await pilot.getAttribute("dir") !== "rtl") issues.push("Arabic calculator direction");
  await checkFit(pilot);
  if (capture) await pilot.screenshot({path:"artifacts/pilot-ar-" + viewport.name + ".png"});
  // RTL text reflows on tablet while fonts load. Settle layout before each real click.
  const pressPilot = async (selector, expected) => {
    const control = page.locator(selector);
    await control.evaluate(async node => {
      await document.fonts.ready;
      node.scrollIntoView({block:'center',behavior:'instant'});
    });
    await follow(control);
    await page.waitForFunction(expected, undefined, {timeout:4000});
  };
  await page.locator("#sp-success").fill("٧٠٠");
  await pressPilot('#sp-match', () => document.querySelector('#sp-success').value === '720');
  if (await page.locator("#sp-success").inputValue() !== "720") issues.push("pilot threshold");
  await pressPilot('#sp-lang', () => document.querySelector('#service-test').dir === 'ltr');
  if (await page.locator("#sp-change").innerText() !== "Same cost") issues.push("pilot language lost result");
  await page.locator("#sp-success").fill("1001");
  if (!await page.locator("#sp-error").isVisible() || await page.locator("#sp-match").isEnabled()) issues.push("invalid pilot");
  await follow(page.locator("#sp-strong"));
  await page.locator("#sp-unit").selectOption("OMR");
  if (await page.locator("#sp-pilot").innerText() !== "OMR 9.600") issues.push("pilot precision");
  await follow(page.locator("#sp-reset"));
  if (await page.locator("#sp-current").innerText() !== "AED 12.00") issues.push("pilot reset");
  console.log("Pilot interactions", engineName, viewport.name, "English and Arabic", issues.length);
  await follow(page.locator('#ai-evidence [lang="ar"] a[href="/contact?market=uae-ai"]'));
  await page.waitForSelector("#topic",{timeout:6000});
  const aiTarget = new URL(await page.locator("#draft").getAttribute("href"));
  if (aiTarget.protocol !== "mailto:" || !aiTarget.searchParams.get("subject")?.includes("AI in customer service"))
    issues.push("Arabic article lost email subject");

  await page.goto(baseUrl + "/use-cases/ai-last-mile-exception-manager");
  await follow(page.locator('.v3-case-nav a[href="#platforms"]'));
  if (await page.locator("#platforms tbody tr").count() !== 2 ||
      await page.locator('#platforms tbody a[href^="https://"]').count() !== 3) issues.push("Missing ETA comparisons or source links");
  await page.goto(`${baseUrl}/contact`, { waitUntil: "domcontentloaded", timeout: 30000 });
  for (const href of ["tel:+96898110669", "https://wa.me/96898110669", "mailto:haris@mharisaslam.com"]) {
    if (await page.locator(`a[href="${href}"]`).count() < 1) issues.push(`missing contact route ${href}`);
  }

  if (viewport.width <= 768) {
    const summary = page.locator(".mobile-nav summary");
    if (!await summary.isVisible()) issues.push("mobile navigation trigger is not visible");
    else {
      await summary.click();
      if (!await page.locator(".mobile-nav").evaluate(element => element.open)) issues.push("mobile navigation did not open");
      await summary.press("Shift+Tab");
      const focusContained = await page.locator(".mobile-panel").evaluate((panel) => panel.contains(document.activeElement));
      if (!focusContained) issues.push("mobile navigation focus did not wrap into the open panel");
      await page.keyboard.press("Escape");
      if (await page.locator(".mobile-nav").evaluate(element => element.open)) issues.push("Escape did not close mobile navigation");
      if (!await summary.evaluate(element => element === document.activeElement)) issues.push("mobile navigation trigger did not regain focus");
    }
  }

  // 30 December guide calculation and responsive interaction regression.
  for (const [slug, base, stress, i, boundaryInput, boundary] of [
    ["qatar-retail-promotion-incremental-margin","incremental QAR 500.00","-1,250.00",4,"300","incremental QAR 0.00"],
    ["qatar-supplier-invoice-price-mismatch-review","QAR 55.00","-400.00",1,"24","QAR 20.00"],
    ["oman-wholesale-minimum-order-quantity-test","OMR 55.000 net saving","-120.000",1,"155","OMR 2.500 net saving"],
    ["uae-ai-product-catalogue-extraction-review-cost","AED 690.00 net saving","-300.00",7,"24","AED -30.00 net saving"],
    ["saudi-retail-daily-refund-reconciliation-test","SAR 70.00","-250.00",3,"6","SAR -10.00"]
  ]) {
    await page.goto(baseUrl+"/insights/"+slug);
    const box=page.locator("[data-calc30]"), out=box.locator("output"), inputs=box.locator("input");
    const check=async (expected,mode)=>{if(!(await out.innerText()).includes(expected)) issues.push(slug+" "+mode+": "+await out.innerText());};
    await check(base,"default");
    await box.locator("button[data-mode=stress]").click(); await check(stress,"stress");
    await box.locator("button[data-mode=reset]").click(); await check(base,"reset");
    await inputs.nth(i).fill(boundaryInput); await check(boundary,"boundary");
    await inputs.nth(0).fill(""); await check("Enter valid figures","invalid");
    await box.locator("button[data-mode=reset]").click(); await check(base,"final reset");
    if(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+2)) issues.push(slug+" calculator overflow");
  }

  if (issues.length) failures.push({ engine: engineName, viewport: viewport.name, route: "interaction-regressions", issues });
}

await Promise.all(Object.entries(engines).map(async ([engineName, engine]) => {
  const browser = await engine.launch({ headless: true });
  try {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        hasTouch: viewport.width <= 768,
        isMobile: viewport.width < 768 && engineName !== "firefox"
      });
      // Keep automated page loads and link checks out of the site's analytics.
      await context.route(/^https?:\/\/([^.]+\.)*(googletagmanager|google-analytics)\.com\//, route =>
        route.fulfill({status:200, contentType:"application/javascript", body:""}));
      await context.route("**/api/enquiry", r => r.fulfill({json:{ready:false}}));
      let currentRoute = "";
      let pageErrors = [];
      let consoleErrors = [];
      let responseErrors = [];
      const freshPage = async () => {
        const tab = await context.newPage();
        tab.on("pageerror", error => pageErrors.push(String(error)));
        tab.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
        tab.on("response", response => {
          if (response.url().startsWith(baseUrl) && response.status() >= 400) responseErrors.push(`${response.status()} ${response.url()}`);
        });
        return tab;
      };
      let page = await freshPage();

      for (const route of routes) {
        currentRoute = route;
        pageErrors = [];
        consoleErrors = [];
        responseErrors = [];
        const issues = [];
        try {
          const navigate = () => page.goto(`${baseUrl}${route}`, { waitUntil: "domcontentloaded", timeout: 30000 });
          const response = await navigate().catch(async error => {
            // Recover once only from an internal WebKit navigation abort. Preserve
            // page errors, network failures and every assertion for this URL.
            if (engineName !== 'webkit' || !String(error).includes('WebKit encountered an internal error')) throw error;
            console.warn('Retrying internal WebKit navigation error in fresh tab',viewport.name,route);
            await page.close();
            page = await freshPage();
            return navigate();
          });
          if (!response || response.status() >= 400) issues.push(`navigation status ${response?.status() ?? "none"}`);
          const state = await inspect(page);
          if (!state.title) issues.push("missing document title");
          if (state.mainTextLength < 200) issues.push(`main content too short (${state.mainTextLength})`);
          if (state.scrollWidth > state.clientWidth + 2) issues.push(`document overflow ${state.scrollWidth}/${state.clientWidth}`);
          if (state.hidden.length) issues.push(`hidden substantive sections ${JSON.stringify(state.hidden.slice(0, 4))}`);
          if (state.brokenImages.length) issues.push(`broken images ${JSON.stringify(state.brokenImages.slice(0, 4))}`);
          if (pageErrors.length) issues.push(`page errors ${JSON.stringify(pageErrors.slice(0, 4))}`);
          if (consoleErrors.length) issues.push(`console errors ${JSON.stringify(consoleErrors.slice(0, 4))}`);
          if (responseErrors.length) issues.push(`resource errors ${JSON.stringify(responseErrors.slice(0, 4))}`);
        } catch (error) {
          issues.push(String(error));
        }
        if (issues.length) {
          failures.push({ engine: engineName, viewport: viewport.name, route, issues });
          if (failures.length <= 30) await page.screenshot({ path: `artifacts/${engineName}-${viewport.name}-${slug(route)}.png`, fullPage: true }).catch(() => {});
        } else passes.push({ engine: engineName, viewport: viewport.name, route });
      }

      await page.close();
      page = await freshPage();
      await runInteractions(page, viewport, engineName).catch(error => failures.push({ engine: engineName, viewport: viewport.name, route: "interaction-regressions", issues: [String(error)] }));
      await context.close();
    }
  } finally {
    await browser.close();
  }
}));

const report = {
  generatedAt: new Date().toISOString(),
  baseUrl,
  routeCount: routes.length,
  engines: Object.keys(engines),
  viewports,
  checks: passes.length + failures.length,
  passes: passes.length,
  failures
};
await writeFile(new URL("../artifacts/cross-browser-report.json", import.meta.url), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ routeCount: report.routeCount, checks: report.checks, passes: report.passes, failures: report.failures.length }, null, 2));
if (failures.length) { console.error(JSON.stringify(failures.slice(0,10))); process.exitCode = 1; }

