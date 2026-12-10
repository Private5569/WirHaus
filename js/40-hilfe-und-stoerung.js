// WirHaus · Hilfe bei Problemen und Hinweis bei Störungen (Phase 11: laufender Betrieb, docs/betrieb/LAUFENDER-BETRIEB.md)
//
// Problem 1: Wer ein Problem hatte, konnte nur das allgemeine Feedback-Formular öffnen. Dort fehlten die Angaben,
//   die man zur Fehlersuche braucht (Version, Gerät, Abgleich-Status), und die Art des Problems (für die Priorität).
// Lösung: „Problem melden“ (Einstellungen → Hilfe & Feedback). Die Person wählt, worum es geht, und sieht den
//   fertigen Text VOLLSTÄNDIG, bevor sie ihn selbst kopiert oder teilt. Nichts wird automatisch verschickt.
//   Der Text enthält KEINE Haushaltsdaten: keine Namen, keine Aufgaben, keinen Haushaltsnamen, keinen Code.
//
// Problem 2: Bei einer Störung (z. B. Server nicht erreichbar) gab es keinen Weg, alle Nutzer ruhig zu informieren.
// Lösung: version.json darf ein Feld "hinweis" enthalten (gesetzt mit werkzeuge\hinweis.ps1). Die App liest es bei der
//   ohnehin laufenden Update-Prüfung mit und zeigt den Text oben auf der Startseite – einmal wegtippbar, ohne Mitteilung.
//
// Inhalt:
//   1. Problem melden
//   2. Hinweis bei Störungen
//   3. Übersetzungen

// ============================================================
// 1. Problem melden
// ============================================================
// [Schlüssel, Text für die Auswahl, Priorität für das Support-Protokoll (siehe LAUFENDER-BETRIEB.md §5)]
const PROBLEM_TYPES = [
  ['daten', 'Etwas ist verschwunden oder falsch', 'P0/P1'],
  ['abgleich', 'Die anderen sehen meine Änderungen nicht', 'P1'],
  ['fehler', 'Etwas funktioniert nicht', 'P1/P2'],
  ['datenschutz', 'Frage zu meinen Daten', 'Datenschutz'],
  ['idee', 'Idee oder Wunsch', 'P3']
];
const PROBLEM_ERR_MAX = 3, // so viele technische Fehlermeldungen höchstens
  PROBLEM_ERR_LEN = 80; // und so lang jeweils höchstens

function deviceText() {
  const os = IS_IOS
    ? 'iPhone/iPad'
    : IS_ANDROID
      ? 'Android'
      : /Windows/.test(UA)
        ? 'Windows'
        : /Mac/.test(UA)
          ? 'Mac'
          : 'anderes Gerät';
  const br = /Edg\//.test(UA)
    ? 'Edge'
    : /CriOS|Chrome\//.test(UA)
      ? 'Chrome'
      : /FxiOS|Firefox\//.test(UA)
        ? 'Firefox'
        : /Safari\//.test(UA)
          ? 'Safari'
          : 'anderer Browser';
  return `${os} · ${br}${IS_STANDALONE() ? ' · installiert' : ''}`;
}

// Der Text, den die Person sieht und selbst weitergibt. Bewusst ohne Inhalte aus dem Haushalt.
function problemText(type) {
  const t = PROBLEM_TYPES.find(x => x[0] === type) || PROBLEM_TYPES[2];
  const shared = cloudOn(),
    errs = ERRS.slice(-PROBLEM_ERR_MAX).map(
      e =>
        `- ${String(e.at).slice(0, 16).replace('T', ' ')} · ${e.r || ''} · ${String(e.msg).slice(0, PROBLEM_ERR_LEN)}`
    );
  return [
    'WirHaus – Problem melden',
    `Worum geht es: ${t[1]}`,
    `Version: ${APP_VERSION}${NS ? ' (Testmodus)' : ''}`,
    `Gerät: ${deviceText()}`,
    `Internet: ${navigator.onLine ? 'ja' : 'nein'}`,
    `Gemeinsamer Haushalt: ${shared ? 'ja · Abgleich: ' + (SYNCTXT[SY.st] || SYNCTXT.busy)[1] : 'nein'}`,
    `Technische Fehler in dieser Sitzung: ${ERRS.length}${errs.length ? '\n' + errs.join('\n') : ''}`,
    '',
    'Was ist passiert? (bitte hier beschreiben – ohne Gesundheitsdaten oder Passwörter)',
    ''
  ].join('\n');
}

function problemSheet(type) {
  if (!type) {
    openSheet(
      'Problem melden',
      `<p class="note" style="margin-top:0">Worum geht es?</p><div class="rows">${PROBLEM_TYPES.map(([k, l]) => `<button class="row" style="width:100%;text-align:left" data-act="problem" data-t="${k}"><span class="tmain" style="min-height:0"><span class="t">${l}</span></span>${ic('right')}</button>`).join('')}</div>`
    );
    return;
  }
  const txt = problemText(type);
  openSheet(
    'Problem melden',
    `<p class="note" style="margin-top:0">Das wird mitgeschickt – sonst nichts. Keine Namen, keine Aufgaben, nichts aus eurem Haushalt.</p>
  <pre class="card problem-txt" style="white-space:pre-wrap;font:inherit;font-size:14px;margin:0 0 12px">${esc(txt)}</pre>
  <ol class="bigsteps"><li><span class="stepn">1</span><span>Text kopieren</span></li><li><span class="stepn">2</span><span>Formular öffnen, einfügen und beschreiben, was passiert ist</span></li></ol>
  <div class="acts stack"><button class="btn sec2" data-act="copy-invite" data-txt="${esc(txt)}">${ic('doc')}${navigator.share ? 'Text teilen oder kopieren' : 'Text kopieren'}</button>${feedbackBtn('btn').replace('Feedback geben', 'Formular öffnen')}</div>
  ${type === 'daten' ? `<p class="note">Tipp: In den Einstellungen unter „Zeitmaschine“ gibt es frühere Stände der letzten 14 Tage. Bitte nichts neu eingeben, bis wir geantwortet haben.</p>` : ''}`
  );
}
Object.assign(A, {
  problem: el => problemSheet(el && el.dataset && el.dataset.t)
});

// ============================================================
// 2. Hinweis bei Störungen
// ============================================================
// Gelesen in checkUpdate (07). Nur Text, höchstens NOTICE_MAX Zeichen, wird beim Anzeigen maskiert (esc).
const NOTICE_MAX = 200,
  NOTICE_KEY = 'wirhaus-hinweis-weg';
let NOTICE = '';
function noticeSet(v) {
  const n = typeof v === 'string' ? v.trim().slice(0, NOTICE_MAX) : '';
  if (n === NOTICE) return;
  NOTICE = n;
  if (ROUTE === 'start') render();
}
const noticeCard = () =>
  !NOTICE || lsGet(NOTICE_KEY) === NOTICE
    ? ''
    : `<section class="card notice" role="status"><div class="sec"><h2>Hinweis vom WirHaus-Team</h2><button class="ib" data-act="notice-off" aria-label="Hinweis ausblenden">${ic('x')}</button></div><p class="m" style="margin:2px 0 0">${esc(NOTICE)}</p></section>`;
const startPageBeforeNotice = P.start;
P.start = () => {
  const html = startPageBeforeNotice(),
    card = noticeCard();
  if (!card) return html;
  // Ganz oben, noch vor „Erste Schritte“: bei einer Störung ist das gerade das Wichtigste
  const at = html.indexOf('<section class="card first-steps"');
  return at >= 0
    ? html.slice(0, at) + card + html.slice(at)
    : html.replace('<div id="start-dash"', card + '<div id="start-dash"');
};
A['notice-off'] = () => {
  lsSet(NOTICE_KEY, NOTICE);
  render();
};

// ============================================================
// 3. Übersetzungen
// ============================================================
[
  ['Problem melden', 'Report a problem', 'Sorun bildir'],
  ['Worum geht es?', 'What is it about?', 'Konu nedir?'],
  ['Etwas ist verschwunden oder falsch', 'Something is missing or wrong', 'Bir şey kayboldu veya yanlış'],
  [
    'Die anderen sehen meine Änderungen nicht',
    'The others don’t see my changes',
    'Diğerleri değişikliklerimi görmüyor'
  ],
  ['Etwas funktioniert nicht', 'Something doesn’t work', 'Bir şey çalışmıyor'],
  ['Frage zu meinen Daten', 'Question about my data', 'Verilerimle ilgili soru'],
  ['Idee oder Wunsch', 'Idea or wish', 'Fikir veya istek'],
  [
    'Das wird mitgeschickt – sonst nichts. Keine Namen, keine Aufgaben, nichts aus eurem Haushalt.',
    'This is what gets sent – nothing else. No names, no tasks, nothing from your household.',
    'Gönderilen sadece bu – başka bir şey değil. İsim yok, görev yok, hanenizden hiçbir şey yok.'
  ],
  ['Text kopieren', 'Copy text', 'Metni kopyala'],
  ['Text teilen oder kopieren', 'Share or copy text', 'Metni paylaş veya kopyala'],
  ['Formular öffnen', 'Open form', 'Formu aç'],
  [
    'Formular öffnen, einfügen und beschreiben, was passiert ist',
    'Open the form, paste and describe what happened',
    'Formu aç, yapıştır ve ne olduğunu anlat'
  ],
  [
    'Tipp: In den Einstellungen unter „Zeitmaschine“ gibt es frühere Stände der letzten 14 Tage. Bitte nichts neu eingeben, bis wir geantwortet haben.',
    'Tip: Settings → “Time machine” has earlier versions from the last 14 days. Please don’t re-enter anything until we have replied.',
    'İpucu: Ayarlar → “Zaman makinesi” altında son 14 günün önceki halleri var. Biz yanıt verene kadar lütfen hiçbir şeyi yeniden girmeyin.'
  ],
  ['Hinweis vom WirHaus-Team', 'Notice from the WirHaus team', 'WirHaus ekibinden duyuru'],
  ['Hinweis ausblenden', 'Hide notice', 'Duyuruyu gizle'],
  [
    'Probleme? Hier melden – mit den Angaben, die wir zur Hilfe brauchen.',
    'Problems? Report them here – with the details we need to help.',
    'Sorun mu var? Buradan bildirin – yardım için gereken bilgilerle.'
  ]
].forEach(([de, en, trk]) => {
  I18N.en[de] = I18N.en[de] || en;
  I18N.tr[de] = I18N.tr[de] || trk;
});
