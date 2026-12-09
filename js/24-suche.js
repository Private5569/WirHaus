// WirHaus · Suche überall
// Die Lupe oben (am PC auch Taste „/“ oder Strg+K) öffnet die Suche.
// Gesucht wird in Aufgaben, Terminen, Einkauf, Essensplan, Personen und allen Listen unter „Mein Zuhause“ (auch Pinnwand).
// Groß- und Kleinschreibung sowie Umlaute sind egal: „muell“ findet „Müll“, „cafe“ findet „Café“.
//
// Inhalt dieser Datei
//   1. Text vergleichbar machen
//   2. Quellen         – wo gesucht wird
//   3. Treffer finden  – prüfen, bewerten, sortieren
//   4. Anzeige         – Trefferliste mit hervorgehobenem Suchwort
//   5. Fenster „Suchen“ und zuletzt Gesuchtes
//   6. Öffnen          – Lupe, Tastatur, Aktionen

// ============================================================
// 1. Text vergleichbar machen
// ============================================================
// Klein, ohne Akzente, Umlaute als Grundbuchstabe (ä/ae → a, ö/oe → o, ü/ue → u, ß → ss)
function normText(s) {
  return String(s == null ? '' : s)
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/ae/g, 'a')
    .replace(/oe/g, 'o')
    .replace(/ue/g, 'u')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
const searchWords = q => normText(q).split(/\s+/).filter(w => w.length > 0);

// ============================================================
// 2. Quellen – wo gesucht wird
// ============================================================
// Jede Quelle liefert Einträge: { title, sub, hay (weitere durchsuchte Texte), act (zum Öffnen), late (1 = weiter hinten) }
const SEARCH_LIMIT = 8; // höchstens so viele Treffer pro Bereich

const SEARCH_SOURCES = [
  {
    group: 'Aufgaben',
    icon: 'check',
    items: () =>
      S.tasks.map(t => ({
        title: t.title,
        sub: [t.done ? 'Erledigt' : t.due ? dayLabel(t.due) : 'Ohne Datum', mName(t.who)].filter(Boolean).join(' · '),
        hay: [t.note],
        act: `data-act="edit-task" data-id="${esc(t.id)}"`,
        late: t.done ? 1 : 0
      }))
  },
  {
    group: 'Termine',
    icon: 'cal',
    items: () =>
      S.events.map(e => ({
        title: e.title,
        sub: fmtDate(e.date) + (e.time ? ' · ' + e.time : '') + ((ET[e.type] || [])[0] ? ' · ' + ET[e.type][0] : ''),
        hay: [e.note],
        act: `data-act="edit-event" data-id="${esc(e.id)}"`,
        late: e.date < TODAY() && (!e.repeat || e.repeat === 'none') ? 1 : 0
      }))
  },
  {
    group: 'Einkauf',
    icon: 'cart',
    items: () =>
      S.shop.map(x => ({
        title: x.title,
        sub: x.done ? 'Schon gekauft' : [x.qty, x.cat].filter(Boolean).join(' · '),
        hay: [x.cat, x.note],
        act: `data-act="edit-shop" data-id="${esc(x.id)}"`,
        late: x.done ? 1 : 0
      }))
  },
  {
    group: 'Essensplan',
    icon: 'food',
    items: () =>
      S.meals.map(m => ({
        title: m.title,
        sub: dayLabel(m.date),
        hay: [(m.ingr || []).join(' ')],
        act: `data-act="meal" data-d="${esc(m.date)}"`,
        late: m.date < TODAY() ? 1 : 0
      }))
  },
  {
    group: 'Personen',
    icon: 'users',
    items: () =>
      S.members.map(m => ({
        title: m.name,
        sub: m.role + (m.invited ? ' · eingeladen' : ''),
        hay: [],
        act: `data-act="edit-member" data-id="${esc(m.id)}"`,
        late: 0
      }))
  },
  {
    group: 'Mein Zuhause',
    icon: 'house',
    // Nur eingeschaltete Bereiche; durchsucht werden alle Textfelder eines Eintrags
    items: () =>
      Object.keys(COLL)
        .filter(k => COLL[k].core || S.modules[k])
        .flatMap(k =>
          (S.coll[k] || []).map(e => {
            const texts = Object.values(e).filter(v => typeof v === 'string');
            return {
              title: e.name || e.title || texts[0] || COLL[k].title,
              sub: COLL[k].title,
              hay: texts,
              act: `data-act="edit-entry" data-k="${esc(k)}" data-id="${esc(e.id)}"`,
              late: 0
            };
          })
        )
  }
];

// ============================================================
// 3. Treffer finden
// ============================================================
// Register: alle Einträge einmal einlesen und vergleichbar machen.
// Wird beim Öffnen der Suche angelegt – danach wird bei jedem Tastendruck nur noch verglichen (schnell auch bei Jahren an Daten).
function searchIndex() {
  return SEARCH_SOURCES.map(src => {
    let items = [];
    try {
      items = src.items();
    } catch (e) {
      softError('Suche ' + src.group + ': ' + e.message, true);
    }
    const prepared = items.map(it => {
      const nTitle = normText(it.title);
      return { ...it, nTitle, nAll: nTitle + ' ' + normText(it.hay.filter(Boolean).join(' ')) };
    });
    return { src, items: prepared };
  });
}
let SEARCH_INDEX = null; // Register der offenen Suche

// Suchwörter vorbereiten: Wort + Muster für „Wortanfang“
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const searchTerms = q => searchWords(q).map(w => ({ w, start: new RegExp('(^|[^a-z0-9])' + escRe(w)) }));

// Alle Suchwörter müssen vorkommen. Punkte: Titel beginnt damit (3) > Wortanfang im Titel (2) > irgendwo (1)
function searchScore(item, terms) {
  if (!terms.every(t => item.nAll.includes(t.w))) return 0;
  let score = 0;
  for (const t of terms) score += item.nTitle.startsWith(t.w) ? 3 : t.start.test(item.nTitle) ? 2 : 1;
  return score - item.late * 2;
}

// Ergebnis: [{ group, icon, hits: [...], more: Zahl }] – nur Bereiche mit Treffern
function searchFind(q, index = searchIndex()) {
  const terms = searchTerms(q);
  if (!terms.length) return [];
  const out = [];
  for (const { src, items } of index) {
    const hits = items
      .map(it => ({ it, score: searchScore(it, terms) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score || String(a.it.title).localeCompare(String(b.it.title), 'de'))
      .map(x => x.it);
    if (hits.length)
      out.push({ group: src.group, icon: src.icon, hits: hits.slice(0, SEARCH_LIMIT), more: Math.max(0, hits.length - SEARCH_LIMIT) });
  }
  return out;
}
// ============================================================
// 4. Anzeige
// ============================================================
// Suchwort im Titel hervorheben (nur wenn es wörtlich vorkommt; alles bleibt sicher maskiert)
function markText(text, q) {
  text = String(text || '');
  const words = q
    .toLowerCase()
    .split(/\s+/)
    .filter(w => w.length > 1);
  const low = text.toLowerCase(),
    marks = new Array(text.length).fill(false);
  for (const w of words) for (let i = low.indexOf(w); i >= 0; i = low.indexOf(w, i + 1)) marks.fill(true, i, i + w.length);
  let html = '',
    open = false;
  for (let i = 0; i < text.length; i++) {
    if (marks[i] !== open) {
      html += marks[i] ? '<mark>' : '</mark>';
      open = marks[i];
    }
    html += esc(text[i]);
  }
  return html + (open ? '</mark>' : '');
}

function searchResultsHtml(q) {
  if (!searchWords(q).length) return searchRecentHtml();
  const groups = searchFind(q, SEARCH_INDEX || searchIndex());
  if (!groups.length) return `<p class="empty">Nichts gefunden zu „${esc(q)}“.<br><small>Tipp: Ein kürzeres Wort probieren, z. B. „Zahn“ statt „Zahnarzttermin“.</small></p>`;
  const total = groups.reduce((n, g) => n + g.hits.length + g.more, 0);
  const hit = (g, h) =>
    `<button class="row search-hit" ${h.act}><span class="ti ${h.late ? 't2' : ''}">${ic(g.icon)}</span><span class="tmain"><span class="t">${markText(h.title, q)}</span>${h.sub ? `<span class="m">${esc(h.sub)}</span>` : ''}</span>${ic('right')}</button>`;
  return `<p class="note search-count">${total} ${total === 1 ? 'Treffer' : 'Treffer'}</p>
  ${groups
    .map(
      g => `<p class="grp">${g.group}</p><div class="rows">${g.hits.map(h => hit(g, h)).join('')}</div>${g.more ? `<p class="note">… und ${g.more} weitere – genauer suchen</p>` : ''}`
    )
    .join('')}`;
}

// ============================================================
// 5. Fenster „Suchen“ und zuletzt Gesuchtes
// ============================================================
const SEARCH_RECENT_KEY = 'wirhaus-suche-zuletzt' + (NS ? '-' + NS : ''),
  SEARCH_RECENT_MAX = 5;
let SEARCH_Q = '';

function searchRecent() {
  try {
    const a = JSON.parse(lsGet(SEARCH_RECENT_KEY) || '[]');
    return Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(0, SEARCH_RECENT_MAX) : [];
  } catch (e) {
    return [];
  }
}
function searchRemember(q) {
  q = q.trim();
  if (!q || TEST) return;
  lsSet(SEARCH_RECENT_KEY, JSON.stringify([q, ...searchRecent().filter(x => x !== q)].slice(0, SEARCH_RECENT_MAX)));
}
function searchRecentHtml() {
  const r = searchRecent();
  return r.length
    ? `<p class="grp">Zuletzt gesucht</p><div class="chips">${r.map(q => `<button class="chip" data-act="search-again" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`
    : `<p class="note">Sucht in Aufgaben, Terminen, Einkauf, Essensplan, Personen und allem unter „Mein Zuhause“ – z. B. „Zahnarzt“, „Milch“ oder „WLAN“.</p>`;
}

function searchShow(q) {
  SEARCH_Q = q;
  const out = $('#search-out');
  if (!out) return;
  out.innerHTML = searchResultsHtml(q);
  tr(out);
}

function searchSheet(q = '') {
  SEARCH_INDEX = searchIndex(); // einmal einlesen, dann bei jedem Tastendruck nur vergleichen
  openSheet(
    'Suchen',
    `<input type="search" id="search-in" value="${esc(q)}" placeholder="Was sucht ihr?" aria-label="Suchbegriff" autocomplete="off" enterkeyhint="search">
  <div id="search-out" aria-live="polite"></div>`
  );
  searchShow(q);
  const inp = $('#search-in');
  inp.addEventListener('input', () => searchShow(inp.value));
  inp.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const first = $('#search-out .search-hit');
    if (first) first.click(); // Enter öffnet den besten Treffer
  });
}

// Beim Öffnen eines Treffers den Suchbegriff merken (läuft nach dem Öffnen, darum SEARCH_Q)
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('.search-hit')) searchRemember(SEARCH_Q);
});

// ============================================================
// 6. Öffnen
// ============================================================
// Am PC: „/“ (wenn gerade nicht getippt wird) oder Strg+K / Cmd+K
document.addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
  const slash = e.key === '/' && !typing,
    ctrlK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
  if (!(slash || ctrlK) || !$('#ob').hidden) return;
  e.preventDefault();
  searchSheet();
});

Object.assign(A, {
  search: () => searchSheet(),
  'search-again': el => {
    const inp = $('#search-in');
    inp.value = el.dataset.q;
    searchShow(inp.value);
    if (!TEST) inp.focus();
  }
});
