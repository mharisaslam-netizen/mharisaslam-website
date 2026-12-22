(() => {
  const root = document.getElementById('service-test');
  if (!root) return;
  const el = name => root.querySelector('#sp-' + name);
  const fields = ['volume', 'before', 'resolved', 'after', 'success'].map(el);
  // Accept Arabic and Persian digits without guessing at ambiguous thousands separators.
  const read = field => {
    const text = field.value.trim().replace(/[٠-٩]/g, ch => '٠١٢٣٤٥٦٧٨٩'.indexOf(ch))
      .replace(/[۰-۹]/g, ch => '۰۱۲۳۴۵۶۷۸۹'.indexOf(ch)).replace('٫', '.');
    const whole = field.inputMode === 'numeric';
    if (!(whole ? /^\d+$/ : /^\d+(?:\.\d{1,3})?$/).test(text)) return NaN;
    const value = Number(text);
    return value > 0 && value <= (whole ? 10000000 : 1000000000) ? value : NaN;
  };
  const count = n => n.toLocaleString('en-US');
  const unit = n => {
    const currency = el('unit').value;
    const places = currency === 'OMR' ? 3 : 2;
    if (n > 0 && n < 10 ** -places) return currency + ' <' + (10 ** -places).toFixed(places);
    return currency + ' ' + n.toLocaleString('en-US', {minimumFractionDigits: places, maximumFractionDigits: places});
  };
  // Integer thousandths avoid rounding an exact break-even case up by one.
  const minCount = (cost, resolved, pilotCost) => {
    const before = BigInt(Math.round(cost * 1000));
    const after = BigInt(Math.round(pilotCost * 1000));
    return Number((after * BigInt(resolved) + before - 1n) / before);
  };
  const update = () => {
    const [volume, cost, resolved, pilotCost, done] = fields.map(read);
    const good = fields.map(field => {
      const value = read(field);
      const valid = Number.isFinite(value) && (field.inputMode !== 'numeric' || value <= volume);
      field.setAttribute('aria-invalid', String(!valid));
      return valid;
    });
    const valid = good.every(Boolean);
    el('error').hidden = valid;
    el('values').hidden = !valid;
    el('match').disabled = !valid;
    if (!valid) return;
    const ar = root.dir === 'rtl';
    const perCase = cost / resolved;
    const newRate = pilotCost / done;
    const delta = (newRate / perCase - 1) * 100;
    const min = minCount(cost, resolved, pilotCost);
    el('match').disabled = min > volume;
    const magnitude = (Math.abs(delta) < 0.05 ? '<0.1' : Math.abs(delta).toFixed(1)) + '%';
    el('change').textContent = Math.abs(delta) < 1e-9
      ? (ar ? 'التكلفة نفسها' : 'Same cost')
      : ar ? (delta > 0 ? 'زيادة بنسبة ' : 'انخفاض بنسبة ') + magnitude
           : magnitude + (delta > 0 ? ' higher' : ' lower');
    el('current').textContent = unit(perCase);
    el('pilot').textContent = unit(newRate);
    const gap = min - done;
    el('goal').textContent = min > volume
      ? ar ? 'حتى حل جميع الطلبات لا يكفي لمعادلة التكلفة الحالية بهذا الإنفاق.' : 'Even resolving every request would exceed the current unit cost at this spend.'
      : ar ? 'الحد الأدنى لمعادلة التكلفة الحالية أو تحسينها هو ' + count(min) + ' حالة.' +
        (gap > 0 ? ' يلزم حل ' + count(gap) + ' حالة إضافية.' : ' بلغت التجربة الحد المطلوب.')
      : 'At ' + unit(pilotCost) + ' the pilot needs ' + count(min) + ' lasting resolutions to match or beat the current cost.' +
        (gap > 0 ? ' It falls short by ' + count(gap) + '.' : ' It meets this threshold.');
    el('limit').textContent = ar
      ? 'عند حل ' + count(done) + ' حالة، يبلغ سقف الإنفاق ' + unit(perCase * done) + '.'
      : 'At ' + count(done) + ' lasting resolutions the spending limit is ' + unit(perCase * done) + '.';
  };
  const language = arabic => {
    root.lang = arabic ? 'ar' : 'en';
    root.dir = arabic ? 'rtl' : 'ltr';
    update();
  };
  document.querySelector('[data-pilot-ar]')?.addEventListener('click', () => language(true));
  document.querySelector('a[href="#service-test"]:not([data-pilot-ar])')?.addEventListener('click', () => language(false));
  root.addEventListener('input', update);
  el('unit').addEventListener('change', update);
  el('lang').addEventListener('click', () => {
    language(root.lang === 'en');
  });
  el('match').addEventListener('click', () => {
    const [, cost, resolved, pilotCost] = fields.map(read);
    el('success').value = minCount(cost, resolved, pilotCost);
    update();
  });
  for (const action of ['reset','strong']) el(action).addEventListener('click', () => {
    fields.forEach(field => { field.value = field.defaultValue; });
    if (action === 'strong') el('success').value = 900;
    else el('unit').value = 'AED';
    update();
  });
  update();
  el('controls').hidden = false;
  el('lang').hidden = false;
})();
