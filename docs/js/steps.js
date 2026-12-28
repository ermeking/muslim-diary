// Что уже понятно. md.read: { "wudu#gusl": "2026-12-28" }, md.last — глава, которую открывали последней.
const UI = {
  ru: {
    mark: 'Понятно, дальше', read: 'Понятно', undo: 'Снять отметку', start: 'Начать', resume: 'Продолжить', further: 'Дальше',
    nextBook: 'Следующая тема', all: 'Все темы', video: 'Посмотреть видео', count: (n, total) => 'Понятно ' + n + ' из ' + total, short: (n, total) => n + ' из ' + total,
    close: 'Вернуться к чтению', dictionary: 'Открыть в словаре',
  },
  ky: {
    mark: 'Түшүнүктүү, кийинкиси', read: 'Түшүнүктүү', undo: 'Белгини алып салуу', start: 'Баштоо', resume: 'Улантуу', further: 'Кийинкиси',
    nextBook: 'Кийинки тема', all: 'Бардык темалар', video: 'Видеону көрүү', count: (n, total) => 'Түшүнүктүү: ' + n + ' / ' + total, short: (n, total) => n + ' / ' + total,
    close: 'Окуган жерге кайтуу', dictionary: 'Сөздүктөн ачуу',
  },
};

const steps = {
  // Все шаги подряд. У суры нет глав, она пройдена, когда нажато «Выучил»
  list: PATH.flatMap(b => b.sura
    ? [{ key: b.page, book: b, href: b.page + '.html', ru: b.ru, ky: b.ky }]
    : b.chapters.map(([id, ru, ky]) => ({ key: b.page + '#' + id, book: b, href: b.page + '.html#' + id, ru, ky }))),
  isRead(key) {
    const sura = PATH.find(b => b.sura && b.page === key)?.sura;
    return sura ? progress.daysLeft(sura) !== null : key in store.read('read', {});
  },
  mark(key) { store.write('read', { ...store.read('read', {}), [key]: addDays(0) }); },
  unmark(key) {
    const data = { ...store.read('read', {}) };
    delete data[key];
    store.write('read', data);
  },
  visit(key) { store.write('last', key); },
  count(book) {
    const list = this.list.filter(s => book ? s.book === book : !s.book.side);
    return { read: list.filter(s => this.isRead(s.key)).length, total: list.length };
  },
  // Следующая тема пути. У отдельной ветки (side) её нет, и последняя тема ведёт к списку тем
  nextBook(book) {
    const next = PATH[PATH.indexOf(book) + 1];
    return book.side || !next || next.side ? null : next;
  },
  started() { return Boolean(store.read('last', '')) || this.count().read > 0; },
  // Куда вести по «Продолжить»: последняя открытая глава, а если она понятна, то ближайшая непройденная за ней
  resume() {
    const last = this.list.find(s => s.key === store.read('last', ''));
    if (last?.book.side) {
      const side = this.list.filter(s => s.book === last.book);
      const next = side.slice(side.indexOf(last)).find(s => !this.isRead(s.key));
      if (next) return next;
    }
    const main = this.list.filter(s => !s.book.side);
    const from = Math.max(0, main.indexOf(last));
    return [...main.slice(from), ...main.slice(0, from)].find(s => !this.isRead(s.key)) || null;
  },
};
