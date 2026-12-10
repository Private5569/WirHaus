// WirHaus · Zurück-Taste (Android, Browser, Wischgeste)
// Vorher hat Zurück WirHaus von jeder Seite aus sofort verlassen – auch mit offenem Fenster.
// Jetzt wie bei guten Apps:
//   1. Ist ein Fenster offen, schließt Zurück das Fenster.
//   2. Ist man auf einer anderen Seite, führt Zurück zur Startseite.
//   3. Erst auf der Startseite verlässt Zurück die App.
//
// So funktioniert es: Hinter der Startseite liegt höchstens EIN zusätzlicher Eintrag im Verlauf
// (erkennbar an history.state.wh). Seitenwechsel ersetzen nur diesen Eintrag (go() in 08),
// der Verlauf wächst also nicht. Zurück nimmt den Eintrag weg; dieser Code entscheidet dann, was passiert.
// Im Selbsttest und eingebettet bleibt alles wie bisher.
//
// Inhalt:
//   1. Eintrag setzen
//   2. Fenster per Knopf geschlossen
//   3. Zurück gedrückt

// ============================================================
// 1. Eintrag setzen (von go() und openSheet() in 08 aufgerufen)
// ============================================================
const BACK = { skip: 0, closing: false };
// eingebettet nur für die Prüfseite tests/zurueck.html (?zurueck=1)
const backActive = () => !TEST && (!IN_FRAME || /[?&]zurueck=1/.test(location.search));
const backGuarded = () => !!(history.state && history.state.wh);
function backPush() {
  if (!backActive() || backGuarded()) return;
  try {
    history.pushState({ wh: 1 }, '', location.hash);
  } catch (e) {
    // Verlauf nicht änderbar: Zurück verhält sich dann wie früher
  }
}

// ============================================================
// 2. Fenster per Knopf geschlossen (von closeSheet() in 08 aufgerufen)
// ============================================================
// Auf der Startseite gehörte der Eintrag nur dem Fenster: still wieder wegnehmen,
// sonst bräuchte es danach zweimal Zurück zum Verlassen.
function backAfterClose() {
  if (!backActive() || BACK.closing || ROUTE !== 'start' || !backGuarded()) return;
  BACK.skip++;
  history.back();
}

// ============================================================
// 3. Zurück gedrückt
// ============================================================
window.addEventListener('popstate', () => {
  if (!backActive()) return;
  if (BACK.skip) {
    // selbst ausgelöst (Abschnitt 2); ging inzwischen ein neues Fenster auf, braucht es wieder einen Eintrag
    BACK.skip--;
    if (!ovl.hidden || ROUTE !== 'start') backPush();
    return;
  }
  if (!ovl.hidden) {
    BACK.closing = true;
    try {
      closeSheet();
    } finally {
      BACK.closing = false;
    }
    if (ROUTE !== 'start') backPush(); // die Seite bleibt offen, also bleibt auch ihr Eintrag
    return;
  }
  if (ROUTE !== 'start') go('start');
  // auf der Startseite: nichts tun, der Browser verlässt WirHaus
});
