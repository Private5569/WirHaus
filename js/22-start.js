// WirHaus · Start
// Startet die App: laden, anzeigen, Einrichtung, Abgleich.

const FRESH = load();
autoRepeatShop();
pruneDone();
// Neuer Tag, App blieb offen (z. B. über Nacht): neu anzeigen, damit „Heute“ stimmt, und Regelmäßiges auf die Einkaufsliste.
let DAY = TODAY();
function dayCheck() {
  const t = TODAY();
  if (t === DAY || TEST) return;
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  DAY = t;
  autoRepeatShop();
  pruneDone();
  save();
  render();
}
setInterval(dayCheck, 60000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') dayCheck();
});
const h0 = (location.hash || '').slice(1);
if (h0 === 'selbsttest') {
  runSelfTest();
  ROUTE = 'test';
} else if (h0 && (P[h0] || h0.startsWith('c-')) && h0 !== 'test') ROUTE = h0;
render();
save();
if (!FRESH || JOIN) obDone();
if (h0 === 'willkommen' || (FRESH && !obSeen() && h0 !== 'selbsttest')) obStart(1);
$('#ver-side').textContent = `WirHaus ${APP_VERSION} · Test-Version${IS_ONLINE_SITE ? '' : ' · Vorschau'}. Name und vieles mehr ändern sich noch.`;
if ((h0 === 'neu-aufgabe' || h0 === 'neu-einkauf') && $('#ob').hidden) {
  try {
    history.replaceState(null, '', location.pathname + location.search + '#start');
  } catch (e) {}
  setTimeout(() => A.qadd({ dataset: { k: h0 === 'neu-einkauf' ? 'shop' : 'task' } }), 250);
}
if (ROUTE === 'laden') wakeFor('laden');
if (h0 !== 'selbsttest') {
  cloudStart();
  if (JOIN) {
    try {
      history.replaceState(null, '', location.pathname + (NS ? '?ns=' + NS : '') + location.hash);
    } catch (e) {}
    if (!(cloudOn() && S.cloud.code === JOIN.toUpperCase().replace(/[^A-Z0-9]/g, ''))) joinSheet(JOIN);
  }
}
updatedToast();
startUpdateChecks();
