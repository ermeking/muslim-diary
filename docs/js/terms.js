// Подсказки к словам. Первое в главе слово из «Основных слов» становится ссылкой, по нажатию
// объяснение открывается поверх страницы. Объяснения лежат в glossary.js, здесь только формы слов.
const FORMS = {
  kursi: /аят(?:а|у|ом|е)? аль-курси|аятуль курси\p{L}*/iu, tasbih: /тасбих\p{L}*/iu, istighfar: /истигфар\p{L}*/iu,
  ayat: /аят\p{L}*/iu, sura: /сур(?:а|ы|у|е|ой|ам|ах|ами)?|сүрө(?!т)\p{L}*/iu, juz: /джуз\p{L}*/iu, tafsir: /тафсир\p{L}*/iu,
  transcription: /транскрипци\p{L}*/iu, hadith: /хадис\p{L}*/iu, isnad: /иснад\p{L}*/iu,
  // «Сунна» с большой буквы — путь Пророка ﷺ, с маленькой — степень действия
  sunna: /Сунн(?:а|ы|у|е|ой)|Сунна\p{L}*/u, sunnat: /суннат\p{L}*|сунн(?:а|ы|у|е|ой)|сүннөт\p{L}*/u,
  fard: /фарз\p{L}*|парз\p{L}*/iu, wajib: /ваджиб\p{L}*|важиб\p{L}*/iu, mustahab: /мустаха[бп]\p{L}*/iu, mubah: /мубах\p{L}*/iu,
  makruh: /макрух\p{L}*|макүрөө\p{L}*/iu, haram: /харам\p{L}*|арам\p{L}*/iu, halal: /халял\p{L}*|адал(?!ат| эмгек)\p{L}*/iu,
  salah: /намаз\p{L}*/iu, rakaat: /ракаат\p{L}*|рекет\p{L}*/iu, sahw: /саджд\p{L} сахв|сахв сажда\p{L}*/iu, ruku: /саджд(?!\p{L} сахв)\p{L}*|сажда\p{L}*|рукуу\p{L}*/iu,
  qibla: /кибл\p{L}*|кыбы?л\p{L}*/iu, azan: /азан\p{L}*/iu, gusl: /гусл\p{L}*|гусул\p{L}*|даарат\p{L}*/iu,
  dua: /дуа|дуба\p{L}*/iu, zikr: /зикр\p{L}*|зикир\p{L}*/iu, madhhab: /мазхаб\p{L}*/iu, awrah: /аврат\p{L}*/iu,
  mahram: /махрам\p{L}*/iu, salawat: /ﷺ\u200e?|салават\p{L}*/iu,
  shahada: /шахад\p{L}*|келме(?:ни|си|нин|ден)?/iu, iman: /иман(?:а|у|е|ом)?|ыйман\p{L}*/iu, shirk: /ширк\p{L}*/iu,
  angels: /ангел\p{L}*|периште\p{L}*/iu, jibril: /джибрил\p{L}*|жебирейил\p{L}*/iu,
  // «Пророк» с большой буквы — это Мухаммад ﷺ, с маленькой — любой пророк
  prophet: /пророк(?:а|у|и|ов|ам|ами|ах|ом|е)?|посланник\p{L}*|пайгамбар\p{L}*/u,
  qiyama: /Судн\p{L}+ дн\p{L}+|Судный день|Кыямат\p{L}*(?: күн\p{L}*)?/u, zakat: /закят\p{L}*|зекет\p{L}*/iu,
  ramadan: /рамадан\p{L}*|рамазан\p{L}*/iu, hajj: /хадж(?:а|у|е|ем)?|ажылык\p{L}*/iu, kaaba: /кааб(?:ы|у|е|ой)|кааба\p{L}*/iu,
  witr: /витр\p{L}*/iu,
  // по-кыргызски «каза болуу», «каза табуу» значит умереть
  qada: /каза(?:сы\p{L}*|ны|нын|га|лар\p{L}*)?(?!\s+(?:бол|тап))/iu,
  juma: /джум(?:а|ы|у|е)|жума намаз\p{L}*/iu, imam: /имам(?:а|у|ы|ом|е|ов|дан|дын|га|ды|дар\p{L}*)?/iu,
  sahabi: /сподвижни\p{L}*|сахаб\p{L}*/iu, hijra: /хиджр\p{L}*|хижрат\p{L}*/iu, caliph: /халиф\p{L}*/iu,
  hijab: /хиджаб\p{L}*|хижаб\p{L}*/iu, alayhi: /‘алейхис-саляям/iu, radiya: /радыйаллааху ‘анх\p{L}*/iu, rahima: /рахимахуллаах/iu,
  niyyah: /намерени\p{L}*|ният\p{L}*|ниет\p{L}*/iu, takbir: /такбир\p{L}*/iu,
  // по-кыргызски «саны» значит «число», поэтому этой формы здесь нет
  sana: /сан(?:а|у|ой)|сананы/iu, tashahhud: /ташаххуд\p{L}*|аттахият\p{L}*/iu, qunut: /кунут\p{L}*/iu,
  jamaat: /джамаат\p{L}*|жамаат\p{L}*/iu, iqamah: /икамат\p{L}*|камат\p{L}*/iu, khutbah: /хутб\p{L}*|кутба\p{L}*/iu,
  // «айт» по-кыргызски ещё и «скажи»
  eid: /Айт намаз\p{L}*|(?:Орозо|Курман) айт(?:та|тын|та)?/u, tarawih: /таравих\p{L}*/iu,
  suhur: /сухур\p{L}*|саарлы[кг]\p{L}*/iu, iftar: /ифтар\p{L}*|ооз ач\p{L}*/iu, kaffara: /каффар\p{L}*/iu,
  fidya: /фидь\p{L}*|фидия\p{L}*/iu, itikaf: /итикаф\p{L}*|этикаф\p{L}*/iu, fitr: /фитр-садак\p{L}*|битир садага\p{L}*/iu,
  nikah: /никях\p{L}*|нике(?!л)\p{L}*/iu, riba: /риб(?:ы|у|е|ой)|риба\p{L}*/iu,
  sadaqa: /садак(?:а|и|у|е|ой)|садага\p{L}*/iu, nisab: /ниса[бп]\p{L}*/iu,
  umrah: /умр(?:а|у|ы|е|ой)?|умра\p{L}*/iu, ihram: /ихрам\p{L}*/iu, tawaf: /таваф\p{L}*/iu,
  // «махрам» и «акыйкат» (справедливость) — другие слова
  mahr: /махр(?!ам)\p{L}*/iu, wali: /вали(?:сиз)?/iu, talaq: /талак\p{L}*/iu, iddah: /идд(?:ы|у|е|ой)|идда\p{L}*/iu,
  aqiqah: /акик(?:а|и|у|е|ой)|акыйка(?!т)\p{L}*/iu,
  sabr: /сабр(?:а|у|ом|е)?|сабыр\p{L}*/iu, gheebah: /гиб(?:а|ы|у|е|ой)|гыйбат\p{L}*/iu, tawbah: /тауб(?:а|ы|у|е|ой)|тообо\p{L}*/iu,
  // «Курбан-байрам» и «Курман айт» — праздник, «курман болуу» — погибнуть, «курманы», «курманын» — ещё и формы слова «курма» (финик)
  qurbani: /курбан(?:а|у|ом|е|ы)?(?!-)|курман(?:ды|дын|га|да|дан|ым|дар\p{L}*|дык\p{L}*)?(?!\s+(?:айт|бол))/iu, barzakh: /барзах\p{L}*/iu,
  janazah: /джаназ\p{L}*|жаназа\p{L}*/iu,
};
// Эти слова сами по себе не подсвечиваются: mekka, sahih, daif, books, ref, allah, islam
// Слово, которому посвящена вся страница, на ней не подсвечивается
// (imam: в этих темах «имам» значит учёный или глава общины, а не тот, кто ведёт намаз)
const OWN = {
  namaz: ['salah', 'sunna'], 'pyat-namazov': ['salah', 'sunna'], wudu: ['gusl'], mazhab: ['madhhab', 'imam'],
  islam: ['shahada', 'iman'], uvazhenie: ['salawat', 'alayhi', 'radiya', 'rahima', 'imam'],
  prophet: ['prophet'], sahaba: ['sahabi', 'imam'], sunni: ['imam'], history: ['imam'],
  'farz-sunna': ['salah', 'sunna'], kaza: ['qada'], ayt: ['eid'], taravih: ['tarawih'], ramadan: ['ramadan'], halal: ['halal', 'haram'],
  zakyat: ['zakat', 'sadaqa'], hadzh: ['hajj', 'umrah', 'ihram'], pokayanie: ['tawbah'], prazdniki: ['qurbani', 'eid'], dzhanaza: ['janazah'],
  'zikr-dua': ['zikr', 'dua'], 'dua-den': ['dua', 'zikr'],
};
const PATTERNS = Object.entries(FORMS).map(([id, form]) => [id, new RegExp('(^|[^\\p{L}])(' + form.source + ')(?!\\p{L})', form.flags)]);
// «Фитр-садака» — отдельное слово, «садака» внутри него не подсвечивается
const NOT_AFTER = { sadaqa: /(?:фитр-|битир\s)$/iu };
function findTerm(id, pattern, text) {
  for (let from = 0; ;) {
    const m = pattern.exec(text.slice(from));
    if (!m) return null;
    const at = from + m.index + m[1].length;
    if (!NOT_AFTER[id]?.test(text.slice(0, at))) return { id, at, size: m[2].length };
    from = at + m[2].length;
  }
}
const PLAIN = 'a, button, h1, h2, h3, blockquote, .sura, .ar, .tl, .note, .must, .done, .pager, .year, small';

// Название темы в кавычках, например «Четыре мазхаба», ведёт на её страницу
const topicName = text => text.replace(/\u200e/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const TOPICS = {};
PATH.forEach(book => { TOPICS[topicName(book.ru)] = TOPICS[topicName(book.ky)] = book.page + '.html'; });
TOPICS['суры'] = TOPICS['сүрөлөр'] = 'sury.html';
TOPICS['мой дневник'] = TOPICS['менин күндөлүгүм'] = 'diary.html';
TOPICS['основных словах'] = 'slova.html';

function linkTopics() {
  document.querySelectorAll('.reading section, .reading > p').forEach(section => {
    const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (!walker.currentNode.parentElement.closest(PLAIN)) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      for (const m of [...node.data.matchAll(/«([^«»]+)»/g)].reverse()) {
        const page = TOPICS[topicName(m[1])];
        if (!page || location.pathname.endsWith('/' + page)) continue;
        const name = node.splitText(m.index + 1);
        name.splitText(m[1].length);
        const link = document.createElement('a');
        link.className = 'topic';
        link.href = page;
        name.replaceWith(link);
        link.append(name);
      }
    });
  });
}

function linkTerms() {
  linkTopics();
  const own = OWN[PATH.find(b => location.pathname.endsWith('/' + b.page + '.html'))?.page] || [];
  document.querySelectorAll('.reading section').forEach(section => {
    const used = new Set([...own, ...[...section.querySelectorAll('.term')].map(a => a.dataset.word)]);
    const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (!walker.currentNode.parentElement.closest(PLAIN)) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      for (let rest = node; rest;) {
        const self = rest.parentElement.closest('.items li[id]')?.id;
        let best = null;
        for (const [id, pattern] of PATTERNS) {
          if (used.has(id) || id === self || !GLOSSARY[id]) continue;
          const found = findTerm(id, pattern, rest.data);
          if (found && (!best || found.at < best.at)) best = found;
        }
        if (!best) break;
        used.add(best.id);
        const word = rest.splitText(best.at);
        rest = word.splitText(best.size);
        const link = document.createElement('a');
        link.className = 'term';
        link.href = 'slova.html#' + best.id;
        link.dataset.word = best.id;
        word.replaceWith(link);
        link.append(word);
      }
    });
  });
}

// Окошко с объяснением поверх страницы. id — слово из словаря, на него будет ссылка
function openNote(title, text, id) {
  const lang = document.documentElement.lang;
  const box = document.createElement('dialog');
  box.className = 'word';
  const add = (parent, tag, props) => parent.appendChild(Object.assign(document.createElement(tag), props));
  const heading = add(box, 'h2', { textContent: title, tabIndex: -1, id: 'word-title' });
  add(box, 'p', { textContent: text });
  const row = add(box, 'div', {});
  add(row, 'button', { type: 'button', className: 'btn btn-small', textContent: UI[lang].close }).addEventListener('click', () => box.close());
  if (id) add(row, 'a', { className: 'text-link', href: 'slova.html#' + id, textContent: UI[lang].dictionary });
  box.setAttribute('aria-labelledby', 'word-title');
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('a')) box.close(); });
  box.addEventListener('close', () => box.remove());
  document.body.append(box);
  box.showModal();
  heading.focus();
}

document.addEventListener('click', e => {
  const link = e.target.closest?.('.term[data-word]');
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || !window.HTMLDialogElement) return;
  e.preventDefault();
  const id = link.dataset.word;
  openNote(...GLOSSARY[id][document.documentElement.lang], id);
});
document.addEventListener('langchange', linkTerms);
addEventListener('pageshow', linkTerms);
linkTerms();
