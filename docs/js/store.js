// Прогресс хранится только в браузере пользователя, регистрация не нужна.
// Запись: { "1": { due: "2026-12-31", count: 1 } }, ключ — номер суры, due — день повтора.
const FIRST_REPEAT_DAYS = 3; // после «Выучил»
const NEXT_REPEAT_DAYS = 5;  // после каждого «Повторить»

const progress = {
  memory: {},
  all() {
    try { return JSON.parse(localStorage.getItem('md.progress')) || {}; } catch { return this.memory; }
  },
  save(data) {
    this.memory = data;
    try { localStorage.setItem('md.progress', JSON.stringify(data)); } catch { /* останется до закрытия страницы */ }
  },
  // Нажали «Выучил» или «Повторить»
  mark(id) {
    const data = this.all();
    const count = (data[id]?.count || 0) + 1;
    data[id] = { due: addDays(count === 1 ? FIRST_REPEAT_DAYS : NEXT_REPEAT_DAYS), count };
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
function addDays(n) {
  const d = new Date();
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
