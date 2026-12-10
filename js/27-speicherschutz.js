// WirHaus · Speicherschutz
// Sorgt dafür, dass auch nach Jahren nichts verloren geht:
//   • Speicher voll  → erst Platz schaffen (ältere Zeitmaschinen-Sicherungen), dann nochmal speichern.
//                      Klappt es trotzdem nicht: rote Warnung oben, statt still nichts zu speichern.
//   • Daten kaputt   → nicht überschreiben, sondern eine Kopie aufheben und Hilfe anbieten
//                      (Kopie herunterladen oder Stand aus der Zeitmaschine holen).
//   • Dauerhaft      → den Browser bitten, die Daten nicht von selbst zu löschen.
//   • Übersicht      → Karte „Speicher“ in den Einstellungen.
//
// Inhalt dieser Datei
//   1. Einstellungen
//   2. Speicherplatz messen
//   3. Speicher voll: Platz schaffen und warnen
//   4. Beschädigte Daten retten
//   5. Dauerhaft speichern
//   6. Karte „Speicher“ in den Einstellungen
//   7. Aktionen

// ============================================================
// 1. Einstellungen
// ============================================================
const STORAGE_LIMIT_MB = 5, // so viel Platz geben Handys einer Web-App etwa (zur Anzeige)
  BROKEN_KEY = 'wirhaus-defekt' + (NS ? '-' + NS : ''); // hier liegt die Kopie unlesbarer Daten

let STORAGE_ALARM = false, // rote Warnung gerade sichtbar?
  BROKEN = null; // { raw, kept } wenn beim Start unlesbare Daten gefunden wurden

// ============================================================
// 2. Speicherplatz messen
// ============================================================
// Alles, was WirHaus auf diesem Gerät belegt (Zeichen × 2 Byte, so zählen die Browser)
function storageUsedMB() {
  let chars = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('wirhaus')) chars += k.length + (localStorage.getItem(k) || '').length;
    }
  } catch (e) {
    // Gerätespeicher nicht lesbar: dann ohne Speicher-Anzeige
  }
  return (chars * 2) / 1e6;
}
const fmtMB = mb => mb.toLocaleString('de-DE', { maximumFractionDigits: mb < 1 ? 2 : 1 }) + ' MB';

// ============================================================
// 3. Speicher voll: Platz schaffen und warnen
// ============================================================
// Alle Zeitmaschinen-Speicher auf dem Gerät (jeder Haushalt hat einen)
function tmKeysAll() {
  const keys = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('wirhaus-zeitmaschine')) keys.push(k);
    }
  } catch (e) {
    // Gerätespeicher nicht lesbar: dann ohne Speicher-Anzeige
  }
  return keys;
}

// Zeitmaschinen auf höchstens „keep“ Sicherungen kürzen (die neuesten bleiben)
function tmShrinkAll(keep) {
  for (const k of tmKeysAll()) {
    try {
      const list = JSON.parse(localStorage.getItem(k) || '[]');
      if (!Array.isArray(list) || list.length <= keep) continue;
      if (keep === 0) localStorage.removeItem(k);
      else localStorage.setItem(k, JSON.stringify(list.slice(0, keep)));
    } catch (e) {
      localStorage.removeItem(k);
    }
  }
}

// Wird von save() aufgerufen, wenn das Speichern gescheitert ist
function storageFull(json) {
  for (const keep of [3, 1, 0]) {
    tmShrinkAll(keep);
    try {
      localStorage.setItem(KEY, json);
      if (!TEST) toast('Der Speicher war knapp – ältere Sicherungen der Zeitmaschine wurden entfernt');
      storageSaved();
      return true;
    } catch (e) {
      // noch zu voll: mit weniger Sicherungen nochmal versuchen, danach Warnung (unten)
    }
  }
  storageAlarm(true);
  return false;
}

// Wird nach jedem erfolgreichen Speichern aufgerufen
function storageSaved() {
  if (STORAGE_ALARM) {
    storageAlarm(false);
    toast('Wieder gespeichert ✓');
  }
}

// Rote Warnung oben ein- oder ausblenden
function storageAlarm(on) {
  STORAGE_ALARM = on;
  let el = $('#store-alarm');
  if (!on) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('div');
    el.id = 'store-alarm';
    el.setAttribute('role', 'alert');
    const upd = $('#upd');
    upd.parentNode.insertBefore(el, upd);
  }
  el.innerHTML = `<b>⚠️ Speicher voll</b><span>Neue Änderungen werden gerade nicht gespeichert.</span>
  <button class="btn small" data-act="backup-save">${ic('save')}Sicherung herunterladen</button>
  <button class="btn small sec2" data-act="storage-help">Was tun?</button>`;
  tr(el);
}

function storageHelpSheet() {
  openSheet(
    'Speicher voll – was tun?',
    `<ol class="bigsteps">
   <li><span class="stepn">1</span><span><b>Sicherung herunterladen</b> – dann ist nichts verloren, egal was passiert.</span></li>
   <li><span class="stepn">2</span><span>Alte Einträge löschen, die ihr nicht mehr braucht (z. B. unter „Mein Zuhause“).</span></li>
   <li><span class="stepn">3</span><span>Testhaushalte in den Einstellungen entfernen, falls ihr welche angelegt habt.</span></li>
  </ol>
  <p class="note">Belegt: ${fmtMB(storageUsedMB())} von etwa ${STORAGE_LIMIT_MB} MB.</p>
  <div class="acts stack"><button class="btn" data-act="backup-save">${ic('save')}Sicherung herunterladen</button><button class="btn sec2" data-act="close">Schließen</button></div>`
  );
}

// ============================================================
// 4. Beschädigte Daten retten
// ============================================================
// Wird von load() aufgerufen, wenn Daten da sind, aber nicht gelesen werden können
function keepBrokenData(raw) {
  BROKEN = { raw, kept: lsSet(BROKEN_KEY, raw) };
}

// Nach dem Start: erklären, was passiert ist, und Hilfe anbieten (aufgerufen in 99-start.js)
function brokenSheet() {
  if (!BROKEN) return;
  const last = tmList()[0];
  openSheet(
    'Eure Daten konnten nicht gelesen werden',
    `<p style="margin-top:0">Die gespeicherten Daten auf diesem Gerät sind beschädigt. WirHaus hat sie <b>nicht gelöscht</b>${BROKEN.kept ? ', sondern eine Kopie aufgehoben' : ''}.</p>
  ${last ? `<p>Die Zeitmaschine hat einen Stand vom <b>${esc(tmDayLabel(last))}</b> (${tmSumText(last)}).</p>` : ''}
  ${cloudOn() ? '' : '<p class="note">Wenn ihr WirHaus mit anderen teilt, holt euch einfach deren Stand über den Einladungscode.</p>'}
  <div class="acts stack">
   ${last ? `<button class="btn" data-act="tm-restore" data-at="${esc(last.at)}">${ic('repeat')}Stand aus der Zeitmaschine holen</button>` : ''}
   <button class="btn sec2" data-act="broken-download">${ic('save')}Beschädigte Daten herunterladen</button>
   <button class="btn sec2" data-act="close">Neu anfangen</button>
  </div>
  <p class="note">Bitte meldet das über den Feedback-Knopf – dann können wir die Daten vielleicht retten.</p>`
  );
}

function brokenDownload() {
  const raw = (BROKEN && BROKEN.raw) || lsGet(BROKEN_KEY) || '';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
  a.download = 'WirHaus-beschaedigt-' + TODAY() + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// ============================================================
// 5. Dauerhaft speichern
// ============================================================
// Browser löschen Daten von Webseiten manchmal von selbst, wenn das Handy voll ist.
// Mit „persist“ bitten wir darum, WirHaus davon auszunehmen. Firefox würde dafür nachfragen – dort lassen wir es.
let STORAGE_PERSISTED = null; // true / false / null (unbekannt)

async function storagePersist() {
  try {
    if (!navigator.storage || !navigator.storage.persisted) return;
    STORAGE_PERSISTED = await navigator.storage.persisted();
    if (STORAGE_PERSISTED || TEST || S.demo || /Firefox/.test(navigator.userAgent)) return;
    STORAGE_PERSISTED = await navigator.storage.persist();
  } catch (e) {
    // dauerhafte Speicherung nicht angeboten: Daten bleiben trotzdem gespeichert
  }
}

// ============================================================
// 6. Karte „Speicher“ in den Einstellungen
// ============================================================
function storageCard() {
  const used = storageUsedMB(),
    pct = Math.min(100, Math.round((used / STORAGE_LIMIT_MB) * 100)),
    tmCount = tmKeysAll().reduce((n, k) => {
      try {
        return n + JSON.parse(localStorage.getItem(k) || '[]').length;
      } catch (e) {
        return n;
      }
    }, 0);
  const persisted =
    STORAGE_PERSISTED === true
      ? '<span style="color:var(--teal);font-weight:700">✓ dauerhaft geschützt</span>'
      : 'Tipp: Als App installieren, dann löscht das Handy nichts von selbst.';
  return `<section class="card" id="storage-card"><h2>Speicher</h2>
  <p class="note" style="margin:4px 0 8px">${fmtMB(used)} von etwa ${STORAGE_LIMIT_MB} MB belegt${tmCount ? ` · davon Zeitmaschine: ${tmCount} ${tmCount === 1 ? 'Sicherung' : 'Sicherungen'}` : ''}.</p>
  <div class="store-bar ${pct > 80 ? 'warn' : ''}" role="img" aria-label="${pct} Prozent belegt"><i style="width:${Math.max(2, pct)}%"></i></div>
  <p class="note" style="margin:8px 0 0">${persisted}</p>
  ${tmCount ? `<div class="acts" style="margin-top:12px"><button class="btn small sec2" data-act="tm-clear">${ic('trash')}Zeitmaschine leeren</button></div>` : ''}</section>`;
}

// ============================================================
// 7. Aktionen
// ============================================================
KIDBLOCK.add('tm-clear');
KIDBLOCK.add('tm-clear-yes');
Object.assign(A, {
  'storage-help': () => storageHelpSheet(),
  'broken-download': () => brokenDownload(),
  'tm-clear': () =>
    openSheet(
      'Zeitmaschine leeren?',
      `<p style="margin-top:0">Alle automatischen Sicherungen auf diesem Gerät werden gelöscht. Eure Daten selbst bleiben. Ab morgen sichert WirHaus wieder von selbst.</p>
  <div class="acts"><button class="btn sec2" data-act="close">Abbrechen</button><button class="btn" data-act="tm-clear-yes">Leeren</button></div>`
    ),
  'tm-clear-yes': () => {
    tmShrinkAll(0);
    closeSheet();
    render();
    toast('Zeitmaschine geleert');
  }
});
