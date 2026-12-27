(() => {
  if (window.top !== window.self || location.pathname !== '/api/enquiry') return;
  let receipt;
  try {
    const saved = sessionStorage.getItem('reader-receipt');
    sessionStorage.removeItem('reader-receipt');
    receipt = JSON.parse(saved);
  } catch { return; }
  if (!receipt || !Number.isFinite(receipt.time) || Date.now() < receipt.time || Date.now()-receipt.time > 90000
      || !['family','retail'].includes(receipt.topic) || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(receipt.id)
      || typeof receipt.pixel !== 'string' || !/^[a-zA-Z0-9_-]{5,100}$/.test(receipt.pixel)) return;
  document.querySelector('h1').textContent='Thank you for your question.';
  document.getElementById('receipt-note').textContent='The mail server accepted your message for Haris. You can now return to your reading.';
  const back = document.getElementById('return-link');
  back.href = receipt.topic === 'family' ? '/family-business-turnaround' : '/insights/gcc-omnichannel-retail-operating-model';
  back.textContent = receipt.topic === 'family' ? 'Return to the family guide' : 'Return to the retail article';
  if (navigator.globalPrivacyControl === true || document.querySelector('input,textarea,form,[contenteditable]')) return;
  // Only preserve the original ad reference, never the form URL or its other parameters.
  const url = new URL('/api/enquiry?receipt=1',location.origin);
  if (typeof receipt.oppref === 'string' && /^[A-Za-z0-9_=-]{8,2048}$/.test(receipt.oppref)) {
    url.searchParams.set('oppref',receipt.oppref);
  }
  history.replaceState(null,'',url);
  const q = function () { q.q.push(arguments); };
  q.q = [];
  window.oaiq = q;
  q('consent',false);
  q('init',{pixelId:receipt.pixel});
  q('consent',true);
  q('measure','lead_created',{type:'customer_action'},{event_id:receipt.id,opt_out:true});
  const sdk = document.createElement('script');
  sdk.async = true;
  sdk.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
  document.head.append(sdk);
})();
