// WirHaus · Weiterempfehlen (Phase 10: Wachstum, docs/strategie/GO-TO-MARKET.md §7)
//
// Ziel: Wer WirHaus mag, kann es mit einem Tipp Freunden oder Verwandten zeigen – fair und durchschaubar.
// Regeln (verbindlich):
//   - Nur auf Knopfdruck. Keine automatischen Nachrichten, kein Zugriff auf Kontakte, keine Erinnerungen ans Empfehlen.
//   - Keine Belohnung, keine Zählung, keine Empfehlungs-Kennung im Link: niemand erfährt, wer wen eingeladen hat.
//   - Der Text enthält KEINE Haushaltsdaten (kein Name, kein Code) – Einladen in den EIGENEN Haushalt bleibt
//     getrennt unter „Gemeinsamer Haushalt“.
//   - Der Link führt zur Infoseite (ueber.html), damit Neue erst lesen können, was WirHaus ist.
//   - Kinder sehen die Karte nicht.
//
// Inhalt:
//   1. Text und Link
//   2. Karte in den Einstellungen (Hilfe & Feedback)
//   3. Aktion
//   4. Übersetzungen

// ============================================================
// 1. Text und Link
// ============================================================
const EMPFEHLEN_URL = 'https://private5569.github.io/WirHaus/ueber.html';
const empfehlenText = () =>
  'Wir organisieren unseren Haushalt mit WirHaus: Aufgaben fair verteilt, Termine und Einkauf an einem Ort. ' +
  'Kostenlos, ohne Konto, ohne Werbung. Schau mal: ' +
  EMPFEHLEN_URL;

// ============================================================
// 2. Karte in den Einstellungen
// ============================================================
// Aufgerufen in 07-einstellungen.js direkt nach der Feedback-Karte
function empfehlenKarte() {
  if (isKid()) return '';
  return `<section class="card" id="empfehlen-card"><h2>WirHaus weiterempfehlen</h2>
   <p class="note" style="margin:4px 0 12px">Kennt ihr eine Familie, der WirHaus helfen könnte? Schickt ihr den Link – ihr entscheidet selbst, an wen. Es werden keine Daten aus eurem Haushalt mitgeschickt.</p>
   <button class="btn sec2" data-act="empfehlen">${ic('mail')}Link teilen</button></section>`;
}

// ============================================================
// 3. Aktion
// ============================================================
A.empfehlen = () => shareText('WirHaus', empfehlenText());
KIDBLOCK.add('empfehlen');

// ============================================================
// 4. Übersetzungen
// ============================================================
[
  ['WirHaus weiterempfehlen', 'Recommend WirHaus', 'WirHaus’u tavsiye et'],
  [
    'Kennt ihr eine Familie, der WirHaus helfen könnte? Schickt ihr den Link – ihr entscheidet selbst, an wen. Es werden keine Daten aus eurem Haushalt mitgeschickt.',
    'Know a family WirHaus could help? Send them the link – you decide who gets it. No data from your household is included.',
    'WirHaus’un işine yarayabileceği bir aile tanıyor musunuz? Bağlantıyı gönderin – kime göndereceğinize siz karar verirsiniz. Hanenizden hiçbir veri gönderilmez.'
  ],
  ['Link teilen', 'Share link', 'Bağlantıyı paylaş']
].forEach(([de, en, tr]) => {
  I18N.en[de] = I18N.en[de] || en;
  I18N.tr[de] = I18N.tr[de] || tr;
});
