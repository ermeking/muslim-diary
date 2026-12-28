const undo = {}; // записи до нажатия, чтобы можно было отменить

const isKy = () => document.documentElement.lang === 'ky';

function renderSura(section, focus) {
  const id = section.dataset.sura;
  const box = section.querySelector('.act');
  const days = progress.daysLeft(id);
  box.replaceChildren();

  if (days === null || days === 0) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-small' + (days === null ? ' btn-line' : '');
    btn.textContent = TEXTS[isKy() ? 'ky' : 'ru'][days === null ? 'learn' : 'repeat'];
    btn.addEventListener('click', () => {
      undo[id] = { record: progress.all()[id] };
      progress.mark(id);
      renderSura(section, true);
    });
    box.append(btn);
  } else {
    const text = document.createElement('span');
    text.setAttribute('role', 'status');
    text.textContent = isKy() ? 'Жатталды, ' + days + ' күндөн кийин кайталоо'
      : 'Выучено, повтор через ' + days + ' ' + plural(days, 'день', 'дня', 'дней');
    box.append(text);
    if (undo[id]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'undo';
      btn.textContent = TEXTS[isKy() ? 'ky' : 'ru'].undo;
      btn.addEventListener('click', () => {
        progress.restore(id, undo[id].record);
        delete undo[id];
        renderSura(section, true);
      });
      box.append(btn);
    }
  }
  if (focus) box.querySelector('button')?.focus({ preventScroll: true });
}

// Соседние суры по порядку Корана. После последней ссылка ведёт к списку
function renderPager() {
  const lang = isKy() ? 'ky' : 'ru';
  const at = SURAS.findIndex(s => location.pathname.endsWith('/' + s.href));
  const link = (className, href, label, name) => {
    const a = Object.assign(document.createElement('a'), { className, href });
    a.append(Object.assign(document.createElement('small'), { textContent: label }), name);
    return a;
  };
  const named = s => s.id + '. ' + s[lang];
  const prev = SURAS[at - 1];
  const next = SURAS[at + 1];
  document.getElementById('pager').replaceChildren(...[
    prev && link('prev', prev.href, UI[lang].prevSura, named(prev)),
    next ? link('next', next.href, UI[lang].nextSura, named(next)) : link('next', 'sury.html', '', UI[lang].allSuras),
  ].filter(Boolean));
}

// Трудные слова перевода: подчёркнуты в самом переводе (объяснение по нажатию) и собраны списком под сурой
function renderHard() {
  const { words, basmala } = TEXTS[isKy() ? 'ky' : 'ru'];
  const [first, ...rest] = document.querySelectorAll('.sura .ru p');
  if (first.querySelector('.term') === null) {
    basmala.forEach(word => underline([first], word));
    words.forEach(word => underline([...rest, first], word));
  }
  document.getElementById('hard').replaceChildren(...words.map(([word, text]) => {
    const li = document.createElement('li');
    li.append(Object.assign(document.createElement('h3'), { textContent: word[0].toUpperCase() + word.slice(1) }),
      Object.assign(document.createElement('p'), { textContent: text }));
    return li;
  }));
}

function underline(lines, [word, text]) {
  for (const line of lines) {
    const node = [...line.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.data.includes(word));
    if (!node) continue;
    const part = node.splitText(node.data.indexOf(word));
    part.splitText(word.length);
    const link = Object.assign(document.createElement('a'), { href: '#hard', className: 'term' });
    link.addEventListener('click', event => {
      event.preventDefault();
      openNote(word[0].toUpperCase() + word.slice(1), text);
    });
    part.replaceWith(link);
    link.append(part);
    return;
  }
}

const renderAll = () => {
  renderHard();
  document.querySelectorAll('.sura').forEach(s => renderSura(s));
  renderPager();
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderAll(); });
document.addEventListener('langchange', renderAll);
addEventListener('pageshow', renderAll);
renderAll();
