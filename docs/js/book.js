// Страница как книга. Без # в адресе видно оглавление, с # открыта одна глава (wudu.html#gusl)
// или глава на нужном слове (slova.html#fard). Кнопка «Назад» в браузере листает так же.
const chapters = [...document.querySelectorAll('.reading section')];
const note = document.querySelector('.reading .note');
const noteHome = note.previousElementSibling;

function show(view) { document.body.dataset.view = view; }

function setTitle() {
  const chapter = document.body.dataset.view === 'chapter' && chapters.find(s => !s.hidden);
  document.title = (chapter ? chapter.querySelector('h2').textContent + ' | ' : '') + TEXTS[document.documentElement.lang].title;
}

function openPage() {
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  const chapter = target && target.closest('.reading section');
  document.dispatchEvent(new Event('pagechange'));
  chapters.forEach(s => { s.hidden = Boolean(chapter) && s !== chapter; });
  document.querySelector('.go').hidden = chapter !== chapters[chapters.length - 1];
  // Пометка «имам ещё не проверял» видна и в оглавлении, и в каждой главе
  (chapter ? chapter.querySelector('h2') : noteHome).after(note);
  show(chapter ? 'chapter' : 'toc');
  setTitle();
  if (chapter && target !== chapter) target.scrollIntoView({ behavior: 'instant' });
  else scrollTo({ top: 0, behavior: 'instant' });
  return chapter;
}

addEventListener('hashchange', () => {
  const heading = (openPage() || document).querySelector('h1, h2');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
});
document.addEventListener('langchange', setTitle);
addEventListener('pageshow', setTitle);
openPage();
