'use strict';
// Хранилище и прогресс. Чтобы перейти на облачную базу, замените только объект Store.
const Store = (() => {
  const P = 'alex-en:', mem = {};
  const get = (k) => { try { return JSON.parse(localStorage.getItem(P + k)) ?? mem[k]; } catch { return mem[k]; } };
  const set = (k, v) => { mem[k] = v; try { localStorage.setItem(P + k, JSON.stringify(v)); } catch { /* только до закрытия */ } };
  return {
    shared: false, // true только для настоящей общей базы
    async users() { return get('users') || []; },
    async saveUsers(list) { set('users', list); },
    async current() { return get('current') || null; },
    async setCurrent(id) { set('current', id); },
    async load(id) { return get('data:' + id) || null; },
    async save(id, data) { set('data:' + id, data); }
  };
})();

const dayKey = (shift = 0) => { const d = new Date(Date.now() + shift * 864e5); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const weekKey = () => { const d = new Date(), k = (d.getDay() + 6) % 7; return dayKey(-k); };
const blank = () => ({ xp: 0, weeks: {}, streak: 0, lastDay: '', done: {}, words: {}, right: 0, wrong: 0, daily: {}, awards: [], settings: { sound: true, voice: '' } });
const level = (xp) => Math.floor(Math.sqrt(xp / 50)) + 1;
const levelStart = (n) => 50 * (n - 1) ** 2;

const TASKS = [['xp', 60, 'Набрать 60 XP'], ['lessons', 1, 'Пройти урок или тренировку'], ['right', 15, 'Дать 15 верных ответов']];
const AWARDS = [
  ['first', '🌱', 'Первый шаг', 'Пройти первый урок', (p) => Object.keys(p.done).length >= 1],
  ['five', '📚', 'Ученик', 'Пройти 5 уроков', (p) => Object.keys(p.done).length >= 5],
  ['twenty', '🎓', 'Знаток', 'Пройти 20 уроков', (p) => Object.keys(p.done).length >= 20],
  ['streak3', '🔥', 'Три дня подряд', 'Заниматься 3 дня подряд', (p) => p.streak >= 3],
  ['streak7', '🚀', 'Неделя без пропусков', 'Заниматься 7 дней подряд', (p) => p.streak >= 7],
  ['xp500', '💎', '500 XP', 'Набрать 500 XP', (p) => p.xp >= 500],
  ['xp2000', '👑', '2000 XP', 'Набрать 2000 XP', (p) => p.xp >= 2000],
  ['words50', '🧠', '50 слов', 'Встретить 50 слов', (p) => Object.keys(p.words).length >= 50],
  ['perfect', '🎯', 'Без ошибок', 'Пройти урок без ошибок', (p) => p.perfect],
  ['course', '🏆', 'Курс пройден', 'Пройти все уроки одного курса', (p) => ALEX.courses.some((c) => c.sections.every((s) => s.lessons.every((l) => p.done[l.id])))]
];

// Интервальное повторение: чем выше «коробка», тем реже показываем.
const GAPS = [0, 1, 3, 7, 14, 30];
function remember(p, word, ok) {
  const w = p.words[word] || { box: 0, due: dayKey(), miss: 0 };
  w.box = ok ? Math.min(5, w.box + 1) : 0;
  if (!ok) w.miss++;
  w.due = dayKey(GAPS[w.box]);
  w.t = Date.now();
  p.words[word] = w;
}
const today = (p) => (p.daily.day === dayKey() ? p.daily : (p.daily = { day: dayKey(), xp: 0, lessons: 0, right: 0, paid: false }));
function addXp(p, n) { p.xp += n; today(p).xp += n; p.weeks[weekKey()] = (p.weeks[weekKey()] || 0) + n; }

// Вызывается ровно один раз в конце занятия: обновление страницы XP не добавляет.
function finish(p, { lessonId, right, wrong }) {
  const d = today(p), first = lessonId && !p.done[lessonId];
  let gained = right * (lessonId && !first ? 1 : 2) + (first ? 20 : lessonId ? 5 : 0);
  if (lessonId) p.done[lessonId] = Math.max(p.done[lessonId] || 0, Math.round((right / Math.max(1, right + wrong)) * 100));
  if (lessonId && !wrong) p.perfect = true;
  if (p.lastDay !== dayKey()) { p.streak = p.lastDay === dayKey(-1) ? p.streak + 1 : 1; p.lastDay = dayKey(); }
  p.right += right; p.wrong += wrong; d.right += right; d.lessons++;
  addXp(p, gained);
  if (!d.paid && TASKS.every(([k, goal]) => d[k] >= goal)) { d.paid = true; addXp(p, 30); gained += 30; }
  const fresh = AWARDS.filter((a) => !p.awards.includes(a[0]) && a[4](p));
  p.awards.push(...fresh.map((a) => a[0]));
  return { gained, fresh };
}
const streakNow = (p) => (p.lastDay === dayKey() || p.lastDay === dayKey(-1) ? p.streak : 0);
