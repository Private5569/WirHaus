// WirHaus · Start
// Startet die App: laden, anzeigen, Einrichtung, Abgleich.
// Dazu ein Sicherheitsnetz: unerwartete Fehler freundlich melden, und falls der Start scheitert, die Daten retten können.

// --- Sicherheitsnetz ---
const ERRS = []; // die letzten Fehler (nur im Speicher, für den Selbsttest und zur Fehlersuche)
let ERRTOAST = 0;
function softError(msg, quiet) {
  ERRS.push({ at: new Date().toISOString(), msg: String(msg || '').slice(0, 300), v: APP_VERSION, r: ROUTE });
  if (ERRS.length > 20) ERRS.shift();
  if (TEST || quiet || Date.now() - ERRTOAST < 8000) return;
  ERRTOAST = Date.now();
  try {
    toast('Hoppla – das hat gerade nicht geklappt. Eure Daten sind sicher.');
  } catch (e) {
    // Hinweis-Leiste noch nicht da (Fehler beim Start): Fehler steht trotzdem in ERRS
  }
}
// Nur Fehler aus WirHaus selbst melden (nicht aus Browser-Erweiterungen)
window.addEventListener('error', e => {
  if (e.filename && !/\/js\/\d\d-[\w-]+\.js/.test(e.filename)) return;
  softError(e.message);
});
window.addEventListener('unhandledrejection', e =>
  softError((e.reason && e.reason.message) || e.reason, true)
);

// Start gescheitert (z. B. beschädigte Daten): Rettungs-Bildschirm mit Sicherung zum Herunterladen
function rescueData() {
  let raw = '';
  try {
    raw = localStorage.getItem(KEY) || '';
    const s = JSON.parse(raw),
      h = s.households[s.current] || s.households.own;
    return JSON.stringify(
      {
        app: 'WirHaus',
        version: APP_VERSION,
        saved: new Date().toISOString(),
        name: h.name,
        data: h,
        rescue: true
      },
      null,
      1
    );
  } catch (e) {
    return raw;
  }
}
function rescue(err) {
  softError(err && err.message, true);
  try {
    $('#ob').hidden = true;
    ovl.hidden = true;
  } catch (e) {
    // Teile der Seite fehlen beim Fehlstart: Rettungs-Bildschirm kommt trotzdem
  }
  const v = $('#view');
  if (!v) return;
  v.innerHTML = `<section class="card" id="rescue" style="max-width:520px;margin:32px auto;text-align:center">
  <h1 style="margin-top:0">WirHaus konnte nicht richtig starten</h1>
  <p>Eure Daten sind noch auf diesem Gerät. Ladet zur Sicherheit eine Kopie herunter und versucht es dann noch einmal.</p>
  <div class="acts stack" style="margin-top:14px"><button class="btn" id="rescue-dl">${ic('save')}Sicherung herunterladen</button><button class="btn sec2" id="rescue-reload">${ic('repeat')}Neu laden</button></div>
  <p class="note" style="margin-top:14px">Die Sicherung lässt sich später unter Einstellungen → Datenschutz & Daten wieder einspielen. Bitte meldet den Fehler über den Feedback-Knopf.</p>
  <p class="note" style="font-size:13px">Fehler: ${esc((err && err.message) || String(err))} · Version ${APP_VERSION}</p>
  ${typeof feedbackBtn === 'function' ? feedbackBtn('btn sec2') : ''}</section>`;
  $('#rescue-dl').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rescueData()], { type: 'application/json' }));
    a.download = 'WirHaus-Sicherung-' + TODAY() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  $('#rescue-reload').onclick = () => location.reload();
}

let FRESH = false,
  DAY = TODAY();
const h0 = (location.hash || '').slice(1);
try {
  FRESH = load();
  // Auf der echten Website gibt es keine Testhaushalte zum Umschalten (07: SHOW_TESTER).
  // Wer früher einen geöffnet hatte, landet wieder im eigenen Haushalt. Gelöscht wird dabei nichts.
  if (!SHOW_TESTER && STORE.current !== 'own' && STORE.households.own) {
    STORE.current = 'own';
    S = STORE.households.own;
  }
  autoRepeatShop();
  pruneDone();
  if (h0 === 'selbsttest') {
    runSelfTest();
    ROUTE = 'test';
  } else if (h0 && (P[h0] || h0.startsWith('c-')) && h0 !== 'test') ROUTE = h0;
  render();
  save();
  tmDaily(); // Zeitmaschine: einmal am Tag automatisch sichern (25-zeitmaschine.js)
} catch (e) {
  rescue(e);
  throw e;
}
// Neuer Tag, App blieb offen (z. B. über Nacht): neu anzeigen, damit „Heute“ stimmt, und Regelmäßiges auf die Einkaufsliste.
function dayCheck() {
  const t = TODAY();
  if (t === DAY || TEST) return;
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  DAY = t;
  autoRepeatShop();
  pruneDone();
  save();
  tmDaily();
  render();
}
setInterval(dayCheck, 60000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') dayCheck();
});
if (!FRESH || JOIN) obDone();
if (h0 === 'willkommen' || (FRESH && !obSeen() && !BROKEN && h0 !== 'selbsttest')) obStart(1);
// Speicherschutz (27-speicherschutz.js): Daten dauerhaft schützen; beschädigte Daten erklären statt still neu anfangen
storagePersist();
if (BROKEN) brokenSheet();
$('#ver-side').textContent =
  `WirHaus ${APP_VERSION} · Test-Version${IS_ONLINE_SITE ? '' : ' · Vorschau'}. Name und vieles mehr ändern sich noch.`;
if ((h0 === 'neu-aufgabe' || h0 === 'neu-einkauf') && $('#ob').hidden) {
  try {
    history.replaceState(null, '', location.pathname + location.search + '#start');
  } catch (e) {
    // Adresszeile nicht änderbar (z. B. eingebettet oder Datei-Vorschau): unwichtig
  }
  setTimeout(() => A.qadd({ dataset: { k: h0 === 'neu-einkauf' ? 'shop' : 'task' } }), 250);
}
// „Teilen mit WirHaus“ aus einer anderen App (Rezept, Liste, Termin …)
const SHARE_IN = sharedIn();
if (SHARE_IN && h0 !== 'selbsttest') {
  try {
    history.replaceState(null, '', location.pathname + (NS ? '?ns=' + NS : '') + '#start');
  } catch (e) {
    // Adresszeile nicht änderbar (z. B. eingebettet oder Datei-Vorschau): unwichtig
  }
  const ob = $('#ob');
  if (ob.hidden) setTimeout(() => sharedSheet(SHARE_IN), 200);
  else {
    // Erst einrichten, danach den geteilten Text anbieten
    const mo = new MutationObserver(() => {
      if (!ob.hidden) return;
      mo.disconnect();
      setTimeout(() => sharedSheet(SHARE_IN), 300);
    });
    mo.observe(ob, { attributes: true, attributeFilter: ['hidden'] });
  }
}
if (ROUTE === 'laden') wakeFor('laden');
if (h0 !== 'selbsttest') {
  cloudStart();
  if (JOIN) {
    try {
      history.replaceState(null, '', location.pathname + (NS ? '?ns=' + NS : '') + location.hash);
    } catch (e) {
      // Adresszeile nicht änderbar (z. B. eingebettet oder Datei-Vorschau): unwichtig
    }
    if (!(cloudOn() && S.cloud.code === JOIN.toUpperCase().replace(/[^A-Z0-9]/g, ''))) joinSheet(JOIN);
  }
}
updatedToast();
startUpdateChecks();
