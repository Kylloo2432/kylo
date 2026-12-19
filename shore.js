(() => {
  'use strict';
  const dialog = document.getElementById('letter');
  const title = document.getElementById('note-title');
  const body = document.getElementById('note-body');
  const back = dialog.querySelector('.back');
  const status = document.getElementById('progress');
  const shore = document.getElementById('shore');
  const bouquet = document.getElementById('bouquet');
  const envelope = document.getElementById('envelope');
  const postcard = document.getElementById('postcard');
  const hint = document.getElementById('hint');
  const shoreHint = hint.textContent;
  const switchView = document.getElementById('return-view');
  const spots = [...shore.querySelectorAll('.spot')];
  const marks = [...document.querySelectorAll('.tally i')];
  const ids = spots.map(spot => spot.dataset.note);
  const storageKey = 'beregovye-zapiski:journey:v2';
  let previous;
  let backdropDown = false;
  let seen = new Set();
  let unlocked = false;
  let view = 'shore';
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    if (stored && Array.isArray(stored.seen)) {
      seen = new Set(stored.seen.filter(id => ids.includes(id)));
      unlocked = stored.unlocked === true && seen.size === spots.length;
      if (unlocked && stored.view === 'bouquet') view = 'bouquet';
    }
  } catch { /* The postcard still works with storage disabled. */ }

  function save() {
    try { sessionStorage.setItem(storageKey, JSON.stringify({seen:[...seen],unlocked,view})); } catch { /* Optional. */ }
  }
  function renderProgress() {
    spots.forEach(spot => {
      const visited = seen.has(spot.dataset.note);
      spot.dataset.seen = String(visited);
      spot.setAttribute('aria-label', `${spot.dataset.name}: ${visited ? 'прочитать записку снова' : 'открыть записку'}`);
    });
    marks.forEach((mark, i) => mark.classList.toggle('on', i < seen.size));
    status.textContent = `Открыто записок: ${seen.size} из ${spots.length}`;
  }
  function renderView() {
    const showingBouquet = unlocked && view === 'bouquet';
    shore.hidden = showingBouquet;
    bouquet.hidden = !showingBouquet;
    switchView.hidden = !unlocked;
    switchView.textContent = showingBouquet ? 'На берег' : 'К букету';
    document.body.dataset.scene = showingBouquet ? 'bouquet' : 'shore';
    postcard.setAttribute('aria-label', showingBouquet ? 'Букет с конвертом' : 'Берег с тремя записками');
    hint.textContent = showingBouquet ? 'В букете для тебя ещё одна записка. Открой конверт.' : shoreHint;
  }
  function focusInView(target) {
    target.focus({preventScroll:true});
    const {top,bottom} = target.getBoundingClientRect();
    if (top < 14 || bottom > window.innerHeight - 14) target.scrollIntoView({block:'center',behavior:'instant'});
  }
  function showNote(spot) {
    const id = spot.dataset.note;
    if (dialog.open || typeof window.BEREG_NOTES?.[id] !== 'string') return;
    if (spot === envelope ? !unlocked || view !== 'bouquet' : view !== 'shore') return;
    previous = spot;
    title.textContent = spot.dataset.name;
    body.textContent = window.BEREG_NOTES[id];
    back.textContent = spot === envelope ? 'Вернуться к букету' : 'Вернуться на берег';
    dialog.showModal();
    dialog.scrollTop = 0;
    if (spot !== envelope && !seen.has(id)) {
      seen.add(id);
      renderProgress();
      save();
    }
  }
  renderProgress();
  renderView();
  spots.forEach(spot => spot.addEventListener('click', () => showNote(spot)));
  envelope.addEventListener('click', () => showNote(envelope));
  switchView.addEventListener('click', () => {
    if (!unlocked || dialog.open) return;
    view = view === 'shore' ? 'bouquet' : 'shore';
    renderView();
    save();
    if (view === 'bouquet') focusInView(envelope);
  });
  dialog.querySelectorAll('button').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('pointerdown', event => { backdropDown = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (backdropDown && event.target === dialog) dialog.close();
    backdropDown = false;
  });
  dialog.addEventListener('close', () => {
    backdropDown = false;
    body.textContent = '';
    if (!unlocked && seen.size === spots.length) {
      unlocked = true;
      view = 'bouquet';
      renderView();
      save();
      focusInView(envelope);
    } else if (previous) {
      previous.focus({preventScroll:true});
    }
  });
})();
