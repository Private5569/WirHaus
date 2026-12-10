// WirHaus · Updates, Installieren, Einstellungen
// Neue Versionen melden, App aufs Handy holen, die Einstellungsseite und die Ergebnisseite des Selbsttests.

/* ---------- Updates ----------
   Bei jeder neuen Version: APP_VERSION hier, "version" in version.json und CACHE in sw.js erhöhen. */
const APP_VERSION = '1.4.7';
let UPDATE = null,
  UPDATE_LATER = false;
const newer = (a, b) => {
  const x = String(a).split('.').map(Number),
    y = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  }
  return false;
};
function showUpdate() {
  const el = $('#upd');
  if (!el) return;
  if (!UPDATE || UPDATE_LATER) {
    el.hidden = true;
    return;
  }
  const neu = (UPDATE.neu || []).slice(0, 4);
  el.innerHTML = `<span class="ti" style="background:var(--bandInk);color:var(--band)">${ic('repeat')}</span><div class="ut"><b>Neue Version ${esc(UPDATE.version)} ist da</b>${neu.length ? `<span>Neu: ${neu.map(esc).join(' · ')}</span>` : ''}</div><div class="ua"><button class="btn small" data-act="do-update" style="background:var(--bandInk);color:var(--band)">Jetzt aktualisieren</button><button class="link" data-act="update-later" style="color:var(--bandInk)">Später</button></div>`;
  el.hidden = false;
}
async function checkUpdate(manual) {
  if (!IS_ONLINE_SITE) {
    if (manual) toast('In der Vorschau gibt es keine Updates. Online klappt das automatisch.');
    return;
  }
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    const v = await r.json();
    noticeSet(v && v.hinweis); // Hinweis bei Störungen (40-hilfe-und-stoerung.js)
    if (v && v.version && newer(v.version, APP_VERSION)) {
      UPDATE = v;
      if (manual) UPDATE_LATER = false;
      showUpdate();
    } else if (manual) toast(`Alles aktuell: Version ${APP_VERSION}`);
  } catch (e) {
    if (manual) toast('Keine Verbindung. Später nochmal versuchen.');
  }
}
async function doUpdate() {
  if (UPDATE && UPDATE.demo) {
    UPDATE = null;
    showUpdate();
    toast('So einfach: WirHaus lädt jetzt neu und ist aktuell.');
    return;
  }
  const el = $('#upd');
  if (el) el.innerHTML = '<div class="ut"><b>WirHaus wird aktualisiert …</b></div>';
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) await Promise.race([reg.update(), new Promise(r => setTimeout(r, 3000))]);
    }
  } catch (e) {
    // Update-Prüfung ist nur ein Versuch; neu geladen wird trotzdem
  }
  try {
    if (window.caches) {
      for (const k of await caches.keys()) await caches.delete(k);
    }
  } catch (e) {
    // alter Zwischenspeicher bleibt notfalls; der Service Worker ersetzt ihn beim nächsten Start
  }
  lsSet('wirhaus-updated-from', APP_VERSION);
  location.reload();
}
function startUpdateChecks() {
  if (!IS_ONLINE_SITE) return;
  setTimeout(() => checkUpdate(false), 2500);
  setInterval(() => checkUpdate(false), 30 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkUpdate(false);
  });
}
function updatedToast() {
  const from = lsGet('wirhaus-updated-from');
  if (from && from !== APP_VERSION) {
    lsDel('wirhaus-updated-from');
    setTimeout(() => toast(`WirHaus ist jetzt auf Version ${APP_VERSION} ✓`), 400);
  }
}

/* ---------- Installieren (PWA) ---------- */
let INSTALL_EVT = null;
const IS_IOS =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_STANDALONE = () => {
  try {
    return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  } catch (e) {
    return false;
  }
};
const IN_FRAME = (() => {
  try {
    return window.top !== window;
  } catch (e) {
    return true;
  }
})();
const IS_ONLINE_SITE = location.protocol === 'https:' && !IN_FRAME;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  INSTALL_EVT = e;
  if (ROUTE === 'einstellungen') render();
});
window.addEventListener('appinstalled', () => {
  INSTALL_EVT = null;
  toast('WirHaus wurde installiert');
  if (ROUTE === 'einstellungen') render();
});
if (IS_ONLINE_SITE && 'serviceWorker' in navigator) {
  try {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  } catch (e) {
    // ohne Service Worker läuft WirHaus normal, nur nicht offline
  }
}
function installHtml() {
  if (IS_STANDALONE())
    return `<p class="note">✓ WirHaus ist auf diesem Gerät installiert und startet über das eigene Symbol.</p>`;
  if (!IS_ONLINE_SITE)
    return `<p class="note">In dieser Vorschau geht das noch nicht. Sobald WirHaus eine eigene Internetadresse hat, steht hier der Knopf zum Installieren mit QR-Code.</p>`;
  const ios = `<ol class="steps"><li>Diese Seite in <b>Safari</b> öffnen</li><li>Unten auf <b>Teilen</b> tippen (Quadrat mit Pfeil nach oben)</li><li><b>„Zum Home-Bildschirm“</b> wählen → <b>Hinzufügen</b></li></ol>`;
  return `${INSTALL_EVT ? `<button class="btn" data-act="install">${ic('plus')}Jetzt installieren</button>` : ''}
  ${IS_IOS ? ios : INSTALL_EVT ? '' : `<p class="note">In Chrome oder Edge: Menü <b>⋮</b> → <b>„App installieren“</b> bzw. <b>„Zum Startbildschirm hinzufügen“</b>. Am PC geht es auch über das Installieren-Symbol rechts in der Adressleiste.</p>`}
  <div class="qa" style="margin-top:10px"><button class="btn" data-act="install-help">Schritt für Schritt erklärt</button><button class="btn sec2" data-act="open-download">Download-Seite mit QR-Code</button></div>
  <p class="note">QR-Code mit einem anderen Handy oder Tablet scannen, um WirHaus dort auch zu installieren.</p>`;
}

// Einstellungen: eine Spalte, klare Gruppen, oben Sprung-Knöpfe. Ganz oben: Test-Version + Feedback.
const SET_GROUPS = [
  ['set-hh', 'Haushalt'],
  ['set-zus', 'Gemeinsam'],
  ['set-ben', 'Benachrichtigungen'],
  ['set-fam', 'Familie'],
  ['set-ext', 'Extras'],
  ['set-look', 'Aussehen'],
  ['set-app', 'App & Daten'],
  ['set-help', 'Hilfe & Feedback']
];
// Wer kümmert sich um welchen Bereich von „Mein Zuhause“? Dorthin gehen die Erinnerungen (Garantie, Fristen, Wartung …).
function respCard() {
  const ks = Object.keys(COLL).filter(k => COLL[k].alert && (COLL[k].core || S.modules[k])),
    ad = active().filter(m => m.role !== 'Kind');
  if (!ks.length) return '';
  return `<section class="card" id="resp-card"><h2>Wer kümmert sich um was?</h2><p class="note" style="margin:4px 0 10px">Erinnerungen rund ums Haus bekommt nur, wer zuständig ist – z. B. Versicherungen Mama, Auto und Geräte Papa.</p>
  <div class="resp">${ks
    .map(
      k =>
        `<label class="fld resp-row"><span>${ic(COLL[k].icon)}${esc(COLL[k].title)}</span><select data-change="resp" data-k="${k}" aria-label="Zuständig für ${esc(COLL[k].title)}"><option value="">Alle Erwachsenen</option>${ad.map(m => `<option value="${esc(m.id)}" ${respOf(k) === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>`
    )
    .join('')}</div></section>`;
}
P.einstellungen = () => {
  const st = S.settings,
    sw = (icon, label, desc, checked, attr) =>
      `<label class="sw">${icon ? `<span class="ti" style="width:40px;height:40px">${ic(icon)}</span>` : ''}<span class="tmain" style="min-height:0"><span class="t">${label}</span>${desc ? `<span class="m">${desc}</span>` : ''}</span><input type="checkbox" ${attr} ${checked ? 'checked' : ''} aria-label="${esc(label)}"></label>`;
  const tests = [...Array(30)].map((_, i) => genHousehold(i, true));
  const g = (id, title, sub) =>
    `<h2 class="setg" id="${id}">${title}${sub ? `<small>${sub}</small>` : ''}</h2>`;
  return `<h1>Einstellungen</h1><p class="sub">Euer Haushalt, eure Leute und was WirHaus für euch macht.</p>
 ${isKid() ? `<p class="kidnote">Du bist als ${esc(mName(S.me))} angemeldet. Einstellungen ändern und löschen dürfen nur Erwachsene.</p>` : ''}
 <div class="one setlist">
 <section class="card betacard">${betaNote()}${feedbackBtn('btn fbk')}</section>
 <div class="chips sx setnav" role="navigation" aria-label="Bereiche">${SET_GROUPS.map(([id, l]) => `<button class="chip" data-act="set-jump" data-to="${id}">${l}</button>`).join('')}</div>

 ${g('set-hh', 'Haushalt')}
  <section class="card"><h2>Euer Haushalt</h2><form data-form="hh" style="display:grid;gap:10px;margin-top:12px"><label class="fld">Name<input id="hh-input" value="${esc(S.name)}" required></label><button class="btn small" type="submit" style="justify-self:start">Speichern</button></form>
   <label class="fld" style="margin-top:16px">Wer benutzt gerade WirHaus?<select id="me-select" data-change="me">${active()
     .map(
       m =>
         `<option value="${esc(m.id)}" ${m.id === S.me ? 'selected' : ''}>${esc(m.name)} (${esc(m.role)})</option>`
     )
     .join('')}</select></label></section>
  <section class="card"><div class="sec"><h2>Unsere Leute</h2><button class="link" data-act="new-member">+ Person</button></div><div class="rows">${S.members.map(m => `<div class="row">${av(m)}<button class="tmain" data-act="edit-member" data-id="${esc(m.id)}"><span class="t">${esc(m.name)}</span><span class="m">${esc(m.role)}${m.birthday ? ' · Geburtstag ' + fmtDate(m.birthday) : ''}${m.invited ? ' · Einladung offen' : ''}${m.awayFrom ? ' · unterwegs ' + fmtShort(m.awayFrom) + ' – ' + fmtShort(m.awayTo || m.awayFrom) : ''}</span></button></div>`).join('')}</div>
   <button class="btn small sec2" data-act="invite" style="margin-top:10px">${ic('mail')}Jemanden einladen</button></section>

 ${STORE.current === 'own' ? g('set-zus', 'Gemeinsam nutzen', 'Alle Handys sehen dasselbe') + syncCard() : `<span id="set-zus"></span>`}

 ${g('set-ben', 'Benachrichtigungen', 'Jede Person bekommt nur, was sie betrifft')}
  <section class="card" id="rem-card"><h2>Erinnerungen</h2>
   ${pushBlock()}
   ${sw('', 'Aufgaben', 'Überfällige und heute fällige – nur an die Person, die dran ist', st.remTasks, 'data-set="remTasks"')}
   ${sw('', 'Termine', 'Die nächsten 2 Tage – an alle, die dabei sind', st.remEvents, 'data-set="remEvents"')}
   ${sw('', 'Geburtstage', '2 Wochen vorher', st.remBirthdays, 'data-set="remBirthdays"')}
   ${sw('', 'Rund ums Haus', 'Garantie, Fristen, Wartung – an die zuständige Person', st.remHome, 'data-set="remHome"')}</section>
  ${respCard()}

 ${g('set-fam', 'Familie & Kinder')}
  ${familyCard(sw)}

 ${g('set-ext', 'Extras', 'Nur was ihr braucht')}
  <section class="card"><h2>Extras einschalten</h2><p class="note" style="margin:4px 0 6px">Eingeschaltetes erscheint unter „Mein Zuhause“.</p>
   ${MODS.map(k => sw(COLL[k].icon, COLL[k].title, COLL[k].desc, S.modules[k], `data-mod="${k}"`)).join('')}</section>

 ${g('set-look', 'Aussehen & Sprache', 'Gilt für dieses Gerät')}
  <section class="card" id="look-card"><h2>Darstellung</h2>
   <div class="seg" role="group" aria-label="Darstellung" style="margin-top:10px">${[
     ['auto', 'Automatisch'],
     ['light', 'Hell'],
     ['dark', 'Dunkel']
   ]
     .map(([v, l]) => `<button data-act="theme" data-v="${v}" aria-pressed="${THEME === v}">${l}</button>`)
     .join('')}</div>
   <p class="grp" style="margin:16px 0 0">Schriftgröße</p>${zoomSeg()}
   <p class="grp" style="margin:16px 0 6px">Startseite</p><button class="btn sec2" data-act="start-sheet">${ic('house')}Startseite gestalten</button>
   <label class="fld" style="margin-top:16px" data-notr>Sprache · Language · Dil<select data-change="lang">${LANGS.map(([k, l]) => `<option value="${k}" ${LANG === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
   <label class="fld" style="margin-top:16px">Feiertage im Kalender<select data-change="land">${LANDS.map(([k, l]) => `<option value="${k}" ${(st.land || '') === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label></section>

 ${g('set-app', 'App & Daten')}
  <section class="card" id="install-card"><h2>App & Updates</h2>${installHtml()}
   <div class="sec upd-row"><span><span class="t">Version ${APP_VERSION} · Test-Version</span><span class="m">${IS_ONLINE_SITE ? 'Neue Versionen werden automatisch gemeldet.' : 'In der Vorschau kannst du dir den Hinweis ansehen.'}</span></span><button class="btn small sec2" data-act="${IS_ONLINE_SITE ? 'check-update' : 'demo-update'}">${ic('repeat')}${IS_ONLINE_SITE ? 'Nach Updates suchen' : 'Update-Hinweis zeigen'}</button></div></section>
  ${STORE.current === 'own' ? tmCard() + backupCard() : ''}
  ${storageCard()}

 ${g('set-help', 'Hilfe & Feedback')}
  ${feedbackCard()}
  ${empfehlenKarte()}
  ${learnCard()}

 <details class="more"><summary>Für Tester: Testhaushalte und Selbsttest</summary>
  <section class="card"><p class="note" style="margin-top:0">30 erfundene Testhaushalte: 24 Familien mit Kindern, 6 Paare ohne Kinder. Euer eigener Haushalt bleibt erhalten.</p>
   <div class="qa"><label class="fld" style="flex:1 1 260px">Haushalt anzeigen<select id="hh-select" data-change="household"><option value="own" ${STORE.current === 'own' ? 'selected' : ''}>Eigener Haushalt: ${esc(STORE.households.own.name)}</option>${tests.map((h, i) => `<option value="test-${i}" ${STORE.current === 'test-' + i ? 'selected' : ''}>Test ${i + 1}: ${esc(h.name)} · ${h.type === 'familie' ? h.members.filter(m => m.role === 'Kind').length + ' Kind' + (h.members.filter(m => m.role === 'Kind').length > 1 ? 'er' : '') : 'Paar'} · Tester: ${esc(h.testerLabel)}</option>`).join('')}</select></label></div>
   <div class="qa" style="margin-top:10px"><button class="btn" data-act="run-test">${ic('flask')}Selbsttest starten</button><button class="btn sec2" data-act="reset">Eigenen Haushalt zurücksetzen</button></div></section>
 </details>
 </div>`;
};

P.test = () => {
  const R = LASTTEST;
  if (!R) return P.einstellungen();
  const tot = R.rows.reduce((a, r) => a + r.checks.length, 0),
    ok = R.rows.reduce((a, r) => a + r.checks.filter(c => c[1]).length, 0);
  return `<button class="link" data-nav="einstellungen" style="display:inline-flex;align-items:center;gap:4px;padding:0">${ic('left')}Einstellungen</button>
 <h1 id="test-title">${ok === tot ? 'Alle Prüfungen bestanden' : `${tot - ok} von ${tot} Prüfungen fehlgeschlagen`}</h1>
 <p class="sub">Selbsttest mit ${R.rows.length} Testhaushalten: ${R.fam} Familien mit Kindern, ${R.pairs} Paare ohne Kinder. Testende Person ist in ${R.fathers} Haushalten ein Vater (${Math.round((R.fathers / R.rows.length) * 100)} %). Dauer ${R.ms} ms.</p>
 <div class="dash" style="margin-bottom:16px"><section class="card"><b style="font-size:30px">${ok}/${tot}</b><p class="m">Prüfungen bestanden</p></section><section class="card"><b style="font-size:30px">${R.members}</b><p class="m">Personen in den Testhaushalten, davon ${R.kids} Kinder</p></section><section class="card"><b style="font-size:30px">${R.fathers}</b><p class="m">Väter als Testende (Ziel: mind. ${Math.ceil(R.rows.length / 3)})</p></section></div>
 <div class="card scroll" id="test-table"><table><thead><tr><th>#</th><th>Haushalt</th><th>Typ</th><th>Testende Person</th><th>Ergebnis</th><th>Fehlgeschlagen</th></tr></thead><tbody>${R.rows
   .map(
     (r, i) =>
       `<tr><td>${i + 1}</td><td>${esc(r.name)}</td><td>${r.type === 'familie' ? `Familie, ${r.kids} Kind${r.kids > 1 ? 'er' : ''}` : 'Paar ohne Kinder'}</td><td>${esc(r.tester)}</td><td class="n"><span class="pill ${r.checks.every(c => c[1]) ? 'ok' : 'p-hoch'}">${r.checks.filter(c => c[1]).length}/${r.checks.length}</span></td><td>${
         esc(
           r.checks
             .filter(c => !c[1])
             .map(c => c[0])
             .join(', ')
         ) || '–'
       }</td></tr>`
   )
   .join('')}</tbody></table></div>
 <details class="card" style="margin-top:14px"><summary style="font-weight:800;cursor:pointer">Was geprüft wird</summary><ul class="note">${R.rows[0].checks.map(c => `<li>${esc(c[0])}</li>`).join('')}</ul></details>`;
};
