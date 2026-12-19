(() => {
  'use strict';
  const sound = document.getElementById('dusk-audio');
  const control = document.getElementById('dusk-sound');
  if (!sound || !control) return;
  let tried = false;
  let pending = false;
  let generation = 0;
  function show(playing) {
    control.setAttribute('aria-pressed', String(playing));
    const label = playing ? 'Выключить музыку' : 'Включить музыку';
    control.setAttribute('aria-label', label);
    control.title = label;
  }
  function stop() {
    generation++;
    pending = false;
    sound.pause();
    show(false);
  }
  async function start() {
    tried = true;
    const turn = ++generation;
    pending = true;
    try {
      await sound.play();
      if (turn === generation) show(!sound.paused);
    } catch {
      if (turn === generation) show(false);
    } finally {
      if (turn === generation) pending = false;
    }
  }
  control.addEventListener('click', () => {
    tried = true;
    if (pending || !sound.paused) stop();
    else start();
  });
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!tried && target?.closest('[data-note], [data-start]')) start();
  }, {capture:true});
  sound.addEventListener('playing', () => { if (!sound.paused) show(true); });
  sound.addEventListener('pause', () => { if (sound.paused) show(false); });
  sound.addEventListener('error', () => show(false));
})();
