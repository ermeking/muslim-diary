// Ссылка на раздел или слово (wudu.html#gusl, slova.html#fard) раскрывает его и всё, внутри чего он лежит.
function openTarget() {
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!target) return;
  const own = target.querySelector(':scope > details');
  if (own) own.open = true;
  for (let el = target.closest('details'); el; el = el.parentElement.closest('details')) el.open = true;
  target.scrollIntoView();
}
addEventListener('hashchange', openTarget);
openTarget();
