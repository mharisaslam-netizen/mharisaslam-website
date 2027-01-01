for (const tool of document.querySelectorAll('.merchant-tool')) {
  const ar = tool.lang === 'ar';
  const qa = tool.dataset.tool === 'qatar';
  const t = (en, arabic) => ar ? arabic : en;
  const inputs = [...tool.querySelectorAll('input')];
  const fields = [...tool.querySelectorAll('dd')];
  const format = value => value.toLocaleString('en', {maximumFractionDigits: 3});
  const money = n => ar ? format(n) + (qa ? ' ر.ق' : ' ر.ع') : (qa ? 'QAR ' : 'OMR ') + format(n);
  const orders = (fee, contribution) => {
    if (contribution < 0) return t('Loss per order','خسارة في كل طلب');
    if (!fee) return '0';
    if (!contribution) return t('No contribution','لا توجد مساهمة');
    return format(Math.ceil(fee / contribution));
  };
  function update() {
    const [a,b,c,d] = inputs.map(el => el.valueAsNumber);
    let values;
    if (inputs.some(el => !el.validity.valid) || (!qa && (!a || !b || !c))) {
      values = [t('Check inputs','راجع القيم'), '—', '—'];
    } else if (qa) {
      // Use integer dirhams so exact multiples do not round up an extra order.
      const [fee,margin,cost,collected] = [a,b,c,d].map(n => Math.round(n*100));
      const net = margin-cost+collected;
      values = [money(net/100), orders(fee, net), orders(fee, margin-cost)];
    } else {
      const turns = a/b;
      values = [turns.toFixed(2),format(365/turns),money(Math.max(0,b-a*c/365))];
    }
    fields.forEach((field,i) => { field.textContent = values[i]; });
  }
  tool.addEventListener('input',update);
  tool.querySelector('button').addEventListener('click',() => {
    inputs.forEach(el => {el.value=el.defaultValue;});
    update();
  });
  update();
}
