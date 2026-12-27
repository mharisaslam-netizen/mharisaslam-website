(() => {
  const section = document.getElementById('ask-haris');
  const form = document.getElementById('reader-form');
  if (!section || !form || !window.crypto?.randomUUID) return;
  const by = id => document.getElementById('reader-' + id);
  const status = section.querySelector('.reader-status');
  const button = form.querySelector('button');
  const consent = by('consent');
  const topic = section.dataset.topic;
  const tags = new URLSearchParams(location.search);
  const paid = tags.get('utm_source') === 'chatgpt' && tags.get('utm_medium') === 'paid'
    && tags.get('utm_campaign') === 'oman_business_decisions';
  let draft = false, sending = false, done = false, id = crypto.randomUUID(), pixel = null;

  function showConfirmation(fresh, optedIn) {
    if (fresh) {
      try { window.gtag?.('event', 'generate_lead', {form_id: 'reader_question', topic}); } catch {}
    }
    // The confirmation is independent of measurement. Never store the reader's fields.
    try {
      const receipt = {topic, time:Date.now()};
      if (fresh && optedIn && pixel && navigator.globalPrivacyControl !== true) {
        const ref = tags.get('oppref') || '';
        receipt.measurement = {id,pixel,oppref:/^[A-Za-z0-9_=-]{8,2048}$/.test(ref) ? ref : ''};
      }
      sessionStorage.setItem('reader-receipt',JSON.stringify(receipt));
      location.replace('/api/enquiry?receipt=1');
    } catch { /* The inline confirmation remains visible. */ }
  }

  form.addEventListener('input', e => {
    e.target.setCustomValidity('');
    if (e.target !== consent && !sending && !done) id = crypto.randomUUID();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (done || sending || form.hidden) return;
    const body = {topic, id, paid, fax: by('fax').value};
    if (draft) {
      const text = by('question').value.trim();
      if (!text || body.fax) return;
      const subject = topic === 'family' ? 'Family business question' : 'Retail operations question';
      const url = 'mailto:haris@mharisaslam.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      if (url.length > 1900) {
        status.textContent = 'Your question is too long for some email apps. Copy it and use the email address above.';
        by('question').select();
        return;
      }
      status.textContent = 'Please press Send in your email app. If it did not open, copy your question and email Haris directly.';
      try { window.gtag?.('event','contact_email_click',{contact_method:'email',page_path:location.pathname,link_context:'reader_draft'}); } catch {}
      window.location.href = url;
      return;
    }
    for (const key of ['name','email','question']) {
      const field = by(key);
      body[key] = field.value.trim();
      if (body[key].length < (key === 'question' ? 10 : 1)) {
        field.setCustomValidity(key === 'question' ? 'Please enter at least 10 characters.' : 'Please fill in this field.');
      }
    }
    if (!form.reportValidity()) return;
    sending = true;
    for (const field of form.elements) field.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = '';
    delete status.dataset.error;
    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        credentials: 'omit', referrerPolicy:'origin', redirect:'error',
        body: JSON.stringify(body), signal: AbortSignal.timeout(24000)
      });
      const receipt = response.ok && await response.json();
      if (!receipt || receipt.accepted !== true || receipt.id !== id) throw new Error('Unconfirmed');
      done = true;
      form.hidden = true;
      status.textContent = 'Thank you for your question. Your message has been sent to Haris.';
      // Retries of an accepted message never count twice.
      const optedIn = consent.checked;
      form.reset();
      showConfirmation(receipt.fresh === true, optedIn);
    } catch {
      status.dataset.error = 'true';
      status.textContent = 'We could not confirm delivery. Your question is still here. Try again or use the email link.';
      for (const field of form.elements) field.disabled = false;
      button.textContent = 'Try again';
      sending = false;
    }
    status.focus();
  });

  // Keep direct email available without JavaScript, during outages and on previews.
  function offerDraft() {
    draft = true;
    by('name').closest('.reader-pair').hidden = true;
    by('name').disabled = by('email').disabled = true;
    button.textContent = 'Open email draft';
    status.textContent = 'Your email app opens with your question. Review it and press Send there.';
    form.hidden = false;
  }
  fetch('/api/enquiry', {cache:'no-store', credentials:'omit', referrerPolicy:'origin',signal:AbortSignal.timeout(10000)})
    .then(response => response.ok ? response.json() : null)
    .then(config => {
      if (config?.ready !== true) return offerDraft();
      if (typeof config.receiptPixel === 'string' && config.receiptPixel.length && navigator.globalPrivacyControl !== true) {
        pixel = config.receiptPixel;
        consent.checked = false;
        consent.closest('label').hidden = false;
      }
      form.hidden = false;
      status.textContent = '';
    }).catch(offerDraft);
})();
