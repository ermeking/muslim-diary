// Страница как книга. Без # в адресе видно оглавление, с # открыта одна глава (wudu.html#gusl)
// или глава на нужном слове (slova.html#fard). Кнопка «Назад» в браузере листает так же.
const chapters = [...document.querySelectorAll('.reading section')];
const note = document.querySelector('.reading .note');
const noteHome = note.previousElementSibling;

const book = PATH.find(b => location.pathname.endsWith('/' + b.page + '.html'));
const keyOf = section => book.page + '#' + section.id;

function make(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

// Кнопка «Понятно, дальше» в конце главы, ссылка на следующую тему, видео, галочки в оглавлении
function renderSteps() {
  const ui = UI[document.documentElement.lang];
  const lang = document.documentElement.lang;
  chapters.forEach((section, i) => {
    const key = keyOf(section);
    const box = section.querySelector('.done');
    const next = chapters[i + 1] ? '#' + chapters[i + 1].id : (steps.nextBook(book)?.page || 'index') + '.html' + (steps.nextBook(book) ? '' : '#path');
    const videos = (VIDEOS[key] || []).map(v => make('a', {
      className: 'video', target: '_blank', rel: 'noopener',
      href: 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id), textContent: ui.video + ': ' + v[lang],
    }));
    if (steps.isRead(key)) {
      const undo = make('button', { type: 'button', className: 'undo', textContent: ui.undo });
      undo.addEventListener('click', () => { steps.unmark(key); renderSteps(); box.querySelector('button').focus({ preventScroll: true }); });
      box.replaceChildren(...videos, make('p', { className: 'read-mark' }, make('span', { className: 'ring on' }), ui.read, undo));
    } else {
      const btn = make('button', { type: 'button', className: 'btn', textContent: ui.mark });
      btn.addEventListener('click', () => { steps.mark(key); location.href = next; });
      box.replaceChildren(...videos, btn);
    }
  });
  // После последней главы листаем к следующей теме
  const pager = chapters[chapters.length - 1].querySelector('.pager');
  const after = steps.nextBook(book);
  pager.querySelector('.next')?.remove();
  pager.append(after
    ? make('a', { className: 'next', href: after.page + '.html' }, make('small', { textContent: ui.nextBook }), make('span', { textContent: after[lang] }))
    : make('a', { className: 'next', href: 'index.html#path' }, make('span', { textContent: ui.all })));

  document.querySelectorAll('.toc .row').forEach((row, i) => {
    row.querySelector('.ring')?.remove();
    const read = steps.isRead(keyOf(chapters[i]));
    row.classList.toggle('is-read', read);
    if (!read) return;
    const mark = make('span', { className: 'ring on' });
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', ui.read);
    row.append(mark);
  });
  const { read, total } = steps.count(book);
  const left = book.chapters.find(([id]) => !steps.isRead(book.page + '#' + id));
  const go = left ? make('a', { className: 'btn', href: '#' + left[0], textContent: read ? ui.resume + ': ' + left[lang === 'ky' ? 2 : 1] : ui.start })
    : after ? make('a', { className: 'btn', href: after.page + '.html', textContent: ui.further + ': ' + after[lang] })
    : make('a', { className: 'btn', href: 'index.html#path', textContent: ui.all });
  document.querySelector('.resume').replaceChildren(...(read ? [make('p', { textContent: ui.count(read, total) })] : []), go);
}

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
  // Пометка «имам ещё не проверял» видна и в оглавлении, и в каждой главе
  (chapter ? chapter.querySelector('h2') : noteHome).after(note);
  show(chapter ? 'chapter' : 'toc');
  setTitle();
  if (chapter) steps.visit(keyOf(chapter));
  renderSteps();
  if (chapter && target !== chapter) target.scrollIntoView({ behavior: 'instant' });
  else scrollTo({ top: 0, behavior: 'instant' });
  return chapter;
}

addEventListener('hashchange', () => {
  const heading = (openPage() || document).querySelector('h1, h2');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
});
const refresh = () => { setTitle(); renderSteps(); };
document.addEventListener('langchange', refresh);
addEventListener('pageshow', refresh);
openPage();
