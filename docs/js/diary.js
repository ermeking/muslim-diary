// «Мой дневник». Каждый раздел живёт сам по себе: если убрать его из diary.html, остальные работают.
const $ = id => document.getElementById(id);
const text = () => TEXTS[document.documentElement.lang];
const undone = {}; // записи сур до нажатия, чтобы можно было отменить
let today = addDays(0);
let shown = today; // день, который открыт в намазах и заметке

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function suraState(left) {
  if (isKy()) return left === null ? 'Азырынча жаттала элек' : left === 0 ? 'Кайталоо убактысы келди' : 'Жатталды, ' + left + ' күндөн кийин кайталоо';
  return left === null ? 'Ещё не выучена' : left === 0 ? 'Пора повторить' : 'Выучена, повтор через ' + left + ' ' + plural(left, 'день', 'дня', 'дней');
}

function renderSuras(focusId) {
  const list = $('sura-list');
  if (!list) return;
  const t = text();
  // Учат по одной: видны выученные суры и следующая за ними
  const next = SURAS.find(s => s.id === LEARN_ORDER.find(id => progress.daysLeft(id) === null));
  list.replaceChildren(...SURAS.filter(s => s === next || progress.daysLeft(s.id) !== null).map(sura => {
    const left = progress.daysLeft(sura.id);
    const name = sura.id + '. ' + sura[document.documentElement.lang];
    const row = el('li', { className: 'sura-row' }, el('div', {},
      el('h3', {}, el('a', { href: sura.href, textContent: name })),
      el('p', { className: 'small', textContent: suraState(left) })));
    const button = (className, label, action) => {
      const btn = el('button', { type: 'button', className, textContent: label });
      btn.setAttribute('aria-label', label + ': ' + name);
      btn.addEventListener('click', () => { action(); renderSuras(sura.id); });
      row.append(btn);
      if (focusId === sura.id) queueMicrotask(() => btn.focus({ preventScroll: true }));
    };
    if (!left) {
      button('btn btn-small' + (left === null ? ' btn-line' : ''), left === null ? t.learn : t.repeat, () => {
        undone[sura.id] = { record: progress.all()[sura.id] };
        progress.mark(sura.id);
      });
    } else if (undone[sura.id]) {
      button('undo', t.undo, () => {
        progress.restore(sura.id, undone[sura.id].record);
        delete undone[sura.id];
      });
    }
    return row;
  }));
}

function renderDay() {
  const record = days.get(shown);
  if ($('salah')) {
    const near = shown === today ? (isKy() ? 'Бүгүн, ' : 'Сегодня, ') : shown === addDays(-1, today) ? (isKy() ? 'Кечээ, ' : 'Вчера, ') : '';
    $('when').textContent = near + dayText(shown);
    $('next').disabled = shown >= today;
    $('prayers').hidden = Boolean(record.x);
    $('excused-text').hidden = !record.x;
    $('excused').setAttribute('aria-pressed', Boolean(record.x));
    document.querySelectorAll('[data-prayer]').forEach(btn => btn.setAttribute('aria-pressed', Boolean(record.p[btn.dataset.prayer])));
  }
  const note = $('note-text');
  if (note && note.value !== record.note) note.value = record.note;
}

function renderQada() {
  const t = text();
  const left = qada.get();
  document.querySelectorAll('[data-qada]').forEach(row => {
    const [less, more] = row.querySelectorAll('button');
    const name = t['p' + row.dataset.qada];
    row.querySelector('output').textContent = left[row.dataset.qada];
    less.disabled = left[row.dataset.qada] === 0;
    less.setAttribute('aria-label', name + ': ' + t.less);
    more.setAttribute('aria-label', name + ': ' + t.more);
  });
}

function render() {
  // Наступил новый день, пока страница была открыта
  if (today !== addDays(0)) {
    if (shown === today) shown = addDays(0);
    today = addDays(0);
  }
  renderSuras();
  renderDay();
  renderQada();
}

if ($('salah')) {
  const go = n => { shown = addDays(n, shown); renderDay(); };
  $('prev').addEventListener('click', () => go(-1));
  $('next').addEventListener('click', () => go(1));
  document.querySelectorAll('[data-prayer]').forEach(btn => btn.addEventListener('click', () => {
    const p = [...days.get(shown).p];
    p[btn.dataset.prayer] = p[btn.dataset.prayer] ? 0 : 1;
    days.set(shown, { p });
    renderDay();
  }));
  $('excused').addEventListener('click', () => {
    days.set(shown, { x: days.get(shown).x ? 0 : 1 });
    renderDay();
  });
}
$('note-text')?.addEventListener('input', e => days.set(shown, { note: e.target.value }));
document.querySelectorAll('[data-step]').forEach(btn => btn.addEventListener('click', () => {
  const left = [...qada.get()];
  const i = btn.closest('[data-qada]').dataset.qada;
  left[i] = Math.min(99999, Math.max(0, left[i] + Number(btn.dataset.step)));
  qada.set(left);
  renderQada();
}));

$('off').hidden = store.write('test', 1);
try { localStorage.removeItem('md.test'); } catch { /* память отключена */ }
document.addEventListener('langchange', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
addEventListener('pageshow', render);
render();
