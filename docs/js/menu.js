// Меню на всех страницах: темы по группам, главы, поиск, язык и тема. Создаётся при открытии и убирается при закрытии.
const MENU = {
  ru: {
    title: 'Меню', close: 'Закрыть меню', find: 'Найти тему или слово', none: 'Ничего не нашлось. Попробуйте другое слово.',
    home: 'Главная', diary: 'Мой дневник', report: 'Отчёт', chapters: 'Главы', word: 'Слово', topic: 'Тема', sura: 'Сура',
    lang: 'Язык', suras: 'Все суры и что значат номера', theme: 'Фон', light: 'Светлый', dark: 'Тёмный',
  },
  ky: {
    title: 'Меню', close: 'Менюну жабуу', find: 'Теманы же сөздү табуу', none: 'Эч нерсе табылган жок. Башка сөз менен издеп көрүңүз.',
    home: 'Башкы бет', diary: 'Менин күндөлүгүм', report: 'Жыйынтык', chapters: 'Бөлүмдөр', word: 'Сөз', topic: 'Тема', sura: 'Сүрө',
    lang: 'Тил', suras: 'Бардык сүрөлөр, номерлердин мааниси', theme: 'Фон', light: 'Жарык', dark: 'Караңгы',
  },
};
const CHEVRON = '<svg class="chev" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';

// Для поиска: без заглавных, и кыргызские буквы можно набирать русскими
const plain = s => s.toLowerCase().replace(/[ёүөң]/g, c => ({ ё: 'е', ү: 'у', ө: 'о', ң: 'н' })[c]).replace(/[-‘’'\u00a0]/g, ' ');

function openMenu(groupIndex) {
  const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  const here = PATH.find(b => b.page === page);
  const ready = typeof GLOSSARY !== 'undefined';
  let group = groupIndex ?? GROUPS.findIndex(g => g.page === page || g.pages.includes(page));
  let topic = here && !here.sura ? here.page : '';

  const el = (tag, props, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(Boolean));
    return node;
  };
  const chevron = () => el('span', { className: 'menu-chev', innerHTML: CHEVRON });
  const lang = () => document.documentElement.lang;
  const nameOf = book => (book.sura ? book.sura + '. ' : '') + book[lang()];
  const say = key => MENU[lang()][key];

  // «Понятно» или «2 из 9»; пока ничего не прочитано, пусто
  function state(read, total) {
    if (!read) return null;
    if (read < total) return el('span', { className: 'row-count', textContent: UI[lang()].short(read, total) });
    const ring = el('span', { className: 'ring on' });
    ring.setAttribute('role', 'img');
    ring.setAttribute('aria-label', UI[lang()].read);
    return ring;
  }

  function link(href, text, current, ...rest) {
    const a = el('a', { href }, el('span', { className: 'row-text', textContent: text }), ...rest);
    if (current) a.setAttribute('aria-current', 'page');
    return a;
  }

  // Кнопка, которая открывает и закрывает список под собой
  function toggle(props, list, open, ...children) {
    const button = el('button', { type: 'button', ...props }, ...children);
    button.setAttribute('aria-expanded', open);
    button.setAttribute('aria-controls', list.id);
    list.hidden = !open;
    return button;
  }

  function topicItem(book) {
    const { read, total } = steps.count(book);
    const row = el('div', { className: 'menu-row' }, link(book.page + '.html', nameOf(book), book === here && !location.hash, state(read, total)));
    if (book.sura) return el('li', {}, row);
    const list = el('ul', { id: 'menu-' + book.page, className: 'menu-chapters' }, ...book.chapters.map(([id, ru, ky]) => el('li', {},
      link(book.page + '.html#' + id, lang() === 'ky' ? ky : ru, book === here && location.hash === '#' + id, state(steps.isRead(book.page + '#' + id) ? 1 : 0, 1)))));
    const button = toggle({ className: 'icon-btn' }, list, topic === book.page, chevron());
    button.setAttribute('aria-label', say('chapters') + ': ' + book[lang()]);
    button.onclick = () => { topic = topic === book.page ? '' : book.page; renderTopics(list.id); };
    row.append(button);
    return el('li', {}, row, list);
  }

  // focusId: список, кнопку которого только что нажали. Она остаётся в фокусе и на экране
  function renderTopics(focusId) {
    topics.replaceChildren(...GROUPS.map((g, i) => {
      const books = g.pages.map(name => PATH.find(b => b.page === name));
      const count = books.map(b => steps.count(b)).reduce((a, b) => ({ read: a.read + b.read, total: a.total + b.total }));
      const list = el('ul', { id: 'menu-group-' + i, className: 'menu-topics' },
        g.page && el('li', {}, link(g.page + '.html', say('suras'), page === g.page)), ...books.map(topicItem));
      const button = toggle({ className: 'menu-group' }, list, group === i,
        el('span', { className: 'row-text', textContent: g[lang()] }), state(count.read, count.total), chevron());
      button.onclick = () => { group = group === i ? -1 : i; renderTopics(list.id); };
      return el('li', {}, button, list);
    }), ...[['index', 'home'], ['diary', 'diary'], ['report', 'report']].map(([name, key]) =>
      el('li', { className: 'menu-page' }, link(name + '.html', say(key), page === name))));
    const button = focusId && topics.querySelector(`[aria-controls="${focusId}"]`);
    if (button) {
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: 'nearest' });
    }
  }

  function renderResults() {
    const q = plain(find.value).trim();
    topics.hidden = Boolean(q);
    results.hidden = !q;
    if (!q) return;
    const has = item => plain((item.sura || '') + ' ' + item.ru + ' | ' + item.ky).includes(q);
    const books = PATH.filter(has).map(b => [b.page + '.html', nameOf(b), say(b.sura ? 'sura' : 'topic')]);
    const chapters = steps.list.filter(s => !s.book.sura && has(s)).map(s => [s.href, s[lang()], s.book[lang()]]);
    const glossary = typeof GLOSSARY === 'undefined' ? [] : Object.entries(GLOSSARY);
    let words = glossary.filter(([, w]) => has({ ru: w.ru[0], ky: w.ky[0] }));
    if (!books.length && !chapters.length && !words.length) words = glossary.filter(([, w]) => has({ ru: w.ru[1], ky: w.ky[1] }));
    const found = [...books, ...chapters, ...words.map(([id, w]) => ['slova.html#' + id, w[lang()][0], say('word')])];
    results.replaceChildren(...(found.length
      ? found.map(([href, text, about]) => el('li', {}, link(href, text, false, el('small', { textContent: about }))))
      : [el('li', { className: 'menu-none', textContent: say('none') })]));
  }

  function choice(key, options) {
    const box = el('div', { className: 'menu-choice' }, el('span', { textContent: say(key) }), ...options.map(([text, on, buttonId]) => {
      const button = el('button', { type: 'button', textContent: text });
      button.setAttribute('aria-pressed', on);
      button.onclick = () => {
        if (on) return;
        document.getElementById(buttonId).click();
        render();
        [...dialog.querySelectorAll('.menu-choice button')].find(b => b.textContent === text).focus();
      };
      return button;
    }));
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', say(key));
    return box;
  }

  function render() {
    const dark = document.documentElement.dataset.theme === 'dark';
    title.textContent = say('title');
    close.setAttribute('aria-label', say('close'));
    find.placeholder = say('find');
    find.setAttribute('aria-label', say('find'));
    renderTopics();
    renderResults();
    prefsBox.replaceChildren(
      choice('lang', [['Русский', lang() === 'ru', 'lang'], ['Кыргызча', lang() === 'ky', 'lang']]),
      choice('theme', [[say('light'), !dark, 'theme'], [say('dark'), dark, 'theme']]));
  }

  const title = el('h2', { id: 'menu-title' });
  const close = el('button', { type: 'button', className: 'icon-btn', autofocus: true, innerHTML: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' });
  const find = el('input', { type: 'search', className: 'find', autocomplete: 'off', enterKeyHint: 'search' });
  const topics = el('ul', { className: 'menu-list' });
  const results = el('ul', { className: 'menu-list menu-results' });
  const prefsBox = el('div', { className: 'menu-prefs' });
  results.setAttribute('aria-live', 'polite');
  const body = el('div', { className: 'menu-body' }, el('nav', {}, topics, results), prefsBox);
  const dialog = el('dialog', { className: 'menu' },
    el('div', { className: 'menu-head' }, title, close), find, body);
  dialog.setAttribute('aria-labelledby', 'menu-title');

  close.onclick = () => dialog.close();
  find.oninput = renderResults;
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('a')) dialog.close();
  });
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  render();
  dialog.showModal();
  (dialog.querySelector('[aria-current]') || dialog.querySelector('[aria-expanded="true"]'))?.scrollIntoView({ block: 'center' });

  // Слова для поиска нужны не на каждой странице, поэтому загружаются вместе с меню
  if (!ready) {
    const script = el('script', { src: document.querySelector('script[src*="menu.js"]').getAttribute('src').replace('menu.js', 'glossary.js') });
    script.onload = renderResults;
    document.head.append(script);
  }
}

document.getElementById('menu-btn').addEventListener('click', () => openMenu());
