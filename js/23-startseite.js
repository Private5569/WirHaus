// WirHaus · Startseite selbst gestalten
// Die Startseite besteht aus Kacheln. Wie beim iPhone:
//   • Kachel gedrückt halten  → Bearbeiten-Modus (Kacheln wackeln)
//   • Kachel ziehen           → an eine andere Stelle schieben
//   • „–“ antippen            → Kachel ausblenden
//   • „+ Kachel“              → ausgeblendete Kacheln wieder hinzufügen (auch mit Pfeilen sortieren)
//   • „Fertig“ oder daneben tippen → Bearbeiten beenden
// Die Anordnung gilt für dieses Gerät (jede Person kann ihr Handy anders einrichten).
//
// Inhalt dieser Datei
//   1. Die Kacheln           – was es gibt und wie jede aussieht
//   2. Anordnung speichern   – Reihenfolge und ausgeblendete Kacheln
//   3. Anzeige               – die Kacheln auf der Startseite
//   4. Bearbeiten-Modus      – an/aus, Tippen sperren
//   5. Gedrückt halten       – startet den Bearbeiten-Modus
//   6. Verschieben (Ziehen)  – Kachel mit dem Finger umsetzen
//   7. Fenster „Startseite gestalten“ – Liste mit Schaltern und Pfeilen (auch ohne Ziehen bedienbar)
//   8. Aktionen

// ============================================================
// 1. Die Kacheln
// ============================================================
// Jede Kachel: id, name, desc (für die Liste), icon, size, on (standardmäßig sichtbar), html(c).
// size: 'voll' = ganze Breite · 'breit' = am PC zwei Spalten · 'klein' = eine Spalte
// html(c) bekommt die vorbereiteten Daten von startData() und liefert HTML (oder '' = gerade nichts zu zeigen).

// Daten, die mehrere Kacheln brauchen – einmal pro Anzeige berechnet
function startData() {
  const t = TODAY();
  const today = S.tasks
    .filter(x => !x.done && x.due && x.due <= t)
    .sort((a, b) => a.due.localeCompare(b.due));
  const occ = occurrences(t, addDays(t, 60));
  const now = new Date(),
    nowHM = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  const next = occ.find(o => o.ev.time && (o.date > t || (o.date === t && o.ev.time >= nowHM)));
  return {
    t,
    me: member(S.me),
    today,
    shop: S.shop.filter(x => !x.done),
    occ,
    next,
    evToday: occ.filter(o => o.date === t && o.ev.type !== 'feiertag' && o !== next),
    urgent: myReminders().filter(r => r.k === 'warn').length
  };
}

// Kleine Bausteine für die Kacheln
const cardHead = (title, link) => `<div class="sec"><h2>${title}</h2>${link || ''}</div>`;
const navLink = (route, text) => `<button class="link" data-nav="${route}">${text}</button>`;

function faceBtn(m, t) {
  const open = S.tasks.filter(x => !x.done && x.who === m.id && x.due && x.due <= t).length,
    away = isAway(m, t),
    state = away ? 'Unterwegs' : open ? open + ' offen' : 'Heute frei';
  return `<button class="face ${away ? 'away' : ''}" style="--c:${esc(m.color)}" data-act="person-tasks" data-id="${esc(m.id)}"><span class="big">${esc(m.name.slice(0, 1).toUpperCase())}</span><span class="fb"><span class="fn">${esc(m.name)}${m.id === S.me ? ' (ich)' : ''}</span><span class="fs">${state}${kidStar(m)}</span></span></button>`;
}

function nextEventHtml(c) {
  const o = c.next;
  if (!o) return '';
  const e = o.ev,
    [hh, mm] = e.time.split(':').map(Number),
    now = new Date(),
    mins = o.date === c.t ? hh * 60 + mm - (now.getHours() * 60 + now.getMinutes()) : null;
  const countdown =
    mins == null
      ? dayLabel(o.date)
      : mins < 60
        ? 'in ' + mins + ' Min'
        : 'in ' + Math.floor(mins / 60) + ':' + String(mins % 60).padStart(2, '0');
  const who =
    e.members && e.members.length
      ? e.members.map(mName).filter(Boolean).map(esc).join(', ')
      : esc((ET[e.type] || ET.familie)[0]);
  const act = e.auto ? 'data-act="noop"' : `data-act="edit-event" data-id="${esc(e.id)}"`;
  const bar =
    mins != null
      ? `<span class="lb"><i style="width:${Math.max(6, Math.min(96, 100 - mins / 7.2))}%"></i></span>`
      : '';
  return `<button class="live" ${act} aria-label="Nächster Termin: ${esc(e.title)} ${esc(countdown)}"><span class="li" style="background:${evColor(e)}">${ic('cal')}</span><span class="lt"><b>${esc(e.title)}</b><span>${who} · ${esc(e.time)}</span></span><span class="lc">${esc(countdown)}</span>${bar}</button>`;
}

const WIDGETS = [
  {
    id: 'schnell',
    name: 'Schnell eintragen',
    desc: 'Knöpfe für Aufgabe, Termin und Einkauf',
    icon: 'plus',
    size: 'voll',
    on: true,
    html: c =>
      `<div class="qrow" role="group" aria-label="Schnell eintragen"><button class="qb" data-act="qadd" data-k="task">${ic('plus')}Aufgabe</button><button class="qb" data-act="new-event" data-d="${c.t}">${ic('plus')}Termin</button><button class="qb" data-act="qadd" data-k="shop">${ic('plus')}Einkauf</button></div>`
  },
  {
    id: 'termin',
    name: 'Nächster Termin',
    desc: 'Mit Countdown bis zum Beginn',
    icon: 'cal',
    size: 'voll',
    on: true,
    html: nextEventHtml
  },
  {
    id: 'hinweise',
    name: 'Wichtige Hinweise',
    desc: 'Was gerade eure Aufmerksamkeit braucht',
    icon: 'alert',
    size: 'voll',
    on: true,
    html: c =>
      c.urgent
        ? `<button class="hint" data-act="bell">${ic('alert')}<span>${c.urgent} ${c.urgent > 1 ? 'Dinge brauchen' : 'Sache braucht'} eure Aufmerksamkeit</span>${ic('right')}</button>`
        : ''
  },
  {
    id: 'heute',
    name: 'Heute',
    desc: 'Aufgaben, Termine und Essen von heute',
    icon: 'check',
    size: 'breit',
    on: true,
    html: c => {
      const meal = mealOn(c.t);
      // Die Essens-Zeile nur, wenn der Haushalt den Essensplan nutzt – sonst ist „Noch nichts geplant“ nur Lärm
      const mealRow =
        !meal && !S.meals.length
          ? ''
          : `<button class="mealrow" data-act="meal" data-d="${c.t}"><span class="ti t2">${ic('food')}</span><span class="tmain"><span class="m">Heute gibt’s</span><span class="t">${meal ? esc(meal.title) : 'Noch nichts geplant – antippen'}</span></span>${ic('right')}</button>`;
      const tasks =
        c.today.slice(0, 6).map(taskRow).join('') ||
        (c.evToday.length ? '' : empty('Alles erledigt. Schön!'));
      const more = c.today.length > 6 ? navLink('aufgaben', `+ ${c.today.length - 6} weitere`) : '';
      return `<section class="card" id="start-today">${cardHead('Heute', navLink('aufgaben', 'Alle Aufgaben'))}
   ${mealRow}${c.evToday.map(evRow).join('')}<div class="rows">${tasks}</div>${more}</section>`;
    }
  },
  {
    id: 'wir',
    name: 'Wir heute',
    desc: 'Wer hat was offen, wer ist unterwegs',
    icon: 'users',
    size: 'klein',
    on: true,
    html: c => {
      if (active().length < 2) return ''; // allein: „Wir heute“ zeigt nur einen selbst – das steht schon unter „Heute“
      const link =
        kidsList().length && starsOn()
          ? `<button class="link" data-act="rewards">⭐ Belohnungen</button>`
          : `<button class="link" data-act="invite">+ Einladen</button>`;
      return `<section class="fam card" aria-label="Wir heute">${cardHead('Wir heute', link)}
   <div class="faces" id="who-today">${active()
     .map(m => faceBtn(m, c.t))
     .join('')}</div></section>`;
    }
  },
  {
    id: 'einkauf',
    name: 'Einkaufsliste',
    desc: 'Was gerade fehlt',
    icon: 'cart',
    size: 'klein',
    on: true,
    html: c => {
      const n = c.shop.length,
        txt = n
          ? c.shop
              .slice(0, 3)
              .map(x => esc(x.title))
              .join(', ') + (n > 3 ? ` und ${n - 3} weitere` : '')
          : 'Alles da – nichts fehlt.';
      return `<button class="card shopsum" data-nav="einkauf"><span class="ti t2">${ic('cart')}</span><span class="tmain"><span class="t">Einkaufsliste${n ? ` · ${n}` : ''}</span><span class="m">${txt}</span></span>${ic('right')}</button>`;
    }
  },
  // --- Zusätzliche Kacheln (am Anfang ausgeblendet, über „+ Kachel“ hinzufügen) ---
  {
    id: 'woche',
    name: 'Demnächst',
    desc: 'Die nächsten Termine der kommenden 14 Tage',
    icon: 'cal',
    size: 'klein',
    on: false,
    html: c => {
      const soon = c.occ
        .filter(o => o.date > c.t && o.date <= addDays(c.t, 14) && o.ev.type !== 'feiertag')
        .slice(0, 4);
      return `<section class="card">${cardHead('Demnächst', navLink('kalender', 'Kalender'))}
   ${soon.map(evRow).join('') || empty('Keine Termine in den nächsten 14 Tagen.')}</section>`;
    }
  },
  {
    id: 'essen',
    name: 'Essen der nächsten Tage',
    desc: 'Was es heute, morgen und übermorgen gibt',
    icon: 'food',
    size: 'klein',
    on: false,
    html: c => {
      const days = [0, 1, 2].map(i => addDays(c.t, i));
      const row = d => {
        const m = mealOn(d);
        return `<button class="mealrow" data-act="meal" data-d="${d}"><span class="ti t2">${ic('food')}</span><span class="tmain"><span class="m">${dayLabel(d)}</span><span class="t">${m ? esc(m.title) : 'Noch offen – antippen'}</span></span>${ic('right')}</button>`;
      };
      return `<section class="card">${cardHead('Essen', '')}${days.map(row).join('')}</section>`;
    }
  },
  {
    id: 'pinnwand',
    name: 'Pinnwand',
    desc: 'Die neuesten Zettel für alle',
    icon: 'pin',
    size: 'klein',
    on: false,
    html: () => {
      const notes = (S.coll.pinnwand || []).slice(0, 3);
      const note = n =>
        `<div class="pin-note"><b>${esc(n.name || '')}</b>${n.inhalt ? `<span>${esc(String(n.inhalt).slice(0, 140))}</span>` : ''}</div>`;
      return `<section class="card">${cardHead('Pinnwand', navLink('c-pinnwand', 'Alle'))}
   ${notes.map(note).join('') || empty('Noch nichts angepinnt.')}</section>`;
    }
  }
];
const widget = id => WIDGETS.find(w => w.id === id);

// ============================================================
// 2. Anordnung speichern
// ============================================================
// START = { order: [alle Kachel-ids in Reihenfolge], off: [ausgeblendete ids] }
const START_KEY = 'wirhaus-startseite' + (NS ? '-' + NS : '');

function startDefault() {
  return startNormalize(null); // alle Kacheln in Standard-Reihenfolge, „after“ wird beachtet
}

// Gespeicherte Anordnung prüfen und ergänzen (unbekannte ids weg, neue Kacheln hinten an)
function startNormalize(raw) {
  const known = new Set(WIDGETS.map(w => w.id));
  const saved = raw && Array.isArray(raw.order) ? raw.order.filter(id => known.has(id)) : [];
  const order = [...new Set(saved)];
  const off = raw && Array.isArray(raw.off) ? raw.off.filter(id => known.has(id)) : [];
  for (const w of WIDGETS) {
    if (order.includes(w.id)) continue;
    // neue Kachel (z. B. nach einem Update): hinter w.after, wenn angegeben – sonst ans Ende
    const at = w.after ? order.indexOf(w.after) : -1;
    if (at >= 0) order.splice(at + 1, 0, w.id);
    else order.push(w.id);
    if (!w.on) off.push(w.id);
  }
  return { order, off: [...new Set(off)] };
}

function startLoad() {
  try {
    return startNormalize(JSON.parse(lsGet(START_KEY) || 'null'));
  } catch (e) {
    return startDefault();
  }
}

function startSave() {
  if (!TEST) lsSet(START_KEY, JSON.stringify(START));
}

let START = startLoad();

// Weitere Kacheln aus anderen Dateien anmelden (z. B. „Unser Jahr“ in 26-jahresrueckblick.js).
// Danach die Anordnung neu laden, damit eine schon gespeicherte Position der Kachel erhalten bleibt.
function addWidget(w) {
  if (widget(w.id)) return;
  WIDGETS.push(w);
  START = startLoad();
}
const startVisible = () => START.order.filter(id => !START.off.includes(id));

// ============================================================
// 3. Anzeige
// ============================================================
let START_EDIT = false; // Bearbeiten-Modus an?

// Eine Kachel mit Rahmen. Im Bearbeiten-Modus auch leere Kacheln zeigen, damit man sie verschieben kann.
function widgetBox(w, c) {
  let inner = '';
  try {
    inner = w.html(c);
  } catch (e) {
    softError('Kachel ' + w.id + ': ' + e.message, true);
  }
  if (!inner && !START_EDIT) return '';
  const body =
    inner ||
    `<div class="card wg-leer">${ic(w.icon)}<span>${w.name}<small>gerade nichts zu zeigen</small></span></div>`;
  return `<div class="wg wg-${w.size}" data-wg="${w.id}">
  <button class="wg-minus" data-act="start-hide" data-id="${w.id}" aria-label="${w.name} ausblenden">−</button>
  ${body}</div>`;
}

// Alle sichtbaren Kacheln mit Bearbeiten-Leiste (wird von P.start aufgerufen)
function startDash(c) {
  const boxes = startVisible()
    .map(id => widgetBox(widget(id), c))
    .join('');
  return `<div id="start-dash" class="${START_EDIT ? 'editing' : ''}">
  <div class="start-bar" role="toolbar" aria-label="Startseite gestalten">
   <span>Ziehen zum Verschieben</span>
   <button class="btn small sec2" data-act="start-sheet">${ic('plus')}Kachel</button>
   <button class="btn small" data-act="start-done">Fertig</button>
  </div>
  <div class="dash">${boxes || empty('Alle Kacheln sind ausgeblendet – über „+ Kachel“ wieder hinzufügen.')}</div>
  <button class="link start-edit-link" data-act="start-edit">Startseite anpassen</button>
 </div>`;
}

// ============================================================
// 4. Bearbeiten-Modus
// ============================================================
// An/aus ohne neu zu zeichnen: so kann man nach dem Gedrückthalten direkt weiterziehen.
function startEdit(on) {
  START_EDIT = on;
  const box = $('#start-dash');
  if (box) box.classList.toggle('editing', on);
  if (on && !TEST) toast('Ziehen zum Verschieben · „–“ blendet aus');
}

// Im Bearbeiten-Modus lösen Kacheln nichts aus. Tippen daneben beendet ihn.
window.addEventListener(
  'click',
  e => {
    if (!START_EDIT) return;
    const box = $('#start-dash'),
      t = e.target;
    if (!box || !box.isConnected) {
      START_EDIT = false;
      return;
    }
    if (t.closest('.start-bar, .wg-minus')) return; // Bedienknöpfe dürfen
    if (t.closest('#sheet, #ovl, #toast')) return; // offenes Fenster
    if (t.closest('.wg')) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    startEdit(false); // daneben getippt (auch Leiste unten, Kopfzeile)
  },
  true
);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && START_EDIT) startEdit(false);
});

// ============================================================
// 5. Gedrückt halten
// ============================================================
// Wie beim iPhone: Beim Halten gibt die Kachel leicht nach (wird etwas kleiner), nach einer halben Sekunde
// hebt sie sich an und hängt am Finger – ohne Loslassen kann man direkt weiterziehen.
const HOLD_MS = 450, // so lange gedrückt halten
  HOLD_MOVE = 10, // so weit darf der Finger dabei wackeln (px)
  HOLD_PRESS_MS = 120; // ab hier sieht man, dass etwas passiert (Kachel gibt nach)
let HOLD = null;

function holdCancel() {
  if (!HOLD) return;
  clearTimeout(HOLD.timer);
  clearTimeout(HOLD.press);
  HOLD.w.classList.remove('wg-hold');
  HOLD = null;
}

window.addEventListener(
  'pointerdown',
  e => {
    if (ROUTE !== 'start' || e.button > 0 || !ovl.hidden) return;
    const w = e.target.closest && e.target.closest('#start-dash .wg');
    if (!w) return;
    if (START_EDIT) {
      // Im Bearbeiten-Modus: sofort zum Ziehen bereit; Wischen (Löschen) und Tippen bleiben aus
      if (e.target.closest('.wg-minus')) return;
      e.stopPropagation();
      dragArm(e, w);
      return;
    }
    holdCancel();
    HOLD = {
      w,
      x: e.clientX,
      y: e.clientY,
      sy: window.scrollY, // Scroll-Stand beim Aufsetzen (siehe Scroll-Abbruch unten)
      id: e.pointerId,
      press: setTimeout(() => w.classList.add('wg-hold'), HOLD_PRESS_MS),
      timer: setTimeout(() => {
        const h = HOLD;
        holdCancel();
        SWP = null; // angefangenes Wischen (13-schnell-eingabe.js) abbrechen
        // Die Bearbeiten-Leiste erscheint oben und schiebt alles nach unten – mitscrollen, damit die Kachel
        // genau unter dem Finger bleibt (nichts verrutscht)
        const top0 = w.getBoundingClientRect().top;
        startEdit(true);
        const shift = w.getBoundingClientRect().top - top0;
        if (shift) window.scrollBy(0, shift);
        tick();
        dragArm(e, w);
        // Kachel sofort anheben – sie folgt ab jetzt dem Finger
        dragBegin(h ? h.x : e.clientX, h ? h.y : e.clientY);
      }, HOLD_MS)
    };
  },
  true
);
window.addEventListener('pointermove', e => {
  if (HOLD && e.pointerId === HOLD.id && Math.hypot(e.clientX - HOLD.x, e.clientY - HOLD.y) > HOLD_MOVE)
    holdCancel();
});
window.addEventListener('pointerup', holdCancel);
window.addEventListener('pointercancel', holdCancel);
// Scrollen bricht das Halten ab – aber nur, wenn sich die Seite WIRKLICH bewegt hat. Browser melden Scrollen erst
// beim nächsten Bild; eine verspätete Meldung von davor (oder die ein-/ausfahrende Adressleiste in Safari)
// soll das lange Drücken nicht abbrechen.
window.addEventListener(
  'scroll',
  () => {
    if (!DRAG && HOLD && Math.abs(window.scrollY - HOLD.sy) > HOLD_MOVE) holdCancel();
  },
  { passive: true }
);
// Kein Kontextmenü (Android) und kein Lupen-Menü (iPhone) beim Gedrückthalten
window.addEventListener('contextmenu', e => {
  if (e.target.closest && e.target.closest('#start-dash .wg')) e.preventDefault();
});
// Während des Ziehens darf das Handy die Seite NICHT selbst scrollen – sonst bricht es das Ziehen ab
// (das war der Grund für das „Hängen“). Scrollen am Rand übernimmt WirHaus selbst (siehe dragScrollLoop).
document.addEventListener(
  'touchmove',
  e => {
    if (DRAG) e.preventDefault();
  },
  { passive: false }
);

// ============================================================
// 6. Verschieben (Ziehen)
// ============================================================
// Die gezogene Kachel folgt dem Finger, jedes Bild neu berechnet (requestAnimationFrame) – ohne Rucken.
// Liegt ihre Mitte über einer anderen Kachel, tauschen sie die Plätze; die übrigen gleiten weich nach.
// Gerechnet wird mit den Plätzen im Raster (offsetLeft/Top), nicht mit dem, was gerade animiert –
// so springt nichts hin und her.
const DRAG_START = 6, // ab so viel Bewegung (px) beginnt das Ziehen im Bearbeiten-Modus
  DRAG_EDGE = 100, // Rand oben/unten, an dem die Seite mitscrollt (px)
  DRAG_SPEED = 16, // höchstens so viele px pro Bild beim Mitscrollen
  DRAG_SETTLE_MS = 300; // so lange gleitet die Kachel beim Loslassen an ihren Platz
let DRAG = null;

const dashEl = () => document.querySelector('#start-dash .dash');

function dragArm(e, w) {
  DRAG = {
    w,
    id: e.pointerId,
    x0: e.clientX,
    y0: e.clientY,
    x: e.clientX,
    y: e.clientY,
    on: false,
    raf: 0,
    tx: 0,
    ty: 0
  };
}

// Ziehen beginnt: Abstand Finger ↔ Kachelecke merken, Kachel anheben
function dragBegin(x, y) {
  if (!DRAG || DRAG.on) return;
  const r = DRAG.w.getBoundingClientRect();
  DRAG.offX = x - r.left;
  DRAG.offY = y - r.top;
  DRAG.on = true;
  DRAG.w.classList.remove('wg-hold');
  DRAG.w.classList.add('wg-drag');
  DRAG.raf = requestAnimationFrame(dragFrame);
}

// Bildschirm-Pixel ↔ Seiten-Pixel (bei großer Schrift ist die Seite gezoomt)
function dashScale(d) {
  const r = d.getBoundingClientRect();
  return { r, s: r.width / (d.offsetWidth || 1) };
}

// Jedes Bild: am Rand mitscrollen – je näher am Rand, desto schneller; läuft auch, wenn der Finger stillhält
function dragFrame() {
  if (!DRAG || !DRAG.on) return;
  const vh = innerHeight;
  let dy = 0;
  if (DRAG.y < DRAG_EDGE) dy = -Math.ceil(DRAG_SPEED * (1 - DRAG.y / DRAG_EDGE));
  else if (DRAG.y > vh - DRAG_EDGE) dy = Math.ceil(DRAG_SPEED * (1 - (vh - DRAG.y) / DRAG_EDGE));
  if (dy) {
    window.scrollBy(0, dy);
    dragStep(); // Seite hat sich bewegt: Kachel bleibt unter dem Finger
  }
  if (DRAG) DRAG.raf = requestAnimationFrame(dragFrame);
}

// Kachel genau unter den Finger setzen: Verschiebung gegenüber ihrem Platz im Raster
function dragPlace(d, w) {
  const { r, s } = dashScale(d);
  DRAG.tx = (DRAG.x - DRAG.offX - r.left) / s - w.offsetLeft;
  DRAG.ty = (DRAG.y - DRAG.offY - r.top) / s - w.offsetTop;
  w.style.transform = `translate3d(${DRAG.tx}px, ${DRAG.ty}px, 0)`;
}

// Kachel unter den Finger setzen und ggf. Platz tauschen (bei jeder Fingerbewegung)
function dragStep() {
  const d = dashEl(),
    w = DRAG.w;
  if (!d || !w.isConnected) return dragEnd();
  dragPlace(d, w);
  // Platz tauschen, wenn die Mitte über einer anderen Kachel liegt
  const over = dragTarget();
  if (over) {
    const tiles = [...d.children].filter(x => x.classList.contains('wg')),
      after = tiles.indexOf(over) > tiles.indexOf(w);
    startFlip(() => d.insertBefore(w, after ? over.nextSibling : over));
    dragPlace(d, w); // neuer Platz im Raster: sofort wieder genau unter den Finger (kein Springen)
    tick(); // kleines Klicken bei jedem Platzwechsel (Android)
  }
}

// Über welcher Kachel liegt die Mitte der gezogenen? (in Raster-Pixeln, ohne laufende Animationen)
function dragTarget() {
  const w = DRAG.w,
    cx = w.offsetLeft + DRAG.tx + w.offsetWidth / 2,
    cy = w.offsetTop + DRAG.ty + w.offsetHeight / 2;
  for (const x of w.parentNode.children) {
    if (x === w || !x.classList.contains('wg')) continue;
    if (
      cx > x.offsetLeft &&
      cx < x.offsetLeft + x.offsetWidth &&
      cy > x.offsetTop &&
      cy < x.offsetTop + x.offsetHeight
    )
      return x;
  }
  return null;
}

// Andere Kacheln sanft an ihren neuen Platz gleiten lassen (FLIP: vorher merken, ändern, zurückrechnen)
function startFlip(change) {
  const others = [...document.querySelectorAll('#start-dash .wg')].filter(x => x !== DRAG.w);
  const before = new Map(others.map(x => [x, x.getBoundingClientRect()]));
  change();
  for (const x of others) {
    const a = before.get(x),
      b = x.getBoundingClientRect(),
      f = x.offsetWidth / (b.width || 1),
      dx = (a.left - b.left) * f,
      dy = (a.top - b.top) * f;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
    x.style.transition = 'none';
    x.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    x.offsetWidth; // Startpunkt festhalten
    x.style.transition = 'transform .34s cubic-bezier(.2,.9,.25,1)';
    x.style.transform = '';
  }
}

function dragMove(e) {
  if (!DRAG || e.pointerId !== DRAG.id) return;
  DRAG.x = e.clientX;
  DRAG.y = e.clientY;
  if (!DRAG.on && Math.hypot(DRAG.x - DRAG.x0, DRAG.y - DRAG.y0) >= DRAG_START) dragBegin(DRAG.x0, DRAG.y0);
  if (DRAG.on) dragStep();
}

function dragEnd() {
  if (!DRAG) return;
  const { w, on, raf } = DRAG;
  DRAG = null;
  cancelAnimationFrame(raf);
  if (!on) return;
  // Sanft in die Lücke gleiten und dabei „absetzen“ (Größe zurück)
  w.style.transition = `transform ${DRAG_SETTLE_MS}ms cubic-bezier(.2,.9,.25,1), scale ${DRAG_SETTLE_MS}ms cubic-bezier(.2,.9,.25,1)`;
  w.style.transform = '';
  w.classList.remove('wg-drag');
  w.classList.add('wg-settle');
  setTimeout(() => {
    w.classList.remove('wg-settle');
    w.style.transition = '';
  }, DRAG_SETTLE_MS + 20);
  // Neue Reihenfolge aus der Seite übernehmen; ausgeblendete Kacheln behalten ihren Platz dahinter
  const shown = [...document.querySelectorAll('#start-dash .wg')].map(x => x.dataset.wg);
  START.order = [...shown, ...START.order.filter(id => !shown.includes(id))];
  startSave();
  tick();
  // Wurde während des Ziehens etwas geändert (z. B. Abgleich mit dem Handy der anderen)? Jetzt nachholen.
  if (typeof PAINT_LATER !== 'undefined' && PAINT_LATER) {
    PAINT_LATER = false;
    setTimeout(render, DRAG_SETTLE_MS + 30);
  }
}

window.addEventListener('pointermove', dragMove);
window.addEventListener('pointerup', dragEnd);
window.addEventListener('pointercancel', dragEnd);

// ============================================================
// 7. Fenster „Startseite gestalten“
// ============================================================
// Alle Kacheln als Liste: Schalter = sichtbar, Pfeile = Reihenfolge. Geht auch ohne Ziehen (Tastatur, Vorlesen).
function startSheet() {
  const row = (id, i) => {
    const w = widget(id),
      shown = !START.off.includes(id);
    const last = i === START.order.length - 1;
    return `<div class="start-row">
   <label class="sw"><span class="ti" style="width:40px;height:40px">${ic(w.icon)}</span><span class="tmain" style="min-height:0"><span class="t">${w.name}</span><span class="m">${w.desc}</span></span><input type="checkbox" data-start-toggle="${id}" ${shown ? 'checked' : ''} aria-label="${w.name} zeigen"></label>
   <span class="start-move">
    <button class="ib" data-act="start-up" data-id="${id}" aria-label="${w.name} nach oben" ${i === 0 ? 'disabled' : ''}>↑</button>
    <button class="ib" data-act="start-down" data-id="${id}" aria-label="${w.name} nach unten" ${last ? 'disabled' : ''}>↓</button>
   </span>
  </div>`;
  };
  openSheet(
    'Startseite gestalten',
    `<p class="note" style="margin-top:0">Tipp: Auf der Startseite eine Kachel gedrückt halten, dann könnt ihr sie mit dem Finger verschieben – wie beim iPhone.</p>
  <div class="start-rows">${START.order.map(row).join('')}</div>
  <div class="acts" style="margin-top:14px"><button class="btn sec2" data-act="start-reset">${ic('repeat')}Wie am Anfang</button><button class="btn" data-act="close">Fertig</button></div>`
  );
}

// Nach einer Änderung im Fenster: speichern, Startseite neu zeichnen, Fenster neu zeichnen (Fokus behalten)
function startChanged(focusSel) {
  startSave();
  render();
  const top = sheet.scrollTop;
  startSheet();
  sheet.scrollTop = top;
  const f = focusSel && sheet.querySelector(focusSel);
  if (f && !f.disabled) f.focus();
}

function startMove(id, step) {
  const i = START.order.indexOf(id),
    j = i + step;
  if (i < 0 || j < 0 || j >= START.order.length) return;
  [START.order[i], START.order[j]] = [START.order[j], START.order[i]];
  startChanged(`[data-act="start-${step < 0 ? 'up' : 'down'}"][data-id="${id}"]`);
}

// ============================================================
// 8. Aktionen
// ============================================================
Object.assign(A, {
  'start-edit': () => {
    if (ROUTE !== 'start') go('start');
    startEdit(true);
  },
  'start-done': () => startEdit(false),
  'start-hide': el => {
    const id = el.dataset.id;
    if (!START.off.includes(id)) START.off.push(id);
    startSave();
    render();
    if (!TEST) toast(`„${widget(id).name}“ ausgeblendet – über „+ Kachel“ zurückholen`);
  },
  'start-sheet': () => startSheet(),
  'start-up': el => startMove(el.dataset.id, -1),
  'start-down': el => startMove(el.dataset.id, 1),
  'start-reset': () => {
    START = startDefault();
    startChanged();
    if (!TEST) toast('Startseite wie am Anfang');
  }
});
// Schalter „zeigen“ im Fenster
document.addEventListener('change', e => {
  const id = e.target.dataset.startToggle;
  if (!id) return;
  START.off = START.off.filter(x => x !== id);
  if (!e.target.checked) START.off.push(id);
  startChanged(`[data-start-toggle="${id}"]`);
});
