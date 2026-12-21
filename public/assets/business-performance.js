'use strict';
const tabs = [...document.querySelectorAll('.v3-business-performance [role="tab"]')];
function activateTab(tab, focus = false) {
  tabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); activateTab(tabs[next], true); }
  });
});

if (tabs.length) { document.body.classList.add('bp-enhanced'); activateTab(tabs[0]); }

// A link from the profile can open a specific operating question.
function openQuestion() {
  const tab = tabs.find(item => '#' + item.id === location.hash);
  if (tab) {
    activateTab(tab);
    document.getElementById('operating-questions')?.scrollIntoView({block:'start'});
  }
}
openQuestion();
window.addEventListener('hashchange', openQuestion);
