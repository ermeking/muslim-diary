const undo = {}; // записи до нажатия, чтобы можно было отменить

function renderSura(section, focus) {
  const id = section.dataset.sura;
  const box = section.querySelector('.act');
  const days = progress.daysLeft(id);
  box.replaceChildren();

  if (days === null || days === 0) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-small' + (days === null ? ' btn-line' : '');
    btn.textContent = days === null ? 'Выучил' : 'Повторить';
    btn.addEventListener('click', () => {
      undo[id] = { record: progress.all()[id] };
      progress.mark(id);
      renderSura(section, true);
    });
    box.append(btn);
  } else {
    const text = document.createElement('span');
    text.setAttribute('role', 'status');
    text.textContent = 'Выучено, повтор через ' + days + ' ' + plural(days, 'день', 'дня', 'дней');
    box.append(text);
    if (undo[id]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'undo';
      btn.textContent = 'Отменить';
      btn.addEventListener('click', () => {
        progress.restore(id, undo[id].record);
        delete undo[id];
        renderSura(section, true);
      });
      box.append(btn);
    }
  }
  if (focus) box.querySelector('button')?.focus({ preventScroll: true });
}

const renderAll = () => document.querySelectorAll('.sura').forEach(s => renderSura(s));
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderAll(); });
addEventListener('pageshow', renderAll);
renderAll();
