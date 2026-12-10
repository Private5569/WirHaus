// WirHaus · Aufgaben: Bereiche, Sortieren und Fortschritt
// Jede Aufgabe gehört zu einem Bereich (Küche, Bad, Wäsche …). WirHaus erkennt ihn selbst am Namen,
// man kann ihn beim Bearbeiten aber auch selbst wählen (Feld „Bereich“).
// Auf der Aufgaben-Seite: Fortschritt von heute, Bereiche als Filter, Sortieren nach Datum, Wichtigkeit,
// Person, Bereich oder Name. Auf der Startseite: Kachel „Haushalt heute“.
//
// Alte Aufgaben ohne Bereich bleiben unverändert – der Bereich wird dann nur angezeigt, nicht gespeichert.
//
// Inhalt dieser Datei
//   1. Bereiche          – Liste und automatische Erkennung
//   2. Feld „Bereich“    – im Fenster „Aufgabe bearbeiten“
//   3. Sortieren         – Gruppen für die Aufgaben-Seite
//   4. Fortschritt       – wie viel heute schon geschafft ist
//   5. Bausteine         – Fortschrittsbalken, Bereich-Filter, Sortier-Knopf
//   6. Kachel „Haushalt heute“ für die Startseite
//   7. Aktionen
//   8. Übersetzungen

// ============================================================
// 1. Bereiche
// ============================================================
// [Schlüssel, Name, Suchwörter im Aufgaben-Namen]. Reihenfolge = Reihenfolge der Erkennung.
const TASK_AREAS = [
  [
    'kueche',
    'Küche',
    /küche|spül|geschirr|abwasch|kochen|kühlschrank|herd|backofen|mikrowelle|tisch (decken|abräumen)/
  ],
  ['bad', 'Bad', /\bbad\b|bad putzen|badezimmer|toilette|\bklo\b|\bwc\b|dusche|waschbecken|badewanne/],
  [
    'waesche',
    'Wäsche',
    /wäsche|bügeln|waschmaschine|trockner|kleider|socken|handtücher|bett(en)? (beziehen|machen)/
  ],
  ['tiere', 'Haustiere', /hund|katze|gassi|füttern|\btier|katzenklo|aquarium|vogel|hamster|kaninchen/],
  [
    'garten',
    'Garten & Draußen',
    /garten|rasen|pflanzen|gießen|blumen|hecke|balkon|terrasse|laub|schnee|unkraut|auto waschen/
  ],
  [
    'putzen',
    'Putzen & Ordnung',
    /putzen|saugen|staub|wischen|fenster|aufräumen|müll|altpapier|gelber sack|glas wegbringen|reinigen|sauber|entkalken/
  ],
  [
    'besorgen',
    'Besorgungen',
    /kaufen|besorgen|einkauf|\bpost\b|paket|apotheke|abholen|bank|geschenk|zurückbringen|tanken/
  ],
  [
    'kinder',
    'Kinder & Schule',
    /schule|hausaufgaben|\bkita\b|kindergarten|elternabend|ranzen|schulbrot|zeugnis|üben|lernen/
  ],
  [
    'haus',
    'Haus & Reparatur',
    /reparier|reparatur|lampe|glühbirne|heizung|wartung|streichen|bohren|handwerker|keller|dachboden|batterie|filter wechseln|rauchmelder/
  ],
  [
    'orga',
    'Papierkram',
    /rechnung|überweis|steuer|formular|antrag|termin machen|anrufen|kündigen|vertrag|versicherung|post sortieren/
  ]
];
const AREA_OTHER = ['sonst', 'Sonstiges'];

// Bereich am Namen erkennen (klein geschrieben, damit „Küche“ und „küche“ gleich sind)
function guessArea(title) {
  const s = String(title || '').toLowerCase();
  const hit = TASK_AREAS.find(a => a[2].test(s));
  return hit ? hit[0] : AREA_OTHER[0];
}
// Selbst gewählter Bereich zählt, sonst der erkannte
const areaOf = t =>
  t.area && (t.area === AREA_OTHER[0] || TASK_AREAS.some(a => a[0] === t.area)) ? t.area : guessArea(t.title);

// ============================================================
// 2. Feld „Bereich“ im Fenster „Aufgabe bearbeiten“
// ============================================================
// TF (08-anzeige-dialoge.js) ist die Liste der Felder. „Automatisch“ speichert nichts, dann gilt die Erkennung.
const AREA_FIELD = H(
  F('area', 'Bereich', 'select', 0, [['', 'Automatisch'], ...TASK_AREAS.map(a => [a[0], a[1]]), AREA_OTHER])
);
TF.splice(TF.findIndex(f => f.k === 'repeat') + 1, 0, AREA_FIELD);

// ============================================================
// 3. Sortieren
// ============================================================
const TSORT_KEY = 'wirhaus-aufgaben-sortierung';
const TSORTS = [
  ['datum', 'Nach Datum', 'Heute, demnächst, ohne Datum'],
  ['wichtig', 'Wichtiges zuerst', 'Hohe Priorität oben'],
  ['person', 'Nach Person', 'Wer hat was zu tun?'],
  ['bereich', 'Nach Bereich', 'Küche, Bad, Wäsche …'],
  ['name', 'Nach Name', 'Von A bis Z']
];
let TSORT = TSORTS.some(s => s[0] === lsGet(TSORT_KEY)) ? lsGet(TSORT_KEY) : 'datum';
let TAREA = ''; // Filter: nur ein Bereich ('' = alle)
// Erledigte Aufgaben: erst 20 zeigen, auf Wunsch jeweils 50 ältere dazu (vorher waren ältere gar nicht erreichbar)
const DONE_STEP = 50;
let DONE_SHOW = 20;

const PRIO_RANK = { hoch: 0, normal: 1, niedrig: 2 };
const byDue = (a, b) => (a.due || '9999').localeCompare(b.due || '9999');
const byTitle = (a, b) => a.title.localeCompare(b.title, 'de');

// Offene Aufgaben in Gruppen: [[Überschrift, Liste], …] – leere Gruppen fallen weg
function taskGroups(open, mode) {
  const t = TODAY();
  let g;
  if (mode === 'wichtig') {
    const label = { hoch: 'Wichtig', normal: 'Normal', niedrig: 'Kann warten' };
    g = PRIO.map(([k]) => [
      label[k],
      open.filter(x => (PRIO_RANK[x.prio] != null ? x.prio : 'normal') === k).sort(byDue)
    ]);
  } else if (mode === 'person') {
    g = active().map(m => [m.name, open.filter(x => x.who === m.id).sort(byDue)]);
    g.push(['Noch niemand', open.filter(x => !member(x.who)).sort(byDue)]);
  } else if (mode === 'bereich') {
    g = [...TASK_AREAS, AREA_OTHER].map(([k, l]) => [l, open.filter(x => areaOf(x) === k).sort(byDue)]);
  } else if (mode === 'name') {
    g = [['Von A bis Z', open.slice().sort(byTitle)]];
  } else {
    g = [
      ['Heute', open.filter(x => x.due && x.due <= t).sort(byDue)],
      ['Demnächst', open.filter(x => x.due && x.due > t).sort(byDue)],
      ['Ohne Datum', open.filter(x => !x.due)]
    ];
  }
  return g.filter(([, l]) => l.length);
}

// ============================================================
// 4. Fortschritt
// ============================================================
// Heute fällig (oder überfällig) und noch offen  +  heute erledigt  =  das Tagespensum
function dayProgress(list = S.tasks) {
  const t = TODAY();
  const done = list.filter(x => x.done && x.doneAt === t).length,
    open = list.filter(x => !x.done && x.due && x.due <= t).length,
    total = done + open;
  return { done, open, total, pct: total ? Math.round((done / total) * 100) : 0 };
}
// Erledigt in den letzten 7 Tagen (heute mitgezählt)
function doneLast7(list = S.tasks) {
  const from = addDays(TODAY(), -6);
  return list.filter(x => x.done && x.doneAt && x.doneAt >= from).length;
}
function progressText(p) {
  if (!p.total) return 'Heute steht nichts an.';
  if (!p.open) return 'Alles geschafft – stark!';
  if (!p.done) return `${p.open} ${p.open > 1 ? 'Aufgaben warten' : 'Aufgabe wartet'} auf euch.`;
  return `Noch ${p.open} – ihr seid auf einem guten Weg.`;
}

// ============================================================
// 5. Bausteine
// ============================================================
const progBar = pct =>
  `<span class="pbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></span>`;

// Karte „Heute geschafft“ oben auf der Aufgaben-Seite
function taskProgressCard(list) {
  const p = dayProgress(list);
  // Erst zeigen, wenn heute schon etwas geschafft ist: „0 von 2 · 2 warten“ wiederholt nur die Kopfzeile
  if (!p.total || !p.done) return '';
  return `<section class="card prog ${p.open ? '' : 'all'}"><div class="prog-top"><b>Heute geschafft</b><span class="prog-n">${p.done} von ${p.total}</span></div>${progBar(p.pct)}<p class="m">${progressText(p)}</p></section>`;
}

// Bereich-Filter: nur Bereiche, in denen gerade etwas offen ist (ab 2 Bereichen sinnvoll)
function areaChips(open) {
  const used = [...TASK_AREAS, AREA_OTHER].filter(([k]) => open.some(x => areaOf(x) === k));
  if (used.length < 2 && !TAREA) return '';
  const chip = (k, l, n) =>
    `<button class="chip achip" data-act="task-area" data-a="${k}" aria-pressed="${TAREA === k}">${esc(l)}${n != null ? ` <small>${n}</small>` : ''}</button>`;
  return `<div class="chips sx" aria-label="Bereiche">${chip('', 'Alle Bereiche')}${used.map(([k, l]) => chip(k, l, open.filter(x => areaOf(x) === k).length)).join('')}</div>`;
}

// Knopf „Sortieren“ mit der gewählten Sortierung
const sortBtn = () =>
  `<button class="sortb" data-act="task-sort-menu" aria-label="Sortieren: ${esc(TSORTS.find(s => s[0] === TSORT)[1])}">${ic('repeat')}<span>${TSORTS.find(s => s[0] === TSORT)[1]}</span></button>`;

// ============================================================
// 6. Kachel „Haushalt heute“
// ============================================================
// Ring mit Prozent, darunter wer heute schon etwas geschafft hat.
function ringSvg(pct) {
  const r = 26,
    c = 2 * Math.PI * r,
    off = c * (1 - pct / 100);
  return `<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="ring-bg"/><circle cx="32" cy="32" r="${r}" class="ring-fg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`;
}
function householdTile() {
  const p = dayProgress(),
    t = TODAY(),
    helpers = active().filter(m =>
      S.tasks.some(x => x.done && x.doneAt === t && (x.doneBy || x.who) === m.id)
    ),
    wk = doneLast7();
  return `<button class="card hh-prog" data-nav="aufgaben" aria-label="Haushalt heute: ${p.done} von ${p.total} erledigt">
  <span class="ring-box">${ringSvg(p.total ? p.pct : 100)}<b>${p.total ? p.pct + '%' : '✓'}</b></span>
  <span class="tmain"><span class="m">Haushalt heute</span><span class="t">${p.total ? `${p.done} von ${p.total} erledigt` : 'Heute steht nichts an'}</span>
  <span class="m">${helpers.length ? 'Mit dabei: ' + helpers.map(m => esc(m.name)).join(', ') : progressText(p)}</span>${wk ? `<span class="m">In den letzten 7 Tagen: ${wk} erledigt</span>` : ''}</span>${ic('right')}</button>`;
}
addWidget({
  id: 'fortschritt',
  name: 'Haushalt heute',
  desc: 'Wie viel von heute schon geschafft ist',
  icon: 'check',
  size: 'voll',
  // Standardmäßig aus: „Euer Tag“ nennt den Fortschritt schon (Startseite ohne Doppelungen).
  // Wer die Kachel mit dem Ring mag, schaltet sie unter „Startseite anpassen“ ein.
  on: false,
  after: 'hinweise',
  html: householdTile
});

// ============================================================
// 7. Aktionen
// ============================================================
Object.assign(A, {
  'task-done-more': () => {
    DONE_SHOW += DONE_STEP;
    render();
  },
  'task-area': el => {
    TAREA = el.dataset.a || '';
    render();
  },
  'task-sort-menu': () =>
    openSheet(
      'Aufgaben sortieren',
      menu(TSORTS.map(([k, l, d]) => ['task-sort', k === TSORT ? 'tick' : 'repeat', l, d, `data-s="${k}"`]))
    ),
  'task-sort': el => {
    TSORT = el.dataset.s;
    if (!TEST) lsSet(TSORT_KEY, TSORT);
    closeSheet();
    render();
  }
});

// ============================================================
// 8. Übersetzungen
// ============================================================
[
  ['Bereich', 'Area', 'Alan'],
  ['Automatisch erkennen', 'Detect automatically', 'Otomatik algıla'],
  ['Küche', 'Kitchen', 'Mutfak'],
  ['Bad', 'Bathroom', 'Banyo'],
  ['Wäsche', 'Laundry', 'Çamaşır'],
  ['Haustiere', 'Pets', 'Evcil hayvanlar'],
  ['Garten & Draußen', 'Garden & outdoors', 'Bahçe & dışarı'],
  ['Putzen & Ordnung', 'Cleaning & tidying', 'Temizlik & düzen'],
  ['Besorgungen', 'Errands', 'Ayak işleri'],
  ['Kinder & Schule', 'Kids & school', 'Çocuklar & okul'],
  ['Haus & Reparatur', 'House & repairs', 'Ev & tamir'],
  ['Papierkram', 'Paperwork', 'Evrak işleri'],
  ['Sonstiges', 'Other', 'Diğer'],
  ['Alle Bereiche', 'All areas', 'Tüm alanlar'],
  ['Aufgaben sortieren', 'Sort tasks', 'Görevleri sırala'],
  ['Nach Datum', 'By date', 'Tarihe göre'],
  ['Heute, demnächst, ohne Datum', 'Today, upcoming, no date', 'Bugün, yakında, tarihsiz'],
  ['Wichtiges zuerst', 'Important first', 'Önce önemliler'],
  ['Hohe Priorität oben', 'High priority on top', 'Yüksek öncelik üstte'],
  ['Nach Person', 'By person', 'Kişiye göre'],
  ['Wer hat was zu tun?', 'Who has what to do?', 'Kim ne yapacak?'],
  ['Nach Bereich', 'By area', 'Alana göre'],
  ['Küche, Bad, Wäsche …', 'Kitchen, bathroom, laundry …', 'Mutfak, banyo, çamaşır …'],
  ['Nach Name', 'By name', 'İsme göre'],
  ['Von A bis Z', 'From A to Z', 'A’dan Z’ye'],
  ['Wichtig', 'Important', 'Önemli'],
  ['Kann warten', 'Can wait', 'Bekleyebilir'],
  ['Heute geschafft', 'Done today', 'Bugün yapılanlar'],
  ['Haushalt heute', 'Household today', 'Bugün ev işleri'],
  [
    'Wie viel von heute schon geschafft ist',
    'How much of today is already done',
    'Bugünün ne kadarı yapıldı'
  ],
  ['Heute steht nichts an', 'Nothing due today', 'Bugün bir şey yok'],
  ['Heute steht nichts an.', 'Nothing due today.', 'Bugün bir şey yok.'],
  ['Alles geschafft – stark!', 'All done – great!', 'Hepsi bitti – harika!']
].forEach(([de, en, trk]) => {
  I18N.en[de] = en;
  I18N.tr[de] = trk;
});
I18P.en.push(
  [/^(\d+) von (\d+) erledigt$/, '$1 of $2 done'],
  [/^(\d+) von (\d+)$/, '$1 of $2'],
  [/^Noch (\d+) – ihr seid auf einem guten Weg\.$/, '$1 left – you’re on a good way.'],
  [/^Mit dabei: (.+)$/, 'Helping: $1'],
  [/^In den letzten 7 Tagen: (\d+) erledigt$/, 'Last 7 days: $1 done']
);
