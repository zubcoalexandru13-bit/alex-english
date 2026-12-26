(() => { const L = ALEX.lesson;
ALEX.addCourse({ id: 'c2', title: 'Повседневная жизнь', level: 'A1', color: '#2fa9e0', sections: [
  { title: 'Семья и дом', lessons: [
    L('c2-family', '👨‍👩‍👧', 'Семья', 'mother=мама; father=папа; sister=сестра; brother=брат; grandmother=бабушка; son=сын', 'I love my family=Я люблю свою семью; She is my sister=Она моя сестра; My father is at home=Мой папа дома', { qa: [['Who is she?', 'She is my mother']] }),
    L('c2-home', '🏠', 'Дом', 'house=дом; room=комната; kitchen=кухня; window=окно; door=дверь; bed=кровать', 'Open the door=Открой дверь; The cat is in the kitchen=Кошка на кухне; There is a bed in my room=В моей комнате есть кровать') ] },
  { title: 'Еда и животные', lessons: [
    L('c2-food', '🍎', 'Еда', 'bread=хлеб; milk=молоко; apple=яблоко; meat=мясо; cheese=сыр; egg=яйцо', 'I eat bread=Я ем хлеб; Do you like cheese=Ты любишь сыр; I drink milk every day=Я пью молоко каждый день'),
    L('c2-animals', '🐶', 'Животные', 'dog=собака; cat=кошка; horse=лошадь; bird=птица; fish=рыба; cow=корова', 'The dog is very big=Собака очень большая; A bird can fly=Птица умеет летать; I have a black cat=У меня чёрная кошка') ] },
  { title: 'Вещи и время', lessons: [
    L('c2-things', '🔑', 'Предметы', 'key=ключ; phone=телефон; table=стол; chair=стул; bag=сумка; clock=часы', 'Where is my phone=Где мой телефон; The key is on the table=Ключ на столе; This chair is old=Этот стул старый'),
    L('c2-time', '📅', 'Время и даты', 'today=сегодня; tomorrow=завтра; yesterday=вчера; week=неделя; month=месяц; year=год', 'What time is it=Который час; Today is Monday=Сегодня понедельник; See you tomorrow=Увидимся завтра', { qa: [['What day is it today?', 'Today is Friday']] }) ] }
] }); })();
