// WirHaus · Unser Jahr (Jahresrückblick)
// Was hat die Familie dieses Jahr gemeinsam geschafft? Große Zahlen, wer wie viel beigetragen hat,
// der fleißigste Monat und Wochentag, die häufigsten Aufgaben und das Lieblingsessen.
// Öffnen: Aufgaben → „⋯“ → „Unser Jahr“, oder als Kachel auf der Startseite.
//
// Inhalt dieser Datei
//   1. Zahlen ausrechnen
//   2. Bausteine der Anzeige
//   3. Fenster „Unser Jahr“
//   4. Kachel für die Startseite
//   5. Aktionen

// ============================================================
// 1. Zahlen ausrechnen
// ============================================================
// Erledigte Aufgaben bleiben ein Jahr gespeichert (siehe pruneDone in 04-logik.js) – das laufende Jahr ist also vollständig.
const MONTHS_SHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const WD_LONG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

// Häufigster Wert in einer Liste: [wert, anzahl] oder null
function mostCommon(list) {
  const count = new Map();
  for (const x of list) count.set(x, (count.get(x) || 0) + 1);
  let best = null;
  for (const [k, n] of count) if (!best || n > best[1]) best = [k, n];
  return best;
}

function yearStats(year) {
  const y = String(year);
  const done = S.tasks.filter(t => t.done && (t.doneAt || '').startsWith(y));
  const perPerson = S.members
    .filter(m => !m.invited)
    .map(m => ({ m, n: done.filter(t => (t.doneBy || t.who) === m.id).length }))
    .sort((a, b) => b.n - a.n);
  const perMonth = MONTHS_SHORT.map((_, i) => done.filter(t => +t.doneAt.slice(5, 7) === i + 1).length);
  const bestMonth = perMonth.some(Boolean) ? perMonth.indexOf(Math.max(...perMonth)) : -1;
  const weekday = mostCommon(done.map(t => new Date(t.doneAt + 'T12:00').getDay()));
  const topTasks = [...new Set(done.map(t => t.title))]
    .map(title => [title, done.filter(t => t.title === title).length])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const events = S.events.filter(
    e => (e.date || '').startsWith(y) && e.type !== 'feiertag' && e.type !== 'muell'
  );
  const meal = mostCommon(S.meals.filter(m => (m.date || '').startsWith(y)).map(m => m.title));
  return { year, done, perPerson, perMonth, bestMonth, weekday, topTasks, events, meal };
}

// ============================================================
// 2. Bausteine der Anzeige
// ============================================================
const bigNumber = (n, label, color) =>
  `<div class="yr-big" style="--yc:${color}"><b>${n.toLocaleString('de-DE')}</b><span>${label}</span></div>`;

// Kleines Säulendiagramm: erledigte Aufgaben je Monat
function monthBars(st) {
  const max = Math.max(1, ...st.perMonth),
    nowM = st.year === new Date().getFullYear() ? new Date().getMonth() : 11;
  return `<div class="yr-bars" role="img" aria-label="Erledigte Aufgaben je Monat">${st.perMonth
    .map(
      (n, i) =>
        `<div class="yr-bar ${i === st.bestMonth ? 'best' : ''} ${i > nowM ? 'future' : ''}"><i style="height:${Math.round((n / max) * 100)}%"></i><small>${MONTHS_SHORT[i].slice(0, 1)}</small></div>`
    )
    .join('')}</div>`;
}

// Balken je Person (wie im Monatsrückblick)
function personBars(st) {
  const max = Math.max(1, ...st.perPerson.map(p => p.n));
  return `<div class="wkb">${st.perPerson
    .map(
      ({ m, n }) =>
        `<div class="wkr">${av(m, 's')}<span class="wkn">${esc(m.name)}</span><span class="wkbar">${n ? `<i style="width:${Math.max(6, Math.round((n / max) * 100))}%;background:${esc(m.color)}"></i>` : ''}</span><b>${n}</b></div>`
    )
    .join('')}</div>`;
}

// Ein Satz zum Schluss, passend zu den Zahlen
function yearThanks(st) {
  const helpers = st.perPerson.filter(p => p.n > 0).length;
  if (!st.done.length) return 'Das Jahr hat gerade erst angefangen – das erste Häkchen wartet schon!';
  if (helpers > 1)
    return `${helpers} Leute haben mit angepackt. Danke an alle – so wird aus einem Haus ein Zuhause. 💛`;
  return 'Ein guter Anfang! Holt die anderen dazu – gemeinsam geht’s leichter. 💛';
}

// ============================================================
// 3. Fenster „Unser Jahr“
// ============================================================
let YEAR_VIEW = new Date().getFullYear();

function yearSheet() {
  const st = yearStats(YEAR_VIEW),
    thisYear = new Date().getFullYear();
  const facts = [
    st.bestMonth >= 0 && [
      'Fleißigster Monat',
      new Date(2000, st.bestMonth, 1).toLocaleDateString('de-DE', { month: 'long' })
    ],
    st.weekday && ['Fleißigster Tag', WD_LONG[st.weekday[0]]],
    st.meal && ['Lieblingsessen', `${st.meal[0]} (${st.meal[1]}×)`]
  ].filter(Boolean);
  openSheet(
    'Unser Jahr',
    `<div class="sec"><button class="ib" data-act="year-step" data-n="-1" aria-label="Jahr davor">${ic('left')}</button><h2>${esc(S.name)} · ${st.year}</h2><button class="ib" data-act="year-step" data-n="1" aria-label="Jahr danach" ${st.year >= thisYear ? 'disabled' : ''}>${ic('right')}</button></div>
  <div class="yr-grid">
   ${bigNumber(st.done.length, st.done.length === 1 ? 'Aufgabe gemeinsam erledigt' : 'Aufgaben gemeinsam erledigt', 'var(--teal)')}
   ${bigNumber(st.events.length, st.events.length === 1 ? 'Termin im Kalender' : 'Termine im Kalender', '#0A7AFF')}
  </div>
  ${st.done.length ? `<p class="grp">Übers Jahr</p>${monthBars(st)}` : ''}
  ${st.done.length ? `<p class="grp">Wer hat wie viel geschafft?</p>${personBars(st)}` : ''}
  ${facts.length ? `<div class="yr-facts">${facts.map(([k, v]) => `<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
  ${st.topTasks.length ? `<p class="grp">Am häufigsten erledigt</p><div class="rows">${st.topTasks.map(([t, n]) => `<div class="row"><span class="tmain" style="min-height:0;padding:6px 0"><span class="t" style="font-weight:600">${esc(t)}</span></span><span class="pill">${n}×</span></div>`).join('')}</div>` : ''}
  <p class="note" style="margin-top:14px">${yearThanks(st)}</p>`
  );
}

// ============================================================
// 4. Kachel für die Startseite (am Anfang ausgeblendet, über „+ Kachel“ hinzufügen)
// ============================================================
addWidget({
  id: 'jahr',
  name: 'Unser Jahr',
  desc: 'Was ihr dieses Jahr gemeinsam geschafft habt',
  icon: 'chart',
  size: 'klein',
  on: false,
  html: () => {
    const st = yearStats(new Date().getFullYear()),
      top = st.perPerson[0];
    return `<button class="card yr-tile" data-act="year-review"><span class="ti">${ic('chart')}</span><span class="tmain"><span class="m">Unser Jahr ${st.year}</span><span class="t">${st.done.length} Aufgaben gemeinsam geschafft</span>${top && top.n ? `<span class="m">Vorne: ${esc(top.m.name)} mit ${top.n}</span>` : ''}</span>${ic('right')}</button>`;
  }
});

// ============================================================
// 5. Aktionen
// ============================================================
Object.assign(A, {
  'year-review': () => {
    YEAR_VIEW = new Date().getFullYear();
    yearSheet();
  },
  'year-step': el => {
    YEAR_VIEW = Math.min(new Date().getFullYear(), YEAR_VIEW + +el.dataset.n);
    yearSheet();
  }
});
