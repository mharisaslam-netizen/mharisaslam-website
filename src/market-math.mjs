import { localDecisions } from './local-decisions.mjs';
import { merchantTool } from './merchant-tools.mjs';
const scenarios = {
  oman: {
    title: ['How much cash will a markdown release?', 'كم سيولة يوفر خفض السعر؟'],
    hint: ['Compare sales over four weeks. Use Omani rials and whole units.', 'قارن المبيعات خلال أربعة أسابيع. أدخل الأسعار بالريال العُماني والكميات بأعداد صحيحة.'],
    inputs: [
      ['Stock on hand','عدد القطع المتاحة',50,1], ['Cost per unit','تكلفة القطعة',8,.001],
      ['Original price','السعر الأصلي',14,.001], ['Reduced price','السعر بعد التخفيض',10,.001],
      ['Sales at full price, units','المبيعات بالسعر الأصلي (قطعة)',20,1], ['Sales after discount, units','المبيعات بعد التخفيض (قطعة)',40,1]
    ],
    rows: [
      ['Change in cash receipts','التغيّر في المتحصلات النقدية'],
      ['Change in gross profit','التغيّر في مجمل الربح'],
      ['Units needed to match gross profit','عدد القطع اللازم للحفاظ على مجمل الربح'],
      ['Stock remaining at cost after markdown','تكلفة المخزون المتبقي بعد التخفيض'],
      ['Lowest price for the original gross profit at expected volume','أدنى سعر يحافظ على مجمل الربح عند بيع الكمية المتوقعة']
    ],
    method: [
      'Multiply the selling price by the units sold to find cash receipts. Subtract the cost of those units for gross profit. The example assumes immediate payment and excludes selling costs. Compare the same period in both scenarios.',
      'المتحصلات النقدية تساوي سعر البيع مضروبًا في عدد القطع المبيعة. ولحساب مجمل الربح نطرح تكلفة تلك القطع من المتحصلات. يفترض المثال سداد الثمن فورًا ويستبعد مصاريف البيع. قارن الخيارين على مدى الفترة نفسها.'
    ]
  },
  qatar: {
    title: ['How large should the basket be for free delivery?', 'ما الحد الأدنى لقيمة الطلب لتقديم توصيل مجاني؟'],
    hint: ['Enter amounts in Qatari riyals. Use gross margin as a percentage of sales.', 'أدخل المبالغ بالريال القطري، وهامش الربح الإجمالي كنسبة مئوية من المبيعات.'],
    inputs: [
      ['Basket value','قيمة الطلب',120,.01], ['Gross margin (%)','هامش الربح الإجمالي (%)',25,.01],
      ['Payment and packing','رسوم الدفع والتغليف',8,.01], ['Courier cost','تكلفة التوصيل',25,.01],
      ['Delivery fee charged','رسوم التوصيل على العميل',10,.01], ['Target contribution','هامش المساهمة المستهدف بالريال',7,.01]
    ],
    rows: [
      ['Basket for target contribution','قيمة الطلب لتحقيق المساهمة المستهدفة'],
      ['Break-even basket','قيمة الطلب عند نقطة التعادل'],
      ['Contribution with fee','المساهمة عند تحصيل رسوم التوصيل'],
      ['Contribution with free delivery','المساهمة عند تقديم توصيل مجاني'],
      ['Maximum courier cost for the target with free delivery','أقصى تكلفة توصيل تسمح بتحقيق المساهمة المستهدفة عند الشحن المجاني']
    ],
    method: [
      'Divide payment, packing and courier costs plus the target contribution by the gross margin as a decimal. This assumes constant costs per order and a constant margin. It excludes fixed costs, returns and customer acquisition. For retailers selling their own stock.',
      'اجمع رسوم الدفع والتغليف وتكلفة التوصيل والمساهمة المستهدفة، ثم اقسم المجموع على هامش الربح الإجمالي بصيغته العشرية. يفترض الحساب ثبات الهامش وتكاليف الطلب الواحد، ويستبعد التكاليف الثابتة والمرتجعات وتكلفة استقطاب العميل. يخص المثال متجرًا يبيع بضاعته مباشرة.'
    ]
  }
};

export function marketMath(key, ar = false) {
  const c = scenarios[key], i = ar ? 1 : 0;
  const question = key==='oman'
    ? ['Can a markdown preserve gross profit?', 'هل يمكن خفض السعر مع الحفاظ على مجمل الربح؟']
    : ['What if the shop needs QAR 7 per order?', 'ماذا لو أراد المتجر تحقيق مساهمة قدرها ٧ ريالات لكل طلب؟'];
  const example = key==='oman'
    ? ['At the starting prices, each discounted unit earns OMR 2. Matching OMR 120 of gross profit would take 60 sales. With only 50 units in stock, even selling them all leaves a gap of OMR 20. Check demand at another branch before marking down the whole batch.',
       'في المثال الأصلي، يبلغ مجمل الربح بعد التخفيض ريالين عُمانيين للقطعة. ولتحقيق مجمل ربح قدره ١٢٠ ريالًا، يجب بيع ٦٠ قطعة. المتاح ٥٠ قطعة فقط، لذا يبقى نقص قدره ٢٠ ريالًا حتى لو بيعت كلها. تحقّق من الطلب في الفروع الأخرى قبل تخفيض سعر الكمية بأكملها.']
    : ['In the starting example, QAR 132 covers costs before fixed overhead. To keep QAR 7 with free delivery, add that amount to QAR 33 of payment, packing and courier costs. Divide QAR 40 by the 25% product margin. The basket needs to reach QAR 160.',
       'في المثال الأصلي، تغطّي سلة بقيمة ١٣٢ ريالًا قطريًا التكاليف المتغيرة فقط. ولتحقيق مساهمة قدرها ٧ ريالات مع التوصيل المجاني، نضيفها إلى تكاليف الدفع والتغليف والتوصيل البالغة ٣٣ ريالًا. بقسمة ٤٠ ريالًا على هامش ربح إجمالي قدره ٢٥٪، نحصل على سلة بقيمة ١٦٠ ريالًا.'];
  const test = key === 'oman'
    ? [
        ['What price protects gross profit on 40 sales?', 'In this example, each of the 40 sales must earn OMR 3 to match the original OMR 120. Add the OMR 8 unit cost. The lowest price is OMR 11. At OMR 10, transferring ten units to a branch that can sell them for OMR 14 instead would recover OMR 40 before transfer costs, if total sales stay at 40.'],
        ['ما أقل سعر يحافظ على مجمل الربح عند بيع ٤٠ قطعة؟', 'في هذا المثال نُقسّم مجمل الربح الأصلي، وهو ١٢٠ ريالًا عُمانيًا، على ٤٠ قطعة. نحتاج إلى ربح ٣ ريالات للقطعة. بإضافة التكلفة البالغة ٨ ريالات يصبح الحد الأدنى للسعر ١١ ريالًا. وإذا باع فرع آخر ١٠ قطع بسعر ١٤ ريالًا بدلًا من ١٠ ريالات، يستعيد المتجر ٤٠ ريالًا قبل تكلفة النقل، بافتراض بيع ٤٠ قطعة إجمالًا.']
      ]
    : [
        ['How much can the shop pay a courier?', 'In this example a QAR 120 basket earns QAR 30 gross profit. Deduct QAR 8 for payment and packing and reserve QAR 7 for contribution. The shop can pay QAR 15 for free delivery. If the courier charges QAR 25, the shop needs a QAR 10 fee or a larger basket.'],
        ['كم يمكن للمتجر أن يدفع لشركة التوصيل؟', 'في هذا المثال يبلغ مجمل الربح ٣٠ ريالًا قطريًا لطلب قيمته ١٢٠ ريالًا. بعد خصم ٨ ريالات للدفع والتغليف وتخصيص ٧ ريالات للمساهمة، يتبقى ١٥ ريالًا للتوصيل المجاني. إذا بلغت التكلفة ٢٥ ريالًا، يحتاج المتجر إلى تحصيل ١٠ ريالات من العميل أو رفع قيمة الطلب.']
      ];
  const fields = c.inputs.map(row => `<label>${row[i]}<input type="text" dir="ltr" inputmode="${row[3] === 1 ? 'numeric' : 'decimal'}" data-step="${row[3]}" value="${row[2]}" autocomplete="off" maxlength="12"></label>`).join('');
  const rows = c.rows.map(row => `<div><dt>${row[i]}</dt><dd><bdi dir="ltr"></bdi></dd></div>`).join('');
  return `<section id="calculator" class="wrap mc" data-market="${key}" hidden>
  <div><h2>${c.title[i]}</h2><p>${c.hint[i]}</p><div class="mc-fields">${fields}</div>
  <button type="button">${ar?'استعادة أرقام المثال':'Reset example'}</button></div>
  <div class="mc-output" aria-live="polite" aria-atomic="true"><dl>${rows}</dl><p></p></div>
  <div class="mc-follow"><h3>${question[i]}</h3><p>${example[i]}</p>
    <h3>${test[i][0]}</h3><p>${test[i][1]}</p>
    <a href="/contact?market=${key}">${ar?(key==='oman'?'مراسلة الكاتب حول تسعير المخزون':'مراسلة الكاتب حول تكلفة التوصيل'):(key==='oman'?'Write to Haris about a stock decision':'Write to Haris about a delivery threshold')}</a></div>
  <details><summary>${ar?'طريقة الحساب والافتراضات':'How the calculation works'}</summary><p>${c.method[i]}</p></details></section>
  ${buyingNote(key, ar)}
  ${localDecisions(key, ar)}`;
}

export const arabicMarkets = {
  oman: {
    name: 'عُمان', city: 'مسقط',
    title: 'حاسبة معدل دوران المخزون وتصريف البضاعة الراكدة في عُمان',
    description: 'احسب معدل دوران المخزون وأيام التغطية وقيمة المخزون الزائد بالريال العُماني. قارن أثر خفض السعر ونقل البضاعة بين الفروع على السيولة والربح.',
    h1: 'كيف تحسب معدل دوران المخزون ومتى تخفّض السعر؟',
    intro: 'قد تبقى سلعة على الرف في مسقط بينما يطلبها العملاء في صحار. قبل تخفيض سعرها في جميع الفروع، أقارن حصيلة البيع بتكلفة نقلها إلى الفرع الذي يحتاج إليها.',
    question: 'كيف تزيد السيولة وينخفض الربح؟',
    answer: 'لنفترض أن المتجر اشترى 50 قطعة بتكلفة 8 ريالات عُمانية للقطعة. إذا باع 20 قطعة بسعر 14 ريالًا، يحصل على 280 ريالًا ويحقق مجمل ربح قدره 120 ريالًا. وإذا باع 40 قطعة بسعر 10 ريالات، يحصل على 400 ريال وينخفض مجمل الربح إلى 80 ريالًا.',
    decision: 'يضيف التخفيض 120 ريالًا إلى المتحصلات ويخفض مجمل الربح بمقدار 40 ريالًا. وللحفاظ على الربح الأصلي، يجب بيع 60 قطعة بالسعر المخفض، بينما المتاح 50 قطعة فقط.',
    faq: [
      ['متى يكون نقل المخزون بين الفروع أفضل؟','إذا كان الفرع الآخر يستطيع البيع بالسعر الأصلي، أقارن فرق الربح بتكلفة النقل والمناولة واحتمال بقاء بعض القطع من دون بيع.'],
      ['ما أول تقرير أراجعه؟','أبدأ بتكلفة المخزون حسب الصنف والفرع، ثم أراجع تاريخ آخر عملية بيع والكمية المطلوبة من المورد. قد يتزامن التخفيض مع وصول طلبية جديدة تزيد المخزون مرة أخرى.']
    ],
    links:[['/use-cases/retail-clearance-stock-profitability','تجربة تصريف المخزون وربحية المتجر'],['/use-cases/retail-group-transformation','خطة لتحسين أداء التجزئة خلال 90 يومًا']]
  },
  qatar: {
    name: 'قطر', city: 'الدوحة',
    title: 'ترخيص متجر إلكتروني في قطر وحساب تكلفة التوصيل',
    description: 'كم طلبًا يغطي رسوم رخصة التجارة الإلكترونية في قطر؟ احسب مساهمة الطلب والحد الأدنى للتوصيل المجاني بعد خصم التكاليف بالريال القطري.',
    h1: 'كم يكلّف ترخيص المتجر والتوصيل في قطر؟',
    intro: 'قد يحقق متجر في الدوحة ربحًا من بيع المنتج ثم يخسر عند توصيله. أبدأ بحساب المبلغ المتبقي من كل طلب بعد دفع تكاليف البضاعة والتغليف والدفع والتوصيل.',
    question: 'متى يتحول طلب بقيمة 120 ريالًا إلى خسارة؟',
    answer: 'لنفترض أن تكلفة البضاعة 90 ريالًا قطريًا، ورسوم الدفع والتغليف 8 ريالات، وتكلفة التوصيل 25 ريالًا. إذا دفع العميل 10 ريالات للتوصيل، يتبقى للمتجر 7 ريالات من الطلب قبل التكاليف الثابتة. وإذا أعفاه المتجر من الرسوم، يخسر 3 ريالات.',
    decision: 'عند هامش ربح إجمالي قدره 25٪ وتكاليف أخرى قدرها 33 ريالًا للطلب، تبلغ نقطة التعادل مع التوصيل المجاني 132 ريالًا. وللحفاظ على مساهمة قدرها 7 ريالات، يجب أن تبلغ قيمة الطلب 160 ريالًا.',
    faq: [
      ['هل أطبق حدًا واحدًا في جميع المناطق؟','أقارن تكلفة التوصيل ونسبة نجاح التسليم من المحاولة الأولى في كل منطقة. فإذا اختلفت التكلفة، أحسب نقطة التعادل لكل منطقة قبل اعتماد حد موحد.'],
      ['هل ينطبق الحساب على منصات البيع متعددة التجار؟','إذا كانت المنصة وسيطًا، أبدأ بالعمولة والرسوم التي تحتفظ بها، ثم أخصم ما تتحمله من تكاليف الدفع والتوصيل والمرتجعات.']
    ],
    links:[['/insights/qatar-ecommerce-licence-2026-merchant-economics','تكلفة تشغيل متجر إلكتروني في قطر'],['/insights/marketplace-economics-gmv-revenue-contribution-gcc','حساب ربحية الطلب في منصات التجارة الإلكترونية']]
  }
};
export function arabicBody(key) {
  const c = arabicMarkets[key], other = key === 'oman' ? 'qatar' : 'oman';
  return `<section class="scene"><img src="/assets/profile-${key}.webp" alt="" width="1672" height="941" fetchpriority="high"><div class="wrap"><a class="mc-lang" lang="en" href="/markets/${key}">English</a><p class="label">${c.city} · ${c.name}</p><h1>${c.h1}</h1><p>${c.intro}</p></div></section>
  <section class="wrap group split" id="worked-example"><div><p class="label">مثال توضيحي</p><h2>${c.question}</h2></div><div><p>${c.answer}</p><p class="mc-note">${c.decision}</p><a class="mc-read" href="#local-decisions">${key==="qatar"?"مقارنة تكلفة التوصيل حسب المنطقة":"حساب جدوى نقل المخزون بين الولايات"}</a></div></section>
  ${merchantTool(key,true)}
  ${marketMath(key,true)}
  <section class="wrap group split"><h2>أسئلة عملية</h2><div>${c.faq.map(([q,a])=>`<details class="mc-faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
  <section class="wash"><div class="wrap group split"><h2>قراءات بالإنجليزية</h2><div>${c.links.map(([u,l])=>`<a class="mc-read" href="${u}" hreflang="en">${l} ←</a>`).join('')}</div></div></section>
  <div class="wrap next"><a href="/contact?market=${key}">مراسلات حول المقال</a><a href="/ar/markets/${other}">المزيد عن ${arabicMarkets[other].name}</a></div>`;
}

// Keep the buying decision readable when calculators or scripts are unavailable.
const buyingNotes = {
  oman: [
    ['Can a lower purchase price tie up more cash?',
     'Consider a new order in Muscat. A supplier will cut the price from OMR 10 to OMR 9 if the shop buys 150 units instead of 100. Paying on delivery takes OMR 1,350 instead of OMR 1,000.',
     'If the supplier will deliver and invoice 100 now and 50 later at OMR 9, the first payment drops to OMR 900. That defers OMR 450. The shop still owes it if the second delivery is binding. Check the cancellation date against expected sales.',
     'See how purchasing decisions affect margin and inventory'],
    ['هل يستهلك السعر الأقل سيولة أكبر؟',
     'يعرض مورد في مسقط خفض سعر القطعة من ١٠ ريالات عُمانية إلى ٩ ريالات بشرط شراء ١٥٠ قطعة بدلًا من ١٠٠. عند السداد مقابل التسليم ترتفع الدفعة من ١٬٠٠٠ إلى ١٬٣٥٠ ريالًا.',
     'إذا وافق المورد على تسليم ١٠٠ قطعة الآن و٥٠ لاحقًا بالسعر المنخفض، مع إصدار فاتورة لكل دفعة، يدفع المتجر ٩٠٠ ريال الآن. يتأجل دفع ٤٥٠ ريالًا وتبقى مستحقة إذا كان الطلب الثاني ملزمًا. راجع مهلة الإلغاء وتوقعات البيع.',
     'أثر الشراء على الربح والمخزون بالإنجليزية']
  ],
  qatar: [
    ['What can a Qatar retailer pay for the goods and still deliver free?',
     'On the illustrative QAR 120 basket, payment, packing and delivery cost QAR 33. That leaves QAR 87 for the goods at break-even. At the original QAR 90 cost, the shop loses QAR 3 on every order before overhead.',
     'To keep QAR 7 per order, the buyer would need a cost of QAR 80 or less. Compare that QAR 10 reduction with a lower courier rate or a larger basket. If a supplier requires a bigger order, check the cash tied up in unsold units first.',
     'Check a supplier’s minimum order against available cash'],
    ['كم يمكن أن يدفع المتجر ثمنًا للبضاعة مع التوصيل المجاني في قطر؟',
     'في المثال التوضيحي تبلغ قيمة الطلب ١٢٠ ريالًا قطريًا، وتكلفة الدفع والتغليف والتوصيل ٣٣ ريالًا. يتبقى ٨٧ ريالًا للبضاعة عند نقطة التعادل. إذا بلغت تكلفتها ٩٠ ريالًا يخسر المتجر ٣ ريالات لكل طلب قبل المصاريف الثابتة.',
     'للاحتفاظ بمساهمة قدرها ٧ ريالات لكل طلب، يجب ألا تتجاوز تكلفة البضاعة ٨٠ ريالًا. قارن خفض تكلفة الشراء بعشرة ريالات مع تخفيض أجرة التوصيل أو رفع قيمة الطلب. إذا اشترط المورد زيادة الكمية، احسب السيولة التي سيحتجزها المخزون الإضافي.',
     'مقارنة الحد الأدنى للشراء بالسيولة المتاحة بالإنجليزية']
  ]
};

function buyingNote(key, ar) {
  const [title, offer, decision, link] = buyingNotes[key][ar ? 1 : 0];
  return `<section class="wrap group split" id="cost-of-goods"><h2>${title}</h2>
    <div><p>${offer}</p><p>${decision}</p>
    <a class="mc-read" href="/use-cases/retail-group-transformation#procurement" hreflang="en">${link}</a></div></section>`;
}
