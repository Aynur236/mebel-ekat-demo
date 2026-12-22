/*
  ВСЁ, ЧТО МЕНЯЕТСЯ ПОД КОНКРЕТНУЮ ФИРМУ, ЛЕЖИТ ЗДЕСЬ.
  Цены и коэффициенты УСЛОВНЫЕ: перед передачей клиенту заменить на его прайс.
*/
window.CONFIG = {
  name: 'Мебель на заказ',
  city: 'Екатеринбург',
  whatsapp: '79000000000', // только цифры, начиная с 7
  seoTitle: 'кухни и шкафы на заказ, расчёт стоимости',
  tagline: 'Кухни, шкафы и детские зоны по размерам вашей квартиры. Больше 1000 довольных клиентов, дизайн-проект бесплатно.',
  cta: 'Рассчитать стоимость за 1 минуту',
  demoBar: 'Демо-концепт для @mebel_ekat_66. Цены и номер WhatsApp условные, поставим ваши',
  priceNote: 'Это ориентир по условным ставкам. Точную сумму назовём после замера.',

  form: {
    title: 'Отправьте расчёт нам в WhatsApp',
    lead: 'Откроется чат с готовым текстом: параметры и вилка цены уже внутри. Вам останется нажать «Отправить».',
    button: 'Открыть WhatsApp с заявкой',
    hello: 'Здравствуйте! Хочу узнать про мебель на заказ.',
    agree: 'Согласен на обработку персональных данных (имя и контакт)',
    policy: 'Имя и контакт нужны только для связи по вашей заявке. Сайт их не сохраняет: текст уходит в WhatsApp после вашего нажатия «Отправить». Чтобы удалить переписку и данные, напишите нам в том же чате. [РЕКВИЗИТЫ ОПЕРАТОРА от клиента]',
  },

  worksTitle: 'Наши работы',
  // photo: путь к файлу, например 'photos/kitchen-1.webp'. Пусто = заглушка.
  works: [
    { title: 'Угловая кухня под дуб', note: 'МДФ в плёнке, 4,2 м', photo: '' },
    { title: 'Шкаф-купе в прихожую', note: 'Две двери, одна с зеркалом', photo: '' },
    { title: 'Кухня в шпоне ореха', note: 'Прямая, 3 м', photo: '' },
    { title: 'Кухня в матовой эмали', note: 'П-образная, столешница из кварца', photo: '' },
    { title: 'Гардеробная', note: 'Открытые секции и штанги', photo: '' },
    { title: 'Детская зона', note: 'Шкаф, стол и полки в одном модуле', photo: '' },
  ],

  stagesTitle: 'Как мы работаем',
  stages: [
    { title: 'Замер', text: 'Приезжаем, измеряем стены, отмечаем розетки и трубы.' },
    { title: 'Проект', text: 'Рисуем мебель, подбираем материалы и фиксируем цену в договоре.' },
    { title: 'Производство', text: 'Кроим и собираем детали в цехе, проверяем до отправки.' },
    { title: 'Монтаж', text: 'Устанавливаем, регулируем фасады и убираем за собой.' },
  ],

  // Ставки (условные). rate у типа: кухни за погонный метр, шкафы за м² фасада.
  steps: [
    { title: 'Что будем делать', fields: [
      { id: 'type', type: 'choice', label: 'Тип мебели', value: 'k_corner', options: [
        { id: 'k_line', label: 'Кухня прямая', note: 'Вдоль одной стены', rate: 32000, icon: 'M4 5h24v7H4z' },
        { id: 'k_corner', label: 'Кухня угловая', note: 'По двум стенам', rate: 34000, icon: 'M4 5h24v7H11v16H4z' },
        { id: 'k_u', label: 'Кухня П-образная', note: 'По трём стенам', rate: 36000, icon: 'M4 5h24v23h-7V12H11v16H4z' },
        { id: 'coupe', label: 'Шкаф-купе', note: 'Раздвижные двери', rate: 14000, icon: 'M5 4h22v24H5zM16 4v24M13 14v5M19 14v5' },
        { id: 'dressing', label: 'Гардеробная', note: 'Открытые полки и штанги', rate: 11000, icon: 'M5 4h22v24H5zM14 4v24M5 11h9M5 19h9M14 9h13M18 9v11M22 9v11' },
      ] },
    ] },
    { title: 'Размеры', fields: [
      { id: 'length', type: 'number', label: 'Длина кухни', unit: 'пог. м', value: 3.6, min: 1.5, max: 10, step: 0.1,
        hint: 'Для угловой и П-образной сложите длины всех сторон.', showIf: (s) => s.type.startsWith('k_') },
      { id: 'width', type: 'number', label: 'Ширина', unit: 'м', value: 2.4, min: 0.8, max: 8, step: 0.1,
        showIf: (s) => !s.type.startsWith('k_') },
      { id: 'height', type: 'number', label: 'Высота', unit: 'м', value: 2.5, min: 1.8, max: 3.2, step: 0.1,
        showIf: (s) => !s.type.startsWith('k_') },
    ] },
    { title: 'Материалы', fields: [
      { id: 'facade', type: 'choice', label: 'Фасады', value: 'film', swatches: true, options: [
        { id: 'ldsp', label: 'ЛДСП', note: 'Практично и недорого', k: 1, color: '#c9ad85', swatch: 'repeating-linear-gradient(90deg,#c9ad85 0 5px,#c2a47b 5px 8px)' },
        { id: 'film', label: 'МДФ в плёнке', note: 'Много цветов, можно фрезеровку', k: 1.2, color: '#d8d0c1', swatch: '#d8d0c1' },
        { id: 'enamel', label: 'МДФ в эмали', note: 'Ровное покрытие любого оттенка', k: 1.5, color: '#8a9083', swatch: '#8a9083' },
        { id: 'veneer', label: 'Шпон', note: 'Натуральный рисунок дерева', k: 1.85, color: '#8a5f3d', swatch: 'repeating-linear-gradient(92deg,#8a5f3d 0 3px,#966a46 3px 9px,#7b5233 9px 11px)' },
      ] },
      { id: 'top', type: 'choice', label: 'Столешница', value: 'hpl', showIf: (s) => s.type.startsWith('k_'), options: [
        { id: 'hpl', label: 'Пластик на плите', price: 4500, color: '#6b625a' },
        { id: 'acryl', label: 'Искусственный камень', price: 14000, color: '#f4f0e8' },
        { id: 'quartz', label: 'Кварц', price: 22000, color: '#a9a49b' },
        { id: 'wood', label: 'Массив дерева', price: 16000, color: '#a5713f' },
      ] },
    ] },
    { title: 'Фурнитура и опции', fields: [
      { id: 'hardware', type: 'choice', label: 'Фурнитура', value: 'std', options: [
        { id: 'std', label: 'Стандартная', note: 'Петли и направляющие базового уровня', k: 0 },
        { id: 'premium', label: 'Blum / Hettich', note: 'Тихий ход и запас по ресурсу', k: 0.14 },
      ] },
      { id: 'extras', type: 'multi', label: 'Дополнительно', value: [], options: [
        { id: 'light', label: 'Подсветка', note: 'Светодиодная лента', price: 2500 },
        { id: 'soft', label: 'Доводчики', note: 'Двери и ящики закрываются мягко', price: 1800 },
      ] },
    ] },
  ],

  spread: { down: 0.08, up: 0.15 }, // ширина вилки: -8% … +15%

  // ФОРМУЛА (условная). units: пог. м у кухни, м² фасада у шкафа и гардеробной.
  calculate(s, option) {
    const kitchen = s.type.startsWith('k_');
    const units = kitchen ? s.length : s.width * s.height;
    const run = kitchen ? s.length : s.width; // длина для подсветки и доводчиков
    const body = units * option('type').rate * option('facade').k;
    const lines = [['Корпус и фасады', body]];
    if (kitchen) lines.push(['Столешница', s.length * option('top').price]);
    const hw = body * option('hardware').k;
    if (hw) lines.push(['Фурнитура Blum / Hettich', hw]);
    const price = (id) => this.steps[3].fields[1].options.find((o) => o.id === id).price;
    if (s.extras.includes('light')) lines.push(['Подсветка', run * price('light')]);
    if (s.extras.includes('soft')) lines.push(['Доводчики', run * price('soft')]);
    const sum = lines.reduce((a, l) => a + l[1], 0);
    const round = (n) => Math.round(n / 1000) * 1000;
    return { low: round(sum * (1 - this.spread.down)), high: round(sum * (1 + this.spread.up)), lines };
  },
};
