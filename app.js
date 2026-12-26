'use strict';
const root = document.getElementById('app');
const $ = (s) => root.querySelector(s);
let users = [], me = null, P = null, session = null;
const save = () => Store.save(me.id, P);
const say = (t) => Speech.say(t, P.settings.voice);
const go = (h) => (location.hash === h ? route() : (location.hash = h));

async function selectUser(id) {
  me = users.find((u) => u.id === id);
  P = Object.assign(blank(), await Store.load(id));
  await Store.setCurrent(id);
}
async function addUser(name) {
  const u = { id: Date.now().toString(36), name: name.trim().slice(0, 30) };
  users.push(u);
  await Store.saveUsers(users);
  await selectUser(u.id);
}

const bar = (v, color = '') => `<div class="bar" role="progressbar" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100"><i style="width:${v}%;${color ? 'background:' + color : ''}"></i></div>`;
const lessonsOf = (c) => c.sections.flatMap((s) => s.lessons);
const percent = () => Math.round((100 * allLessons().filter((l) => P.done[l.id]).length) / allLessons().length);
// Открыт первый урок каждого курса и следующий за пройденным.
const unlocked = (course, lesson) => { const l = lessonsOf(course), i = l.indexOf(lesson); return i === 0 || !!P.done[lesson.id] || !!P.done[l[i - 1].id]; };
function nextLesson() {
  for (const c of ALEX.courses) for (const l of lessonsOf(c)) if (!P.done[l.id]) return { course: c, lesson: l };
  return { course: ALEX.courses[0], lesson: allLessons()[0] };
}
const englishLevel = () => { let lv = 'A0'; for (const c of ALEX.courses) { if (lessonsOf(c).every((l) => P.done[l.id])) lv = c.level; else break; } return lv; };
const dueWords = () => allWords().filter((w) => P.words[w.en] && P.words[w.en].due <= dayKey()).sort((a, b) => P.words[a.en].box - P.words[b.en].box);
const mistakes = () => allWords().filter((w) => P.words[w.en]?.miss && P.words[w.en].box < 3);
const learned = () => allWords().filter((w) => P.words[w.en]);

const NAV = [['home', '🏠', 'Главная'], ['dict', '📘', 'Словарь'], ['train', '🏋️', 'Тренировки'], ['rank', '📊', 'Рейтинг'], ['awards', '🏆', 'Награды'], ['me', '👤', 'Профиль']];
function page(id, html) {
  if (!me) { root.innerHTML = `<main><a class="linkbtn" href="#/home">‹ Назад</a>${html}</main>`; return; }
  root.innerHTML = `<header><a href="#/home" class="brand">🦉 <span>Изучаем английский вместе с Алексом</span></a>
    <div class="stats">${Cloud.chip()}<span title="Дней подряд">🔥 ${streakNow(P)}</span><span title="Опыт">⚡ ${P.xp}</span></div></header>
    <main>${html}</main><nav>${NAV.map(([h, i, t]) => `<a href="#/${h}" class="${h === id ? 'on' : ''}"><b>${i}</b>${t}</a>`).join('')}</nav>`;
}

const VIEWS = {
  home() {
    const n = nextLesson(), lv = level(P.xp), d = today(P);
    page('home', `<section class="hero"><h1>Привет, ${esc(me.name)}!</h1>
        <div class="chips"><span>Английский: <b>${englishLevel()}</b></span><span>Уровень ${lv}</span><span>Прогресс ${percent()}%</span></div>
        ${bar(Math.round((100 * (P.xp - levelStart(lv))) / (levelStart(lv + 1) - levelStart(lv))), '#ffd84d')}
        <a class="btn light" href="#/lesson/${n.lesson.id}">Продолжить: ${esc(n.lesson.title)}</a></section>
      <section class="card"><h2>Задания на сегодня ${d.paid ? '✅' : '· +30 XP'}</h2>${TASKS.map(([k, goal, t]) => `<div class="task"><span>${t}</span><small>${Math.min(d[k], goal)}/${goal}</small>${bar(Math.min(100, Math.round((100 * d[k]) / goal)))}</div>`).join('')}</section>
      <div class="quick"><a href="#/dict">📘 Словарь</a><a href="#/train">🏋️ Тренировки</a><a href="#/awards">🏆 Достижения</a></div>
      ${ALEX.courses.map((c, ci) => {
        const all = lessonsOf(c), done = all.filter((l) => P.done[l.id]).length;
        return `<details class="course" style="--c:${c.color}" ${c === n.course ? 'open' : ''}><summary><b>Курс ${ci + 1}. ${esc(c.title)}</b><small>${c.level} · ${done}/${all.length}</small>${bar(Math.round((100 * done) / all.length), c.color)}</summary>
          ${c.sections.map((s) => `<h3>${esc(s.title)}</h3><div class="path">${s.lessons.map((l) => unlocked(c, l)
            ? `<a class="node ${P.done[l.id] ? 'done' : ''}" href="#/lesson/${l.id}"><i>${l.icon}</i><span>${esc(l.title)}</span>${P.done[l.id] ? `<small>✓ ${P.done[l.id]}%</small>` : ''}</a>`
            : `<span class="node locked" title="Сначала пройдите предыдущий урок"><i>🔒</i><span>${esc(l.title)}</span></span>`).join('')}</div>`).join('')}</details>`;
      }).join('')}`);
  },
  dict() {
    const list = learned(), status = (w) => (P.words[w.en].box >= 4 ? 'Выучено' : P.words[w.en].due <= dayKey() ? 'Пора повторить' : 'Изучается');
    page('dict', `<h1>Мой словарь · ${list.length}</h1>${list.length ? `<input id="find" type="search" placeholder="Поиск слова или категории" aria-label="Поиск"><div id="words"></div>` : '<section class="card">Слова появятся после первого урока.</section>'}`);
    if (!list.length) return;
    const draw = () => {
      const q = norm($('#find').value);
      $('#words').innerHTML = list.filter((w) => !q || norm(`${w.en} ${w.ru} ${w.lesson.title}`).includes(q)).map((w) =>
        `<div class="word">${sayBtn()}<div><b>${esc(w.en)}</b> — ${esc(w.ru)}<small>${esc(exampleOf(w))}</small><small>${esc(w.lesson.title)} · ${status(w)}</small></div></div>`).join('') || '<p class="note">Ничего не найдено.</p>';
      $('#words').querySelectorAll('.word').forEach((el) => (el.querySelector('.say').onclick = () => say(el.querySelector('b').textContent)));
    };
    $('#find').oninput = draw; draw();
  },
  train() {
    const due = dueWords(), miss = mistakes(), known = learned();
    const item = (href, icon, title, text, ok) => (ok ? `<a class="card train" href="${href}">` : '<div class="card train off">') + `<i>${icon}</i><div><b>${title}</b><small>${text}</small></div>` + (ok ? '</a>' : '</div>');
    page('train', `<h1>Тренировки</h1>
      ${item('#/play/due', '🔁', 'Интервальное повторение', due.length ? `Пора повторить слов: ${due.length}` : 'Сейчас повторять нечего', due.length)}
      ${item('#/play/miss', '🩹', 'Работа над ошибками', miss.length ? `Слов с ошибками: ${miss.length}` : 'Ошибок нет', miss.length)}
      ${ALEX.games.map((g) => item('#/play/' + g.id, g.icon, g.title, known.length >= 4 ? g.about : 'Откроется после первого урока', known.length >= 4)).join('')}
      ${Speech.Recognition ? item('#/play/speak', '🎤', 'Произношение', 'Повторяйте слова вслух', known.length) : item('', '🎤', 'Произношение', 'Этот браузер не умеет распознавать речь', false)}`);
  },
  awards() {
    page('awards', `<h1>Достижения · ${P.awards.length}/${AWARDS.length}</h1><div class="awards">${AWARDS.map(([id, i, t, d]) => `<div class="card ${P.awards.includes(id) ? '' : 'off'}"><i>${i}</i><b>${t}</b><small>${d}</small></div>`).join('')}</div>`);
  },
  rank() { return Cloud.view(page); },
  async me() {
    const board = await Promise.all(users.filter((u) => !u.cloud).map(async (u) => { const d = u.id === me.id ? P : Object.assign(blank(), await Store.load(u.id)); return { u, week: d.weeks[weekKey()] || 0, xp: d.xp }; }));
    if (location.hash !== '#/me') return;
    const total = P.right + P.wrong, voices = Speech.voices();
    page('me', `<h1>${esc(me.name)}</h1>
      <section class="card stat"><div><b>${P.right}</b><small>верно</small></div><div><b>${P.wrong}</b><small>ошибок</small></div><div><b>${total ? Math.round((100 * P.right) / total) : 0}%</b><small>точность</small></div><div><b>${percent()}%</b><small>освоено</small></div></section>
      ${Cloud.user ? '<a class="card" href="#/rank">📊 Общий семейный рейтинг</a>' : `<section class="card"><h2>${Store.shared ? 'Семейный рейтинг' : 'Рейтинг на этом устройстве'} · неделя</h2>
        ${board.sort((a, b) => b.week - a.week).map((r, i) => `<button type="button" class="rank ${r.u.id === me.id ? 'on' : ''}" data-u="${r.u.id}"><b>${i + 1}</b><span>${esc(r.u.name)}</span><small>${r.week} XP · всего ${r.xp}</small></button>`).join('')}
        <form id="add"><input name="n" required maxlength="30" placeholder="Имя нового ученика" aria-label="Имя нового ученика"><button class="btn">Добавить</button></form>
        <p class="note">Нажмите на имя, чтобы переключиться. Данные хранятся только на этом устройстве и не синхронизируются.</p></section>`}
      <section class="card"><h2>Настройки</h2><label class="check"><input type="checkbox" id="sound" ${P.settings.sound ? 'checked' : ''}> Звуковые эффекты</label>
        ${Speech.canSpeak ? `<label>Английский голос<select id="voice"><option value="">По умолчанию</option>${voices.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === P.settings.voice ? 'selected' : ''}>${esc(v.name)} (${v.lang})</option>`).join('')}</select></label><button type="button" class="btn ghost" id="test">Проверить голос</button>` : '<p class="note">Озвучка в этом браузере недоступна.</p>'}</section>`);
    root.querySelectorAll('[data-u]').forEach((b) => (b.onclick = async () => { await selectUser(b.dataset.u); go('#/home'); }));
    $('#add').onsubmit = async (e) => { e.preventDefault(); const n = e.target.elements.n.value; if (n.trim()) { await addUser(n); go('#/home'); } };
    $('#sound').onchange = (e) => { P.settings.sound = e.target.checked; save(); };
    const voice = $('#voice');
    if (voice) { voice.onchange = () => { P.settings.voice = voice.value; save(); }; $('#test').onclick = () => say('Hello! Let us learn English together.'); }
  }
};

/* ---------- Занятие ---------- */
function shell() {
  root.innerHTML = `<div class="lesson"><div class="ltop"><a href="#/home" class="close" aria-label="Выйти из урока">✕</a>${bar(0)}</div><div class="stage"></div><div class="feedback" aria-live="polite" hidden></div></div>`;
}
function startSession(queue, lessonId) {
  shell();
  session = { queue, lessonId, i: 0, right: 0, wrong: 0, total: queue.length, retried: new Set() };
  step();
}
function step() {
  const s = session, ex = s.queue[s.i];
  if (!ex) return complete();
  $('.ltop .bar i').style.width = `${Math.round((100 * s.i) / s.queue.length)}%`;
  const stage = $('.stage'), feedback = $('.feedback');
  feedback.hidden = true;
  const box = document.createElement('div');
  box.className = 'ex';
  stage.replaceChildren(box);
  stage.scrollTop = 0;
  let answered = false;
  ALEX.exercises[ex.type](ex, box, (ok, answer) => {
    if (answered || session !== s) return;
    answered = true;
    if (ok === null) { s.i++; return step(); }
    ok ? s.right++ : s.wrong++;
    if (ex.word) { remember(P, ex.word, ok); save(); }
    // Ошибки возвращаются в конце занятия один раз.
    if (!ok && !s.retried.has(ex)) { s.retried.add(ex); s.queue.push(ex); }
    if (P.settings.sound) chime(ok);
    feedback.className = 'feedback ' + (ok ? 'good' : 'bad');
    feedback.innerHTML = `<div><b>${ok ? 'Верно! 🎉' : 'Не совсем'}</b>${ok ? '' : `<p>Правильно: <strong>${esc(answer)}</strong></p>`}<p>${esc(ex.why || '')}</p></div><button type="button" class="btn">Дальше</button>`;
    feedback.hidden = false;
    feedback.querySelector('button').onclick = () => { s.i++; step(); };
    feedback.querySelector('button').focus({ preventScroll: true });
  }, { say });
}
function result(r, right, wrong) {
  shell();
  $('.ltop').remove();
  $('.stage').innerHTML = `<div class="ex done-screen"><div class="burst">🎉</div><h1>Занятие пройдено!</h1><p class="xp">+${r.gained} XP</p>
    <p>Верно: ${right} · ошибок: ${wrong} · серия: ${streakNow(P)} дн.</p>
    ${r.fresh.map((a) => `<div class="card reward"><i>${a[1]}</i><b>${a[2]}</b><small>Новая награда</small></div>`).join('')}<a class="btn" href="#/home">На главную</a></div>`;
  if (P.settings.sound) chime(true);
}
function complete() {
  const s = session;
  session = null; // защита от повторного начисления
  const r = finish(P, s);
  save();
  Cloud.submit(s.lessonId, s.right, s.wrong);
  result(r, s.right, s.wrong);
}

function route() {
  const [, view = 'home', arg] = location.hash.split('/');
  session = null;
  if (window.speechSynthesis) speechSynthesis.cancel();
  window.scrollTo(0, 0);
  if (!me && view !== 'rank') {
    root.innerHTML = `<div class="welcome"><div class="burst">🦉</div><h1>Изучаем английский вместе с Алексом</h1><p>Как вас зовут?</p><form><input name="n" required maxlength="30" autocomplete="given-name" aria-label="Ваше имя"><button class="btn">Начать учиться</button></form><a class="linkbtn" href="#/rank">Войти семейным аккаунтом</a></div>`;
    $('form').onsubmit = async (e) => { e.preventDefault(); const n = e.target.elements.n.value; if (n.trim()) { await addUser(n); go('#/home'); } };
    return;
  }
  if (view === 'lesson') {
    const course = ALEX.courses.find((c) => lessonsOf(c).some((l) => l.id === arg));
    const lesson = course && lessonsOf(course).find((l) => l.id === arg);
    return lesson && unlocked(course, lesson) ? startSession(lessonSession(lesson), lesson.id) : go('#/home');
  }
  if (view === 'play') {
    if (arg === 'due' || arg === 'miss') { const w = (arg === 'due' ? dueWords() : mistakes()).slice(0, 10); return w.length ? startSession(reviewSession(w)) : go('#/train'); }
    if (arg === 'speak') { const w = shuffle(learned()).slice(0, 6); return w.length && Speech.Recognition ? startSession(w.map((x) => ({ type: 'speak', prompt: x.en }))) : go('#/train'); }
    const game = ALEX.games.find((g) => g.id === arg), words = shuffle(learned());
    if (!game || words.length < 4) return go('#/train');
    shell();
    let finished = false;
    return game.start($('.stage'), words, (res) => {
      if (finished || location.hash !== '#/play/' + arg) return;
      finished = true;
      res.words.forEach(([w, ok]) => remember(P, w, ok));
      const r = finish(P, res);
      save();
      Cloud.submit(null, res.right, res.wrong);
      result(r, res.right, res.wrong);
    });
  }
  (VIEWS[view] || VIEWS.home)();
}

(async () => {
  users = await Store.users();
  const id = await Store.current();
  if (users.some((u) => u.id === id)) await selectUser(id);
  window.addEventListener('hashchange', route);
  if (Speech.canSpeak) speechSynthesis.onvoiceschanged = () => { if (me && location.hash === '#/me') route(); };
  route();
  Cloud.init().catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
