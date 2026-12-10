// WirHaus · Mehrere Fenster gleichzeitig – ohne Datenverlust
//
// Problem (gefunden im Prüf-Audit, tests/zwei-fenster.html):
//   Dieselbe App kann in zwei Fenstern offen sein – z. B. installierte App UND Browser-Tab, oder zwei Tabs.
//   Jedes Fenster hielt seinen eigenen Stand im Speicher und schrieb beim Speichern den GANZEN Stand zurück.
//   Folge: Was im anderen Fenster angelegt wurde, war beim nächsten Speichern weg (echter Datenverlust).
//
// Lösung:
//   1. Jedes Speichern hinterlässt eine Schreib-Marke (zufällige Kennung) neben den Daten.
//   2. Vor dem Speichern prüft ein Fenster, ob die Marke noch seine eigene ist. Wenn nicht, hat ein anderes Fenster
//      geschrieben: dann wird zusammengeführt – mit derselben Drei-Wege-Zusammenführung pro Eintrag wie beim
//      Abgleich zwischen Handys (merge3 in 16-gemeinsamer-haushalt.js). Basis = Stand, den dieses Fenster zuletzt
//      gelesen/geschrieben hat. So bleiben die Änderungen BEIDER Fenster erhalten, auch Löschungen.
//   3. Schreibt ein anderes Fenster, übernimmt dieses Fenster den neuen Stand sofort und zeigt ihn an –
//      außer es ist gerade etwas offen (Fenster, Ziehen, Haken-Animation); dann beim nächsten Speichern bzw. Schließen.
//
// Inhalt:
//   1. Zustand dieses Fensters
//   2. Zusammenführen
//   3. Laden und Speichern umhüllen
//   4. Änderungen aus anderen Fenstern übernehmen

// ============================================================
// 1. Zustand dieses Fensters
// ============================================================
const WRITER_KEY = KEY + '~schreiber'; // Marke: wer zuletzt geschrieben hat
let TAB_BASE = null; // Daten (Text), die dieses Fenster zuletzt gelesen oder geschrieben hat
let TAB_MARK = null; // Marke dazu
let TAB_STALE = false; // anderes Fenster hat geschrieben, Übernahme steht noch aus

function tabRemember() {
  try {
    TAB_BASE = localStorage.getItem(KEY);
    TAB_MARK = localStorage.getItem(WRITER_KEY);
  } catch (e) {
    // Gerätespeicher gesperrt: dann gibt es auch kein zweites Fenster, das schreiben könnte
  }
}
// Hat seit unserem letzten Lesen/Schreiben ein anderes Fenster geschrieben?
function tabForeignWrite() {
  try {
    return TAB_BASE !== null && localStorage.getItem(WRITER_KEY) !== TAB_MARK;
  } catch (e) {
    return false;
  }
}

// ============================================================
// 2. Zusammenführen
// ============================================================
// Basis (Text) + eigener Stand (STORE) + fremder Stand (Text) → zusammengeführter Stand. Rein, ohne Nebenwirkungen.
function storeMerge(baseRaw, local, remoteRaw) {
  const base = JSON.parse(baseRaw),
    remote = JSON.parse(remoteRaw);
  const m = merge3(base, local, remote);
  // Grundgerüst absichern (falls etwas Unerwartetes herauskommt: lieber den fremden, vollständigen Stand)
  return m && m.households && m.households[m.current] ? m : remote;
}
// Fremden Stand in dieses Fenster holen (zusammengeführt mit dem eigenen)
function tabAdopt() {
  let raw;
  try {
    raw = localStorage.getItem(KEY);
  } catch (e) {
    return false;
  }
  if (!raw || raw === TAB_BASE) {
    tabRemember();
    return false;
  }
  try {
    const merged = storeMerge(TAB_BASE, STORE, raw);
    STORE = merged;
    S = STORE.households[STORE.current];
    migrate(S);
  } catch (e) {
    return false; // im Zweifel nichts anfassen – save() schreibt dann den eigenen Stand wie bisher
  }
  TAB_BASE = raw;
  TAB_MARK = localStorage.getItem(WRITER_KEY);
  TAB_STALE = false;
  return true;
}

// ============================================================
// 3. Laden und Speichern umhüllen
// ============================================================
const loadSingleTab = load;
load = function () {
  const r = loadSingleTab();
  if (!TEST) tabRemember();
  return r;
};

const saveSingleTab = save;
save = function (noSync) {
  if (TEST) return saveSingleTab(noSync);
  if (tabForeignWrite()) tabAdopt(); // erst zusammenführen, dann schreiben – nichts vom anderen Fenster geht verloren
  saveSingleTab(noSync);
  try {
    TAB_MARK = uid();
    localStorage.setItem(WRITER_KEY, TAB_MARK);
    TAB_BASE = localStorage.getItem(KEY);
  } catch (e) {
    // Gerätespeicher gesperrt: dann gibt es auch kein zweites Fenster, das schreiben könnte
  }
};

// ============================================================
// 4. Änderungen aus anderen Fenstern übernehmen
// ============================================================
// Gerade beschäftigt? Dann nicht unter den Händen austauschen (offenes Formular, Ziehen, Haken-Animation)
const tabBusy = () =>
  !ovl.hidden ||
  !$('#ob').hidden ||
  (typeof DRAG !== 'undefined' && DRAG) ||
  (typeof CHECK_PENDING !== 'undefined' && CHECK_PENDING.size > 0);

function tabRefresh() {
  if (TEST || !tabForeignWrite()) return;
  if (tabBusy()) {
    TAB_STALE = true;
    return;
  }
  if (tabAdopt()) render();
}
// Der Browser meldet Schreiben aus anderen Fenstern desselben Geräts
window.addEventListener('storage', e => {
  if (e.key === WRITER_KEY) tabRefresh();
});
// Nach dem Schließen eines Fensters bzw. beim Zurückkommen nachholen
const closeSheetSingleTab = closeSheet;
closeSheet = function () {
  closeSheetSingleTab();
  if (TAB_STALE) setTimeout(tabRefresh, 0);
};
A.close = closeSheet;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') tabRefresh();
});
