(() => {
  const box = document.querySelector('.mc[data-market]');
  if (!box) return;
  const ar = document.documentElement.lang === 'ar';
  const oman = box.dataset.market === 'oman';
  const fields = [...box.querySelectorAll('input')];
  const outputs = [...box.querySelectorAll('bdi')];
  const result = box.querySelector('dl');
  const note = box.querySelector('.mc-output p');
  function parse(input) {
    const value = input.value.trim().replace(/[٠-٩]/g, c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
      .replace(/[۰-۹]/g, c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace('٫','.');
    const precision = input.dataset.step === '1' ? 0 : oman ? 3 : 2;
    if (!/^\d+(?:\.\d+)?$/.test(value) || (value.split('.')[1] || '').length > precision || +value > 1000000) return NaN;
    return Math.round(+value * 10 ** precision);
  }
  const number = (n, decimals=0) => n.toLocaleString('en-US',{maximumFractionDigits:decimals});
  const money = n => (oman?'OMR ':'QAR ') + number(n / (oman?1000:100), oman?3:2);
  function show(values, message) {
    result.hidden = !values;
    outputs.forEach((o,i)=>{o.textContent = values?.[i] || '';});
    note.textContent = message;
  }
  function update() {
    const values = fields.map(parse);
    fields.forEach((f,i)=>f.setAttribute('aria-invalid',String(!Number.isFinite(values[i]))));
    if (!values.every(Number.isFinite)) return show(null, ar?'أدخل أرقامًا صحيحة للكميات واستخدم الفاصلة العشرية للمبالغ.':'Check all six fields. Use whole units and nonnegative amounts without thousands separators.');
    if (oman) {
      const [stock,cost,regular,sale,before,after] = values;
      if (!stock || !before || before > stock || after > stock || regular <= cost || sale >= regular)
        return show(null,ar?'تحقق من الكميات والأسعار. يجب أن يتجاوز السعر الأصلي التكلفة والسعر المخفض، وألا تتجاوز المبيعات الكمية المتاحة.':'Enter positive stock and full-price sales. Sales cannot exceed stock. Full price must exceed both cost and the reduced price.');
      const gross = (regular-cost)*before;
      const needed = sale>cost ? Math.ceil(gross/(sale-cost)) : Infinity;
      const units = Number.isFinite(needed)?number(needed):(ar?'غير ممكن':'Not attainable');
      // Round the minimum price up to the next baisa. Zero sales cannot earn a positive gross profit.
      const floor = after ? money(cost + Math.ceil(gross/after)) : (ar?'غير ممكن':'Not attainable');
      show([money(sale*after-regular*before),money((sale-cost)*after-gross),units,money((stock-after)*cost),floor],
        needed > stock ? (ar?'بيع كامل المخزون بهذا السعر لن يحقق مجمل الربح الأصلي. قارن تكلفة نقل البضاعة إلى فرع آخر.':'Even selling every unit at this price would miss the original gross profit. Check the cost of a transfer first.')
        : after < needed ? (ar?'المبيعات المتوقعة أقل من الكمية المطلوبة للحفاظ على مجمل الربح.':'The expected sales volume falls short of the original gross profit.')
        : (ar?'تغطي المبيعات المتوقعة مجمل الربح الأصلي. راجع حجم الطلب الفعلي في الفروع.':'This volume preserves gross profit. Check it against actual branch demand.'));
    } else {
      const [basket,margin,other,courier,fee,target] = values;
      if (!basket || !margin || margin>10000) return show(null,ar?'أدخل قيمة طلب موجبة وهامشًا أكبر من صفر ولا يتجاوز 100٪.':'Use a positive basket and a gross margin above zero and up to 100%.');
      const fixed = other+courier, goal = Math.ceil((fixed+target)*10000/margin);
      const free = Math.round(basket*margin/10000)-fixed;
      // A courier quote must fit within this limit, rounded down to whole dirhams.
      const limit = Math.floor(basket*margin/10000)-other-target;
      const allowance = limit < 0 ? (ar?'غير ممكن حتى قبل التوصيل':'Target missed before delivery') : money(limit);
      show([money(goal),money(Math.ceil(fixed*10000/margin)),money(free+fee),money(free),allowance],
        basket >= goal ? (ar?'يحقق الطلب المساهمة المستهدفة مع التوصيل المجاني.':'The current order covers the target with free delivery.')
        : (ar?'قيمة الطلب أقل من الحد المطلوب. قارن الحد بقيم الطلبات الفعلية قبل تعديل العرض.':'The basket falls short. Check how many actual orders reach this threshold before changing delivery terms.'));
    }
  }
  box.addEventListener('input',update);
  box.querySelector('button').addEventListener('click',()=>{fields.forEach(f=>{f.value=f.defaultValue;});update();});
  update();
  box.hidden=false;
})();
