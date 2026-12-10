// WirHaus · Einwilligung vor dem Teilen (Datenschutz)
//
// Problem (gefunden in der Datenschutz-Prüfung, docs/DATENSCHUTZ-PRUEFUNG.md):
//   Beim Teilen wird eine Kopie des ganzen Haushalts auf dem Server in Frankfurt gespeichert. Darin können
//   Gesundheitsdaten stehen (Arzttermine, „Notfall: Allergien, Blutgruppe“, Fotos von Dokumenten). Solche Daten sind
//   nach Art. 9 DSGVO besonders geschützt und brauchen eine ausdrückliche Einwilligung. Bisher lud die App den Haushalt
//   beim Einladen eines Familienmitglieds sogar automatisch hoch – nur mit einer kurzen Meldung.
//
// Lösung:
//   1. Vor dem ersten Teilen erscheint ein klarer Hinweis mit Schalter „Ich bin einverstanden …“.
//      Ohne Zustimmung wird NICHTS hochgeladen. Einladen geht trotzdem (dann ohne gemeinsamen Haushalt).
//   2. Die Zustimmung wird mit Zeitpunkt und Person im Haushalt vermerkt (Nachweis nach Art. 7 Abs. 1 DSGVO).
//   3. Schon geteilte Haushalte ohne Vermerk bekommen einen ruhigen Hinweis in den Benachrichtigungen:
//      zustimmen – oder das Teilen in den Einstellungen beenden.
//   Im Selbsttest (TEST) wird nie gefragt.
//
// Inhalt:
//   1. Zustand
//   2. Hinweis-Fenster
//   3. Teilen nur mit Einwilligung
//   4. Hinweis für schon geteilte Haushalte
//   5. Übersetzungen

// ============================================================
// 1. Zustand
// ============================================================
const consentGiven = (h = S) => !!(h && h.settings && h.settings.cloudConsent && h.settings.cloudConsent.at);
// Braucht dieser (schon geteilte) Haushalt noch eine Bestätigung?
const consentMissing = (h = S) =>
  !!(h && h.cloud && h.cloud.id) && STORE.current === 'own' && !consentGiven(h);
let CONSENT_WAIT = null; // { ok, no } solange das Fenster beim Teilen offen ist

// ============================================================
// 2. Hinweis-Fenster
// ============================================================
// mode 'neu' = vor dem Teilen; 'bestehend' = Haushalt ist schon geteilt
function consentSheet(mode) {
  const neu = mode === 'neu';
  openSheet(
    neu ? 'Bevor ihr teilt' : 'Datenschutz beim gemeinsamen Haushalt',
    `<div class="consent">
  <p style="margin-top:0">${neu ? 'Beim Teilen wird' : 'Für euren gemeinsamen Haushalt wird'} eine Kopie eurer Haushaltsdaten auf einem Server von <b>Supabase in Frankfurt (EU)</b> gespeichert, damit alle Familienmitglieder dasselbe sehen.</p>
  <ul class="consent-list">
   <li>Dazu gehören alle Einträge – auch sensible Angaben, wenn ihr sie eintragt: zum Beispiel Arzttermine, Allergien oder Blutgruppe unter „Notfall“ und Fotos von Dokumenten. Solche Gesundheitsdaten sind besonders geschützt.</li>
   <li>Zugriff hat nur, wer euren Einladungscode hat.</li>
   <li>Ihr könnt das Teilen jederzeit beenden und die Online-Daten löschen (Einstellungen → Gemeinsamer Haushalt).</li>
   <li>Angaben über andere Personen, etwa eure Kinder, bitte nur eintragen, wenn das für euren Alltag nötig ist.</li>
  </ul>
  <label class="sw"><span class="tmain" style="min-height:0"><span class="t">Ich bin einverstanden</span><span class="m">Unsere Haushaltsdaten – auch Gesundheitsangaben, falls wir welche eintragen – dürfen dafür in Frankfurt gespeichert werden.</span></span><input type="checkbox" id="consent-box" aria-label="Ich bin einverstanden"></label>
  <p class="err" id="consent-err"></p>
  <div class="acts">${neu ? '<button class="btn sec2" data-act="close">Nicht teilen</button>' : '<button class="btn sec2" data-act="consent-stop">Teilen beenden …</button>'}<button class="btn" data-act="consent-yes">${neu ? 'Ja, teilen' : 'Bestätigen'}</button></div>
  <p class="note" style="margin:6px 0 0;text-align:center"><a href="datenschutz.html" target="_blank" rel="noopener" style="display:inline-block;padding:12px 16px">Datenschutzerklärung lesen</a></p>
 </div>`
  );
}
// Fragen und warten: erfüllt, wenn zugestimmt; abgelehnt, wenn das Fenster anders geschlossen wird
function askConsent() {
  return new Promise((ok, no) => {
    CONSENT_WAIT = { ok, no };
    consentSheet('neu');
  });
}
const closeSheetBeforeConsent = closeSheet;
closeSheet = function () {
  const w = CONSENT_WAIT;
  CONSENT_WAIT = null;
  closeSheetBeforeConsent();
  if (w) w.no(new Error('Nicht geteilt'));
};
A.close = closeSheet;

Object.assign(A, {
  'consent-yes': () => {
    const box = document.getElementById('consent-box');
    if (!box || !box.checked) {
      const err = document.getElementById('consent-err');
      if (err) err.textContent = 'Bitte zuerst „Ich bin einverstanden“ einschalten.';
      return;
    }
    S.settings.cloudConsent = { at: new Date().toISOString(), by: S.me || '' };
    const w = CONSENT_WAIT;
    CONSENT_WAIT = null; // nicht als Abbruch werten
    commit();
    closeSheet();
    if (w) w.ok();
    else toast('Danke – bestätigt');
  },
  'consent-stop': () => {
    closeSheet();
    go('einstellungen');
    const card = document.getElementById('sync-card');
    if (card && card.scrollIntoView) card.scrollIntoView({ block: 'start' });
  }
});
KIDBLOCK.add('consent-yes');
KIDBLOCK.add('consent-stop');

// ============================================================
// 3. Teilen nur mit Einwilligung
// ============================================================
const needAsk = () => !TEST && !cloudOn() && STORE.current === 'own' && !consentGiven();

// Einladen (Familienmitglied hinzufügen) teilte bisher automatisch
const withCloudBeforeConsent = withCloud;
withCloud = function (fn) {
  if (!needAsk()) return withCloudBeforeConsent(fn);
  askConsent().then(
    () => withCloudBeforeConsent(fn),
    () => {
      toast('Einladung ohne gemeinsamen Haushalt – teilen könnt ihr später in den Einstellungen');
      fn();
    }
  );
};
// Knopf „Haushalt teilen“
const cloudShareBeforeConsent = A['cloud-share'];
A['cloud-share'] = el => {
  if (!needAsk()) return cloudShareBeforeConsent(el);
  askConsent().then(
    () => cloudShareBeforeConsent(el),
    () => {}
  );
};
// Sicherheitsnetz: jeder andere Weg zum Hochladen ohne Einwilligung wird abgewiesen
const shareHouseholdBeforeConsent = shareHousehold;
shareHousehold = function () {
  if (needAsk()) return Promise.reject(new Error('Bitte zuerst dem Datenschutz-Hinweis zustimmen'));
  return shareHouseholdBeforeConsent();
};

// ============================================================
// 4. Hinweis für schon geteilte Haushalte
// ============================================================
const remindersBeforeConsent = reminders;
reminders = function () {
  const r = remindersBeforeConsent();
  if (consentMissing())
    r.push({
      k: 'warn',
      cat: 'daten',
      who: 'adults',
      text: 'Bitte bestätigt den Datenschutz-Hinweis zum gemeinsamen Haushalt',
      go: 'consent'
    });
  return r;
};
const bellGoBeforeConsent = A['bell-go'];
A['bell-go'] = el => {
  if (el.dataset.go !== 'consent') return bellGoBeforeConsent(el);
  closeSheet();
  consentSheet('bestehend');
};

// ============================================================
// 5. Übersetzungen
// ============================================================
[
  ['Bevor ihr teilt', 'Before you share', 'Paylaşmadan önce'],
  ['Datenschutz beim gemeinsamen Haushalt', 'Privacy for your shared household', 'Ortak hanede gizlilik'],
  ['Ich bin einverstanden', 'I agree', 'Kabul ediyorum'],
  ['Nicht teilen', 'Don’t share', 'Paylaşma'],
  ['Ja, teilen', 'Agree and share', 'Kabul et ve paylaş'],
  ['Bestätigen', 'Confirm', 'Onayla'],
  ['Teilen beenden …', 'Stop sharing …', 'Paylaşımı bitir …'],
  ['Datenschutzerklärung lesen', 'Read the privacy policy', 'Gizlilik politikasını oku'],
  [
    'Bitte zuerst „Ich bin einverstanden“ einschalten.',
    'Please switch on “I agree” first.',
    'Lütfen önce “Kabul ediyorum”u açın.'
  ],
  ['Danke – bestätigt', 'Thanks – confirmed', 'Teşekkürler – onaylandı'],
  [
    'Bitte bestätigt den Datenschutz-Hinweis zum gemeinsamen Haushalt',
    'Please confirm the privacy notice for your shared household',
    'Lütfen ortak hane gizlilik bildirimini onaylayın'
  ],
  [
    'Einladung ohne gemeinsamen Haushalt – teilen könnt ihr später in den Einstellungen',
    'Invitation without a shared household – you can share later in Settings',
    'Ortak hane olmadan davet – daha sonra ayarlardan paylaşabilirsiniz'
  ],
  [
    'Zugriff hat nur, wer euren Einladungscode hat.',
    'Only people with your invitation code have access.',
    'Yalnızca davet kodunuza sahip olanlar erişebilir.'
  ],
  [
    'Unsere Haushaltsdaten – auch Gesundheitsangaben, falls wir welche eintragen – dürfen dafür in Frankfurt gespeichert werden.',
    'Our household data – including health information, if we enter any – may be stored in Frankfurt for this.',
    'Hane verilerimiz – girersek sağlık bilgileri dahil – bunun için Frankfurt’ta saklanabilir.'
  ]
].forEach(([de, en, trk]) => {
  I18N.en[de] = en;
  I18N.tr[de] = trk;
});
