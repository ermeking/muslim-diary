// Переключение языка. Тексты лежат в TEXTS (texts-*.js), элементы помечены data-t="ключ".
function applyLang() {
  const lang = prefs.get('lang') === 'ky' ? 'ky' : 'ru';
  const t = TEXTS[lang];
  document.documentElement.lang = lang;
  document.title = t.title;
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t[el.dataset.t]; });
  document.querySelectorAll('[data-tp]').forEach(el => { el.placeholder = t[el.dataset.tp]; el.setAttribute('aria-label', el.placeholder); });
  document.querySelectorAll('[data-tl]').forEach(el => el.setAttribute('aria-label', t[el.dataset.tl]));
  const btn = document.getElementById('lang');
  btn.textContent = t.lang;
  btn.setAttribute('aria-label', t.langl);
  labelTheme();
  return t;
}

document.getElementById('lang').addEventListener('click', () => {
  prefs.set('lang', prefs.get('lang') === 'ky' ? 'ru' : 'ky');
  applyLang();
  document.dispatchEvent(new Event('langchange'));
});
addEventListener('pageshow', applyLang);
applyLang();
