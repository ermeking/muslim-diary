// Счётчик зикра в главе «После намаза» (zikr-dua.html#posle): 33, 33, 33 и сотые слова, как в шагах главы.
// Чтобы убрать счётчик, достаточно не подключать этот файл. Фразы берутся из самой страницы.
{
  const TEXT = {
    ru: {
      open: 'Открыть счётчик', title: 'Счётчик зикра', close: 'Закрыть счётчик', again: 'Заново', tap: 'Нажимайте в любом месте экрана',
      once: 'Скажите один раз и нажмите', part: (n, total) => 'Фраза ' + n + ' из ' + total,
      of: (n, total) => n + ' из ' + total, done: 'Сто зикров завершены', after: 'Теперь поднимите ладони и попросите Аллаха о своём.', back: 'Вернуться к чтению',
    },
    ky: {
      open: 'Эсептегичти ачуу', title: 'Зикир эсептегич', close: 'Эсептегичти жабуу', again: 'Кайра баштоо', tap: 'Экрандын каалаган жерин басыңыз',
      once: 'Бир жолу айтып, басыңыз', part: (n, total) => n + '-сөз, баары ' + total,
      of: (n, total) => n + ' / ' + total, done: 'Жүз зикир аяктады', after: 'Эми алаканыңызды көтөрүп, Аллахтан өз тилегиңизди сураңыз.', back: 'Окуган жерге кайтуу',
    },
  };
  const text = () => TEXT[document.documentElement.lang];
  const make = (tag, props, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  // Шаг с тремя фразами и следующий за ним шаг с сотыми словами
  const step = [...document.querySelectorAll('#posle .step')].find(li => li.querySelectorAll('.ar').length === 3);
  const phrases = [
    ...[...step.querySelectorAll('.ar')].map(ar => ({ ar, total: 33 })),
    { ar: step.nextElementSibling.querySelector('.ar'), total: 1 },
  ];
  let at = 0;    // какая фраза
  let count = 0; // сколько раз её уже сказали

  function openCounter() {
    const t = text();
    if (at === phrases.length) at = count = 0;

    const phrase = make('span', { className: 'count-phrase' });
    const number = make('span', { className: 'count-number' });
    const ring = make('span', { className: 'count-ring' }, number);
    const tap = make('button', { type: 'button', className: 'count-tap', autofocus: true }, phrase, ring);
    const status = make('p', { className: 'count-status' });
    status.setAttribute('role', 'status');
    const finish = make('div', { className: 'count-finish' },
      make('h3', { textContent: t.done, tabIndex: -1 }), make('p', { textContent: t.after }),
      make('button', { type: 'button', className: 'btn', textContent: t.back, onclick: () => dialog.close() }));
    const close = make('button', { type: 'button', className: 'icon-btn', innerHTML: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>', onclick: () => dialog.close() });
    close.setAttribute('aria-label', t.close);
    const again = make('button', { type: 'button', className: 'undo', textContent: t.again, onclick: () => { at = count = 0; render(true); tap.focus(); } });
    const dialog = make('dialog', { className: 'counter' },
      make('div', { className: 'menu-head' }, make('h2', { id: 'count-title', textContent: t.title }), close),
      status, tap, finish, make('div', { className: 'count-foot' }, again));
    dialog.setAttribute('aria-labelledby', 'count-title');

    function render(changed) {
      const over = at === phrases.length;
      tap.hidden = over;
      finish.hidden = !over;
      if (over) {
        status.textContent = '';
        return;
      }
      const { ar, total } = phrases[at];
      const tl = ar.nextElementSibling;
      number.textContent = count;
      ring.style.setProperty('--part', count / total);
      tap.setAttribute('aria-label', tl.textContent + ', ' + t.of(count, total));
      if (!changed) return;
      status.textContent = total === 1 ? t.once : at ? t.part(at + 1, phrases.length) : t.tap;
      ring.hidden = total === 1;
      phrase.replaceChildren(
        make('span', { className: 'ar', lang: 'ar', dir: 'rtl', textContent: ar.textContent }),
        make('span', { className: 'tl', textContent: tl.textContent }),
        make('span', { className: 'ru', textContent: tl.nextElementSibling.textContent }));
      ring.dataset.total = t.of('', total).trim();
      phrase.classList.toggle('is-long', total === 1);
    }

    tap.onclick = () => {
      count += 1;
      const next = count === phrases[at].total;
      navigator.vibrate?.(next ? [60, 60, 60] : 12);
      if (next) {
        at += 1;
        count = 0;
      }
      render(next);
      if (at === phrases.length) finish.querySelector('h3').focus();
    };
    dialog.addEventListener('close', () => dialog.remove());
    document.body.append(dialog);
    render(true);
    dialog.showModal();
  }

  const open = make('button', { type: 'button', className: 'btn btn-line', onclick: openCounter });
  const label = () => { open.textContent = text().open; };
  document.addEventListener('langchange', label);
  addEventListener('pageshow', label);
  label();
  step.querySelector('.step-body').append(open);
}
