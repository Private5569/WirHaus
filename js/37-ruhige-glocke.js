// WirHaus · Ruhige Glocke (Phase 7: Benutzer-Audit, Fund U1)
//
// Problem (docs/forschung/VALIDIERUNG.md, U1):
//   Die rote Zahl an der Glocke zählte ALLE Hinweise der Person – auch längst gesehene und solche, die erst in Wochen
//   anstehen („Garantie endet in 20 Tagen“). In einer normalen Familie stand dort dauerhaft 10 oder mehr.
//   Eine Zahl, die nie verschwindet, wird übersehen – und widerspricht dem Grundsatz „Ruhig statt laut“.
// Ursache:
//   Die Zahl war „Anzahl Hinweise“, nicht „Anzahl NEUER Hinweise“. Es gab keinen Zustand „gesehen“.
// Lösung:
//   1. Die Zahl zählt nur Hinweise, die die Person noch nicht gesehen hat. Öffnen der Glocke = gesehen.
//   2. Tägliches (fällige/überfällige Aufgaben, Termine, Abwesenheit) meldet sich jeden Tag neu.
//   3. Ändert sich ein Hinweis inhaltlich („in 20 Tagen“ → „heute“), zählt er wieder als neu.
//      Reine Zahlen-Änderungen („in 20 Tagen“ → „in 19 Tagen“) zählen nicht als neu.
//   Die Liste in der Glocke selbst bleibt unverändert vollständig. Gespeichert wird nur auf diesem Gerät.
//
// Inhalt:
//   1. Schlüssel und Speicher
//   2. Zahl an der Glocke
//   3. Öffnen = gesehen
//   4. Übersetzungen

// ============================================================
// 1. Schlüssel und Speicher
// ============================================================
const BELL_KEY = 'wirhaus-glocke' + (NS ? '-' + NS : '');
const BELL_DAILY = new Set(['tasks', 'events', 'away']); // gilt jeden Tag neu
let BELL_SEEN = (() => {
  try {
    return JSON.parse(lsGet(BELL_KEY) || '{}') || {};
  } catch (e) {
    return {};
  }
})();

// Wer schaut gerade? (gleiches Gerät, andere Person = eigene „gesehen“-Liste)
const bellWho = () => STORE.current + '|' + (S.me || '');
// Ein Hinweis als Schlüssel: Zahlen zählen nicht, Tägliches bekommt das Datum dazu
const bellKey = x =>
  x.cat + '|' + String(x.text).replace(/\d+/g, '#') + (BELL_DAILY.has(x.cat) ? '|' + TODAY() : '');

const bellNew = () => {
  const seen = new Set(BELL_SEEN[bellWho()] || []);
  return myReminders().filter(x => !seen.has(bellKey(x)));
};

function bellMarkSeen() {
  // Nur die aktuellen Hinweise merken: so wächst der Speicher nie
  BELL_SEEN[bellWho()] = myReminders().map(bellKey);
  if (!TEST) lsSet(BELL_KEY, JSON.stringify(BELL_SEEN));
}

// ============================================================
// 2. Zahl an der Glocke
// ============================================================
function bellBadge() {
  const b = $('#bell-n');
  if (!b) return;
  const n = bellNew().length;
  b.hidden = !n;
  b.textContent = n > 99 ? '99+' : n;
  const btn = b.closest('button');
  if (btn) btn.setAttribute('aria-label', n ? `Benachrichtigungen, ${n} neu` : 'Benachrichtigungen');
}
const renderBeforeBell = render;
render = function () {
  renderBeforeBell();
  bellBadge();
};

// ============================================================
// 3. Öffnen = gesehen
// ============================================================
const bellOpenBeforeSeen = A.bell;
A.bell = el => {
  bellOpenBeforeSeen(el);
  bellMarkSeen();
  bellBadge();
};

// ============================================================
// 4. Übersetzungen
// ============================================================
I18N.en['Benachrichtigungen'] = I18N.en['Benachrichtigungen'] || 'Notifications';
I18N.tr['Benachrichtigungen'] = I18N.tr['Benachrichtigungen'] || 'Bildirimler';
// (Text aus 17-erinnerungen.js, Testmodus)
I18N.en['Im Testmodus gibt es keine Mitteilungen aufs Handy (der Testserver verschickt keine).'] =
  'Test mode has no phone notifications (the test server does not send any).';
I18N.tr['Im Testmodus gibt es keine Mitteilungen aufs Handy (der Testserver verschickt keine).'] =
  'Test modunda telefona bildirim yok (test sunucusu göndermez).';
// (Text aus 16-gemeinsamer-haushalt.js, Bremse beim Beitreten)
I18N.en[JOIN_GEBREMST] = 'There are a lot of join attempts right now. Please try again in 10 minutes.';
I18N.tr[JOIN_GEBREMST] = 'Şu anda çok fazla katılma denemesi var. Lütfen 10 dakika sonra tekrar deneyin.';
I18P.en.push([/^Benachrichtigungen, (\d+) neu$/, (m, n) => `Notifications, ${n} new`]);
I18P.tr.push([/^Benachrichtigungen, (\d+) neu$/, (m, n) => `Bildirimler, ${n} yeni`]);
