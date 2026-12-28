// Суры, которые можно учить. Название берётся из текстов страницы.
const SURAS = [{ id: '1', href: 'fatiha.html', name: 'a1t' }];

function render() {
  const t = applyLang();
  const learned = SURAS.map(s => ({ ...s, days: progress.daysLeft(s.id) }))
    .filter(s => s.days !== null)
    .sort((a, b) => a.days - b.days);
  document.getElementById('hero-new').hidden = learned.length > 0;
  document.getElementById('hero-learner').hidden = learned.length === 0;
  if (!learned.length) return;
  const due = learned.filter(s => s.days === 0).length;
  document.getElementById('due-text').textContent = t.status(due, learned[0].days);
  document.getElementById('due-btn').textContent = t.btn(due);
  document.getElementById('due-btn').href = learned[0].href;
  document.getElementById('progress-text').textContent = t.learned(learned.map(s => t[s.name]));
}

document.addEventListener('langchange', render);

const fade = () => document.documentElement.style.setProperty('--fade', Math.min(1, Math.max(0, scrollY / 140)));
addEventListener('scroll', fade, { passive: true });
// Возврат кнопкой «Назад» или на следующий день: пересчитать прогресс
addEventListener('pageshow', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
render();
fade();
