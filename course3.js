(() => { const L = ALEX.lesson;
ALEX.addCourse({ id: 'c3', title: 'Общение', level: 'A2', color: '#f29b2e', sections: [
  { title: 'Разговор', lessons: [
    L('c3-dialog', '💬', 'Простые диалоги', 'sorry=извините/прости; welcome=добро пожаловать; great=отлично; busy=занят; tired=уставший; happy=счастливый', 'I am very happy=Я очень счастлив; Sorry I am busy=Извини, я занят; See you later=Увидимся позже', { dialog: [['How was your day?', 'It was great, thanks.', ['I am a week.', 'Yes, I do it.']], ['Do you want some tea?', 'Yes, please.', ['I am from tea.', 'It is Monday.']]] }),
    L('c3-questions', '❓', 'Вопросы и ответы', 'what=что; where=где; when=когда; why=почему; who=кто; how=как', 'Where do you live=Где ты живёшь; What do you want=Что ты хочешь; Why are you sad=Почему ты грустный', { qa: [['Where do you live?', 'I live in a small town']], grammar: [['___ is your birthday?', 'When', 'Who,Why,What', 'When — «когда», спрашиваем о дате.'], ['___ is that man?', 'Who', 'Where,When,How', 'Who — вопрос о человеке.']] }) ] },
  { title: 'Покупки и поездки', lessons: [
    L('c3-shop', '🛒', 'Покупки', 'shop=магазин; price=цена; money=деньги; cheap=дешёвый; expensive=дорогой; buy=покупать', 'How much is it=Сколько это стоит; I want to buy this=Я хочу это купить; It is too expensive=Это слишком дорого', { dialog: [['Can I help you?', 'Yes, I am looking for a bag.', ['No, I am a shop.', 'It is five o\'clock.']]] }),
    L('c3-travel', '✈️', 'Путешествия', 'airport=аэропорт; ticket=билет; train=поезд; hotel=отель/гостиница; map=карта; passport=паспорт', 'Where is the station=Где вокзал; I need a ticket=Мне нужен билет; Our hotel is near the sea=Наш отель у моря') ] },
  { title: 'Встречи', lessons: [
    L('c3-rest', '🍽️', 'Ресторан', 'menu=меню; waiter=официант; soup=суп; salad=салат; bill=счёт; delicious=вкусный', 'Can I have the menu=Можно мне меню; The soup is delicious=Суп очень вкусный; The bill please=Счёт, пожалуйста', { dialog: [['Are you ready to order?', 'Yes, I would like a salad.', ['I am a waiter.', 'The train is late.']]] }),
    L('c3-people', '🧑‍🤝‍🧑', 'Знакомство с людьми', 'neighbor=сосед; guest=гость; country=страна; city=город; job=работа; hobby=хобби/увлечение', 'Where are you from=Откуда ты; I am from Moldova=Я из Молдовы; What is your hobby=Какое у тебя хобби', { qa: [['Where are you from?', 'I am from Moldova']] }) ] }
] }); })();
