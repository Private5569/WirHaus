// WirHaus · Kalender: Monat, Woche und Tag
// Oben im Kalender wählt man die Ansicht:
//   • Monat – das bekannte Monatsblatt (P.kalender in 06-seiten.js)
//   • Woche – sieben Tage untereinander mit allen Terminen und der Zahl der Aufgaben
//   • Tag   – ein Tag nach Uhrzeit, darunter die Aufgaben dieses Tages
// Alle Ansichten zeigen denselben gewählten Tag (CAL.sel) – Wechseln verliert also nicht die Stelle.
//
// Inhalt dieser Datei
//   1. Zustand        – welche Ansicht, welcher Tag
//   2. Umschalter     – Monat · Woche · Tag
//   3. Wochenansicht
//   4. Tagesansicht
//   5. Aktionen
//   6. Übersetzungen

// ============================================================
// 1. Zustand
// ============================================================
const CALV_KEY = 'wirhaus-kalender-ansicht';
const CAL_VIEWS = [
  ['monat', 'Monat'],
  ['woche', 'Woche'],
  ['tag', 'Tag']
];
let CALV = CAL_VIEWS.some(v => v[0] === lsGet(CALV_KEY)) ? lsGet(CALV_KEY) : 'monat';

// CAL anlegen, falls noch nicht da (wie in P.kalender)
function calEnsure() {
  const t = TODAY();
  if (!CAL) CAL = { y: +t.slice(0, 4), m: +t.slice(5, 7) - 1, sel: t };
  return CAL;
}
// Gewählten Tag setzen und das Monatsblatt mitziehen
function calSelect(d) {
  calEnsure();
  CAL.sel = d;
  CAL.y = +d.slice(0, 4);
  CAL.m = +d.slice(5, 7) - 1;
}
// Montag der Woche, in der d liegt
const calMonday = d => addDays(d, -((parse(d).getDay() + 6) % 7));
// Termine eines Zeitraums mit dem Art-Filter des Kalenders (CALF), ohne Feiertags-Einträge
const calOcc = (from, to) =>
  occurrences(from, to).filter(o => o.ev.type !== 'feiertag' && (!CALF.size || CALF.has(o.ev.type)));
// Offene Aufgaben, die an Tag d fällig sind
const calTasksOn = d => S.tasks.filter(x => !x.done && x.due === d);
// Kalenderwoche nach ISO 8601
function isoWeek(d) {
  const x = parse(d);
  x.setDate(x.getDate() + 3 - ((x.getDay() + 6) % 7));
  const jan4 = new Date(x.getFullYear(), 0, 4);
  return 1 + Math.round(((x - jan4) / 864e5 - 3 + ((jan4.getDay() + 6) % 7)) / 7);
}
const shortDM = d => parse(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });

// ============================================================
// 2. Umschalter Monat · Woche · Tag
// ============================================================
const calViewSeg = () =>
  `<div class="seg calv" role="group" aria-label="Ansicht">${CAL_VIEWS.map(
    ([k, l]) => `<button data-act="cal-view" data-v="${k}" aria-pressed="${CALV === k}">${l}</button>`
  ).join('')}</div>`;

// Kopfzeile mit Pfeilen (Schritt in Tagen: Woche 7, Tag 1)
const calNav = (title, step) =>
  `<div class="sec"><button class="ib" data-act="cal-step" data-n="${-step}" aria-label="Zurück">${ic('left')}</button><h2 id="cal-title">${title}</h2><button class="ib" data-act="cal-step" data-n="${step}" aria-label="Weiter">${ic('right')}</button></div>`;

// Kleiner Termin-Knopf für Woche und Tag
function calEvBtn(o) {
  const e = o.ev,
    act = e.auto ? 'data-act="noop"' : `data-act="edit-event" data-id="${esc(e.id)}"`,
    who = e.members && e.members.length ? e.members.map(mName).filter(Boolean).map(esc).join(', ') : '';
  return `<button class="cev" ${act} style="--c:${evColor(e)}"><b>${esc(e.time || 'ganztags')}</b><span class="cev-t">${esc(e.title)}</span>${who ? `<span class="cev-m">${who}</span>` : ''}</button>`;
}

// ============================================================
// 3. Wochenansicht
// ============================================================
function calWeekHtml() {
  const c = calEnsure(),
    t = TODAY(),
    mo = calMonday(c.sel),
    days = [...Array(7)].map((_, i) => addDays(mo, i)),
    occ = calOcc(mo, days[6]);
  const day = d => {
    const os = occ.filter(o => o.date === d).sort((a, b) => (a.ev.time || '').localeCompare(b.ev.time || '')),
      nt = calTasksOn(d).length,
      hn = holName(d);
    return `<div class="wk-day ${d === t ? 'is-today' : ''} ${d === c.sel ? 'is-sel' : ''}">
   <button class="wk-head" data-act="cal-open-day" data-d="${d}" aria-label="${esc(WD[parse(d).getDay()])}, ${fmtDate(d)} öffnen"><span class="wk-wd">${WD[parse(d).getDay()].slice(0, 2)}</span><span class="wk-n">${parse(d).getDate()}</span></button>
   <div class="wk-body">${hn ? `<span class="hl">${esc(hn)}</span>` : ''}${os.map(calEvBtn).join('')}${!os.length && !hn ? `<span class="wk-free">${nt ? 'keine Termine' : 'frei'}</span>` : ''}${nt ? `<button class="wk-tasks" data-act="cal-open-day" data-d="${d}">${ic('check')}${nt} ${nt > 1 ? 'Aufgaben' : 'Aufgabe'}</button>` : ''}</div>
   <button class="ib wk-add" data-act="new-event" data-d="${d}" aria-label="Termin am ${fmtDate(d)} eintragen">${ic('plus')}</button></div>`;
  };
  // Gleicher Monat: „7.–13. Dez.“, sonst „30. Nov. – 6. Dez.“
  const span =
    mo.slice(5, 7) === days[6].slice(5, 7)
      ? `${parse(mo).getDate()}.–${shortDM(days[6])}`
      : `${shortDM(mo)} – ${shortDM(days[6])}`;
  const title = `KW ${isoWeek(mo)} · ${span}`;
  return `<section class="card">${calNav(esc(title), 7)}${!days.includes(t) ? `<button class="link calback" data-act="cal-today">Zur aktuellen Woche</button>` : ''}
  <div class="wk">${days.map(day).join('')}</div></section>`;
}

// ============================================================
// 4. Tagesansicht
// ============================================================
function calDayHtml() {
  const c = calEnsure(),
    t = TODAY(),
    d = c.sel,
    os = calOcc(d, d).sort((a, b) => (a.ev.time || '').localeCompare(b.ev.time || '')),
    allDay = os.filter(o => !o.ev.time),
    timed = os.filter(o => o.ev.time),
    tasks = calTasksOn(d),
    hn = holName(d),
    dl = dayLabel(d);
  // Stunden von 7 bis 21 Uhr – früher oder später, wenn ein Termin es braucht
  const hours = timed.map(o => +o.ev.time.slice(0, 2)).filter(x => Number.isInteger(x) && x >= 0 && x <= 23),
    from = Math.min(7, ...hours),
    to = Math.max(21, ...hours),
    nowH = d === t ? new Date().getHours() : -1;
  const hourRow = h => {
    const here = timed.filter(o => +o.ev.time.slice(0, 2) === h);
    return `<div class="dh ${h === nowH ? 'now' : ''}"><span class="dh-h">${String(h).padStart(2, '0')}:00</span><div class="dh-b">${here.map(calEvBtn).join('')}</div></div>`;
  };
  const title = `${esc(WD[parse(d).getDay()])}, ${fmtDate(d)}`;
  return `<section class="card">${calNav(title, 1)}
  ${dl.length < 10 || hn ? `<p class="m dsub">${dl.length < 10 ? esc(dl) : ''}${hn ? `<span class="hl">${esc(hn)}</span>` : ''}</p>` : ''}
  ${d !== t ? `<button class="link calback" data-act="cal-today">Zu heute</button>` : ''}
  ${addBar('quick-event', 'quick-event', `${dl.length < 10 ? dl : fmtShort(d)}: z. B. Arzt 15 Uhr`, 'qe-err', 'Neuer Termin')}
  ${allDay.length ? `<p class="grp">Ganztags</p><div class="dh-all">${allDay.map(calEvBtn).join('')}</div>` : ''}
  ${
    // Ohne Termin mit Uhrzeit kein leeres Stundenraster über den ganzen Bildschirm – die Aufgaben rücken nach oben
    timed.length
      ? `<div class="dday">${[...Array(to - from + 1)].map((_, i) => hourRow(from + i)).join('')}</div>`
      : `<p class="empty dday-empty">${allDay.length ? 'Sonst keine Termine.' : 'Keine Termine an diesem Tag.'}</p>`
  }</section>
  <section class="card"><div class="sec"><h2>Aufgaben an diesem Tag</h2></div>${tasks.length ? `<div class="rows">${tasks.map(taskRow).join('')}</div>` : empty('Keine Aufgaben fällig.')}</section>`;
}

// Inhalt für P.kalender, wenn nicht die Monatsansicht gewählt ist
const calAltView = () => (CALV === 'tag' ? calDayHtml() : calWeekHtml());

// ============================================================
// 5. Aktionen
// ============================================================
Object.assign(A, {
  'cal-view': el => {
    CALV = el.dataset.v;
    if (!TEST) lsSet(CALV_KEY, CALV);
    calEnsure();
    render();
  },
  'cal-step': el => {
    calSelect(addDays(calEnsure().sel, +el.dataset.n));
    render();
  },
  'cal-open-day': el => {
    calSelect(el.dataset.d);
    CALV = 'tag';
    render();
  }
});

// ============================================================
// 5b. Wischen: nach links = weiter, nach rechts = zurück (Monat, Woche oder Tag)
// ============================================================
// Nur auf dem Kalenderblatt selbst (.cal, .wk, .dday). Senkrechtes Scrollen bleibt wie gewohnt (touch-action: pan-y).
const CAL_SWIPE_PX = 60;
let CAL_SWIPE = null;
document.addEventListener('pointerdown', e => {
  if (ROUTE !== 'kalender' || e.pointerType === 'mouse' || !e.target.closest) return;
  if (!e.target.closest('#view .cal, #view .wk, #view .dday')) return;
  CAL_SWIPE = { x: e.clientX, y: e.clientY, id: e.pointerId };
});
document.addEventListener('pointerup', e => {
  const s = CAL_SWIPE;
  CAL_SWIPE = null;
  if (!s || e.pointerId !== s.id) return;
  const dx = e.clientX - s.x,
    dy = e.clientY - s.y;
  if (Math.abs(dx) < CAL_SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  calSwipe(dx < 0 ? 1 : -1);
  // Der Finger lag auf einem Tag: dieses Antippen nicht zusätzlich auslösen
  const stop = ev => {
    ev.stopPropagation();
    ev.preventDefault();
  };
  window.addEventListener('click', stop, { capture: true, once: true });
  setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 400);
});
document.addEventListener('pointercancel', () => (CAL_SWIPE = null));

// Einen Zeitraum weiter (dir = 1) oder zurück (dir = -1), mit kurzem Hineingleiten aus der Wischrichtung
function calSwipe(dir) {
  if (CALV === 'monat') A[dir > 0 ? 'cal-next' : 'cal-prev']();
  else {
    calSelect(addDays(calEnsure().sel, dir * (CALV === 'woche' ? 7 : 1)));
    render();
  }
  if (typeof tick === 'function') tick();
  const sheetEl = view.querySelector('.cal, .wk, .dday');
  if (sheetEl && !calm())
    sheetEl.animate(
      [
        { opacity: 0.3, transform: `translateX(${dir * 28}px)` },
        { opacity: 1, transform: 'none' }
      ],
      {
        duration: 260,
        easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)'
      }
    );
}

// ============================================================
// 6. Übersetzungen
// ============================================================
[
  ['Monat', 'Month', 'Ay'],
  ['Woche', 'Week', 'Hafta'],
  ['frei', 'free', 'boş'],
  ['keine Termine', 'no appointments', 'randevu yok'],
  ['Sonst keine Termine.', 'No other appointments.', 'Başka randevu yok.'],
  ['Keine Termine an diesem Tag.', 'No appointments on this day.', 'Bu gün randevu yok.'],
  ['Ganztags', 'All day', 'Tüm gün'],
  ['Zur aktuellen Woche', 'To this week', 'Bu haftaya'],
  ['Zu heute', 'To today', 'Bugüne'],
  ['Aufgaben an diesem Tag', 'Tasks on this day', 'Bu günün görevleri'],
  ['Keine Aufgaben fällig.', 'No tasks due.', 'Görev yok.']
].forEach(([de, en, trk]) => {
  I18N.en[de] = en;
  I18N.tr[de] = trk;
});
I18P.en.push([/^KW (\d+) · (.+)$/, 'Week $1 · $2']);
