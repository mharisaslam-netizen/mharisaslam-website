// Worked examples remain readable without scripting. All calculations stay on the device.
const official = ["https://investor.sw.gov.qa/wps/portal/investors/services/service-details/ecp/%21ut/p/z0/04_Sj9CPykssy0xPLMnMz0vMAfIjo8ziDQJNLdxNvA38LQzdDAwCHZ39PJ1cDA0MLAz0vfSj8CsAmmBU5Ovsm64fVZBYkqGbmZeWrx-RmlygX5AdFQkAiddrOA%21%21/","https://investor.sw.gov.qa/wps/portal/investors/services/service-details/ecp/%21ut/p/z0/04_Sj9CPykssy0xPLMnMz0vMAfIjo8ziDQJNLdxNvA38LQzdDAwCHZ39PJ1cDA0MLAz0gxOL9L30o_ArAppiVOTr7JuuH1WQWJKhm5mXlq8fkZpcoF-Q7R4OAAaGoiQ%21/"];

export function merchantTool(market, ar = false) {
  const qatar = market === 'qatar';
  const t = (en, arabic) => ar ? arabic : en;
  const fields = qatar ? [
    [t('Annual licence fee (QAR)','رسم الرخصة السنوي (ر.ق)'),500],
    [t('Contribution before delivery (QAR)','المساهمة قبل التوصيل (ر.ق)'),22],
    [t('Delivery cost (QAR)','تكلفة التوصيل (ر.ق)'),25],
    [t('Delivery fee collected (QAR)','رسوم التوصيل التي يدفعها العميل (ر.ق)'),10]
  ] : [
    [t('Annual cost of goods sold (OMR)','تكلفة البضاعة المباعة سنويًا (ر.ع)'),365000],
    [t('Average stock at cost (OMR)','متوسط المخزون بالتكلفة (ر.ع)'),90000],
    [t('Target days of stock','أيام المخزون المستهدفة'),70]
  ];
  const labels = qatar ? [
    t('Contribution per order','مساهمة الطلب'),t('Orders to cover the fee','طلبات تغطي الرسم'),t('If delivery is free','عند التوصيل المجاني')
  ] : [
    t('Turns per year','مرات الدوران سنويًا'),t('Days of stock','أيام المخزون'),t('Stock above target','قيمة المخزون فوق المستهدف')
  ];
  const initial = qatar ? [t('QAR 7','7 ر.ق'),'72',t('Loss per order','خسارة في كل طلب')] : ['4.06','90',t('OMR 20,000','20,000 ر.ع')];
  const guide = qatar ? t(
    `<h2>How many orders cover a Qatar e-commerce licence?</h2>
    <p>Check the activity, active commercial registration and electronic channel requirements in <a href="${official[0]}">Qatar’s Single Window</a> before committing to a store. The listed annual fee for an eligible licence is QAR 500. Registration, other approvals and operating costs can add to it.</p>
    <p>Take an illustrative QAR 120 order in Doha. Deduct QAR 90 for goods and QAR 8 for other variable costs. The remaining QAR 22 falls to QAR 7 after a QAR 25 delivery if the customer pays QAR 10. It takes 72 completed orders to cover the licence alone. With free delivery each order loses QAR 3.</p>
    <p>Use your own average after payment fees, packing, acquisition and expected returns. Round the fee divided by positive contribution up to the next whole order. Compare <a href="/markets/qatar#calculator">delivery thresholds</a> before extending the same offer to Lusail.</p>`,
    `<h2>كم طلبًا يغطي رسوم ترخيص متجر إلكتروني في قطر؟</h2>
    <p>تبلغ رسوم رخصة التجارة الإلكترونية للأنشطة المؤهلة 500 ريال قطري سنويًا. راجع شروط النشاط والسجل التجاري الساري ونطاق الموقع في <a href="${official[1]}">النافذة الواحدة</a>. وقد تُضاف تكاليف التسجيل والموافقات الأخرى.</p>
    <p>في المثال أعلاه، يتبقى من الطلب 22 ريالًا قبل التوصيل و7 ريالات بعده. نحتاج إلى 72 طلبًا مكتملًا لتغطية الرسم وحده. أما مع التوصيل المجاني فيخسر المتجر 3 ريالات في كل طلب ولو تضاعفت المبيعات.</p>
    <p>أدخل متوسط مساهمة الطلب بعد خصم تكلفة البضاعة والتغليف والدفع والتسويق والمرتجعات المتوقعة، وقبل التوصيل. اقسم الرسم على المساهمة الموجبة بعد التوصيل وقرّب الناتج إلى العدد الصحيح الأعلى.</p>`
  ) : t(
    `<h2>How much working capital is tied up in stock?</h2>
    <p>Calculate the inventory turnover ratio by dividing annual cost of goods sold by average inventory at cost. Divide 365 by that ratio for days of stock. Use monthly balances when buying is seasonal.</p>
    <p>For example, OMR 365,000 in annual cost of sales and OMR 90,000 in average stock imply 90 days of cover. A 70-day target puts OMR 20,000 up for review. It becomes cash only as goods sell, customers pay and replacement orders slow down.</p>
    <p>Compare Muscat and Sohar by item before transferring stock. In Salalah, check demand during khareef against the same season last year. A short sales peak can make an annual average misleading. In the <a href="/use-cases/retail-clearance-stock-profitability">Oman clearance pilot</a>, the test included store profit alongside cash recovered. <a href="/track-record/salman-miraq">Leading Salman Corporation in Oman</a>.</p>`,
    `<h2>كم من رأس المال العامل يبقى في المخزون؟</h2>
    <p>لحساب معدل دوران المخزون، اقسم تكلفة البضاعة المباعة خلال سنة على متوسط قيمة المخزون بالتكلفة. ثم اقسم 365 على معدل الدوران لمعرفة عدد أيام المخزون. استخدم الأرصدة الشهرية إذا كان الشراء موسميًا.</p>
    <p>مثلًا، إذا بلغت تكلفة المبيعات السنوية 365 ألف ريال عُماني ومتوسط المخزون 90 ألفًا، يكفي المخزون 90 يومًا. عند استهداف 70 يومًا، نراجع مشتريات بقيمة 20 ألف ريال. ويتوقف تحوّل هذا الفرق إلى سيولة على البيع والتحصيل وتوقيت إعادة الطلب.</p>
    <p>قارن مبيعات الصنف في مسقط وصحار قبل نقل البضاعة. وفي صلالة، قارن الطلب خلال الخريف بالموسم نفسه من العام السابق. ففي <a href="/use-cases/retail-clearance-stock-profitability" hreflang="en">تجربة تصريف المخزون في عُمان</a> شمل التقييم ربحية المتجر إلى جانب السيولة المحصّلة.</p>`
  );
  return `<section class="merchant-tool${ar||!qatar?' wrap group':''}" id="${qatar?'licence-cost':'inventory-turnover'}" data-tool="${market}" lang="${ar?'ar':'en'}">
    <div>${guide}</div>
    <fieldset><legend>${t('Calculate with your own figures','احسب بأرقام متجرك')}</legend>
    <div class="mt-inputs">${fields.map(([label,value],i)=>`<label>${label}<input type="number" dir="ltr" inputmode="decimal" step="${qatar?'0.01':'0.001'}" ${qatar&&i===1?'min="-1000000000000"':qatar?'min="0"':'min="0.001"'} max="1000000000000" value="${value}" required></label>`).join('')}</div>
    <dl aria-live="polite" aria-atomic="true">${labels.map((label,i)=>`<div><dt>${label}</dt><dd>${initial[i]}</dd></div>`).join('')}</dl>
    <button type="button">${t('Reset example','استعادة أرقام المثال')}</button>
    <a href="/contact?market=${market}">${qatar?t('Ask Haris about order economics','راسل الكاتب بشأن ربحية الطلب'):t('Ask Haris about stock planning','راسل الكاتب بشأن تخطيط المخزون')}</a>
    </fieldset></section>`;
}

