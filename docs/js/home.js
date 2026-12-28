const FATIHA = [1, 2, 3, 4, 5, 6, 7].map(n => '1:' + n);

function render() {
  const t = applyLang();
  const days = FATIHA.map(id => progress.daysLeft(id));
  const learned = days.filter(d => d !== null).length;
  const due = days.filter(d => d === 0).length;
  document.getElementById('hero-new').hidden = learned > 0;
  document.getElementById('hero-learner').hidden = learned === 0;
  document.getElementById('due-text').textContent = t.due(due);
  document.getElementById('due-btn').textContent = t.dueBtn(due);
  document.getElementById('progress-text').textContent = t.progress(learned);
  document.querySelectorAll('#dots span').forEach((el, i) => el.classList.toggle('on', i < learned));
}

document.addEventListener('langchange', render);

const fade = () => document.documentElement.style.setProperty('--fade', Math.min(1, Math.max(0, scrollY / 140)));
addEventListener('scroll', fade, { passive: true });
// Возврат кнопкой «Назад» или на следующий день: пересчитать прогресс
addEventListener('pageshow', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
render();
fade();
