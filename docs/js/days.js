// Отметки намазов, заметки, пропущенные намазы и даты. Общее для дневника и отчёта.
// md.days: { "2026-12-28": { p: [1, 1, 0, 0, 0], x: 1, note: "…" } }
//   p — отмеченные намазы от фаджра до иша, x — день, когда женщина не читает намаз. Пустые поля не хранятся.
// md.qada: [2, 0, 1, 0, 0, 0] — сколько осталось восполнить, последний витр. Меняет только сам человек.
const days = {
  all() { return store.read('days', {}); },
  get(day) {
    const record = this.all()[day] || {};
    return { p: record.p || [0, 0, 0, 0, 0], x: record.x || 0, note: record.note || '' };
  },
  set(day, change) {
    const data = this.all();
    const next = { ...this.get(day), ...change };
    const record = {};
    if (next.p.some(Boolean)) record.p = next.p;
    if (next.x) record.x = 1;
    if (next.note.trim()) record.note = next.note;
    if (Object.keys(record).length) data[day] = record; else delete data[day];
    return store.write('days', data);
  },
};

const qada = {
  get() { return store.read('qada', [0, 0, 0, 0, 0, 0]); },
  set(list) { return store.write('qada', list); },
};

const MONTHS = {
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  ky: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  // «5-декабрда», то есть «5 декабря» на вопрос «когда»
  kyWhen: ['январда', 'февралда', 'мартта', 'апрелде', 'майда', 'июнда', 'июлда', 'августта', 'сентябрда', 'октябрда', 'ноябрда', 'декабрда'],
};
const WEEKDAYS = { ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], ky: ['Жк', 'Дш', 'Шш', 'Шр', 'Бш', 'Жм', 'Иш'] };

const isKy = () => document.documentElement.lang === 'ky';
const weekday = day => WEEKDAYS[isKy() ? 'ky' : 'ru'][new Date(parseDay(day)).getUTCDay()];

// «28 декабря» или «28-декабрь». Год пишется, только если он не нынешний
function dayText(day, when) {
  const [y, m, d] = day.split('-').map(Number);
  const other = y !== new Date().getFullYear();
  if (isKy()) return (other ? y + '-жыл, ' : '') + d + '-' + MONTHS[when ? 'kyWhen' : 'ky'][m - 1];
  return d + ' ' + MONTHS.ru[m - 1] + (other ? ' ' + y : '');
}
