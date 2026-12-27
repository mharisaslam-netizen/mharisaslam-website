(() => {
  if (window.top !== window.self || location.pathname !== '/api/enquiry') return;
  let receipt;
  try {
    const saved = sessionStorage.getItem('reader-receipt');
    sessionStorage.removeItem('reader-receipt');
    receipt = JSON.parse(saved);
  } catch { receipt = null; }
  const valid = value => value && Number.isFinite(value.time) && Date.now() >= value.time
      && Date.now()-value.time <= 90000 && ['family','retail'].includes(value.topic);
  // A refresh may redisplay the confirmation, never the measurement.
  const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  const entry = valid(receipt) ? receipt : reload && history.state?.readerConfirmation;
  if (!valid(entry)) return;
  document.title='Thank you | Haris Aslam';
  document.getElementById('sent-mark').hidden=false;
  document.querySelector('h1').textContent='Thank you for your question.';
  document.getElementById('receipt-note').textContent='Your message has been sent directly to Haris.';
  const back = document.getElementById('return-link');
  back.href = entry.topic === 'family' ? '/family-business-turnaround' : '/insights/gcc-omnichannel-retail-operating-model';
  back.querySelector('span').textContent = entry.topic === 'family' ? 'Back to the guide' : 'Back to the article';
  document.getElementById('home-link').hidden=false;
  const measurement = entry === receipt ? receipt.measurement : null;
  const state = {readerConfirmation:{topic:entry.topic,time:entry.time}};
  const url = new URL('/api/enquiry?receipt=1',location.origin);
  history.replaceState(state,'',url);
  if (!measurement || navigator.globalPrivacyControl === true || document.querySelector('input,textarea,form,[contenteditable]')
      || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(measurement.id)
      || typeof measurement.pixel !== 'string' || !/^[a-zA-Z0-9_-]{5,100}$/.test(measurement.pixel)) return;
  if (typeof measurement.oppref === 'string' && /^[A-Za-z0-9_=-]{8,2048}$/.test(measurement.oppref)) {
    url.searchParams.set('oppref',measurement.oppref);
    history.replaceState(state,'',url);
  }
  const q = function () { q.q.push(arguments); };
  q.q = [];
  window.oaiq = q;
  q('consent',false);
  q('init',{pixelId:measurement.pixel});
  q('consent',true);
  q('measure','lead_created',{type:'customer_action'},{event_id:measurement.id,opt_out:true});
  const sdk = document.createElement('script');
  sdk.async = true;
  sdk.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
  document.head.append(sdk);
})();
