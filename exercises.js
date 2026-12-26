'use strict';
// Типы упражнений. Новый тип: ALEX.addExercise('name', (ex, box, done, api) => {...}); done(верно, правильныйОтвет).
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[’]/g, "'").replace(/\([^)]*\)/g, '').replace(/[.,!?;:«»"]/g, '').replace(/\s+/g, ' ').trim();
const sayBtn = (label = 'Прослушать') => `<button type="button" class="say" aria-label="${label}">🔊</button>`;

function choice(ex, box, done, api) {
  box.innerHTML = `<h2>${esc(ex.title)}</h2>${ex.context ? `<p class="context">${esc(ex.context)}</p>` : ''}
    <div class="prompt">${ex.say ? sayBtn() : ''}${ex.hidden ? '<span>Нажмите и слушайте</span>' : `<span>${esc(ex.prompt)}</span>`}</div>
    <div class="options">${shuffle(ex.options).map((o) => `<button type="button" class="option">${esc(o)}</button>`).join('')}</div>
    ${ex.hidden ? '<button type="button" class="linkbtn skip">Не могу сейчас слушать</button>' : ''}`;
  if (ex.say) { box.querySelector('.say').onclick = () => api.say(ex.say); if (ex.hidden) api.say(ex.say); }
  box.querySelector('.skip')?.addEventListener('click', () => done(null));
  box.querySelectorAll('.option').forEach((b) => (b.onclick = () => {
    const ok = b.textContent === ex.answer;
    b.classList.add(ok ? 'ok' : 'no');
    box.querySelectorAll('.option').forEach((x) => { x.disabled = true; if (x.textContent === ex.answer) x.classList.add('ok'); });
    done(ok, ex.answer);
  }));
}
ALEX.addExercise('choice', choice);

ALEX.addExercise('type', (ex, box, done, api) => {
  box.innerHTML = `<h2>${esc(ex.title)}</h2><div class="prompt">${ex.say ? sayBtn() : ''}<span>${esc(ex.prompt)}</span></div>
    <form><input autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ваш перевод" aria-label="Ваш перевод" required>
    <button class="btn">Проверить</button></form>`;
  if (ex.say) box.querySelector('.say').onclick = () => api.say(ex.say);
  box.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const input = box.querySelector('input'), value = norm(input.value);
    if (!value || input.disabled) return;
    input.disabled = true; box.querySelector('.btn').disabled = true;
    done(ex.answers.some((a) => norm(a) === value), ex.answers.join(' / '));
  };
});

ALEX.addExercise('build', (ex, box, done, api) => {
  const words = ex.answer.split(' ');
  box.innerHTML = `<h2>${esc(ex.title)}</h2><div class="prompt">${ex.say ? sayBtn() : ''}<span>${esc(ex.prompt)}</span></div>
    <div class="line" aria-label="Ваш ответ"></div><div class="bank">${shuffle(words.concat(ex.extra || [])).map((w) => `<button type="button" class="tile">${esc(w)}</button>`).join('')}</div>
    <button type="button" class="btn check" disabled>Проверить</button>`;
  if (ex.say) box.querySelector('.say').onclick = () => api.say(ex.say);
  const line = box.querySelector('.line'), bank = box.querySelector('.bank'), check = box.querySelector('.check');
  box.onclick = (e) => {
    const t = e.target.closest('.tile');
    if (!t || check.dataset.done) return;
    (t.parentElement === bank ? line : bank).append(t);
    check.disabled = !line.children.length;
  };
  check.onclick = () => {
    check.disabled = true; check.dataset.done = '1';
    done(norm([...line.children].map((t) => t.textContent).join(' ')) === norm(ex.answer), ex.answer);
  };
});

ALEX.addExercise('speak', (ex, box, done, api) => {
  box.innerHTML = `<h2>Произнесите вслух</h2><div class="prompt">${sayBtn()}<span>${esc(ex.prompt)}</span></div>
    <button type="button" class="btn mic">🎤 Говорить</button><p class="note" aria-live="polite">Браузер передаёт запись своему сервису распознавания.</p>
    <button type="button" class="linkbtn skip">Пропустить</button>`;
  const note = box.querySelector('.note'), mic = box.querySelector('.mic');
  box.querySelector('.say').onclick = () => api.say(ex.prompt);
  box.querySelector('.skip').onclick = () => done(null);
  mic.onclick = async () => {
    mic.disabled = true; note.textContent = 'Слушаю…';
    try {
      const heard = await Speech.listen();
      if (heard.some((h) => norm(h) === norm(ex.prompt))) return done(true, ex.prompt);
      note.textContent = `Услышано: «${heard[0]}». Попробуйте ещё раз.`;
    } catch (e) { note.textContent = e.message === 'not-allowed' ? 'Нет доступа к микрофону.' : 'Не расслышал. Попробуйте ещё раз или пропустите.'; }
    mic.disabled = false;
  };
});

ALEX.addExercise('read', (ex, box, done, api) => {
  box.innerHTML = `<h2>Прочитайте текст</h2><p class="text">${esc(ex.text)}</p><div class="row">${sayBtn('Прослушать текст')}<button type="button" class="btn next">Прочитал</button></div>`;
  box.querySelector('.say').onclick = () => api.say(ex.text);
  box.querySelector('.next').onclick = () => done(null);
});

/* ---------- Сборка занятия из данных урока ---------- */
const allLessons = () => ALEX.courses.flatMap((c) => c.sections.flatMap((s) => s.lessons));
const allWords = () => [...new Map(allLessons().flatMap((l) => l.words.map((w) => [w[0], { en: w[0], ru: w[1], lesson: l }]))).values()];
const firstRu = (ru) => ru.split('/')[0];
function others(correct, pool, n = 3) { return shuffle([...new Set(pool)].filter((x) => x !== correct)).slice(0, n); }
const exampleOf = (word) => word.lesson.sentences.find((s) => new RegExp(`(^|\\s)${word.en}(\\s|$)`, 'i').test(s[0]))?.[0] || '';

function wordExercise(kind, w, pool) {
  const ru = firstRu(w.ru), base = { word: w.en, why: `${w.en} — ${w.ru}` };
  if (kind === 'en-ru') return { ...base, type: 'choice', title: 'Выберите перевод', prompt: w.en, say: w.en, answer: ru, options: [ru, ...others(ru, pool.map((x) => firstRu(x.ru)))] };
  if (kind === 'listen') return { ...base, type: 'choice', title: 'Что вы услышали?', prompt: w.en, say: w.en, hidden: true, answer: w.en, options: [w.en, ...others(w.en, pool.map((x) => x.en))] };
  if (kind === 'type-ru') return { ...base, type: 'type', title: 'Переведите на русский', prompt: w.en, say: w.en, answers: w.ru.split('/') };
  return { ...base, type: 'type', title: 'Переведите на английский', prompt: ru, answers: [w.en] };
}

function lessonSession(lesson) {
  const words = lesson.words.map(([en, ru]) => ({ en, ru, lesson }));
  const pool = allWords(), w = shuffle(words), list = [];
  if (lesson.text) list.push({ type: 'read', text: lesson.text });
  w.forEach((x) => list.push(wordExercise('en-ru', x, words.length > 3 ? words : pool)));
  w.slice(0, 2).forEach((x) => list.push(wordExercise('type-ru', x, pool)));
  w.slice(2, 4).forEach((x) => list.push(wordExercise('type-en', x, pool)));
  if (Speech.canSpeak) list.push(wordExercise('listen', w[4] || w[0], words));
  const sentences = shuffle(lesson.sentences);
  sentences.slice(0, 2).forEach(([en, ru]) => list.push({ type: 'build', title: 'Соберите предложение', prompt: ru, answer: en, why: `${en} — ${ru}` }));
  // пропущенное слово
  const [en, ru] = sentences[2] || sentences[0], parts = en.split(' ');
  const i = parts.reduce((best, p, k) => (p.length > parts[best].length ? k : best), 0);
  list.push({ type: 'choice', title: 'Вставьте пропущенное слово', context: ru, prompt: parts.map((p, k) => (k === i ? '___' : p)).join(' '), answer: parts[i],
    options: [parts[i], ...others(parts[i], lesson.sentences.flatMap((s) => s[0].split(' ')).concat(words.map((x) => x.en)))], why: `${en} — ${ru}` });
  (lesson.grammar || []).forEach(([q, a, wrong, why]) => list.push({ type: 'choice', title: lesson.text ? 'Вопрос по тексту' : 'Выберите правильный вариант', context: lesson.text, prompt: q, answer: a, options: [a, ...wrong.split(',')], why }));
  (lesson.qa || []).forEach(([q, a]) => list.push({ type: 'build', title: 'Составьте ответ на вопрос', prompt: q, say: q, answer: a, why: `Возможный ответ: ${a}` }));
  (lesson.dialog || []).forEach(([q, a, wrong]) => list.push({ type: 'choice', title: 'Диалог: что ответить?', prompt: q, say: q, answer: a, options: [a, ...wrong], why: `Подходящий ответ: ${a}` }));
  return list;
}

function reviewSession(words) {
  const pool = allWords(), kinds = ['en-ru', 'type-en', 'type-ru', Speech.canSpeak ? 'listen' : 'en-ru'];
  return words.map((w, i) => wordExercise(kinds[i % kinds.length], w, pool));
}
