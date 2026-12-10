// WirHaus · Zeitmaschine
// WirHaus sichert sich jeden Tag einmal von selbst (beim ersten Öffnen des Tages) auf diesem Gerät.
// Unter Einstellungen → Datenschutz & Daten kann man zu jedem der letzten 14 Tage zurückspringen.
// Vor dem Zurückspringen wird der aktuelle Stand gesichert – man kann es also auch wieder rückgängig machen.
//
// Inhalt dieser Datei
//   1. Einstellungen
//   2. Sicherungen lesen und schreiben
//   3. Täglich automatisch sichern
//   4. Karte in den Einstellungen
//   5. Zurückspringen
//   6. Aktionen

// ============================================================
// 1. Einstellungen
// ============================================================
const TM_DAYS = 14, // so viele Tage zurück
  TM_MAX_CHARS = 1500000, // Platz für alle Sicherungen zusammen (Zeichen; das Handy hat etwa 5 Mio.)
  TM_KEEP_MIN = 3; // so viele Sicherungen bleiben mindestens, auch wenn der Platz knapp wird

// Jeder Haushalt auf dem Gerät hat seine eigene Zeitmaschine
const tmKey = () => 'wirhaus-zeitmaschine' + (NS ? '-' + NS : '') + '-' + STORE.current;

// Austauschbarer Speicher: Die Zeitmaschine liest und schreibt nur über TM_STORE.
// Normal ist das der Gerätespeicher; der Selbsttest setzt einen eigenen Speicher im Arbeitsspeicher ein
// (tmUseStore), damit echte Sicherungen nie berührt werden. set() darf bei vollem Speicher eine Ausnahme werfen.
const TM_DEVICE_STORE = {
  get: k => lsGet(k),
  set: (k, v) => localStorage.setItem(k, v),
  del: k => lsDel(k)
};
let TM_STORE = TM_DEVICE_STORE;
const tmUseStore = s => (TM_STORE = s || TM_DEVICE_STORE);
const tmMemStore = () => {
  const m = new Map();
  return {
    get: k => (m.has(k) ? m.get(k) : null),
    set: (k, v) => void m.set(k, String(v)),
    del: k => void m.delete(k),
    m
  };
};

// ============================================================
// 2. Sicherungen lesen und schreiben
// ============================================================
// Eine Sicherung: { day: '2030-03-01', at: Zeitpunkt, kind: 'auto' | 'vorher', v: App-Version, sum: Zahlen, data: Haushalt }
function tmList() {
  try {
    const a = JSON.parse(TM_STORE.get(tmKey()) || '[]');
    return Array.isArray(a) ? a.filter(s => s && s.day && s.data && typeof s.data === 'object') : [];
  } catch (e) {
    return [];
  }
}

// Speichern; ist kein Platz mehr, fallen die ältesten weg (mindestens TM_KEEP_MIN bleiben)
function tmWrite(list) {
  list = list.slice(0, TM_DAYS + 3);
  for (;;) {
    const json = JSON.stringify(list);
    const tooBig = json.length > TM_MAX_CHARS && list.length > TM_KEEP_MIN;
    if (!tooBig) {
      try {
        TM_STORE.set(tmKey(), json);
        return true;
      } catch (e) {
        if (list.length <= 1) return false; // Speicher voll – dann eben ohne Zeitmaschine
      }
    }
    list = list.slice(0, -1);
  }
}

// Kurze Zusammenfassung, damit man die Sicherungen unterscheiden kann
function tmSummary(h) {
  const entries = Object.values(h.coll || {}).reduce((n, l) => n + (Array.isArray(l) ? l.length : 0), 0);
  return {
    tasks: (h.tasks || []).filter(t => !t.done).length,
    events: (h.events || []).length,
    shop: (h.shop || []).filter(x => !x.done).length,
    entries
  };
}

function tmSnapshot(kind) {
  return {
    day: TODAY(),
    at: new Date().toISOString(),
    kind,
    v: APP_VERSION,
    sum: tmSummary(S),
    data: shareable(S)
  };
}

// ============================================================
// 3. Täglich automatisch sichern
// ============================================================
// Wird beim Start und beim Tageswechsel aufgerufen (99-start.js). Nicht für Beispielfamilie und Selbsttest.
function tmDaily() {
  if (TEST || S.demo) return false;
  const list = tmList();
  if (list.some(s => s.kind === 'auto' && s.day === TODAY())) return false;
  const cutoff = addDays(TODAY(), -TM_DAYS);
  return tmWrite([tmSnapshot('auto'), ...list.filter(s => s.day > cutoff)]);
}

// ============================================================
// 4. Karte in den Einstellungen
// ============================================================
function tmDayLabel(s) {
  const d = s.day,
    t = TODAY();
  const day =
    d === t
      ? 'Heute'
      : d === addDays(t, -1)
        ? 'Gestern'
        : `${WD[new Date(d + 'T12:00').getDay()]}, ${fmtDate(d)}`;
  const time = new Date(s.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  return s.kind === 'vorher' ? `${day}, ${time} – vor dem Zurückspringen` : `${day} früh`;
}
const tmSumText = s =>
  `${s.sum.tasks} Aufgaben · ${s.sum.events} Termine · ${s.sum.shop} Einkäufe${s.sum.entries ? ` · ${s.sum.entries} Einträge` : ''}`;

function tmCard() {
  const list = tmList();
  const rows = list
    .map(
      (
        s,
        i
      ) => `<div class="row tm-row"><span class="tmain" style="min-height:0"><span class="t">${tmDayLabel(s)}</span><span class="m">${tmSumText(s)}</span></span>
    <button class="btn small sec2" data-act="tm-ask" data-i="${i}">Zurückspringen</button></div>`
    )
    .join('');
  return `<section class="card" id="tm-card"><h2>Zeitmaschine</h2>
  <p class="note" style="margin:4px 0 10px">WirHaus sichert sich jeden Tag von selbst auf diesem Gerät. Aus Versehen etwas gelöscht? Springt einfach zu einem früheren Tag zurück (bis zu ${TM_DAYS} Tage).</p>
  ${rows ? `<div class="rows">${rows}</div>` : `<p class="empty">Ab morgen liegt hier die erste Sicherung.</p>`}</section>`;
}

// ============================================================
// 5. Zurückspringen
// ============================================================
function tmAsk(i) {
  const s = tmList()[i];
  if (!s) return;
  openSheet(
    'Zurückspringen?',
    `<p style="margin-top:0">WirHaus wird wie am <b>${esc(tmDayLabel(s))}</b>:<br>${tmSumText(s)}.</p>
  <p class="note">Was seitdem eingetragen wurde, ist dann weg. Euer jetziger Stand wird vorher gesichert – ihr könnt also jederzeit wieder vorspringen.${cloudOn() ? ' Die anderen im Haushalt bekommen den Stand beim nächsten Abgleich ebenfalls.' : ''}</p>
  <div class="acts"><button class="btn sec2" data-act="close">Abbrechen</button><button class="btn" data-act="tm-restore" data-at="${esc(s.at)}">Zurückspringen</button></div>`
  );
}

function tmRestore(at) {
  const list = tmList(),
    s = list.find(x => x.at === at);
  if (!s) return false;
  // 1. jetzigen Stand sichern  2. alten Stand einspielen (wie „Sicherung wiederherstellen“)
  tmWrite([tmSnapshot('vorher'), ...list]);
  backupApply({ data: s.data });
  save();
  return true;
}

// ============================================================
// 6. Aktionen
// ============================================================
KIDBLOCK.add('tm-ask');
KIDBLOCK.add('tm-restore');
Object.assign(A, {
  'tm-ask': el => tmAsk(+el.dataset.i),
  'tm-restore': el => {
    const ok = tmRestore(el.dataset.at);
    closeSheet();
    if (!ok) return toast('Diese Sicherung gibt es nicht mehr');
    go('start');
    toast('Zurückgesprungen – der vorherige Stand liegt in der Zeitmaschine');
  }
});
