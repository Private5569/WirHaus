// WirHaus · Installieren & Hilfe
// Einfacher aufs Handy: Hinweis auf der Startseite, Anleitung nur für das eigene Gerät (mit einem Tipp, wo es geht).
// Dazu: Hilfe für Neue und der Hinweis, dass WirHaus noch eine Test-Version ist.

const BETA_TEXT =
  'WirHaus ist noch in der Testphase und noch nicht offiziell veröffentlicht – auch nicht im App Store oder bei Google Play. Das kommt noch, dafür brauchen wir aber etwas Zeit. Der Name, das Aussehen und vieles mehr werden sich bis dahin noch ändern.';
const FEEDBACK_URL = 'https://forms.gle/HeTnQhSaZzicXeai7';
const betaNote = () => `<p class="beta"><b>Test-Version</b>${BETA_TEXT}</p>`;
// Feedback-Knopf: öffnet das Formular (Google Forms) in einem neuen Fenster
const feedbackBtn = (cls = 'btn') =>
  `<a class="${cls}" href="${FEEDBACK_URL}" target="_blank" rel="noopener">${ic('mail')}Feedback geben</a>`;
const feedbackCard = () =>
  `<section class="card" id="feedback-card"><h2>Feedback geben</h2><p class="note" style="margin:4px 0 12px">Was gefällt euch? Was nervt? Was fehlt? Jede Rückmeldung hilft, WirHaus besser zu machen – dauert nur 2 Minuten.</p>${feedbackBtn('btn fbk')}<p class="note" style="margin:14px 0 8px">Probleme? Hier melden – mit den Angaben, die wir zur Hilfe brauchen.</p><button class="btn sec2" data-act="problem">${ic('alert')}Problem melden</button></section>`;
const lsGet = k => {
  try {
    return localStorage.getItem(k);
  } catch (e) {
    return null;
  }
};
const lsSet = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch (e) {}
};
const UA = navigator.userAgent;
const IN_APP_BROWSER = /FBAN|FBAV|Instagram|WhatsApp|Line\//.test(UA);
const IS_ANDROID = /Android/.test(UA);
const SHARE_SVG =
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11v9h12v-9"/></svg>';

// Startseite: „WirHaus aufs Handy holen“ – nur online, nicht installiert, nicht gerade weggeklickt
function installBanner() {
  if (TEST || !IS_ONLINE_SITE || IS_STANDALONE()) return '';
  if (Date.now() - (+lsGet('wirhaus-install-later') || 0) < 5 * 864e5) return '';
  return `<section class="card instb"><span class="ti">${ic('phone')}</span><span class="tmain"><span class="t">WirHaus aufs Handy holen</span><span class="m">Wie eine echte App, mit eigenem Symbol. Dauert 30 Sekunden.</span></span>
  <div class="acts"><button class="btn small" data-act="install-help">So geht’s</button><button class="btn small sec2" data-act="install-later">Später</button></div></section>`;
}

// Startseite: einmalige Hilfe für alle, die neu dazukommen (z. B. per Einladungscode ohne Einrichtung)
function helpHint() {
  if (TEST || lsGet('wirhaus-help-seen')) return '';
  return `<button class="hint" data-act="help-start">${ic('star')}<span>Neu hier? <b>In 1 Minute erklärt</b> – kurze Tour</span>${ic('right')}</button>`;
}

function installSheet() {
  const step = (n, t) => `<li><span class="stepn">${n}</span><span>${t}</span></li>`;
  let body;
  if (IS_STANDALONE()) body = '<p>✓ WirHaus ist auf diesem Gerät schon installiert.</p>';
  else if (IN_APP_BROWSER)
    body = `<p style="margin-top:0">Du bist gerade im Mini-Browser von WhatsApp, Instagram oder Facebook. Dort geht Installieren nicht.</p><ol class="bigsteps">${step(1, 'Oben rechts auf <b>⋯</b> oder <b>⋮</b> tippen')}${step(2, '<b>„Im Browser öffnen“</b> wählen')}${step(3, 'Dort noch einmal „So geht’s“ antippen')}</ol>`;
  else if (INSTALL_EVT)
    body = `<p style="margin-top:0">Ein Tipp genügt:</p><button class="btn big" data-act="install">${ic('plus')}Jetzt installieren</button><p class="note">Danach findest du WirHaus bei deinen Apps.</p>`;
  else if (IS_IOS)
    body = `<ol class="bigsteps">${step(1, `Auf <b>Teilen</b> tippen <span class="shareic">${SHARE_SVG}</span><br><small>${/CriOS|FxiOS|EdgiOS/.test(UA) ? 'In Chrome oben rechts in der Adressleiste' : 'Unten in der Safari-Leiste, am iPad oben rechts'}</small>`)}${step(2, 'Etwas nach unten wischen und <b>„Zum Home-Bildschirm“</b> wählen')}${step(3, 'Oben rechts <b>„Hinzufügen“</b> – fertig')}</ol>`;
  else if (IS_ANDROID)
    body = `<ol class="bigsteps">${step(1, 'Oben rechts auf das Menü <b>⋮</b> tippen')}${step(2, '<b>„App installieren“</b> oder <b>„Zum Startbildschirm hinzufügen“</b> wählen')}${step(3, 'Mit <b>„Installieren“</b> bestätigen – fertig')}</ol>`;
  else
    body = `<ol class="bigsteps">${step(1, 'In Chrome oder Edge rechts in der Adressleiste auf <b>Installieren</b> klicken')}${step(2, 'Oder Menü <b>⋮</b> bzw. <b>…</b> → <b>„App installieren“</b>')}${step(3, 'Bestätigen – fertig')}</ol><p class="note">Fürs Handy: QR-Code öffnen und mit der Handy-Kamera scannen.</p>`;
  openSheet(
    'WirHaus aufs Handy holen',
    `${body}<div class="acts stack" style="margin-top:14px"><button class="btn sec2" data-act="open-download">${ic('phone')}QR-Code für andere Handys</button></div>`
  );
}

Object.assign(A, {
  'install-help': () => installSheet(),
  'install-later': () => {
    lsSet('wirhaus-install-later', String(Date.now()));
    render();
    toast('Okay – du findest es auch unter Einstellungen → App & Updates');
  },
  'help-start': () => {
    lsSet('wirhaus-help-seen', '1');
    obStart(7);
    render();
  }
});
