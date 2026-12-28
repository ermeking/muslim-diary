// «Отчёт». Разделы можно убирать из report.html по одному, как и в дневнике.
const $ = id => document.getElementById(id);
const text = () => TEXTS[document.documentElement.lang];
let week = 0;    // на сколько недель назад смотрим
let message = ''; // ключ текста под кнопками копии
let incoming = null; // записи из файла, которые ждут подтверждения

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function renderLearning() {
  if (!$('learning')) return;
  const lang = document.documentElement.lang;
  const ui = UI[lang];
  const { read, total } = steps.count();
  $('learn-sum').textContent = isKy() ? 'Түшүнүктүү болгон бөлүмдөр: ' + total + ' ичинен ' + read + '.' : 'Понятно глав: ' + read + ' из ' + total + '.';
  // Отдельная ветка «Девушкам и женщинам» видна, только если её открывали
  $('learn-list').replaceChildren(...PATH.filter(b => !b.sura && (!b.side || steps.count(b).read)).map(b => {
    const n = steps.count(b);
    const state = n.read === n.total ? el('span', { className: 'ring on' }) : el('span', { className: 'row-count', textContent: ui.short(n.read, n.total) });
    if (n.read === n.total) {
      state.setAttribute('role', 'img');
      state.setAttribute('aria-label', ui.read);
    }
    return el('li', {}, el('a', { className: 'row', href: b.page + '.html' }, el('span', { className: 'row-text', textContent: b[lang] }), state));
  }));
}

function renderSuras() {
  const list = $('sura-list');
  if (!list) return;
  const ky = isKy();
  const all = progress.all();
  const learned = SURAS.filter(s => all[s.id]);
  const n = learned.length;
  const repeats = learned.reduce((sum, s) => sum + all[s.id].count - 1, 0);
  $('sura-sum').textContent = !n ? (ky ? 'Бул жерде жатталган сүрөлөр пайда болот.' : 'Здесь появятся выученные суры.')
    : ky ? n + ' сүрө жатталды' + (repeats ? ', ' + repeats + ' жолу кайталанды.' : '.')
    : plural(n, 'Выучена ', 'Выучены ', 'Выучено ') + n + ' ' + plural(n, 'сура', 'суры', 'сур') + (repeats ? ', повторений ' + repeats + '.' : '.');
  list.replaceChildren(...learned.map(s => {
    const { due, count, learned: day } = all[s.id];
    const r = count - 1;
    const done = ky
      ? (day ? dayText(day, true) + (r ? ' жатталып, ' : ' жатталган') : r ? '' : 'Жатталган') + (r ? r + ' жолу кайталанган' : '')
      : 'Выучена' + (day ? ' ' + dayText(day) : '') + (r ? ', повторена ' + r + ' ' + plural(r, 'раз', 'раза', 'раз') : '');
    const next = progress.daysLeft(s.id) === 0 ? (ky ? 'Кайталоо убактысы келди' : 'Пора повторить')
      : ky ? dayText(due, true) + ' кайталоо керек' : 'Повтор ' + dayText(due);
    return el('li', {}, el('h3', { textContent: s[ky ? 'ky' : 'ru'] }),
      el('p', { className: 'small', textContent: done }), el('p', { className: 'small', textContent: next }));
  }));
}

function renderWeek() {
  if (!$('salah')) return;
  const t = text();
  const list = [6, 5, 4, 3, 2, 1, 0].map(i => addDays(-i - week * 7));
  const [first, last] = [list[0], list[6]];
  $('when').textContent = first.slice(0, 7) === last.slice(0, 7)
    ? dayText(last).replace(/^(.*?)(\d+)(?=[ -](?!жыл)\D)/, (_, year, d) => year + Number(first.slice(8)) + '–' + d)
    : dayText(first) + ' – ' + dayText(last);
  $('next').disabled = week === 0;
  $('prev').disabled = !Object.keys(days.all()).some(day => day < first);
  $('week-days').replaceChildren(el('td', {}), ...list.map(day =>
    el('th', { scope: 'col' }, weekday(day), el('br'), String(Number(day.slice(8))))));
  const records = list.map(day => days.get(day));
  document.querySelectorAll('[data-prayer]').forEach(row => {
    row.querySelectorAll('td').forEach(td => td.remove());
    row.append(...records.map((r, i) => {
      const on = r.p[row.dataset.prayer];
      const ring = el('span', { className: 'ring' + (r.x ? ' skip' : on ? ' on' : '') });
      ring.setAttribute('role', 'img');
      ring.setAttribute('aria-label', dayText(list[i]) + ', ' + (r.x ? t.exc : on ? t.on : t.offm));
      return el('td', {}, ring);
    }));
  });
  const count = records.reduce((sum, r) => sum + (r.x ? 0 : r.p.filter(Boolean).length), 0);
  $('week-count').textContent = (isKy() ? 'Белгиленген намаздар: ' : 'Отмечено намазов: ') + count;
}

function renderQada() {
  if (!$('qada')) return;
  const t = text();
  $('qada-left').textContent = qada.get().map((n, i) => n ? t['p' + i] + ' ' + n : '').filter(Boolean).join(', ') || t.none;
}

function renderNotes() {
  if (!$('notes')) return;
  const list = Object.entries(days.all()).filter(([, r]) => r.note).sort(([a], [b]) => a < b ? 1 : -1);
  $('no-notes').hidden = list.length > 0;
  $('note-list').replaceChildren(...list.map(([day, r]) =>
    el('li', {}, el('h3', { textContent: dayText(day) }), el('p', { className: 'text', textContent: r.note }))));
}

function renderCopy() {
  $('copy-main').hidden = Boolean(incoming);
  $('copy-ask').hidden = !incoming;
  $('copy-msg').textContent = message ? text()[message] : '';
}

function render() {
  renderLearning();
  renderSuras();
  renderWeek();
  renderQada();
  renderNotes();
  renderCopy();
}

// Из файла берём только то, что похоже на записи дневника, остальное отбрасываем
function clean(file) {
  if (file?.app !== 'muslim-diary') return null;
  const isDay = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && new Date(parseDay(d)).toISOString().slice(0, 10) === d;
  const number = n => Number.isInteger(n) && n >= 0 && n <= 99999;
  const out = { progress: {}, days: {}, qada: [0, 0, 0, 0, 0, 0], read: {} };
  for (const [id, r] of Object.entries(file.progress || {})) {
    if (!/^\d{1,3}$/.test(id) || !isDay(r?.due) || !number(r.count) || r.count < 1) continue;
    out.progress[id] = { due: r.due, count: r.count };
    if (isDay(r.learned)) out.progress[id].learned = r.learned;
    if (Array.isArray(r.repeats)) out.progress[id].repeats = r.repeats.filter(isDay);
  }
  for (const [day, r] of Object.entries(file.days || {})) {
    if (!isDay(day) || !r) continue;
    const record = {};
    if (Array.isArray(r.p) && r.p.length === 5) record.p = r.p.map(v => v ? 1 : 0);
    if (r.x) record.x = 1;
    if (typeof r.note === 'string' && r.note.trim()) record.note = r.note.slice(0, 5000);
    if (Object.keys(record).length) out.days[day] = record;
  }
  for (const [key, day] of Object.entries(file.read || {})) {
    if (/^[a-z-]+#[a-z0-9-]+$/.test(key) && isDay(day)) out.read[key] = day;
  }
  if (Array.isArray(file.qada) && file.qada.length === 6 && file.qada.every(number)) out.qada = file.qada;
  return out;
}

const hasRecords = () => Object.keys(progress.all()).length > 0 || Object.keys(days.all()).length > 0 || qada.get().some(Boolean) || Object.keys(store.read('read', {})).length > 0;

function restore(data) {
  const saved = [progress.save(data.progress), store.write('days', data.days), qada.set(data.qada), store.write('read', data.read)].every(Boolean);
  incoming = null;
  week = 0;
  message = saved ? 'done' : 'fail';
  render();
  $('load').focus();
}

$('prev')?.addEventListener('click', () => { week++; renderWeek(); });
$('next')?.addEventListener('click', () => { week--; renderWeek(); });

$('save').addEventListener('click', () => {
  const data = { app: 'muslim-diary', version: 1, saved: addDays(0), progress: progress.all(), days: days.all(), qada: qada.get(), read: store.read('read', {}) };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  const link = el('a', { href: url, download: 'dnevnik-' + addDays(0) + '.json' });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  message = 'saved';
  renderCopy();
});
$('load').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  let data = null;
  try { data = clean(JSON.parse(await file.text())); } catch { /* не JSON */ }
  e.target.value = ''; // чтобы можно было выбрать тот же файл ещё раз
  message = data ? '' : 'bad';
  if (data && !hasRecords()) { restore(data); return; }
  incoming = data;
  renderCopy();
  if (data) $('no').focus();
});
$('yes').addEventListener('click', () => restore(incoming));
$('no').addEventListener('click', () => { incoming = null; renderCopy(); $('load').focus(); });

document.addEventListener('langchange', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
addEventListener('pageshow', render);
render();
