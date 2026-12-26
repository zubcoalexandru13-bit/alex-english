(() => { const L = ALEX.lesson;
ALEX.addCourse({ id: 'c1', title: 'Начинающий', level: 'A0', color: '#58b947', sections: [
  { title: 'Первые слова', lessons: [
    L('c1-hello', '👋', 'Приветствия', 'hello=привет/здравствуйте; goodbye=до свидания/пока; morning=утро; night=ночь; thanks=спасибо; please=пожалуйста', 'Good morning=Доброе утро; Good night=Спокойной ночи; How are you=Как дела', { dialog: [['Hello! How are you?', 'I am fine, thanks.', ['Good night.', 'It is red.']]] }),
    L('c1-meet', '🤝', 'Знакомство', 'name=имя; friend=друг; I=я; you=ты/вы; nice=приятный/милый; yes=да', 'My name is Alex=Меня зовут Алекс; Nice to meet you=Приятно познакомиться; This is my friend=Это мой друг', { qa: [['What is your name?', 'My name is Alex']], dialog: [['Hi! I am Tom.', 'Nice to meet you, Tom.', ['Goodbye, Tom.', 'I am a table.']]] }) ] },
  { title: 'Числа и цвета', lessons: [
    L('c1-numbers', '🔢', 'Числа', 'one=один; two=два; three=три; five=пять; seven=семь; ten=десять', 'I have two cats=У меня две кошки; I am ten=Мне десять лет; Three red apples=Три красных яблока', { qa: [['How old are you?', 'I am ten']] }),
    L('c1-colors', '🎨', 'Цвета', 'red=красный; blue=синий; green=зелёный; yellow=жёлтый; black=чёрный; white=белый', 'The sky is blue=Небо синее; My car is black=Моя машина чёрная; I like green=Мне нравится зелёный', { qa: [['What color is the sky?', 'The sky is blue']] }) ] },
  { title: 'Простые слова', lessons: [
    L('c1-simple', '⭐', 'Вокруг нас', 'sun=солнце; water=вода; tree=дерево; book=книга; ball=мяч; car=машина', 'This is a book=Это книга; I see the sun=Я вижу солнце; I want water=Я хочу воды'),
    L('c1-small', '🙂', 'Большой и маленький', 'big=большой; small=маленький; good=хороший; bad=плохой; new=новый; old=старый', 'It is a big tree=Это большое дерево; My house is new=Мой дом новый; The ball is small=Мяч маленький') ] }
] }); })();
