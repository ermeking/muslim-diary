// Тема и язык. Подключается в <head>, чтобы страница сразу открывалась в выбранной теме.
const prefs = {
  get(key) { try { return localStorage.getItem('md.' + key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem('md.' + key, value); } catch { /* память отключена */ } },
};

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#22304a' : '#f1f1ec';
  labelTheme();
}

function labelTheme() {
  const btn = document.getElementById('theme');
  if (!btn) return;
  const dark = document.documentElement.dataset.theme === 'dark';
  const ky = document.documentElement.lang === 'ky';
  btn.setAttribute('aria-label', dark ? (ky ? 'Жарык тема' : 'Включить светлую тему')
                                      : (ky ? 'Караңгы тема' : 'Включить тёмную тему'));
}

applyTheme(prefs.get('theme') === 'dark' ? 'dark' : 'light');

// Шапка закреплена сверху. Пока страница не прокручена, она прозрачная
const markScrolled = () => document.documentElement.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', markScrolled, { passive: true });
addEventListener('pageshow', markScrolled);

document.addEventListener('DOMContentLoaded', () => {
  labelTheme();
  document.getElementById('theme').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    prefs.set('theme', next);
    applyTheme(next);
  });
});
