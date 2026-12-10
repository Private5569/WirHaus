// WirHaus · Schnell eintragen
// Eintippen + Enter, Datum im Text erkennen, mehrere Artikel auf einmal, Wischen zum Löschen, ⋯-Menüs.

const cap = s => (s && !/^.[A-ZÄÖÜ]/.test(s) ? s[0].toUpperCase() + s.slice(1) : s);
/* Eintippen + Enter. Rückgabe: Fehlertext oder '' */
/* Datum aus dem Text lesen: heute, morgen, übermorgen, Samstag, nächsten Montag, am Wochenende, nächste Woche, in 3 Tagen, 24.12. */
const WDN = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'];
const cutOut = (v, m) =>
  (v.slice(0, m.index) + ' ' + v.slice(m.index + m[0].length))
    .replace(/\s+/g, ' ')
    .replace(/^[\s,.\-–]+|[\s,\-–]+$/g, '')
    .replace(/\s+([,.!?])/g, '$1')
    .trim();
function parseWhen(v) {
  const t = TODAY();
  let m;
  const B = '(?:^|\\s)(?:bis\\s+|am\\s+|ab\\s+)?',
    E = '(?=\\s|$|[,.!?])';
  if ((m = v.match(new RegExp(B + '(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4}|\\d{2})?' + E, 'i')))) {
    const dd = +m[1],
      mm = +m[2];
    if (dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12) {
      let y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : +t.slice(0, 4);
      let d = `${y}-${pad(mm)}-${pad(dd)}`;
      if (!m[3] && d < t) d = `${y + 1}-${pad(mm)}-${pad(dd)}`;
      if (ymd(parse(d)) === d) return { date: d, rest: cutOut(v, m) };
    }
  }
  if ((m = v.match(new RegExp(B + '(übermorgen|uebermorgen)' + E, 'i'))))
    return { date: addDays(t, 2), rest: cutOut(v, m) };
  if ((m = v.match(new RegExp(B + '(morgen)' + E, 'i')))) return { date: addDays(t, 1), rest: cutOut(v, m) };
  if ((m = v.match(new RegExp(B + '(heute)' + E, 'i')))) return { date: t, rest: cutOut(v, m) };
  if (
    (m = v.match(
      new RegExp(B + 'in\\s+(\\d{1,3}|einem|einer|zwei|drei)\\s+(tag(?:en)?|woche(?:n)?)' + E, 'i')
    ))
  ) {
    const n = { einem: 1, einer: 1, zwei: 2, drei: 3 }[m[1].toLowerCase()] || +m[1];
    return { date: addDays(t, /^w/i.test(m[2]) ? n * 7 : n), rest: cutOut(v, m) };
  }
  if ((m = v.match(new RegExp(B + '(nächste|naechste|kommende)\\s+woche' + E, 'i')))) {
    const wd = parse(t).getDay();
    return { date: addDays(t, (8 - wd) % 7 || 7), rest: cutOut(v, m) };
  }
  if (
    (m = v.match(new RegExp('(?:^|\\s)(?:bis\\s+)?(?:am|übers|zum|diesen|dieses)\\s+wochenende' + E, 'i')))
  ) {
    const wd = parse(t).getDay();
    return { date: addDays(t, (6 - wd + 7) % 7), rest: cutOut(v, m) };
  }
  if (
    (m = v.match(new RegExp(B + '(nächsten|naechsten|kommenden)?\\s*(' + WDN.join('|') + ')s?' + E, 'i')))
  ) {
    const want = WDN.indexOf(m[2].toLowerCase()),
      wd = parse(t).getDay();
    let n = (want - wd + 7) % 7;
    if (m[1] && n === 0) n = 7;
    return { date: addDays(t, n), rest: cutOut(v, m) };
  }
  return { date: null, rest: v };
}
function quickTask(v, fair) {
  v = String(v || '').trim();
  if (!v) return 'Bitte schreib kurz, was gemacht werden muss.';
  const pw = parseWhen(v);
  if (pw.date && pw.rest) v = pw.rest;
  v = cap(v);
  const due = pw.date && pw.rest ? pw.date : TODAY(),
    who = fair
      ? pickFair(due, undefined, v)
      : FILTER.startsWith('m:')
        ? FILTER.slice(2)
        : FILTER === 'meine'
          ? S.me
          : pickFair(due, undefined, v);
  const warn = ageWarn(member(who), v);
  S.tasks.push({
    id: uid(),
    title: v,
    who,
    due,
    prio: 'normal',
    repeat: 'none',
    rotate: false,
    remind: true,
    done: false,
    doneAt: '',
    doneBy: ''
  });
  log(`${mName(S.me) || 'Jemand'} hat „${v}“ an ${mName(who) || 'niemanden'} verteilt`);
  toast(
    warn ? '⚠︎ ' + warn : `„${v}“ → ${mName(who) || 'niemand'}${due !== TODAY() ? ' · ' + dayLabel(due) : ''}`
  );
  return '';
}
/* Mehrere auf einmal: „Milch, Brot und 6 Eier“ */
function quickShop(v) {
  v = String(v || '').trim();
  if (!v) return 'Bitte schreib, was fehlt.';
  const parts = v
      .split(/\s*(?:,|;|\n|\s+und\s+|\s+sowie\s+|\s+&\s+)\s*/i)
      .map(x => x.trim())
      .filter(Boolean),
    added = [],
    dup = [];
  for (const p of parts) {
    let qty = '',
      title = p;
    const m = p.match(QTYRE);
    if (m && m[2].trim()) {
      qty = m[1].trim();
      title = m[2].trim();
    }
    title = cap(title);
    // doppelt nur, wenn es auf derselben Liste steht (mehrere Listen: 31-einkaufslisten.js)
    if (
      S.shop.some(x => !x.done && listOf(x) === shopTarget() && x.title.toLowerCase() === title.toLowerCase())
    ) {
      dup.push(title);
      continue;
    }
    added.push(addShop(title, qty, 'auto'));
  }
  if (!added.length)
    return dup.length > 1 ? 'Das steht alles schon auf der Liste.' : `„${dup[0]}“ steht schon auf der Liste.`;
  toast(
    added.length > 1
      ? `${added.length} Sachen auf der Liste${dup.length ? ` · ${dup.length} standen schon drauf` : ''}`
      : `${added[0].title} → ${added[0].cat}${dup.length ? ` · ${dup.join(', ')} stand schon drauf` : ''}`
  );
  return '';
}
const TIMERE = /(?:^|\s)(?:um\s+)?(?:(\d{1,2})[:.](\d{2})(?:\s*uhr)?|(\d{1,2})\s*uhr)(?=\s|$|[,.!])/i;
function quickEvent(v, date) {
  v = String(v || '').trim();
  if (!v) return 'Bitte schreib, was ansteht – z. B. „Zahnarzt 15 Uhr“.';
  let time = '';
  const pw = parseWhen(v);
  if (pw.date && pw.rest) {
    date = pw.date;
    v = pw.rest;
  }
  const m = v.match(TIMERE);
  if (m) {
    const h = +(m[1] || m[3]),
      mi = +(m[2] || 0);
    if (h < 24 && mi < 60) {
      time = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0');
      v = cutOut(v, m);
    }
  }
  if (!v) return 'Und was ist um ' + time + '? Bitte noch einen Titel dazu.';
  v = cap(v);
  if (CAL && pw.date) CAL = { y: +date.slice(0, 4), m: +date.slice(5, 7) - 1, sel: date };
  const muell = /m[üu]ll|tonne|papier|gelbe[rn]? sack|wertstoff/i.test(v);
  S.events.push({
    id: uid(),
    title: v,
    date,
    time,
    type: muell ? 'muell' : 'familie',
    members: [],
    repeat: 'none',
    hol: 'keep',
    remind: true,
    note: ''
  });
  log(`${mName(S.me) || 'Jemand'} hat den Termin „${v}“ eingetragen`);
  toast(`${v} · ${dayLabel(date)}${time ? ' um ' + time : ''}`);
  return '';
}
function swipeDelete(key) {
  const i = key.indexOf(':'),
    k = key.slice(0, i),
    id = key.slice(i + 1);
  if (isKid()) {
    kidNo();
    render();
    return;
  }
  const L = { task: [S.tasks, 'Aufgabe'], shop: [S.shop, 'Artikel'], event: [S.events, 'Termin'] }[k];
  if (!L) return;
  const it = L[0].find(x => x.id === id);
  if (it) removeWithUndo(L[0], it, L[1]);
  commit();
}
let SWP = null,
  SWIPED = 0;
document.addEventListener(
  'pointerdown',
  e => {
    const r = e.target.closest && e.target.closest('[data-swipe]');
    if (!r || e.button > 0 || !r.closest('#view')) return;
    SWP = { r, x: e.clientX, y: e.clientY, dx: 0, on: false, id: e.pointerId };
  },
  { passive: true }
);
document.addEventListener(
  'pointermove',
  e => {
    if (!SWP || e.pointerId !== SWP.id) return;
    const dx = e.clientX - SWP.x,
      dy = e.clientY - SWP.y;
    if (!SWP.on) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
        SWP = null;
        return;
      }
      if (dx < -14 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        SWP.on = true;
        SWP.w = SWP.r.offsetWidth;
        SWP.r.classList.add('swiping');
      } else return;
    }
    SWP.dx = Math.min(0, dx);
    SWP.r.style.transform = `translateX(${SWP.dx}px)`;
    SWP.r.classList.toggle('arm', SWP.dx < -Math.min(110, SWP.w * 0.35));
  },
  { passive: true }
);
function swEnd() {
  if (!SWP) return;
  const s = SWP;
  SWP = null;
  if (!s.on) return;
  SWIPED = Date.now();
  if (s.dx < -Math.min(110, s.w * 0.35)) {
    s.r.style.transition = 'transform .18s ease-in';
    s.r.style.transform = 'translateX(-105%)';
    setTimeout(() => swipeDelete(s.r.dataset.swipe), 170);
  } else {
    s.r.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)';
    s.r.style.transform = '';
    setTimeout(() => {
      s.r.classList.remove('swiping', 'arm');
      s.r.style.transition = '';
    }, 230);
  }
}
document.addEventListener('pointerup', swEnd);
document.addEventListener('pointercancel', swEnd);
document.addEventListener(
  'click',
  e => {
    if (Date.now() - SWIPED < 450) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true
);
KIDBLOCK.add('row-del');
Object.assign(A, {
  'row-del': el => swipeDelete(el.dataset.key),
  qadd: el => {
    const s = el.dataset.k === 'shop';
    openSheet(
      s ? 'Auf die Einkaufsliste' : 'Neue Aufgabe',
      `<form data-form="qadd" data-k="${s ? 'shop' : 'task'}"><div class="qline"><input id="qa-in" placeholder="${s ? 'z. B. Milch, Brot und 6 Eier' : 'z. B. Bad putzen Samstag'}" aria-label="${s ? 'Artikel' : 'Aufgabe'}" autocomplete="off" enterkeyhint="done">${micBtn('qa-in')}</div><p class="err" id="qa-err" role="alert"></p><button class="btn" type="submit">${ic('plus')}Hinzufügen</button></form><p class="note">${s ? 'Mehrere Sachen mit Komma oder „und“. Menge und Kategorie erkennt WirHaus selbst.' : 'Tag mit dazuschreiben, z. B. „morgen“ oder „Freitag“. WirHaus verteilt gerecht.'}${SPEECH ? ' Oder aufs Mikrofon tippen und sprechen.' : ''}</p>`
    );
  },
  'task-more': () =>
    openSheet(
      'Aufgaben',
      menu([
        ['familienrat', 'users', 'Familienrat', 'Gemeinsam abstimmen: Was machen wir – was nicht?'],
        ['new-task', 'plus', 'Ausführlich anlegen', 'Mit Person, Datum und Wiederholung'],
        !isKid() && ['distribute', 'users', 'Gerecht aufteilen', 'Wer weniger zu tun hat, bekommt mehr'],
        !isKid() && [
          'fix-absent',
          'plane',
          'Abwesende vertreten',
          'Andere übernehmen, solange jemand weg ist'
        ],
        kidsList().length &&
          starsOn() && ['rewards', 'gift', 'Belohnungen', 'Sterne gegen Wünsche eintauschen'],
        ['month-review', 'chart', 'Monatsrückblick', 'Wer hat wie viel geschafft?'],
        ['year-review', 'star', 'Unser Jahr', 'Euer Jahresrückblick mit allen Zahlen'],
        ['print-week', 'doc', 'Wochenplan drucken', 'Für den Kühlschrank – mit Kästchen zum Abhaken']
      ])
    ),
  'cal-more': () =>
    openSheet(
      'Kalender',
      menu([
        [
          'new-event',
          'plus',
          'Termin ausführlich',
          'Uhrzeit, Wiederholung, wer dabei ist',
          `data-d="${CAL ? CAL.sel : TODAY()}"`
        ],
        ['new-muell', 'repeat', 'Müllabfuhr eintragen', 'Wiederkehrend, Feiertage werden beachtet'],
        ['cal-sync', 'phone', 'Handy-Kalender & Import', 'Termine aufs Handy, Müllkalender laden'],
        ['print-week', 'doc', 'Wochenplan drucken', 'Für den Kühlschrank – mit Kästchen zum Abhaken']
      ]) +
        `<p class="grp">Nur diese anzeigen</p><div class="chips">${Object.entries(ET)
          .map(
            ([k, [l, c]]) =>
              `<button class="chip" data-act="cal-filter" data-t="${k}" aria-pressed="${CALF.has(k)}"><i style="width:10px;height:10px;border-radius:50%;background:${c};display:inline-block"></i>${l}</button>`
          )
          .join(
            ''
          )}</div><p class="note" style="margin:0"><span class="hl" style="margin:0 6px 0 0">Rot</span>= Feiertag${S.settings.land ? ' in ' + esc((LANDS.find(l => l[0] === S.settings.land) || ['', ''])[1]) : ' (bundesweit) · Bundesland in den Einstellungen wählen'}</p>`
    ),
  'shop-more': () => {
    const d = S.shop.filter(x => x.done).length;
    openSheet(
      'Einkauf',
      menu([
        ['shop-mode', 'cart', 'Im Laden', 'Große Liste, Bildschirm bleibt an'],
        S.shop.some(x => !x.done) && [
          'shop-share',
          'mail',
          'Liste teilen',
          'Per WhatsApp, SMS oder Mail – z. B. an Oma'
        ],
        ['cat-order', 'repeat', 'Reihenfolge im Laden', 'So sortiert „Im Laden“ die Liste'],
        ['paste-list', 'doc', 'Rezept oder Liste einfügen', 'Jede Zeile wird ein Artikel'],
        [
          'repeat-shop',
          'repeat',
          'Regelmäßig kaufen',
          S.shopRepeat.length ? S.shopRepeat.map(r => esc(r.title)).join(', ') : 'z. B. Milch jede Woche'
        ],
        d && ['clear-shop', 'trash', 'Erledigte entfernen', `${d} im Wagen`]
      ])
    );
  }
});
