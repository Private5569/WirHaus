// WirHaus · Erste Schritte und Vertrauen (Phase 6: Aktivierung)
//
// Problem (docs/strategie/WACHSTUM.md, Abschnitt „Aktivierung“):
//   Nach der Einrichtung stand nur eine Willkommens-Karte mit „Einladen“ auf der Startseite. Den eigentlichen Nutzen
//   („Aha-Moment“: eine Aufgabe wird abgehakt und alle sehen es) mussten neue Familien selbst entdecken.
//   Außerdem stand nirgends in der App kurz und ehrlich, wo die Daten liegen und was WirHaus NICHT tut.
//
// Lösung:
//   1. Neue Haushalte bekommen auf der Startseite die Karte „Erste Schritte“ (statt der Willkommens-Karte):
//      höchstens 5 kleine Schritte, jeder mit einem Tipp direkt dorthin.
//      Ob ein Schritt erledigt ist, liest die App nur aus den eigenen Daten – nichts wird gezählt oder verschickt.
//   2. Die Karte drängt nicht: ein Tipp auf × blendet sie aus, nach FIRST_DAYS Tagen verschwindet sie von selbst,
//      keine roten Zahlen, keine Mitteilungen.
//   3. Einstellungen → „App & Daten“: Karte „So gehen wir mit euren Daten um“ mit nachprüfbaren Aussagen.
//      Bewusst kein Satz wie „DSGVO-konform“ – das wäre ohne rechtliche Prüfung nicht ehrlich.
//
// Inhalt:
//   1. Die Schritte
//   2. Karte auf der Startseite
//   3. Einrichtung startet die Schritte
//   4. Aktionen
//   5. Vertrauens-Karte in den Einstellungen
//   6. Übersetzungen

// ============================================================
// 1. Die Schritte
// ============================================================
const FIRST_DAYS = 21; // so lange begleitet die Karte einen neuen Haushalt höchstens
// Höchstens so viele offene Schritte auf einmal: die Karte soll den Tagesüberblick nicht nach unten schieben
// (Phase 7, Fund U2: mit 4 Schritten füllte sie auf einem 375×812-Handy den ganzen ersten Bildschirm)
const FIRST_SHOW = 2;
const isShared = h => !!(h && h.cloud && h.cloud.id);
const OWN_EVENT = e => !e.auto && e.type !== 'muell' && e.type !== 'feiertag';

// show: gehört der Schritt zu diesem Haushalt? done: schon geschafft? act: wohin der Tipp führt
const FIRST_STEPS = [
  {
    id: 'abhaken',
    text: 'Eine Aufgabe abhaken',
    hint: 'Kreis antippen = erledigt',
    done: h => h.tasks.some(x => x.done || x.doneAt),
    act: () => 'data-nav="aufgaben"'
  },
  {
    id: 'einkauf',
    text: 'Etwas auf die Einkaufsliste schreiben',
    hint: 'Zum Beispiel „2 l Milch“',
    done: h => h.shop.length > 0,
    act: () => 'data-act="qadd" data-k="shop"'
  },
  {
    id: 'termin',
    text: 'Einen Termin eintragen',
    hint: 'Zum Beispiel „Zahnarzt Freitag 15 Uhr“',
    done: h => h.events.some(OWN_EVENT),
    act: () => `data-act="new-event" data-d="${TODAY()}"`
  },
  {
    id: 'teilen',
    text: 'Den Haushalt mit euren Leuten teilen',
    hint: 'Dann sehen alle Handys dasselbe',
    show: h => h.members.length > 1,
    done: isShared,
    act: () => 'data-act="invite"'
  },
  {
    id: 'erinnern',
    text: 'Erinnerungen aufs Handy holen',
    hint: 'Morgens um 7 und abends um 19 Uhr',
    show: isShared, // Mitteilungen brauchen den gemeinsamen Haushalt
    done: () => !!pushInfo(),
    act: () => 'data-act="first-go" data-to="rem-card"'
  }
];

const firstOn = (h = S) => {
  const f = h && h.settings && h.settings.firstSteps;
  if (!f || f.off || h.demo || STORE.current !== 'own' || isKid()) return false;
  return !f.since || f.since >= addDays(TODAY(), -FIRST_DAYS);
};
const firstList = (h = S) =>
  FIRST_STEPS.filter(s => !s.show || s.show(h)).map(s => ({ ...s, ok: !!s.done(h) }));

// ============================================================
// 2. Karte auf der Startseite
// ============================================================
// Ein offener Schritt (erledigte zählen nur im Fortschritt mit)
const firstRow = s =>
  `<div class="row"><span class="chk" aria-hidden="true"><span>${ic('check')}</span></span><button class="tmain" ${s.act()}><span class="t">${s.text}</span><span class="m">${s.hint}</span></button>${ic('right')}</div>`;

function firstCard() {
  if (!firstOn()) return '';
  const list = firstList(),
    n = list.filter(s => s.ok).length,
    me = member(S.me),
    close = `<button class="ib" data-act="first-off" aria-label="Erste Schritte ausblenden">${ic('x')}</button>`;
  if (n === list.length)
    return `<section class="card first-steps" id="first-steps"><div class="sec"><h2>Geschafft – WirHaus ist startklar</h2>${close}</div>
  <p class="m" style="margin:2px 0 0">Ihr kennt jetzt das Wichtigste. Weitere Tipps stehen in den Einstellungen unter „Hilfe & Feedback“.</p></section>`;
  return `<section class="card first-steps" id="first-steps"><div class="sec"><h2>Erste Schritte${me ? ', ' + esc(me.name) : ''}</h2>${close}</div>
  <p class="m" style="margin:2px 0 10px">${n} von ${list.length} erledigt · so lernt ihr WirHaus in ein paar Minuten kennen.</p>
  <div class="ob-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${n}" aria-label="Erste Schritte"><i style="width:${Math.round((n / list.length) * 100)}%"></i></div>
  <div class="rows">${list
    .filter(s => !s.ok)
    .slice(0, FIRST_SHOW)
    .map(firstRow)
    .join('')}</div></section>`;
}

// Die Karte steht über den Kacheln, direkt unter der Begrüßung
const startPageBeforeFirst = P.start;
P.start = () => {
  const html = startPageBeforeFirst(),
    card = firstCard();
  return card ? html.replace('<div id="start-dash"', card + '<div id="start-dash"') : html;
};

// ============================================================
// 3. Einrichtung startet die Schritte
// ============================================================
// Nur NEUE Haushalte bekommen die Karte – bestehende Familien werden nicht plötzlich belehrt.
const obFinishBeforeFirst = obFinish;
obFinish = function () {
  obFinishBeforeFirst();
  S.settings.firstSteps = { since: TODAY() };
  S.welcome = false; // die Karte übernimmt die Begrüßung (samt „Einladen“)
  save();
  if (ROUTE === 'start') render();
};

// ============================================================
// 4. Aktionen
// ============================================================
Object.assign(A, {
  'first-off': () => {
    if (!S.settings.firstSteps) return;
    S.settings.firstSteps.off = true;
    commit();
    toast('Ausgeblendet – Tipps gibt es jederzeit in den Einstellungen');
  },
  'first-go': el => {
    go('einstellungen');
    const card = document.getElementById(el.dataset.to);
    if (card && card.scrollIntoView) card.scrollIntoView({ block: 'start' });
  }
});

// ============================================================
// 5. Vertrauens-Karte in den Einstellungen
// ============================================================
function trustCard() {
  const shared = isShared(S),
    c = S.settings.cloudConsent;
  const li = t => `<li>${t}</li>`;
  return `<section class="card" id="trust-card"><h2>So gehen wir mit euren Daten um</h2>
  <ul class="consent-list" style="margin-top:10px">
   ${li('Ohne Konto: Ihr braucht weder E-Mail-Adresse noch Passwort.')}
   ${li(
     shared
       ? 'Euer Haushalt ist geteilt. Eure Daten liegen auf diesem Gerät und als Kopie bei Supabase in Frankfurt (EU), damit alle dasselbe sehen.'
       : 'Euer Haushalt ist nicht geteilt. Alles bleibt auf diesem Gerät.'
   )}
   ${li('Keine Werbung, kein Tracking, keine Analyse-Dienste.')}
   ${li(shared ? 'Ihr könnt jederzeit alles als Datei sichern und das Teilen beenden.' : 'Ihr könnt jederzeit alles als Datei sichern.')}
  </ul>
  ${shared && c && c.at ? `<p class="note" style="margin:0">Zustimmung zum Teilen erteilt am ${fmtDate(c.at.slice(0, 10))}${c.by && member(c.by) ? ' von ' + esc(mName(c.by)) : ''}.</p>` : ''}
  <p class="note" style="margin:6px 0 0"><a href="datenschutz.html" target="_blank" rel="noopener" style="display:inline-block;padding:12px 0">Datenschutzerklärung lesen</a></p></section>`;
}
const storageCardBeforeTrust = storageCard;
storageCard = function () {
  return storageCardBeforeTrust() + trustCard();
};

// ============================================================
// 6. Übersetzungen
// ============================================================
[
  ['Eine Aufgabe abhaken', 'Tick off a task', 'Bir görevi tamamla'],
  ['Kreis antippen = erledigt', 'Tap the circle = done', 'Daireye dokun = bitti'],
  [
    'Etwas auf die Einkaufsliste schreiben',
    'Add something to the shopping list',
    'Alışveriş listesine bir şey ekle'
  ],
  ['Zum Beispiel „2 l Milch“', 'For example “2 l milk”', 'Örneğin “2 l süt”'],
  ['Einen Termin eintragen', 'Add an event', 'Bir etkinlik ekle'],
  [
    'Zum Beispiel „Zahnarzt Freitag 15 Uhr“',
    'For example “Dentist Friday 3 pm”',
    'Örneğin “Dişçi cuma 15:00”'
  ],
  [
    'Den Haushalt mit euren Leuten teilen',
    'Share the household with your people',
    'Haneyi ev halkınla paylaş'
  ],
  [
    'Dann sehen alle Handys dasselbe',
    'Then every phone shows the same',
    'Böylece tüm telefonlar aynısını görür'
  ],
  ['Erinnerungen aufs Handy holen', 'Get reminders on your phone', 'Hatırlatmaları telefona al'],
  ['Morgens um 7 und abends um 19 Uhr', 'At 7 am and 7 pm', 'Sabah 7’de ve akşam 19’da'],
  ['Geschafft', 'Done', 'Tamam'],
  ['Erste Schritte', 'First steps', 'İlk adımlar'],
  ['Geschafft – WirHaus ist startklar', 'Done – WirHaus is ready', 'Tamam – WirHaus hazır'],
  [
    'Ihr kennt jetzt das Wichtigste. Weitere Tipps stehen in den Einstellungen unter „Hilfe & Feedback“.',
    'You now know the essentials. More tips are in Settings under “Help & feedback”.',
    'Artık en önemlisini biliyorsunuz. Daha fazla ipucu Ayarlar’da “Yardım ve geri bildirim” altında.'
  ],
  ['Erste Schritte ausblenden', 'Hide first steps', 'İlk adımları gizle'],
  [
    'Ausgeblendet – Tipps gibt es jederzeit in den Einstellungen',
    'Hidden – tips are always in Settings',
    'Gizlendi – ipuçları her zaman Ayarlar’da'
  ],
  ['So gehen wir mit euren Daten um', 'How we handle your data', 'Verilerinizi nasıl ele alıyoruz'],
  [
    'Ohne Konto: Ihr braucht weder E-Mail-Adresse noch Passwort.',
    'No account: you need neither an email address nor a password.',
    'Hesap yok: e-posta adresi veya şifre gerekmez.'
  ],
  [
    'Euer Haushalt ist geteilt. Eure Daten liegen auf diesem Gerät und als Kopie bei Supabase in Frankfurt (EU), damit alle dasselbe sehen.',
    'Your household is shared. Your data is on this device and, as a copy, with Supabase in Frankfurt (EU), so everyone sees the same.',
    'Haneniz paylaşılıyor. Verileriniz bu cihazda ve herkes aynısını görsün diye bir kopyası Frankfurt’ta (AB) Supabase’de.'
  ],
  [
    'Euer Haushalt ist nicht geteilt. Alles bleibt auf diesem Gerät.',
    'Your household is not shared. Everything stays on this device.',
    'Haneniz paylaşılmıyor. Her şey bu cihazda kalır.'
  ],
  [
    'Ihr könnt jederzeit alles als Datei sichern.',
    'You can back up everything as a file at any time.',
    'İstediğiniz zaman her şeyi dosya olarak yedekleyebilirsiniz.'
  ],
  [
    'Keine Werbung, kein Tracking, keine Analyse-Dienste.',
    'No ads, no tracking, no analytics services.',
    'Reklam yok, izleme yok, analiz hizmeti yok.'
  ],
  [
    'Ihr könnt jederzeit alles als Datei sichern und das Teilen beenden.',
    'You can back up everything as a file and stop sharing at any time.',
    'İstediğiniz zaman her şeyi dosya olarak yedekleyebilir ve paylaşımı bitirebilirsiniz.'
  ]
].forEach(([de, en, trk]) => {
  I18N.en[de] = en;
  I18N.tr[de] = trk;
});
KIDBLOCK.add('first-off');
I18P.en.push(
  [/^Erste Schritte, (.+)$/, (m, n) => `First steps, ${n}`],
  [
    /^(\d+) von (\d+) erledigt · so lernt ihr WirHaus in ein paar Minuten kennen\.$/,
    (m, a, b) => `${a} of ${b} done · get to know WirHaus in a few minutes.`
  ],
  [
    /^Zustimmung zum Teilen erteilt am (.+?)( von (.+))?\.$/,
    (m, d, x, who) => `Consent to share given on ${d}${who ? ' by ' + who : ''}.`
  ]
);
I18P.tr.push(
  [/^Erste Schritte, (.+)$/, (m, n) => `İlk adımlar, ${n}`],
  [
    /^(\d+) von (\d+) erledigt · so lernt ihr WirHaus in ein paar Minuten kennen\.$/,
    (m, a, b) => `${b} adımdan ${a} tamam · WirHaus’u birkaç dakikada tanıyın.`
  ],
  [
    /^Zustimmung zum Teilen erteilt am (.+?)( von (.+))?\.$/,
    (m, d, x, who) => `Paylaşım onayı: ${d}${who ? ' (' + who + ')' : ''}.`
  ]
);
