// Прогресс и записи дневника хранятся только в браузере пользователя, регистрация не нужна.
const store = {
  memory: {},
  read(key, empty) {
    if (key in this.memory) return this.memory[key];
    try { return JSON.parse(localStorage.getItem('md.' + key)) ?? empty; } catch { return empty; }
  },
  // false — браузер не дал сохранить, запись останется только до закрытия страницы
  write(key, data) {
    try {
      localStorage.setItem('md.' + key, JSON.stringify(data));
      delete this.memory[key];
      return true;
    } catch { this.memory[key] = data; return false; }
  },
};

// Суры, которые можно учить. id — номер суры в Коране
const SURAS = [
  { id: '1', href: 'fatiha.html', ru: 'Аль-Фатиха', ky: 'Фатиха сүрөсү' },
  { id: '78', href: 'an-naba.html', ru: 'Ан-Наба', ky: 'Наба сүрөсү' },
  { id: '79', href: 'an-naziat.html', ru: 'Ан-Назиат', ky: 'Назиат сүрөсү' },
  { id: '80', href: 'abasa.html', ru: 'Абаса', ky: 'Абаса сүрөсү' },
  { id: '81', href: 'at-takvir.html', ru: 'Ат-Таквир', ky: 'Таквир сүрөсү' },
  { id: '82', href: 'al-infitar.html', ru: 'Аль-Инфитар', ky: 'Инфитар сүрөсү' },
  { id: '83', href: 'al-mutaffifin.html', ru: 'Аль-Мутаффифин', ky: 'Мутаффифин сүрөсү' },
  { id: '84', href: 'al-inshikak.html', ru: 'Аль-Иншикак', ky: 'Иншикак сүрөсү' },
  { id: '85', href: 'al-buruj.html', ru: 'Аль-Бурудж', ky: 'Буруж сүрөсү' },
  { id: '86', href: 'at-tarik.html', ru: 'Ат-Тарик', ky: 'Тарик сүрөсү' },
  { id: '87', href: 'al-ala.html', ru: 'Аль-А‘ля', ky: 'Аъла сүрөсү' },
  { id: '88', href: 'al-gashiya.html', ru: 'Аль-Гашия', ky: 'Гашия сүрөсү' },
  { id: '89', href: 'al-fajr.html', ru: 'Аль-Фаджр', ky: 'Фажр сүрөсү' },
  { id: '90', href: 'al-balad.html', ru: 'Аль-Баляд', ky: 'Балад сүрөсү' },
  { id: '91', href: 'ash-shams.html', ru: 'Аш-Шамс', ky: 'Шамс сүрөсү' },
  { id: '92', href: 'al-layl.html', ru: 'Аль-Ляйль', ky: 'Лайл сүрөсү' },
  { id: '93', href: 'ad-duha.html', ru: 'Ад-Духа', ky: 'Духа сүрөсү' },
  { id: '94', href: 'ash-sharh.html', ru: 'Аш-Шарх', ky: 'Шарх сүрөсү' },
  { id: '95', href: 'at-tin.html', ru: 'Ат-Тин', ky: 'Тин сүрөсү' },
  { id: '96', href: 'al-alyak.html', ru: 'Аль-Аляк', ky: 'Алак сүрөсү' },
  { id: '97', href: 'al-kadr.html', ru: 'Аль-Кадр', ky: 'Кадыр сүрөсү' },
  { id: '98', href: 'al-bayyina.html', ru: 'Аль-Баййина', ky: 'Баййина сүрөсү' },
  { id: '99', href: 'az-zalzala.html', ru: 'Аз-Зальзаля', ky: 'Залзала сүрөсү' },
  { id: '100', href: 'al-adiyat.html', ru: 'Аль-Адият', ky: 'Адият сүрөсү' },
  { id: '101', href: 'al-karia.html', ru: 'Аль-Кариа', ky: 'Кариа сүрөсү' },
  { id: '102', href: 'at-takasur.html', ru: 'Ат-Такасур', ky: 'Такасур сүрөсү' },
  { id: '103', href: 'al-asr.html', ru: 'Аль-Аср', ky: 'Аср сүрөсү' },
  { id: '104', href: 'al-humaza.html', ru: 'Аль-Хумаза', ky: 'Хумаза сүрөсү' },
  { id: '105', href: 'al-fil.html', ru: 'Аль-Филь', ky: 'Фил сүрөсү' },
  { id: '106', href: 'quraysh.html', ru: 'Курайш', ky: 'Курайш сүрөсү' },
  { id: '107', href: 'al-maun.html', ru: 'Аль-Маун', ky: 'Маун сүрөсү' },
  { id: '108', href: 'kausar.html', ru: 'Аль-Каусар', ky: 'Каусар сүрөсү' },
  { id: '109', href: 'kafirun.html', ru: 'Аль-Кафирун', ky: 'Кафирун сүрөсү' },
  { id: '110', href: 'an-nasr.html', ru: 'Ан-Наср', ky: 'Наср сүрөсү' },
  { id: '111', href: 'al-masad.html', ru: 'Аль-Масад', ky: 'Масад сүрөсү' },
  { id: '112', href: 'ihlas.html', ru: 'Аль-Ихлас', ky: 'Ихлас сүрөсү' },
  { id: '113', href: 'falyak.html', ru: 'Аль-Фаляк', ky: 'Фалак сүрөсү' },
  { id: '114', href: 'an-nas.html', ru: 'Ан-Нас', ky: 'Нас сүрөсү' },
];
// В каком порядке их легче учить: по нему дневник подсказывает следующую
const LEARN_ORDER = ['1', '108', '112', '113', '114', '103', '110', '106', '111', '109', '105', '107', '104', '97', '102', '99', '94', '95', '101', '93', '100', '96', '98', '87', '91', '92', '90', '88', '89', '86', '82', '85', '84', '81', '83', '80', '79', '78'];

// md.progress: { "1": { due: "2026-12-31", count: 2, learned: "2026-12-23", repeats: ["2026-12-26"] } }
// due — день повтора, count — «Выучил» и все повторы. У старых записей дат learned и repeats может не быть.
const FIRST_REPEAT_DAYS = 3; // после «Выучил»
const NEXT_REPEAT_DAYS = 5;  // после каждого «Повторить»

const progress = {
  all() { return store.read('progress', {}); },
  save(data) { return store.write('progress', data); },
  // Нажали «Выучил» или «Повторить»
  mark(id) {
    const data = this.all();
    const old = data[id];
    data[id] = old
      ? { ...old, due: addDays(NEXT_REPEAT_DAYS), count: old.count + 1, repeats: [...(old.repeats || []), addDays(0)] }
      : { due: addDays(FIRST_REPEAT_DAYS), count: 1, learned: addDays(0) };
    this.save(data);
  },
  // Вернуть прежнюю запись после случайного нажатия
  restore(id, record) {
    const data = this.all();
    if (record) data[id] = record; else delete data[id];
    this.save(data);
  },
  // null — ещё не выучен; 0 — пора повторить; иначе дней до повтора
  daysLeft(id) {
    const record = this.all()[id];
    if (!record) return null;
    return Math.max(0, Math.round((parseDay(record.due) - parseDay(addDays(0))) / 864e5));
  },
};

// Раньше прогресс считался по аятам Аль-Фатихи, ключи "1:1" … "1:7". Если были выучены все семь,
// сура считается выученной, а повтор назначается на самый ранний из их дней.
(function fromAyahs() {
  const data = progress.all();
  const keys = Object.keys(data).filter(k => k.includes(':'));
  if (!keys.length) return;
  const old = keys.map(k => data[k]);
  keys.forEach(k => delete data[k]);
  if (!data['1'] && old.length === 7) {
    data['1'] = { due: old.map(r => r.due).sort()[0], count: Math.min(...old.map(r => r.count)) };
  }
  progress.save(data);
})();

// Дни считаются по местному календарю: повтор наступает в полночь, а не через 24 часа.
function addDays(n, from) {
  const d = from ? new Date(from + 'T12:00') : new Date();
  d.setDate(d.getDate() + n);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

function parseDay(day) {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function plural(n, one, few, many) {
  const d = n % 10, h = n % 100;
  if (d === 1 && h !== 11) return one;
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
}
