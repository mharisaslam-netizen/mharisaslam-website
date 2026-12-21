(() => {
  const select = document.querySelector('#topic');
  const draft = document.querySelector('#draft');
  const email = document.querySelector('.mail-row a').textContent;
  const market = new URLSearchParams(location.search).get('market');
  if (['oman','qatar','uae','uae-ai'].includes(market)) select.value = market;
  const update = () => {
    const subject = select.options[select.selectedIndex].textContent;
    draft.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject);
  };
  update();
  select.addEventListener('change', update);
  document.querySelector('#draft-controls').hidden = false;
  const copy = document.querySelector('#copy-email');
  const status = document.querySelector('.copy-state');
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        status.textContent = 'Address copied';
      } catch {
        status.textContent = 'Select the address above to copy it.';
      }
    });
  }
})();
