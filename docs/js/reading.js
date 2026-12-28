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

// Ссылка на следующую тему пути, как в конце других страниц
function renderPager() {
  const lang = isKy() ? 'ky' : 'ru';
  const next = steps.nextBook(PATH.find(b => location.pathname.endsWith('/' + b.page + '.html')));
  const link = document.createElement('a');
  link.className = 'next';
  link.href = next ? next.page + '.html' : 'index.html#path';
  const label = document.createElement('small');
  label.textContent = next ? UI[lang].nextBook : '';
  const name = document.createElement('span');
  name.textContent = next ? next[lang] : UI[lang].all;
  link.append(label, name);
  document.getElementById('pager').replaceChildren(link);
}

const renderAll = () => {
  document.querySelectorAll('.sura').forEach(s => renderSura(s));
  renderPager();
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderAll(); });
document.addEventListener('langchange', renderAll);
addEventListener('pageshow', renderAll);
renderAll();
