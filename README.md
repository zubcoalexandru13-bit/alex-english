# Изучаем английский вместе с Алексом
Статическое приложение (HTML, CSS, JavaScript) без сборки, зависимостей и платных API.

## Запуск
Открыть `index.html` в браузере или выполнить `python3 -m http.server` в папке проекта.

## Публикация на GitHub Pages
1. github.com/new → имя `english-alex`, Public.
2. «uploading an existing file» → загрузить все файлы → Commit changes.
3. Settings → Pages → Branch `main`, `/ (root)` → Save.

Маршруты вида `#/dict` работают после обновления страницы.

## Добавить материалы
Урок (внутри `lessons: []` любого раздела):

```js
L('c2-weather', '☀️', 'Погода',
  'sun=солнце; snow=снег; wind=ветер; cold=холодный; warm=тёплый; cloud=облако',   // минимум 5 слов
  'It is cold today=Сегодня холодно; I like warm days=Я люблю тёплые дни; The wind is strong=Ветер сильный', // минимум 3 фразы
  { grammar: [['It ___ cold.', 'is', 'am,are,be', 'It + is.']],   // вопрос, ответ, неверные, объяснение
    qa: [['Is it warm?', 'No it is cold']],
    dialog: [['Nice day!', 'Yes, very warm.', ['I am a day.', 'No, a dog.']]],
    text: 'Текст для чтения (тогда grammar — вопросы по нему)' })
```
`id` урока должен быть уникальным и не меняться (по нему хранится прогресс). 20 уроков — это 20 таких записей.

**Важно для общего рейтинга:** новый урок засчитывается в облаке после добавления его номера в базу (SQL Editor): `insert into public.en_lessons values ('c2-weather', 2);` — второе число — номер курса.

**Новый раздел:** добавьте `{ title: '…', lessons: [ … ] }` в `sections`.

**Новый курс:** скопируйте `course1.js` в `course8.js`, измените `id`, `title`, `level`, `color` и уроки. Подключите файл в `index.html` и добавьте в список `FILES` в `sw.js`.

**Новая игра:** скопируйте `game-pairs.js`; `ALEX.addGame({id, icon, title, about, start(box, words, finish)})`. Подключите так же.

**Новый тип упражнения:** `ALEX.addExercise('имя', (ex, box, done, api) => {…})`, вызовите `done(true/false, правильныйОтвет)` или `done(null)` для пропуска.

После обновления файлов увеличьте версию `alex-v1` в `sw.js`.

## Общий рейтинг
Один раз выполните `supabase-english.sql` в проекте Supabase «НАШ КРУГ» (после его SQL-файлов). Вход — аккаунтом «НАШ КРУГ». `config.js` содержит только публичный ключ.

## Структура
`content.js` реестр · `course*.js` материалы · `exercises.js` упражнения · `core.js` хранилище, XP, повторение · `speech.js` голос и звуки · `game-*.js` игры · `app.js` экраны.

## Что дальше
Больше уроков и текстов; новые мини-игры; общая база и семейный рейтинг (см. INTEGRATION.md).
