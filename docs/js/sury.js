// Раздел «Суры»: галочка у выученных, «Повторить» у тех, которые пора повторить
function renderList() {
  const lang = document.documentElement.lang;
  document.querySelectorAll('.sura-rows .row').forEach(row => {
    row.querySelectorAll('.row-count, .ring').forEach(el => el.remove());
    const left = progress.daysLeft(row.dataset.sura);
    if (left === null) return;
    const mark = document.createElement('span');
    if (left) {
      mark.className = 'ring on';
      mark.setAttribute('role', 'img');
      mark.setAttribute('aria-label', lang === 'ky' ? 'Жатталды' : 'Выучена');
    } else {
      mark.className = 'row-count';
      mark.textContent = lang === 'ky' ? 'Кайталоо' : 'Повторить';
    }
    row.querySelector('.chev').before(mark);
  });
}
document.addEventListener('langchange', renderList);
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderList(); });
addEventListener('pageshow', renderList);
renderList();
