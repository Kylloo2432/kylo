(() => {
  'use strict';
  const gate = document.getElementById('entry-gate');
  const start = document.getElementById('entry-start');
  const stage = document.getElementById('postcard');
  if (!gate || !start || !stage) return;
  const background = [...stage.querySelectorAll('#shore, #bouquet, .scene-tools, #dusk-sound')];
  background.forEach(el => { el.inert = true; });
  gate.hidden = false;
  start.addEventListener('click', () => {
    background.forEach(el => { el.inert = false; });
    stage.querySelector('.scene:not([hidden]) .spot')?.focus({preventScroll:true});
    gate.classList.add('is-leaving');
    gate.setAttribute('aria-hidden', 'true');
    gate.inert = true;
  }, {once:true});
})();
