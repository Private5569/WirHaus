// WirHaus · Klarer Alltag (Runde 2: erneute Prüfung der Phasen 1–10, docs/berichte/RUNDE-2.md)
//
// Kleine Vereinfachungen, die an mehreren Stellen gelten. Die übrigen Funde der Runde sind direkt in den
// betroffenen Dateien behoben (Einrichtung 11, Einladen 09, Startseite 23/32, Aufgaben 29, Kalender 06).
//
// Inhalt:
//   1. Formulare zeigen nur, was gerade zählt
//   2. Übersetzungen der neuen Texte

// ============================================================
// 1. Formulare zeigen nur, was gerade zählt
// ============================================================
// „Bei Wiederholung reihum verteilen“ (Aufgabe) und „An Feiertagen (bei Wiederholung)“ (Termin) sind nur sinnvoll,
// wenn etwas wiederholt wird. Bei „Einmalig“ waren sie trotzdem zu sehen – ein Feld mehr zum Lesen und Grübeln.
// Die Felder bleiben im Formular (ihr Wert wird weiter gespeichert), sie sind nur ausgeblendet.
const REPEAT_ONLY = ['rotate', 'hol'];
function repeatFieldsSync(form) {
  const rep = form && form.elements && form.elements.repeat;
  if (!rep) return;
  const on = rep.value && rep.value !== 'none';
  for (const k of REPEAT_ONLY) {
    const el = form.elements[k],
      box = el && el.closest('label');
    if (box) box.hidden = !on;
  }
}
const formSheetBeforeAlltag = formSheet;
formSheet = function (...args) {
  const r = formSheetBeforeAlltag.apply(this, args);
  repeatFieldsSync(sheet.querySelector('form[data-form="sheet"]'));
  return r;
};
document.addEventListener('change', e => {
  if (e.target && e.target.name === 'repeat' && e.target.form) repeatFieldsSync(e.target.form);
});

// ============================================================
// 2. Übersetzungen
// ============================================================
[
  ['Wen möchtest du einladen?', 'Who would you like to invite?', 'Kimi davet etmek istersin?'],
  ['Oder jemand Neues', 'Or someone new', 'Ya da yeni biri'],
  ['Fair verteilen', 'Share fairly', 'Adil dağıt'],
  ['Automatisch', 'Automatic', 'Otomatik'],
  ['Fertig – los geht’s', 'Done – let’s go', 'Bitti – başlayalım'],
  [
    'So erkennen dich die anderen in WirHaus.',
    'This is how the others recognise you in WirHaus.',
    'Diğerleri seni WirHaus’ta böyle tanır.'
  ]
].forEach(([de, en, trk]) => {
  I18N.en[de] = I18N.en[de] || en;
  I18N.tr[de] = I18N.tr[de] || trk;
});
I18P.en.push([/^(.+) einladen$/, 'Invite $1'], [/^Schritt (\d+) von (\d+)$/, 'Step $1 of $2']);
I18P.tr.push([/^(.+) einladen$/, '$1 kişisini davet et'], [/^Schritt (\d+) von (\d+)$/, 'Adım $1 / $2']);
