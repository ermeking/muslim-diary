// Главная: приветствие новичку или «Продолжить», галочки и счёт у групп тем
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

  document.getElementById('how').hidden = started;
  document.querySelectorAll('[data-group]').forEach(row => {
    row.querySelectorAll('.row-count, .ring').forEach(el => el.remove());
    const counts = GROUPS[row.dataset.group].pages.map(name => steps.count(PATH.find(b => b.page === name)));
    const done = counts.reduce((sum, c) => sum + c.read, 0);
    const all = counts.reduce((sum, c) => sum + c.total, 0);
    if (!done) return;
    const mark = document.createElement('span');
    mark.className = done === all ? 'ring on' : 'row-count';
    if (done === all) {
      mark.setAttribute('role', 'img');
      mark.setAttribute('aria-label', ui.read);
    } else mark.textContent = ui.short(done, all);
    row.querySelector('.chev').before(mark);
  });
  fitScene();
}

document.addEventListener('langchange', render);
document.querySelectorAll('button[data-group]').forEach(row => row.addEventListener('click', () => openMenu(Number(row.dataset.group))));

// На невысоком экране текст достал бы до путника: рисунок опускается ниже текста
function fitScene() {
  const hero = document.querySelector('.hero');
  const items = [...hero.querySelectorAll('.btn, p')].filter(el => el.offsetParent);
  const bottom = Math.max(...items.map(el => el.getBoundingClientRect().bottom)) + scrollY;
  const height = innerWidth < 900 ? Math.min(bottom / .64, innerWidth * 2.6) : 0;
  document.body.style.setProperty('--scene-h', Math.round(height) + 'px');
  fade();
}

// Сначала вместе с текстом прокручивается опущенный рисунок, потом фон размывается
function fade() {
  const extra = Math.max(0, parseInt(document.body.style.getPropertyValue('--scene-h')) - innerHeight || 0);
  document.body.style.setProperty('--shift', -Math.min(extra, Math.max(0, scrollY)) + 'px');
  document.documentElement.style.setProperty('--fade', Math.min(1, Math.max(0, (scrollY - extra) / 140)));
}
addEventListener('scroll', fade, { passive: true });
// Возврат кнопкой «Назад» или на следующий день: пересчитать прогресс
addEventListener('pageshow', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
addEventListener('resize', fitScene);
document.fonts?.ready.then(fitScene);
render();
fade();
