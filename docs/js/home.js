// Главная: приветствие новичку или «Продолжить», галочки и счёт у тем
function render() {
  const t = applyLang();
  const lang = document.documentElement.lang;
  const ui = UI[lang];
  const started = steps.started() || SURAS.some(s => progress.daysLeft(s.id) !== null);
  document.getElementById('hero-new').hidden = started;
  document.getElementById('hero-learner').hidden = !started;

  const next = steps.resume();
  const { read, total } = steps.count();
  document.getElementById('again').textContent = next ? t.again : t.done;
  document.getElementById('place').hidden = !next;
  if (next) {
    document.getElementById('place').textContent = next.book.sura ? next[lang]
      : t.place.replace('{тема}', next.book[lang]).replace('{глава}', next[lang]);
  }
  const button = document.getElementById('resume');
  button.href = next ? next.href : 'diary.html';
  button.textContent = next ? t.resume : t.d2;
  document.getElementById('progress-text').textContent = t.count.replace('{n}', read).replace('{всего}', total);

  // Суры, которые сегодня пора повторить
  const due = SURAS.filter(s => progress.daysLeft(s.id) === 0);
  const box = document.getElementById('due');
  box.hidden = !due.length;
  box.replaceChildren(t.due, ...due.flatMap((s, i) => {
    const link = document.createElement('a');
    link.href = s.href;
    link.textContent = s[lang];
    return i ? [', ', link] : [link];
  }));

  document.querySelectorAll('.stage a.row').forEach(row => {
    row.querySelectorAll('.row-count, .ring').forEach(el => el.remove());
    const book = PATH.find(b => b.page + '.html' === row.getAttribute('href'));
    const state = steps.count(book);
    const done = state.total > 0 && state.read === state.total;
    row.classList.toggle('is-read', done);
    if (!state.read) return;
    const mark = document.createElement('span');
    mark.className = done ? 'ring on' : 'row-count';
    if (done) {
      mark.setAttribute('role', 'img');
      mark.setAttribute('aria-label', ui.read);
    } else mark.textContent = ui.short(state.read, state.total);
    row.querySelector('.chev').before(mark);
  });
}

document.addEventListener('langchange', render);

const fade = () => document.documentElement.style.setProperty('--fade', Math.min(1, Math.max(0, scrollY / 140)));
addEventListener('scroll', fade, { passive: true });
// Возврат кнопкой «Назад» или на следующий день: пересчитать прогресс
addEventListener('pageshow', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
render();
fade();
