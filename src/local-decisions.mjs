import { qatarAreas, omanRegions } from './local-areas.mjs';

const decisions = {
  qatar: {
    label: ['Qatar · Delivery costs', 'قطر · تكلفة التوصيل'],
    heading: ['Should Doha and Lusail have the same free delivery threshold?', 'هل يناسب الدوحة ولوسيل الحدّ نفسه للتوصيل المجاني؟'],
    example: [
      'Imagine two courier bills of QAR 2,400 each. With 100 completed orders in Doha, delivery costs QAR 24 per order. With 80 in Lusail, it costs QAR 30. At a 25% gross margin, the second route needs QAR 24 more in the basket to earn the same contribution, all else equal.',
      'لنفترض أن فاتورة التوصيل لكل مسار تبلغ ٢٬٤٠٠ ريال قطري. إذا اكتمل ١٠٠ طلب في الدوحة بلغت تكلفة الطلب ٢٤ ريالًا، وإذا اكتمل ٨٠ طلبًا في لوسيل بلغت ٣٠ ريالًا. عند هامش ربح إجمالي ٢٥٪، نحتاج إلى زيادة قيمة السلة ٢٤ ريالًا في المسار الثاني لتحقيق المساهمة نفسها مع ثبات باقي التكاليف.'
    ],
    method: [
      'Divide the entire route bill, including failed attempts and repeat trips, by completed orders for the same dates. Use the result as the courier cost in the basket calculator. Before raising the minimum, check how many baskets would fall below it.',
      'اقسم فاتورة المسار كاملة، بما فيها المحاولات الفاشلة وإعادة التوصيل، على عدد الطلبات المكتملة في الفترة نفسها. أدخل الناتج في خانة تكلفة التوصيل في حاسبة السلة. قبل رفع الحد الأدنى، احسب عدد الطلبات التي ستفقد ميزة التوصيل المجاني.'
    ],
    prompts: [
      ['Doha and Al Daayen', 'For West Bay, The Pearl and Lusail, separate time waiting for handover from driving time. A different delivery slot may cost less than a higher minimum.', 'الدوحة والظعاين', 'في الخليج الغربي واللؤلؤة ولوسيل، افصل وقت انتظار تسليم الطلب عن وقت القيادة. قد يكون تغيير الموعد أقل كلفة من رفع الحد الأدنى.'],
      ['Al Rayyan and Umm Salal', 'Compare orders per trip at the same promised delivery speed. A consolidated route only helps if it still meets that promise.', 'الريان وأم صلال', 'قارن عدد الطلبات في الرحلة الواحدة عند الالتزام بمدة التوصيل نفسها. لا تجمع الطلبات إذا كان ذلك سيؤخر تسليمها.'],
      ['Al Wakrah and Al Shahaniya', 'Compare dispatch from the nearest stocked branch with dispatch from the warehouse. Include the extra picking time at the shop.', 'الوكرة والشحانية', 'قارن الإرسال من أقرب فرع تتوفر فيه البضاعة بالإرسال من المستودع، وأضف تكلفة وقت تجهيز الطلب في الفرع.'],
      ['Al Khor and Al Thakhira, and Al Shamal', 'Price a fixed delivery day against on-demand trips. Check how many customers would accept the longer wait before changing the offer.', 'الخور والذخيرة والشمال', 'قارن تكلفة تخصيص يوم محدد للتوصيل بتكلفة الرحلات عند الطلب. تحقّق من عدد العملاء المستعدين للانتظار قبل تغيير الخدمة.']
    ],
    fields: [
      ['Courier bill (QAR)', 'فاتورة التوصيل (ر.ق)', 2400, 2],
      ['Completed orders', 'الطلبات المكتملة', 80, 0]
    ],
    related: ['/insights/qatar-minimum-order-conversion-test', 'Test the effect on checkout conversion', 'اختبار أثر الحد الأدنى على إتمام الشراء']
  },
  oman: {
    label: ['Oman · Retail inventory management', 'عُمان · إدارة المخزون في فروع التجزئة'],
    heading: ['Transfer slow stock from Muscat to Sohar or mark it down?', 'هل ننقل البضاعة الراكدة من مسقط إلى صحار أم نخفّض سعرها؟'],
    example: [
      'Suppose ten units would sell in Muscat at OMR 10 each or in Sohar at OMR 14. The price difference gives you OMR 40 to spend moving them. If transport and handling cost OMR 25, transferring the stock leaves OMR 15 more. At OMR 40 the two options tie.',
      'لنفترض أن فرع مسقط يستطيع بيع عشر قطع بسعر ١٠ ريالات عُمانية للقطعة، وفرع صحار بسعر ١٤ ريالًا. يتيح فرق السعر إنفاق ٤٠ ريالًا على النقل والمناولة. إذا بلغت التكلفة ٢٥ ريالًا يكسب المتجر ١٥ ريالًا إضافيًا من النقل. وعند ٤٠ ريالًا يتساوى الخياران.'
    ],
    method: [
      'Multiply the price difference by the units both branches could sell in the same period, then deduct all transfer costs. Assume identical unit cost and payment timing. If Sohar would displace existing sales or collect later, compare weekly cash receipts before moving anything.',
      'اضرب فرق السعر في عدد القطع التي يمكن لأي من الفرعين بيعها خلال الفترة نفسها، ثم اطرح كامل تكاليف النقل. يفترض المثال ثبات تكلفة القطعة وموعد التحصيل. إذا كان البيع في صحار سيحلّ محل مبيعات قائمة أو يؤخر التحصيل، فقارن التدفقات النقدية الأسبوعية قبل النقل.'
    ],
    prompts: [
      ['Muscat to Sohar', 'Compare the cost of adding cartons to a scheduled run with a dedicated trip. Include loading and receiving at both ends.', 'من مسقط إلى صحار', 'قارن تكلفة إضافة الصناديق إلى رحلة مقررة بتكلفة تخصيص رحلة لها. احسب التحميل والاستلام في الفرعين.'],
      ['Seeb to Nizwa', 'Check the receiving store’s sales since its last replenishment. Exclude units it has already ordered unless that order can be reduced.', 'من السيب إلى نزوى', 'راجع مبيعات الفرع المستلم منذ آخر توريد. استبعد الكميات المطلوبة مسبقًا ما لم يكن بالإمكان تخفيض الطلبية.'],
      ['Salalah during Khareef', 'Deduct the cost of bringing unsold pieces back. Use the selling days left after arrival when estimating how many units can move.', 'صلالة في موسم الخريف', 'اخصم تكلفة إعادة القطع غير المبيعة. قدّر حجم المبيعات وفق عدد أيام الموسم المتبقية بعد وصول الشحنة.'],
      ['Duqm to Sur', 'Compare the collection date with the next supplier payment. A profitable move can still leave a week short of cash.', 'من الدقم إلى صور', 'قارن موعد التحصيل بموعد الدفعة التالية للمورّد. قد تكون عملية النقل مربحة ومع ذلك تترك عجزًا في السيولة خلال أحد الأسابيع.']
    ],
    fields: [
      ['Units sold either way', 'القطع المبيعة في كل خيار', 10, 0],
      ['Local price (OMR)', 'السعر المحلي (ر.ع)', 10, 3],
      ['Other branch price (OMR)', 'سعر الفرع الآخر (ر.ع)', 14, 3],
      ['Total transfer cost (OMR)', 'تكلفة النقل الكلية (ر.ع)', 25, 3]
    ],
    related: ['/insights/oman-retail-intercity-delivery-consolidation','Compare intercity dispatch schedules','مقارنة مواعيد الشحن بين المدن']
  }
};

function areas(qa, i) {
  const rows = qa
    ? qatarAreas.map(([en, ar, zones]) => [en, ar, 'Zone ' + zones.join(' / '), 'منطقة ' + zones.join(' / ')])
    : omanRegions.flatMap(([en, ar, towns]) => towns.map(town => [...town, en, ar]));
  if (qa) {
    for (const [en, ar] of [
      ['Doha','الدوحة'], ['Al Daayen','الظعاين'], ['Al Rayyan','الريان'], ['Umm Salal','أم صلال'],
      ['Al Wakrah','الوكرة'], ['Al Shahaniya','الشحانية'], ['Al Khor and Al Thakhira','الخور والذخيرة'], ['Al Shamal','الشمال']
    ]) rows.push([en, ar, 'Municipality', 'بلدية']);
    rows.push(['West Bay', 'الخليج الغربي', 'Check address', 'تحقّق من العنوان'],
      ['The Pearl', 'اللؤلؤة', 'Check address', 'تحقّق من العنوان']);
  }
  return rows.sort((a,b) => a[i].localeCompare(b[i], i ? 'ar' : 'en')).map(row =>
    `<option data-alt="${row[1-i]} ${row[3-i]}">${row[i]} · ${row[2+i]}</option>`).join('');
}

function sources(qa, ar) {
  if (!qa) return `<a href="https://api.ncsi.gov.om/uploads/pdfs/statistical_year_book_2026___issue_54_1777550341.pdf#page=8">${ar?'المركز الوطني للإحصاء والمعلومات · الكتاب الإحصائي السنوي ٢٠٢٦':'Oman NCSI · Statistical Year Book 2026'}</a>`;
  return `${ar?'أسماء مقتبسة بتصرّف من':'Names adapted from'} <a href="https://www.data.gov.qa/explore/dataset/population-area-and-population-density-per-square-kilometers-by-zone/">${ar?'المجلس الوطني للتخطيط · مناطق ٢٠١٩':'National Planning Council · 2019 zones'}</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) · <a href="https://www.mm.gov.qa/QatarMasterPlan/English/MSDP-Municipalities.aspx?panel=about">${ar?'البلديات':'Municipalities'}</a>`;
}

export function localDecisions(key, ar) {
  const i = ar ? 1 : 0, c = decisions[key], qa = key === 'qatar';
  const lookup = qa ? ['Area or zone number','اسم المنطقة أو رقمها'] : ['Wilayat or governorate','الولاية أو المحافظة'];
  const help = qa
    ? ['Historical zone reference. Confirm the current address and courier quote.','أرقام المناطق مرجع تاريخي. تحقّق من العنوان الحالي وعرض شركة التوصيل.']
    : ['Look up the destination, then use the actual quote for that route.','حدّد وجهة النقل ثم أدخل تكلفة الرحلة وفق عرض الناقل.'];
  return `<section class="wrap ld" id="local-decisions" data-route="${key}">
    <div><p class="label">${c.label[i]}</p><h2>${c.heading[i]}</h2>
    <p><b>${ar?'مثال توضيحي.':'Illustrative example.'}</b> ${c.example[i]}</p>
    <p>${c.method[i]}</p>
    <details><summary>${ar?'ما الذي يختلف بين المسارات؟':'What changes by route?'}</summary>
    ${c.prompts.map(r=>`<h3>${r[i*2]}</h3><p>${r[1+i*2]}</p>`).join('')}</details>
    <a class="mc-read" href="${c.related[0]}" hreflang="en">${c.related[1+i]}${ar?' (بالإنجليزية)':''}</a>
    <a class="mc-read" href="/family-business-turnaround#cash-forecast" hreflang="en">${ar?'توقعات التدفق النقدي لمدة ١٣ أسبوعًا (بالإنجليزية)':'Check the 13-week cash flow forecast'}</a></div>
    <div class="ld-panel">
      <div class="ld-search" hidden><label for="area-filter">${lookup[i]}</label>
      <input id="area-filter" type="search" dir="auto" autocomplete="off" placeholder="${ar?'ابحث بالعربية أو الإنجليزية':'Search in English or Arabic'}" aria-controls="area-choice"></div>
      <label for="area-choice">${qa?(ar?'منطقة التوصيل':'Delivery area'):(ar?'وجهة المخزون':'Stock destination')}</label>
      <select id="area-choice"><option value="">${ar?'اختر من القائمة':'Choose a location'}</option>${areas(qa,i)}</select>
      <p class="ld-selection" role="status"></p><p class="ld-help">${help[i]} ${ar?'اختيار الموقع لا يغيّر الأرقام التوضيحية.':'Choosing a location keeps the illustrative figures.'}</p>
      <div class="ld-test" hidden>
      <div class="mc-fields">${c.fields.map(f=>`<label>${f[i]}<input type="text" dir="ltr" autocomplete="off" inputmode="${f[3]?'decimal':'numeric'}" maxlength="11" data-places="${f[3]}" value="${f[2]}"></label>`).join('')}</div>
      <div class="ld-out" aria-live="polite" aria-atomic="true"><span>${qa?(ar?'التكلفة لكل طلب مكتمل':'Cost per completed order'):(ar?'أثر النقل على الربح':'Change in profit from transfer')}</span><strong dir="auto"></strong></div>
      <div class="ld-actions"><button type="button">${ar?'استعادة المثال':'Reset example'}</button>
      <a href="#calculator">${qa?(ar?'حاسبة السلة':'Basket calculator'):(ar?'حاسبة التخفيض':'Markdown calculator')}</a></div></div>
      <p class="ld-help">${sources(qa, ar)}</p>
    </div></section>`;
}
