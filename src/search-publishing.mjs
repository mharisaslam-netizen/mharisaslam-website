import { servicePilot } from "./service-pilot.mjs";

// Reviewed editorial titles and reader paths. No search-performance data belongs here.
export const editorialTitles = {
  "/contact": "Contact Haris Aslam | GCC Commerce & Retail",
  "/insights": "GCC Commerce, Growth & Transformation Insights | Haris Aslam",
  "/insights/etisalat-eand-strategy-reset-2026": "Etisalat AI Strategy & Al-Futtaim | Pilot Cost Calculator",
  "/insights/gcc-omnichannel-retail-operating-model": "GCC Omnichannel Retail Platforms | 3 Tests Before Buying",
  "/track-record/salman-miraq": "Salman & Miraq: Retail Operating Experience | Haris Aslam",
  "/use-cases/retail-clearance-stock-profitability": "Retail Clearance, Stock & Profitability | Haris Aslam",
  "/use-cases/leading-saudi-bank-commerce-ecosystem": "Saudi Bank Commerce Ecosystem | Haris Aslam",
  "/use-cases/enterprise-ai-transformation-practice": "Enterprise AI Transformation Practice | Haris Aslam",
  "/insights/payments-financial-infrastructure-gcc-localization": "GCC Payments & Financial Infrastructure | Haris Aslam",
  "/insights/openai-agents-api-ecommerce-pilot": "OpenAI Agents API: Ecommerce Pilot | Haris Aslam",
  "/use-cases/payments-embedded-finance-growth": "Payments & Embedded Finance Growth | Haris Aslam",
  "/insights/warehouse-capacity-as-a-3pl-business": "Warehouse Capacity & 3PL Economics | Haris Aslam"
};

export const operatingTopics = [
  {
    id: "marketplace-commerce",
    heading: "Marketplace and telco commerce",
    intro: "Start with the launch model, test completed-order economics, then review seller readiness and operating experience.",
    links: [
      ["/use-cases/telco-led-national-marketplace", "Telco marketplace launch playbook"],
      ["/insights/marketplace-economics-gmv-revenue-contribution-gcc", "Marketplace economics and contribution calculator"],
      ["/track-record/roumaan", "Roumaan founder and operating record"],
      ["/insights/seller-onboarding-economics", "Seller onboarding economics"],
      ["/use-cases/ai-marketplace-trust-quality-layer", "Seller trust and quality controls"]
    ]
  },
  {
    id: "retail-working-capital",
    heading: "Retail turnaround and working capital",
    intro: "Connect store and category performance to inventory decisions, supplier commitments and realized cash.",
    links: [
      ["/business-performance", "Retail performance and working capital"],
      ["/family-business-turnaround", "Family business turnaround and succession"],
      ["/use-cases/retail-group-transformation", "Retail recovery operating framework"],
      ["/insights/margin-to-cash-retail-turnaround", "The margin-to-cash bridge"],
      ["/use-cases/ai-working-capital-inventory-agent", "AI inventory and working-capital workflow"],
      ["/use-cases/warehouse-working-capital-3pl", "Warehouse and 3PL operating choices"]
    ]
  },
  {
    id: "gcc-growth-entry",
    heading: "GCC growth and market entry",
    intro: "Assess the market, route to customer, landed economics and operating capacity before committing to expansion.",
    links: [
      ["/gcc-growth-transformation", "GCC growth and transformation perspective"],
      ["/markets/saudi-arabia", "Saudi Arabia market-entry perspective"],
      ["/markets/uae", "UAE retail growth, buying and working capital"],
      ["/use-cases/saudi-market-entry-distribution", "Saudi distribution and ecommerce entry"],
      ["/use-cases/ai-market-entry-intelligence-engine", "Market-entry intelligence workflow"]
    ]
  }
];

const escape = value => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export const topicCollectionsHtml = () => `<section class="section operating-topics" aria-labelledby="operating-topics-heading"><div class="v3-shell"><div class="section-heading"><h2 id="operating-topics-heading">Explore by business problem</h2></div><div class="operating-topic-grid">${operatingTopics.map(topic => `<article><h3>${escape(topic.heading)}</h3><p>${escape(topic.intro)}</p><ul>${topic.links.map(([href, label]) => `<li><a href="${href}">${escape(label)}</a></li>`).join("")}</ul></article>`).join("")}</div></div></section>`;

function openWithDecision(page, section) {
  const anchor = '<article class="article-copy deep-article-copy">';
  if (!page.body.includes(anchor)) throw new Error('Missing article opening for ' + page.path);
  return page.body.replace(anchor, anchor + section);
}

export function applySearchPublishing(page) {
  let updated = editorialTitles[page.path] ? { ...page, title: editorialTitles[page.path], dateModified: "2026-11-17" } : page;
  if (["/use-cases", "/insights"].includes(page.path)) {
    const end = page.v3Body.indexOf("</section>");
    if (end < 0 || !page.v3Body.slice(0, end).includes("<h1")) throw new Error(`Collection hero missing: ${page.path}`);
    updated = { ...updated, dateModified: "2026-11-17", v3Body: page.v3Body.slice(0, end + 10) + topicCollectionsHtml() + page.v3Body.slice(end + 10) };
  }
  if (updated.path === "/insights/etisalat-eand-strategy-reset-2026") {
    updated = {...updated, dateModified:"2026-12-22",
      description:"What the Etisalat and Al-Futtaim AI plan covers, how to read two e& support metrics and a calculator to test the cost per resolved issue.",
      h1:"Etisalat’s AI strategy: what would prove it works at scale?",
      intro:"A service desk can spend 10% less and still pay more for each problem it solves. The new Al-Futtaim agreement raises a question for enterprise buyers. What should the first pilot measure?",
      body:openWithDecision(updated,`
        <section class="deep-insight-section" id="ai-evidence">
          <h2>What did Etisalat and Al-Futtaim agree?</h2>
          <p><time datetime="2026-12-22">22 December 2026</time> · On 21 December, <a href="https://www.wam.ae/en/article/c3v3kzw-etisalat-signs-strategic-partnership-transform" rel="noopener noreferrer">Emirates News Agency reported</a> that Etisalat and Al-Futtaim signed a memorandum of understanding covering agentic AI in IT service management and security operations. The five-year plan starts with the service desk and IT support. The announcement gives no measured savings or resolution rates from this deployment.</p>
          <p><a href="#service-test">Test the cost per resolved issue</a> · <a href="#service-test" lang="ar" dir="rtl" data-pilot-ar>احسب تكلفة حلّ المشكلة</a></p>
          <h2>Can Etisalat take enterprise AI from pilot to scale?</h2>
          <p>There is evidence of production use within the group. In its <a href="https://www.eand.com/content/dam/eand/assets/docs/annual-report/2025/eand-integrated-annualreporten.pdf#page=14" rel="noopener noreferrer">2025 integrated report, page 12</a>, e&amp; says AI resolved 85% of Careem support tickets end to end. At e&amp; money, it handled 88% of chats. The second figure leaves open how many customers needed further help.</p>
          <p>For a UAE enterprise choosing a partner, I would ask to see a comparable customer deployment. Out of every 100 requests, how many stayed resolved for seven days, how many needed an employee and what did each lasting resolution cost? The group figures alone cannot predict that outcome for a new customer.</p>
          <div lang="ar" dir="rtl" class="article-ar">
            <h3>ماذا تشمل مذكرة التفاهم بين اتصالات والفطيم؟</h3>
            <p>أعلنت الشركتان في ٢١ ديسمبر ٢٠٢٦ عن تعاون يمتد خمس سنوات لاستخدام الذكاء الاصطناعي في إدارة خدمات تقنية المعلومات والعمليات الأمنية، بدءًا بمكتب الدعم الفني. لم يعلن الطرفان عن وفورات محققة أو نسب حلّ الطلبات ضمن هذا التعاون.</p>
            <h3>هل انتقلت اتصالات من تجارب الذكاء الاصطناعي إلى التطبيق الفعلي؟</h3>
            <p>نعم، في بعض عمليات المجموعة. يذكر التقرير السنوي لعام ٢٠٢٥ أن الذكاء الاصطناعي حلّ ٨٥٪ من تذاكر الدعم في كريم بالكامل، بينما تعامل مع ٨٨٪ من المحادثات في <bdi dir="ltr">e&amp; money</bdi>. والفرق مهم. كم مشكلة حُلّت من دون أن يضطر العميل إلى التواصل مجدداً خلال أسبوع؟ هذا ما ينبغي التحقق منه في تجربة مماثلة قبل التوسّع.</p>
            <h3>كيف نقيس تكلفة حلّ المشكلة؟</h3>
            <p>مثال افتراضي لشركة في الإمارات. إذا أنفقت الشركة ٩٬٦٠٠ درهم لمعالجة ١٬٠٠٠ طلب، وحُلَّت ٨٠٠ حالة دون أن يضطر العميل للتواصل مجددًا بشأنها خلال سبعة أيام، فإن تكلفة الحالة المحلولة تبلغ ١٢ درهمًا. أما قسمة المبلغ على جميع الطلبات فتعطي ٩ دراهم و٦٠ فلسًا للطلب، وتشمل الحالات التي بقيت مفتوحة.</p>
            <p><a href="/contact?market=uae-ai">مراسلة الكاتب حول قياس جودة الخدمة</a></p>
          </div>
          <p>Consider a hypothetical UAE support team spending AED 9,600 on 1,000 requests. If 800 were resolved with no repeat contact about the same problem within seven days, each lasting resolution cost AED 12. Counting every request would give AED 9.60, including the unresolved ones.</p>
          <p>In an illustrative pilot, spend falls 10% to AED 8,640. If only 700 cases stay resolved, each costs AED 12.34, up 2.9%. The pilot needs at least 720 lasting resolutions to match the old unit cost. Neither company supplied these example figures.</p>
          ${servicePilot}
          <h3>What should the buyer check before expanding?</h3>
          <p>Try password resets and access changes separately. A reset may take seconds while a permission change may need two approvals. Compare the same mix of requests, count escalations and reopenings, and have the security owner review any action outside policy. A cheaper queue cannot justify an unauthorised change.</p>
          <p>For a retail example, compare the <a href="/markets/qatar#cost-of-goods">cost of a delivery promise in Qatar</a> with the <a href="/markets/uae#supplier-rebates">timing of supplier savings in the UAE</a>. Both decisions depend on when the business actually earns the benefit.</p>
          <p><a href="/contact?market=uae-ai">Correspondence about the service example</a></p>
          <p><a href="/use-cases/ai-customer-care-operating-model">How to check a customer service decision against the original order</a></p>
        </section>`) };
  }
  if (updated.path === "/insights/gcc-omnichannel-retail-operating-model") {
    updated = {...updated, dateModified:"2026-12-21",
      description:"Compare GCC retail software with three live demo tests. Check the last item in stock, a split delivery and a return to another branch before rollout.",
      h1:"How to choose an omnichannel retail platform in the GCC",
      intro:"Give each software vendor the same three transactions. Ask the store manager, the delivery team and finance to check the records before comparing licence fees.",
      body:openWithDecision(updated,`
        <section class="deep-insight-section" id="platform-tests">
          <h2>Three tests to run in a retail software demo</h2>
          <h3>1. Two shoppers want the last unit</h3>
          <p>Reserve the last item online, then try to sell it at the till in Muscat. Cancel the reservation. Both channels should show one available item again. Ask the vendor to show who released the stock and when.</p>
          <h3>2. A Doha order needs a second courier</h3>
          <p>Suppose a QAR 160 basket earns 25% gross margin. That leaves QAR 40. After QAR 8 for payment and packing and QAR 25 for delivery, the shop keeps QAR 7 before overhead. If a second dispatch adds QAR 12, the same sale loses QAR 5. Can the system show the loss before the order is split?</p>
          <p><a href="/markets/qatar#calculator">Test the free delivery threshold with your own courier costs</a></p>
          <p dir="rtl" lang="ar" class="article-ar"><a href="/ar/markets/qatar#calculator">احسب الحد الأدنى للطلب في قطر لتغطية التوصيل المجاني</a></p>
          <h3>3. A Dubai sale comes back in Sharjah</h3>
          <p>Return one item from a discounted online order to another branch. Trace its share of the discount, the refund and the stock movement. Compare the order record with the finance entry. A second scan of the return should leave both balances unchanged.</p>
          <p>Record each result as demonstrated, manual workaround or unresolved. If a test creates duplicate stock or a second refund, repeat it successfully before rollout. Include the staff time for every workaround in the software comparison.</p>
        </section>`) };
  }
  return updated;
}
