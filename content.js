'use strict';
// Реестр: курсы, типы упражнений и мини-игры подключаются отдельными файлами.
window.ALEX = {
  courses: [], exercises: {}, games: [],
  addCourse(c) { this.courses.push(c); },
  addExercise(name, fn) { this.exercises[name] = fn; },
  addGame(g) { this.games.push(g); }
};
// Краткая запись урока. Слова и фразы: "english=перевод", через ";". Варианты перевода через "/".
ALEX.lesson = (id, icon, title, words, sentences, extra = {}) => {
  const pairs = (s) => s.split(';').map((p) => p.split('=').map((x) => x.trim())).filter((p) => p[0]);
  return { id, icon, title, words: pairs(words), sentences: pairs(sentences), ...extra };
};
