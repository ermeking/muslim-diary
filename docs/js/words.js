// Поиск на странице «Основные слова». Ищет на обоих языках: сначала в самих словах, потом в объяснениях.
const find = document.getElementById('find');
const plain = s => s.toLowerCase().replace(/[ёүөң]/g, c => ({ ё: 'е', ү: 'у', ө: 'о', ң: 'н' })[c]).replace(/[-‘’'\u00a0]/g, ' ');
const textOf = root => plain(Object.values(TEXTS).map(t =>
  [root, ...root.querySelectorAll('[data-t]')].filter(el => el.dataset.t).map(el => t[el.dataset.t]).join('')).join(' | '));
const words = [...document.querySelectorAll('.items li[id]')].map(li => ({
  li, title: textOf(li.querySelector('h3')), text: textOf(li.querySelector('p')),
}));

function search() {
  const q = plain(find.value).trim();
  let found = words.filter(w => w.title.includes(q));
  if (q && !found.length) found = words.filter(w => w.text.includes(q));
  words.forEach(w => { w.li.hidden = !found.includes(w); });
  chapters.forEach(s => { s.hidden = !s.querySelector('.items li:not([hidden])'); });
  document.getElementById('none').hidden = found.length > 0;
  show(q ? 'search' : 'toc');
}
find.addEventListener('input', search);
// При переходе в главу поиск сбрасывается, чтобы в ней были видны все слова
document.addEventListener('pagechange', () => {
  find.value = '';
  words.forEach(w => { w.li.hidden = false; });
  document.getElementById('none').hidden = true;
});
