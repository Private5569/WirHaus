// WirHaus · Flüssig wie eine native App
// Früher wurde bei JEDEM Antippen die ganze Seite neu gebaut: kurzes Aufblitzen, Animationen begannen von vorn,
// waagrechte Listen sprangen an den Anfang zurück. Jetzt vergleicht WirHaus die neue Seite mit der alten
// und ändert nur, was sich wirklich geändert hat. Dazu kommen weiche Bewegungen:
//
// Inhalt dieser Datei
//   1. Grundlagen          – „weniger Bewegung“ beachten, Schlüssel für Listeneinträge
//   2. Seite abgleichen    – nur Geändertes austauschen (statt alles neu)
//   3. Gleiten             – Einträge rutschen an ihren neuen Platz (FLIP), neue blenden ein
//   4. Seite zeichnen      – wird von render() in 08-anzeige-dialoge.js aufgerufen
//   5. Abhaken mit Gefühl  – Haken erscheint, erst dann wandert die Zeile weg
//   6. Fenster             – weich hinaus, nach unten wischen schließt
//   7. Hinweis unten       – Zeitbalken beim „Rückgängig“
//   8. Kachel „Euer Tag“   – der Tag in ganzen Sätzen
//   9. Übersetzungen
//
// Im Selbsttest (TEST) und bei „Bewegung reduzieren“ (Handy-Einstellung) passiert alles sofort, ohne Animation.

// ============================================================
// 1. Grundlagen
// ============================================================
const CALM_MQ = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => TEST || CALM_MQ.matches;
const EASE_OUT = 'cubic-bezier(0.2, 0.9, 0.25, 1)'; // schnell los, weich ankommen
const MOVE_MS = 320;
const CHECK_MS = 360; // so lange sieht man den Haken, bevor die Zeile wegrutscht

// Schlüssel: woran erkennt man „denselben“ Eintrag in alter und neuer Seite?
function morphKey(el) {
  if (el.nodeType !== 1) return '';
  const d = el.dataset;
  return el.id
    ? '#' + el.id
    : d.swipe
      ? 's:' + d.swipe
      : d.wg
        ? 'w:' + d.wg
        : d.act && d.id
          ? d.act + ':' + d.id
          : '';
}

// ============================================================
// 2. Seite abgleichen
// ============================================================
// Wann zuletzt ein Formular abgeschickt wurde: dann darf das Eingabefeld geleert werden, sonst bleibt Getipptes stehen
let LAST_SUBMIT = 0;
document.addEventListener('submit', () => (LAST_SUBMIT = Date.now()), true);

function morphAttrs(a, b) {
  for (const { name } of [...a.attributes])
    if (!b.hasAttribute(name)) {
      if (name === 'open' && a.tagName === 'DETAILS') continue; // aufgeklappt lassen, was man selbst geöffnet hat
      a.removeAttribute(name);
    }
  for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
}
// Eingabefelder: Wert und Haken wie in der neuen Seite – außer man tippt gerade darin
function morphFormState(a, b) {
  const tag = a.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    const typing = a === document.activeElement && Date.now() - LAST_SUBMIT > 500;
    if (a.type === 'checkbox' || a.type === 'radio') a.checked = b.hasAttribute('checked');
    else if (!typing && a.type !== 'file')
      a.value = tag === 'TEXTAREA' ? b.textContent : b.getAttribute('value') || '';
  } else if (tag === 'OPTION') a.selected = b.hasAttribute('selected');
}
function morphNode(a, b) {
  if (a.nodeType !== 1) {
    if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue;
    return;
  }
  morphAttrs(a, b);
  morphFormState(a, b);
  if (a.tagName !== 'TEXTAREA') morphChildren(a, b);
}
const sameKind = (a, b) =>
  a.nodeType === b.nodeType &&
  (a.nodeType !== 1 || (a.tagName === b.tagName && !morphKey(a) && !morphKey(b)));

// Kinder abgleichen: erst über den Schlüssel, sonst über die Stelle
function morphChildren(from, to) {
  const keyed = new Map();
  for (const c of from.children) {
    const k = morphKey(c);
    if (k && !keyed.has(k)) keyed.set(k, c);
  }
  let cur = from.firstChild;
  for (const nn of [...to.childNodes]) {
    const k = nn.nodeType === 1 ? morphKey(nn) : '';
    let match = null;
    if (k && keyed.has(k)) {
      match = keyed.get(k);
      keyed.delete(k);
      if (match !== cur) from.insertBefore(match, cur);
    } else if (cur && sameKind(cur, nn)) match = cur;
    if (match) {
      morphNode(match, nn);
      cur = match.nextSibling;
    } else from.insertBefore(nn, cur); // neu
  }
  while (cur) {
    const n = cur.nextSibling;
    from.removeChild(cur);
    cur = n;
  }
}

// ============================================================
// 3. Gleiten (FLIP: First – Last – Invert – Play)
// ============================================================
const FLIP_SEL = '[data-swipe],.wg,.ev,.lrow,.cev,.chip';
function flipMeasure() {
  const m = new Map();
  for (const el of view.querySelectorAll(FLIP_SEL)) {
    const k = morphKey(el);
    if (k && !m.has(k)) m.set(k, el.getBoundingClientRect());
  }
  return m;
}
function flipPlay(before) {
  const vh = innerHeight;
  for (const el of view.querySelectorAll(FLIP_SEL)) {
    const k = morphKey(el);
    if (!k) continue;
    const now = el.getBoundingClientRect();
    if (now.bottom < 0 || now.top > vh || !now.width) continue; // nicht sichtbar: nichts zu tun
    const was = before.get(k);
    if (!was) {
      if (before.size)
        el.animate(
          [
            { opacity: 0, transform: 'scale(0.97)' },
            { opacity: 1, transform: 'none' }
          ],
          { duration: 240, easing: EASE_OUT }
        );
      continue;
    }
    const dx = was.left - now.left,
      dy = was.top - now.top;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1)
      el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], {
        duration: MOVE_MS,
        easing: EASE_OUT
      });
  }
}

// ============================================================
// 4. Seite zeichnen
// ============================================================
let PAINTED_ROUTE = null,
  PAINT_LATER = false; // während eine Startseiten-Kachel gezogen wird, nicht neu zeichnen (holt dragEnd nach)
function paintView(html, route) {
  const fresh = route !== PAINTED_ROUTE || !view.firstElementChild;
  if (!fresh && DRAG && DRAG.on) {
    PAINT_LATER = true;
    return;
  }
  PAINTED_ROUTE = route;
  if (fresh) {
    view.innerHTML = `<div class="view">${html}</div>`; // neue Seite: einmal sanft einblenden
    return;
  }
  try {
    const tpl = document.createElement('template');
    tpl.innerHTML = `<div class="view">${html}</div>`;
    const before = calm() ? null : flipMeasure();
    morphNode(view.firstElementChild, tpl.content.firstElementChild);
    if (before) flipPlay(before);
  } catch (e) {
    view.innerHTML = `<div class="view">${html}</div>`; // Sicherheitsnetz: dann eben wie früher
  }
  if (CHECK_PENDING.size) checkRestore();
}

// ============================================================
// 5. Abhaken mit Gefühl
// ============================================================
// Beim Erledigen: Haken springt ein, Zeile wird ruhig – kurz danach wandert sie zu „Erledigt“.
// Welche Einträge gerade „unterwegs“ sind (Haken schon zu sehen, Speichern folgt gleich).
// Bewusst NICHT am Knopf gemerkt: Hakt man schnell hintereinander ab (im Laden), zeichnet das erste
// Speichern die Seite neu – ein Merker am Knopf ginge dabei verloren und der zweite Haken verschwände.
const CHECK_PENDING = new Set();
const CHECK_RUN = new Map(); // Schlüssel → Speichern jetzt ausführen (für „sofort schließen“)
function withCheckDelay(act, isDone) {
  const now = A[act];
  A[act] = el => {
    const key = act + ':' + el.dataset.id;
    if (CHECK_PENDING.has(key)) return; // schon unterwegs: doppeltes Tippen nicht als „wieder offen“ werten
    if (calm() || isDone(el.dataset.id)) return now(el);
    CHECK_PENDING.add(key);
    checkShow(el);
    if (typeof tick === 'function') tick();
    const run = () => {
      if (!CHECK_RUN.has(key)) return;
      clearTimeout(timer);
      CHECK_RUN.delete(key);
      CHECK_PENDING.delete(key);
      now(el);
    };
    const timer = setTimeout(run, CHECK_MS);
    CHECK_RUN.set(key, run);
  };
}
// Wird die App geschlossen, neu geladen oder in den Hintergrund geschoben, während ein Haken noch „unterwegs“ ist:
// sofort speichern (sonst wäre der Haken nach 360 ms Animation verloren – gefunden in tests/zwei-fenster.html)
function checkFlush() {
  for (const run of [...CHECK_RUN.values()]) run();
}
window.addEventListener('pagehide', checkFlush);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') checkFlush();
});
function checkShow(el) {
  el.setAttribute('aria-pressed', 'true');
  const row = el.closest('.row,.lrow');
  if (row) row.classList.add('row-checking');
}
// Nach jedem Neuzeichnen: Haken der noch wartenden Einträge wieder zeigen
function checkRestore() {
  for (const key of CHECK_PENDING) {
    const i = key.indexOf(':'),
      el = view.querySelector(`[data-act="${key.slice(0, i)}"][data-id="${CSS.escape(key.slice(i + 1))}"]`);
    if (el) checkShow(el);
  }
}
withCheckDelay('toggle-task', id => {
  const t = S.tasks.find(x => x.id === id);
  return !t || t.done;
});
withCheckDelay('toggle-shop', id => {
  const x = S.shop.find(i => i.id === id);
  return !x || x.done;
});

// ============================================================
// 6. Fenster
// ============================================================
// Schließen: ein Abbild des Fensters gleitet hinaus (das echte ist sofort zu – so bleibt alles andere wie bisher).
const closeSheetNow = closeSheet;
closeSheet = function () {
  const show = !calm() && !ovl.hidden && sheet.firstChild;
  let ghost = null,
    shade = null;
  if (show) {
    const r = sheet.getBoundingClientRect(),
      wide = innerWidth >= 700;
    ghost = sheet.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    ghost.className = 'sheet sheet-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    Object.assign(ghost.style, {
      left: r.left + 'px',
      top: r.top + 'px',
      width: r.width + 'px',
      height: r.height + 'px'
    });
    shade = document.createElement('div');
    shade.className = 'ovl-ghost';
    document.body.append(shade, ghost);
    ghost.scrollTop = sheet.scrollTop;
    const out = wide
      ? [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'scale(0.96)' }
        ]
      : [{ transform: 'none' }, { transform: `translateY(${Math.max(80, innerHeight - r.top)}px)` }];
    ghost.animate(out, { duration: 240, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
    shade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' });
    setTimeout(() => (ghost.remove(), shade.remove()), 300); // sicher aufräumen, auch wenn der Browser die Animation pausiert
  }
  closeSheetNow();
  // Gleich wieder ein Fenster geöffnet (z. B. Menü → Formular)? Dann kein Hinausgleiten.
  // Microtask statt Bild-Takt: läuft direkt nach dem Klick-Ablauf und noch vor dem nächsten Bild –
  // zuverlässig (auch wenn der Browser keine Bilder zeichnet) und ohne kurzes Aufblitzen des Abbilds.
  if (show)
    queueMicrotask(() => {
      if (!ovl.hidden) {
        ghost.remove();
        shade.remove();
      }
    });
};
A.close = closeSheet;

// Nach unten wischen schließt das Fenster – an der Kopfzeile mit dem Griff (.sh)
const SWIPE_CLOSE_PX = 110;
let SHEET_DRAG = null;
sheet.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' || !e.target.closest('.sh') || e.target.closest('button,a,input')) return;
  SHEET_DRAG = { y: e.clientY, id: e.pointerId, dy: 0 };
  try {
    sheet.setPointerCapture(e.pointerId);
  } catch (x) {
    // Zeiger schon losgelassen: Wischen funktioniert auch ohne
  }
});
sheet.addEventListener('pointermove', e => {
  if (!SHEET_DRAG || e.pointerId !== SHEET_DRAG.id) return;
  const dy = Math.max(0, e.clientY - SHEET_DRAG.y);
  SHEET_DRAG.dy = dy;
  if (dy > 6) {
    sheet.style.transform = `translateY(${dy}px)`;
    sheet.style.transition = 'none';
  }
});
function sheetDragEnd() {
  if (!SHEET_DRAG) return;
  const far = SHEET_DRAG.dy > SWIPE_CLOSE_PX;
  SHEET_DRAG = null;
  sheet.style.transition = '';
  if (far) {
    closeSheet();
    sheet.style.transform = '';
  } else sheet.style.transform = '';
}
sheet.addEventListener('pointerup', sheetDragEnd);
sheet.addEventListener('pointercancel', sheetDragEnd);

// ============================================================
// 7. Hinweis unten: Zeitbalken beim „Rückgängig“
// ============================================================
const toastNow = toast;
toast = function (text, undo) {
  toastNow(text, undo);
  const t = $('#toast');
  t.classList.toggle('has-undo', !!undo);
  // Animation neu starten (auch wenn schon ein Hinweis zu sehen war)
  t.classList.remove('t-in');
  void t.offsetWidth;
  t.classList.add('t-in');
};

// ============================================================
// 8. Kachel „Euer Tag“
// ============================================================
// Fasst den Tag in ein paar ganzen Sätzen zusammen – wie ein persönlicher Assistent. Abends mit Blick auf morgen.
const listWords = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1]);

// Letzter Besuch auf diesem Gerät (pro Haushalt-Namensraum). PREV_VISIT = der Besuch VOR diesem.
const VISIT_KEY = 'wirhaus-zuletzt-da' + (NS ? '-' + NS : '');
const PREV_VISIT = lsGet(VISIT_KEY) || '';
if (!TEST) lsSet(VISIT_KEY, TODAY());
const AWAY_DAYS = 2; // ab so vielen Tagen Pause gibt es den Rückblick

// „Seit Montag haben Anna und Tom 7 Aufgaben erledigt …“ – nur was ANDERE getan haben
function sinceSentence(c, prev = PREV_VISIT) {
  if (!/^\d{4}-\d\d-\d\d$/.test(prev) || diff(c.t, prev) < AWAY_DAYS) return null;
  const done = S.tasks.filter(x => x.done && x.doneAt > prev && x.doneBy && x.doneBy !== S.me),
    added = S.shop.filter(x => !x.done && x.at > prev && x.by && x.by !== S.me),
    who = [...new Set([...done.map(x => x.doneBy), ...added.map(x => x.by)])].map(mName).filter(Boolean);
  if (!done.length && !added.length) return null;
  const since = diff(c.t, prev) < 7 ? 'Seit ' + WD[parse(prev).getDay()] : 'Seit dem ' + fmtDate(prev),
    parts = [];
  if (done.length) parts.push(`${done.length} ${done.length > 1 ? 'Aufgaben' : 'Aufgabe'} erledigt`);
  if (added.length)
    parts.push(`${added.length} ${added.length > 1 ? 'Sachen' : 'Sache'} auf die Einkaufsliste gesetzt`);
  return ['repeat', `${since} ${who.length > 1 ? 'haben' : 'hat'} ${listWords(who)} ${listWords(parts)}.`];
}

function daySentences(c) {
  const t = c.t,
    out = [],
    late = new Date().getHours() >= 17;
  const back = sinceSentence(c);
  if (back) out.push(back);
  const evs = c.occ.filter(o => o.date === t && o.ev.type !== 'feiertag');
  const overdue = c.today.filter(x => x.due < t).length;
  // Tagesfortschritt gehört hierher (früher doppelt in der eigenen Kachel „Haushalt heute“)
  const doneToday = dayProgress().done;
  if (c.today.length)
    out.push([
      'check',
      `${c.today.length} ${c.today.length > 1 ? 'Aufgaben stehen' : 'Aufgabe steht'} heute an${overdue ? `, ${overdue} davon ${overdue > 1 ? 'sind' : 'ist'} schon überfällig` : ''}.`
    ]);
  else if (doneToday) out.push(['check', 'Heute sind alle Aufgaben erledigt.']);
  else out.push(['check', 'Heute steht keine Aufgabe an.']);
  if (doneToday && c.today.length)
    out.push(['star', `Schon geschafft: ${doneToday} ${doneToday > 1 ? 'Aufgaben' : 'Aufgabe'}.`]);
  if (evs.length)
    out.push([
      'cal',
      `${evs.length > 1 ? evs.length + ' Termine' : 'Ein Termin'}: ${listWords(evs.slice(0, 3).map(o => (o.ev.time ? o.ev.time + ' ' : '') + o.ev.title))}.`
    ]);
  const meal = mealOn(t);
  if (meal) out.push(['food', `Zum Essen gibt’s ${meal.title}.`]);
  if (c.shop.length)
    out.push([
      'cart',
      `${c.shop.length} ${c.shop.length > 1 ? 'Sachen stehen' : 'Sache steht'} auf der Einkaufsliste.`
    ]);
  const bdays = active().filter(m => m.birthday && m.birthday.slice(5) === t.slice(5));
  if (bdays.length) out.push(['star', `Heute hat ${listWords(bdays.map(m => m.name))} Geburtstag! 🎉`]);
  if (late) {
    const tm = addDays(t, 1),
      ev2 = c.occ.filter(o => o.date === tm && o.ev.type !== 'feiertag');
    if (ev2.length)
      out.push([
        'right',
        `Morgen: ${listWords(ev2.slice(0, 2).map(o => (o.ev.time ? o.ev.time + ' ' : '') + o.ev.title))}.`
      ]);
  }
  return out;
}
// Für die Kachel: nur Sätze, die nicht schon auf der Startseite stehen (Runde 2, Befund „dreimal dieselbe Zahl“).
// Die Kopfzeile nennt „heute N Aufgaben“, die Kachel „Heute“ zeigt Aufgaben, Termine und Essen,
// die Kachel „Einkaufsliste“ die Zahl der Sachen. Überfälliges, Erledigtes, Geburtstage, „seit …“ und „morgen“ bleiben.
function dayBrief(c) {
  const shown = id => startVisible().includes(id);
  return daySentences(c).filter(([, x]) => {
    if (shown('heute')) {
      if (/^\d+ Aufgaben? (stehen|steht) heute an\.$/.test(x)) return false; // ohne „überfällig“
      if (x === 'Heute steht keine Aufgabe an.' || x === 'Heute sind alle Aufgaben erledigt.') return false;
      if (x.startsWith('Zum Essen gibt’s ')) return false;
      if (shown('termin') && /^(Ein Termin|\d+ Termine): /.test(x)) return false;
    }
    if (shown('einkauf') && / auf der Einkaufsliste\.$/.test(x)) return false;
    return true;
  });
}
addWidget({
  id: 'tag',
  name: 'Euer Tag',
  desc: 'Der Tag in ganzen Sätzen – abends mit Blick auf morgen',
  icon: 'cal',
  size: 'voll',
  on: true,
  after: 'schnell',
  html: c => {
    const s = dayBrief(c);
    if (!s.length) return ''; // nichts, was nicht schon direkt darunter steht
    return `<section class="card day-brief"><p class="db-h">Euer Tag</p><ul>${s.map(([i, x]) => `<li>${ic(i)}<span>${esc(x)}</span></li>`).join('')}</ul></section>`;
  }
});

// ============================================================
// 9. Übersetzungen
// ============================================================
[
  ['Euer Tag', 'Your day', 'Gününüz'],
  [
    'Der Tag in ganzen Sätzen – abends mit Blick auf morgen',
    'Your day in plain sentences – in the evening with a look at tomorrow',
    'Gün tam cümlelerle – akşam yarına bakışla'
  ],
  ['Heute sind alle Aufgaben erledigt.', 'All tasks are done today.', 'Bugün tüm görevler bitti.'],
  ['Heute steht keine Aufgabe an.', 'No tasks due today.', 'Bugün görev yok.'],
  ['Schon geschafft: 1 Aufgabe.', 'Already done: 1 task.', 'Tamamlanan: 1 görev.']
].forEach(([de, en, trk]) => {
  I18N.en[de] = en;
  I18N.tr[de] = trk;
});
// Aufzählung „A, B und C“ → „A, B and C“
const enList = s => s.replace(/ und /g, ' and ');
I18P.en.push(
  // zuerst die genaueren Sätze (mit Überfälligen), sonst bliebe der Nebensatz deutsch
  [
    /^(\d+) Aufgaben? (?:stehen|steht) heute an, (\d+) davon (?:sind|ist) schon überfällig\.$/,
    (m, n, o) => `${n} ${n === '1' ? 'task' : 'tasks'} due today, ${o} already overdue.`
  ],
  [/^(\d+) Termine: (.+)\.$/, (m, n, l) => `${n} events: ${enList(l)}.`],
  [/^Ein Termin: (.+)\.$/, (m, l) => `One event: ${l}.`],
  [/^Morgen: (.+)\.$/, (m, l) => `Tomorrow: ${enList(l)}.`],
  [/^Heute hat (.+) Geburtstag! 🎉$/, (m, l) => `Today is ${enList(l)}’s birthday! 🎉`],
  [/^(\d+) Aufgaben stehen heute an(.*)\.$/, '$1 tasks due today$2.'],
  [/^1 Aufgabe steht heute an(.*)\.$/, '1 task due today$1.'],
  [/^, (\d+) davon (sind|ist) schon überfällig$/, ', $1 already overdue'],
  [/^Zum Essen gibt’s (.+)\.$/, 'On the menu: $1.'],
  [/^(\d+) Sachen stehen auf der Einkaufsliste\.$/, '$1 items on the shopping list.'],
  [/^Morgen: (.+)$/, 'Tomorrow: $1'],
  [/^Schon geschafft: (\d+) Aufgaben\.$/, 'Already done: $1 tasks.']
);
