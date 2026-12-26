'use strict';
// Мини-игра «Найди пару». Новая игра — такой же файл с ALEX.addGame.
ALEX.addGame({
  id: 'pairs', icon: '🃏', title: 'Найди пару', about: 'Соедините английские слова с переводом.',
  // words: [{en, ru}], finish({right, wrong, words:[[слово, верно]]})
  start(box, words, finish) {
    const set = words.slice(0, 6), missed = new Set();
    let pick = null, found = 0, wrong = 0;
    const cards = shuffle(set.flatMap((w) => [{ k: w.en, t: w.en }, { k: w.en, t: firstRu(w.ru) }]));
    box.innerHTML = `<h2>Найди пару</h2><div class="pairs">${cards.map((c, i) => `<button type="button" class="option" data-i="${i}">${esc(c.t)}</button>`).join('')}</div>`;
    box.querySelectorAll('.option').forEach((b) => (b.onclick = () => {
      if (!pick) { pick = b; b.classList.add('sel'); return; }
      if (pick === b) { b.classList.remove('sel'); pick = null; return; }
      const a = pick; pick = null; a.classList.remove('sel');
      if (cards[a.dataset.i].k === cards[b.dataset.i].k) {
        [a, b].forEach((x) => { x.classList.add('ok'); x.disabled = true; });
        if (++found === set.length) setTimeout(() => finish({ right: Math.max(0, found - wrong), wrong, words: set.map((w) => [w.en, !missed.has(w.en)]) }), 500);
      } else {
        wrong++; missed.add(cards[a.dataset.i].k);
        [a, b].forEach((x) => x.classList.add('no'));
        setTimeout(() => [a, b].forEach((x) => x.classList.remove('no')), 500);
      }
    }));
  }
});
