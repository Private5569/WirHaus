// WirHaus · An die Sicherung erinnern
//
// Problem: Wer den Haushalt NICHT teilt, hat seine Daten nur auf diesem einen Handy. Geht das Handy verloren
// oder löscht der Browser den Speicher (Safari z. B. nach 7 Tagen ohne Besuch, wenn die App nicht installiert ist),
// ist alles weg. „Sicherung herunterladen“ gab es schon – aber niemand wurde daran erinnert.
//
// Lösung: ein ruhiger Hinweis unter „Benachrichtigungen“ (kein Aufpoppen), nur für Erwachsene, nur wenn
//   - es der eigene Haushalt ist (nicht die Beispielfamilie) und er NICHT geteilt ist (geteilt = Kopie auf dem Server),
//   - schon etwas drinsteht und die App seit mindestens 14 Tagen auf diesem Gerät benutzt wird,
//   - noch nie oder vor mehr als 30 Tagen gesichert wurde.
// Antippen führt direkt zu „Daten sichern“ in den Einstellungen. Nach dem Sichern verschwindet der Hinweis.
//
// Inhalt:
//   1. Einstellungen
//   2. Wann erinnern?
//   3. Hinweis in die Benachrichtigungen
//   4. Antippen: direkt zu „Daten sichern“
//   5. Übersetzungen

// ============================================================
// 1. Einstellungen
// ============================================================
const BACKUP_GRACE_DAYS = 14; // erst nach so vielen Tagen Nutzung erinnern (nicht gleich am ersten Tag)
const BACKUP_EVERY_DAYS = 30; // danach etwa einmal im Monat
const BACKUP_MIN_ITEMS = 10; // erst, wenn es etwas zu verlieren gibt
// Seit wann wird WirHaus auf diesem Gerät benutzt? (pro Haushalt-Namensraum; nur auf diesem Gerät)
const FIRST_USE_KEY = 'wirhaus-erste-nutzung' + (NS ? '-' + NS : '');
const FIRST_USE = lsGet(FIRST_USE_KEY) || (TEST ? '' : TODAY());
if (!TEST && !lsGet(FIRST_USE_KEY)) lsSet(FIRST_USE_KEY, FIRST_USE);

// ============================================================
// 2. Wann erinnern?
// ============================================================
// Liefert null (keine Erinnerung) oder { never: true/false, days: Tage seit der letzten Sicherung }
function backupDue(h = S, firstUse = FIRST_USE, today = TODAY()) {
  if (!h || h.demo || STORE.current !== 'own' || (h.cloud && h.cloud.id)) return null;
  if (!/^\d{4}-\d\d-\d\d$/.test(firstUse) || diff(today, firstUse) < BACKUP_GRACE_DAYS) return null;
  const items = h.tasks.length + h.events.length + h.shop.length;
  if (items < BACKUP_MIN_ITEMS) return null;
  const last = h.settings && h.settings.lastBackup;
  if (!last) return { never: true, days: 0 };
  const days = diff(today, last);
  return days > BACKUP_EVERY_DAYS ? { never: false, days } : null;
}

// ============================================================
// 3. Hinweis in die Benachrichtigungen
// ============================================================
REM_CATS.push(['daten', 'Eure Daten']);
const remindersBeforeBackup = reminders;
reminders = function () {
  const r = remindersBeforeBackup();
  const due = backupDue();
  if (due)
    r.push({
      k: due.never ? 'warn' : '',
      cat: 'daten',
      who: 'adults',
      text: due.never
        ? 'Eure Daten liegen nur auf diesem Handy – jetzt eine Sicherung speichern'
        : `Letzte Sicherung vor ${due.days} Tagen – jetzt eine neue speichern`,
      go: 'backup'
    });
  return r;
};

// ============================================================
// 4. Antippen: direkt zu „Daten sichern“
// ============================================================
const bellGoBeforeBackup = A['bell-go'];
A['bell-go'] = el => {
  if (el.dataset.go !== 'backup') return bellGoBeforeBackup(el);
  closeSheet();
  go('einstellungen');
  const card = document.getElementById('backup-card');
  if (card && card.scrollIntoView) card.scrollIntoView({ block: 'start' });
};

// ============================================================
// 5. Übersetzungen
// ============================================================
[
  ['Eure Daten', 'Your data', 'Verileriniz'],
  [
    'Eure Daten liegen nur auf diesem Handy – jetzt eine Sicherung speichern',
    'Your data is only on this phone – save a backup now',
    'Verileriniz sadece bu telefonda – şimdi yedek kaydedin'
  ]
].forEach(([de, en, trk]) => {
  I18N.en[de] = en;
  I18N.tr[de] = trk;
});
I18P.en.push([
  /^Letzte Sicherung vor (\d+) Tagen – jetzt eine neue speichern$/,
  'Last backup $1 days ago – save a new one now'
]);
