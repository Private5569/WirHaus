// WirHaus · Wochenplan zum Ausdrucken
// Ein Blatt für den Kühlschrank: pro Tag Termine, Aufgaben (mit Kästchen zum Abhaken) und Essen,
// auf Wunsch mit der Einkaufsliste. Gut auch für alle ohne Handy (z. B. Oma, kleine Kinder).
// Öffnen: Kalender → „⋯“ → „Wochenplan drucken“ (auch unter Aufgaben → „⋯“).
// Auf dem Handy öffnet „Drucken“ das Druckmenü – dort kann man auch „Als PDF speichern“ wählen.
//
// Inhalt dieser Datei
//   1. Welche Woche, welche Tage
//   2. Aufgaben in der Woche (auch Wiederholungen)
//   3. Das Blatt (HTML)
//   4. Fenster mit Vorschau
//   5. Drucken
//   6. Aktionen

// ============================================================
// 1. Welche Woche, welche Tage
// ============================================================
let WP_WEEK = 0, // 0 = diese Woche, 1 = nächste Woche
  WP_SHOP = true; // Einkaufsliste mitdrucken?

// Montag der gewünschten Woche
function wpMonday() {
  const d = new Date(TODAY() + 'T12:00');
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7 * WP_WEEK);
  return ymd(d);
}
const wpDays = () => [0, 1, 2, 3, 4, 5, 6].map(i => addDays(wpMonday(), i));

// ============================================================
// 2. Aufgaben in der Woche (auch Wiederholungen)
// ============================================================
// An welchen Tagen der Woche ist eine Aufgabe dran? Wiederkehrende Aufgaben stehen an jedem ihrer Tage.
function wpTaskDays(t, from, to) {
  if (t.done || !t.due) return [];
  const repeats = t.repeat && t.repeat !== 'none',
    day = /^(monthly|yearly)$/.test(t.repeat) ? +t.day || +t.due.slice(8) : 0;
  if (!repeats) return t.due >= from && t.due <= to ? [t.due] : [];
  const out = [];
  let d = t.due;
  for (let guard = 0; d <= to && guard < 800; guard++) {
    if (d >= from) out.push(d);
    d = nextDate(d, t.repeat, day);
  }
  return out;
}

// Noch offen aus der Zeit davor (nur in „diese Woche“)
const wpOverdue = from =>
  S.tasks.filter(t => !t.done && t.due && t.due < from && (!t.repeat || t.repeat === 'none'));

// ============================================================
// 3. Das Blatt (HTML)
// ============================================================
const wpBox = '<span class="wp-box" aria-hidden="true"></span>';
const wpWho = id => {
  const m = member(id);
  return m
    ? `<span class="wp-who" style="--c:${esc(m.color)}">${esc(m.name.slice(0, 1).toUpperCase())}</span>`
    : '';
};

function wpSheetHtml() {
  const days = wpDays(),
    from = days[0],
    to = days[6];
  const occ = occurrences(from, to);
  const tasksOn = d =>
    S.tasks
      .filter(t => wpTaskDays(t, from, to).includes(d))
      .sort((a, b) => (a.who || '').localeCompare(b.who || '') || a.title.localeCompare(b.title, 'de'));
  const row = d => {
    const evs = occ
      .filter(o => o.date === d)
      .map(o => `<div class="wp-ev">${o.ev.time ? `<b>${esc(o.ev.time)}</b> ` : ''}${esc(o.ev.title)}</div>`)
      .join('');
    const tasks = tasksOn(d)
      .map(t => `<div class="wp-task">${wpBox}<span>${esc(t.title)}</span>${wpWho(t.who)}</div>`)
      .join('');
    const meal = mealOn(d);
    const wd = new Date(d + 'T12:00');
    return `<tr class="${d === TODAY() ? 'wp-today' : ''}"><th scope="row">${WD[wd.getDay()]}<small>${wd.getDate()}.${wd.getMonth() + 1}.</small></th>
    <td>${evs}</td><td>${tasks}</td><td>${meal ? esc(meal.title) : ''}</td></tr>`;
  };
  const overdue = WP_WEEK === 0 ? wpOverdue(from) : [];
  const shop = S.shop.filter(x => !x.done);
  const people = active()
    .map(m => `${wpWho(m.id)} ${esc(m.name)}`)
    .join('&nbsp;&nbsp; ');
  const range = `${fmtDate(from)} – ${fmtDate(to)}`;
  return `<div class="wp">
  <div class="wp-head"><h1>${esc(S.name)} · Wochenplan</h1><span>${range}</span></div>
  <table class="wp-table"><thead><tr><th scope="col">Tag</th><th scope="col">Termine</th><th scope="col">Aufgaben</th><th scope="col">Essen</th></tr></thead>
  <tbody>${days.map(row).join('')}</tbody></table>
  ${overdue.length ? `<div class="wp-block"><h2>Noch offen</h2><div class="wp-cols">${overdue.map(t => `<div class="wp-task">${wpBox}<span>${esc(t.title)}</span>${wpWho(t.who)}</div>`).join('')}</div></div>` : ''}
  ${WP_SHOP && shop.length ? `<div class="wp-block"><h2>Einkaufsliste</h2><div class="wp-cols">${shop.map(x => `<div class="wp-task">${wpBox}<span>${esc(x.title)}${x.qty ? ` <small>(${esc(x.qty)})</small>` : ''}</span></div>`).join('')}</div></div>` : ''}
  <div class="wp-foot"><span>${people}</span><span>Gedruckt am ${fmtDate(TODAY())} · WirHaus</span></div>
 </div>`;
}

// ============================================================
// 4. Fenster mit Vorschau
// ============================================================
function wpSheet() {
  openSheet(
    'Wochenplan drucken',
    `<div class="seg" role="group" aria-label="Woche"><button data-act="wp-week" data-w="0" aria-pressed="${WP_WEEK === 0}">Diese Woche</button><button data-act="wp-week" data-w="1" aria-pressed="${WP_WEEK === 1}">Nächste Woche</button></div>
  <label class="sw" style="margin:8px 0"><span class="tmain" style="min-height:0"><span class="t">Einkaufsliste mitdrucken</span></span><input type="checkbox" id="wp-shop" ${WP_SHOP ? 'checked' : ''} aria-label="Einkaufsliste mitdrucken"></label>
  <div class="wp-preview" aria-label="Vorschau">${wpSheetHtml()}</div>
  <div class="acts" style="margin-top:12px"><button class="btn sec2" data-act="close">Schließen</button><button class="btn" data-act="wp-print">${ic('doc')}Drucken</button></div>
  <p class="note">Tipp: Im Druckmenü des Handys geht auch „Als PDF speichern“ – z. B. zum Weiterschicken.</p>`
  );
  $('#wp-shop').addEventListener('change', e => {
    WP_SHOP = e.target.checked;
    $('.wp-preview').innerHTML = wpSheetHtml();
  });
}

// ============================================================
// 5. Drucken
// ============================================================
// Das Blatt kommt in einen eigenen Bereich; beim Drucken ist nur dieser sichtbar (siehe @media print in wirhaus.css).
function wpPrint() {
  let area = $('#print-area');
  if (!area) {
    area = document.createElement('div');
    area.id = 'print-area';
    document.body.appendChild(area);
  }
  area.innerHTML = wpSheetHtml();
  if (TEST) return area;
  const clean = () => {
    area.innerHTML = '';
    window.removeEventListener('afterprint', clean);
  };
  window.addEventListener('afterprint', clean);
  window.print();
  return area;
}

// ============================================================
// 6. Aktionen
// ============================================================
Object.assign(A, {
  'print-week': () => {
    WP_WEEK = 0;
    wpSheet();
  },
  'wp-week': el => {
    WP_WEEK = +el.dataset.w;
    wpSheet();
  },
  'wp-print': () => wpPrint()
});
