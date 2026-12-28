// Поиск на странице «Основные слова». Ищет на обоих языках: сначала в самих словах, потом в объяснениях.
const find = document.getElementById('find');
const plain = s => s.toLowerCase().replace(/[ёүөң]/g, c => ({ ё: 'е', ү: 'у', ө: 'о', ң: 'н' })[c]).replace(/[-‘’'\u00a0]/g, ' ');
const textOf = root => plain(Object.values(TEXTS).map(t =>
  [root, ...root.querySelectorAll('[data-t]')].filter(el => el.dataset.t).map(el => t[el.dataset.t]).join('')).join(' | '));
const words = [...document.querySelectorAll('.items li[id]')].map(li => ({
  li, title: textOf(li.querySelector('summary')), text: textOf(li.querySelector('details > p')),
}));

function search() {
  const q = plain(find.value).trim();
  let found = words.filter(w => w.title.includes(q));
  if (q && !found.length) found = words.filter(w => w.text.includes(q));
  words.forEach(w => {
    w.li.hidden = !found.includes(w);
    w.li.firstElementChild.open = Boolean(q) && found.length <= 3 && found.includes(w);
  });
  document.querySelectorAll('.reading section').forEach(section => {
    section.hidden = !section.querySelector('.items li:not([hidden])');
    section.firstElementChild.open = Boolean(q);
  });
  document.getElementById('none').hidden = found.length > 0;
}
find.addEventListener('input', search);
