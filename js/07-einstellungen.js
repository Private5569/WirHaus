// WirHaus · Updates, Installieren, Einstellungen
// Neue Versionen melden, App aufs Handy holen, die Einstellungsseite und die Ergebnisseite des Selbsttests.

/* ---------- Updates ----------
   Bei jeder neuen Version: APP_VERSION hier, "version" in version.json und CACHE in sw.js erhöhen. */
const APP_VERSION = '1.5.2';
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
      // nur WirHaus-eigene Speicher – andere Projekte unter derselben Adresse (github.io) bleiben unberührt
      for (const k of await caches.keys()) if (/^wirhaus-/.test(k)) await caches.delete(k);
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
// Testhaushalte, Selbsttest und „Zurücksetzen“ nur für Tester: im Testmodus (?ns=…) oder in der lokalen Vorschau.
// Familien auf der echten Website sehen das nicht – so landen weder Testdaten noch ein Zurücksetzen aus Versehen bei ihnen.
const SHOW_TESTER = !!NS || !IS_ONLINE_SITE;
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

/* ---------- Einstellungen ----------
   Eine kurze Übersicht: 10 Bereiche zum Aufklappen, jeder mit einer Zeile, wie es gerade steht.
   Reihenfolge: ich → unser Haushalt → was die App tut → wie sie aussieht → Daten → Hilfe → über die App.
   Konto, E-Mail und Passwort gibt es (noch) nicht – deshalb auch keine solchen Schalter. */
const SET_GROUPS = [
  ['set-me', 'Mein Profil'],
  ['set-hh', 'Haushalt & Mitglieder'],
  ['set-zus', 'Gemeinsam nutzen'],
  ['set-ben', 'Benachrichtigungen'],
  ['set-fam', 'Familie & Kinder'],
  ['set-ext', 'Extras'],
  ['set-look', 'Aussehen & Sprache'],
  ['set-priv', 'Datenschutz & Daten'],
  ['set-help', 'Hilfe & Feedback'],
  ['set-about', 'Über WirHaus']
];
// Zusätzliche Suchwörter je Bereich (was man sucht, steht nicht immer wörtlich da)
const SET_KEYS = {
  'set-me': 'ich profil name farbe rolle geburtstag konto person',
  'set-hh': 'haushalt name mitglieder personen leute einladen familie rolle',
  'set-zus': 'teilen code abgleich sync geräte handys partner online trennen löschen',
  'set-ben': 'erinnerung erinnerungen push mitteilung glocke zuständig',
  'set-fam': 'kinder kind sterne belohnung pin eltern',
  'set-ext': 'extras funktionen module budget haustiere putzplan',
  'set-look':
    'dunkel hell nacht modus design farbe schrift größe zoom sprache english türkçe feiertage bundesland startseite',
  'set-priv':
    'datenschutz sicherung backup export datei speicher zeitmaschine wiederherstellen daten löschen',
  'set-help': 'hilfe feedback problem fehler melden kontakt anleitung weiterempfehlen',
  'set-about': 'version update aktualisieren installieren app info über datenschutzerklärung infoseite'
};
// Suche in den Einstellungen: filtert die Bereiche schon beim Tippen und klappt Treffer auf
let SET_Q = '';
const setNorm = s =>
  String(s || '')
    .toLowerCase()
    .replace(/&amp;/g, '&')
    .replace(/&[a-z#0-9]+;/g, ' ')
    .replace(/\s+/g, ' ');
const setHit = (text, q) =>
  setNorm(q)
    .trim()
    .split(' ')
    .every(w => setNorm(text).includes(w));
function setFilter() {
  const q = SET_Q.trim();
  view.querySelectorAll('details.setgrp').forEach(d => {
    const hit = !q || setHit(d.textContent + ' ' + (SET_KEYS[d.id] || ''), q);
    d.hidden = !hit;
    if (q) d.open = hit;
    else d.open = SET_OPEN.has(d.id);
  });
  const none = view.querySelector('#set-none');
  if (none) none.hidden = !q; // ob es Treffer gibt, entscheidet das CSS (:has), auch nach dem Neuzeichnen
}
document.addEventListener('input', e => {
  if (e.target.id !== 'set-q') return;
  SET_Q = e.target.value;
  setFilter();
});
// Aufgeklappte Bereiche merken, solange die App offen ist (beim Neuzeichnen und beim Zurückkommen bleiben sie offen)
const SET_OPEN = new Set();
document.addEventListener(
  'toggle',
  e => {
    const d = e.target;
    if (!d.classList || !d.classList.contains('setgrp')) return;
    if (SET_Q.trim()) return; // beim Suchen klappt die Suche auf und zu, nicht der Mensch
    if (d.open) SET_OPEN.add(d.id);
    else SET_OPEN.delete(d.id);
  },
  true // „toggle“ steigt nicht auf, deshalb in der Einfang-Phase hören
);
// Zu einer Karte in den Einstellungen springen (Glocke, Erste Schritte, Zuständigkeiten …):
// Seite öffnen, den Bereich mit der Karte aufklappen, hinscrollen.
function settingsShow(id) {
  if (SET_Q) {
    SET_Q = ''; // ein Sprung soll nie in einem leer gefilterten Bereich landen
    const q = document.getElementById('set-q');
    if (q) q.value = '';
    if (ROUTE === 'einstellungen') setFilter();
  }
  if (ROUTE !== 'einstellungen') go('einstellungen');
  const el = document.getElementById(id);
  if (!el) return;
  const grp = el.closest('.setgrp');
  if (grp && !grp.open) {
    grp.open = true;
    SET_OPEN.add(grp.id);
  }
  const calm = TEST || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (el.scrollIntoView) el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
}
// Ein Bereich: Kopfzeile (Symbol, Titel, Stand) und darunter die Karten.
// icon ist ein Symbolname oder fertiges HTML (z. B. das eigene Profilbild).
// Beim Suchen werden Bereiche ohne Treffer gleich beim Zeichnen ausgeblendet (sonst blitzen sie kurz auf).
function setGroup(id, icon, title, status, body) {
  const q = SET_Q.trim(),
    hit =
      !q || setHit(`${title} ${status.join(' ')} ${body.replace(/<[^>]+>/g, ' ')} ${SET_KEYS[id] || ''}`, q),
    open = q ? hit : SET_OPEN.has(id);
  return `<details class="setgrp" id="${id}"${open ? ' open' : ''}${hit ? '' : ' hidden'}><summary>${icon[0] === '<' ? icon : `<span class="ti">${ic(icon)}</span>`}<span class="tmain"><span class="t">${title}</span><span class="m">${status
    .filter(Boolean)
    .map(s => `<span>${s}</span>`)
    .join(
      ' · '
    )}</span></span>${ic('right', 'i chev')}</summary><div class="setbody">${body}</div></details>`;
}
// Stand je Bereich – nur aus vorhandenen Daten, nichts wird gezählt oder gesendet
const REM_KEYS = ['remTasks', 'remEvents', 'remBirthdays', 'remHome'];
const THEME_NAMES = { auto: 'Automatisch', light: 'Hell', dark: 'Dunkel' };
function settingsStatus() {
  const st = S.settings,
    n = active().length,
    me = member(S.me);
  return {
    me: me ? [esc(me.name), esc(me.role)] : ['Noch nicht gewählt'],
    hh: [esc(S.name), n === 1 ? '1 Person' : `${n} Personen`],
    zus: [cloudOn() ? 'Geteilt' : 'Nur auf diesem Gerät'],
    ben: [`${REM_KEYS.filter(k => st[k]).length} von ${REM_KEYS.length} an`],
    fam: [starsOn() ? 'Sterne an' : 'Sterne aus', st.pin ? 'Eltern-PIN gesetzt' : 'ohne Eltern-PIN'],
    ext: [`${MODS.filter(k => S.modules[k]).length} von ${MODS.length} eingeschaltet`],
    look: [THEME_NAMES[THEME] || THEME_NAMES.auto, esc((LANGS.find(l => l[0] === LANG) || LANGS[0])[1])],
    priv: [cloudOn() ? 'Kopie in Frankfurt (EU)' : 'Alles auf diesem Gerät', 'Sicherung'],
    help: ['Feedback, Problem melden'],
    about: [`Version ${APP_VERSION}`, IS_STANDALONE() ? 'installiert' : 'Updates']
  };
}
// Liste der 30 Testhaushalte für Tester: einmal berechnen (vorher bei jedem Öffnen der Einstellungen neu erzeugt)
let TEST_HH_LABELS = null;
function testHouseholdLabels() {
  if (!TEST_HH_LABELS)
    TEST_HH_LABELS = [...Array(30)].map((_, i) => {
      const h = genHousehold(i, true),
        kids = h.members.filter(m => m.role === 'Kind').length;
      return `${h.name} · ${h.type === 'familie' ? kids + ' Kind' + (kids > 1 ? 'er' : '') : 'Paar'} · Tester: ${h.testerLabel}`;
    });
  return TEST_HH_LABELS;
}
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
  const s = settingsStatus();
  const me = member(S.me);
  return `<h1>Einstellungen</h1><p class="sub">Tippt auf einen Bereich, um ihn zu öffnen.</p>
 ${isKid() ? `<p class="kidnote">Du bist als ${esc(mName(S.me))} angemeldet. Einstellungen ändern und löschen dürfen nur Erwachsene.</p>` : ''}
 <div class="one setlist">
 <p class="beta betaline"><b>Test-Version</b>Name, Aussehen und vieles mehr ändern sich noch. ${feedbackBtn('link fbl')}</p>
 <label class="set-search">${ic('search')}<input id="set-q" type="search" placeholder="Einstellung suchen …" value="${esc(SET_Q)}" autocomplete="off" aria-label="Einstellung suchen"></label>
 <p class="note set-none" id="set-none"${SET_Q.trim() ? '' : ' hidden'}>Nichts gefunden. Probiert ein anderes Wort, z. B. „Sprache“ oder „Sicherung“.</p>

 ${setGroup(
   'set-me',
   me ? `<span class="set-av">${av(me)}</span>` : 'users',
   'Mein Profil',
   s.me,
   `<p class="note setnote">Ohne Konto: Ihr braucht weder E-Mail-Adresse noch Passwort.</p>
   <section class="card" id="me-card"><label class="fld">Wer benutzt gerade WirHaus?<select id="me-select" data-change="me">${active()
     .map(
       m =>
         `<option value="${esc(m.id)}" ${m.id === S.me ? 'selected' : ''}>${esc(m.name)} (${esc(m.role)})</option>`
     )
     .join('')}</select></label>
   ${me ? `<button class="btn small sec2" data-act="edit-member" data-id="${esc(me.id)}" style="margin-top:12px">${ic('gear')}Profil bearbeiten</button>` : ''}</section>`
 )}

 ${setGroup(
   'set-hh',
   'house',
   'Haushalt & Mitglieder',
   s.hh,
   `<section class="card"><h2>Euer Haushalt</h2><form data-form="hh" style="display:grid;gap:10px;margin-top:12px"><label class="fld">Name<input id="hh-input" value="${esc(S.name)}" required></label><button class="btn small" type="submit" style="justify-self:start">Speichern</button></form></section>
  <section class="card"><div class="sec"><h2>Unsere Leute</h2><button class="link" data-act="new-member">+ Person</button></div><div class="rows">${S.members.map(m => `<div class="row">${av(m)}<button class="tmain" data-act="edit-member" data-id="${esc(m.id)}"><span class="t">${esc(m.name)}</span><span class="m">${esc(m.role)}${m.birthday ? ' · Geburtstag ' + fmtDate(m.birthday) : ''}${m.invited ? ' · Einladung offen' : ''}${m.awayFrom ? ' · unterwegs ' + fmtShort(m.awayFrom) + ' – ' + fmtShort(m.awayTo || m.awayFrom) : ''}</span></button></div>`).join('')}</div>
   <button class="btn small sec2" data-act="invite" style="margin-top:10px">${ic('mail')}Jemanden einladen</button></section>`
 )}

 ${
   STORE.current === 'own'
     ? setGroup(
         'set-zus',
         'users',
         'Gemeinsam nutzen',
         s.zus,
         `<p class="note setnote">Alle Handys sehen dasselbe.</p>${syncCard()}`
       )
     : `<span id="set-zus"></span>`
 }

 ${setGroup(
   'set-ben',
   'bell',
   'Benachrichtigungen',
   s.ben,
   `<p class="note setnote">Jede Person bekommt nur, was sie betrifft.</p>
  <section class="card" id="rem-card"><h2>Erinnerungen</h2>
   ${pushBlock()}
   ${sw('', 'Aufgaben', 'Überfällige und heute fällige – nur an die Person, die dran ist', st.remTasks, 'data-set="remTasks"')}
   ${sw('', 'Termine', 'Die nächsten 2 Tage – an alle, die dabei sind', st.remEvents, 'data-set="remEvents"')}
   ${sw('', 'Geburtstage', '2 Wochen vorher', st.remBirthdays, 'data-set="remBirthdays"')}
   ${sw('', 'Rund ums Haus', 'Garantie, Fristen, Wartung – an die zuständige Person', st.remHome, 'data-set="remHome"')}</section>
  ${respCard()}`
 )}

 ${setGroup('set-fam', 'child', 'Familie & Kinder', s.fam, familyCard(sw))}

 ${setGroup(
   'set-ext',
   'plus',
   'Extras',
   s.ext,
   `<section class="card"><h2>Extras einschalten</h2><p class="note" style="margin:4px 0 6px">Nur was ihr braucht. Eingeschaltetes erscheint unter „Mein Zuhause“.</p>
   ${MODS.map(k => sw(COLL[k].icon, COLL[k].title, COLL[k].desc, S.modules[k], `data-mod="${k}"`)).join('')}</section>`
 )}

 ${setGroup(
   'set-look',
   'device',
   'Aussehen & Sprache',
   s.look,
   `<p class="note setnote">Gilt nur für dieses Gerät.</p>
  <section class="card" id="look-card"><h2>Darstellung</h2>
   <div class="seg" role="group" aria-label="Darstellung" style="margin-top:10px">${Object.entries(
     THEME_NAMES
   )
     .map(([v, l]) => `<button data-act="theme" data-v="${v}" aria-pressed="${THEME === v}">${l}</button>`)
     .join('')}</div>
   <p class="grp" style="margin:16px 0 0">Schriftgröße</p>${zoomSeg()}
   <p class="grp" style="margin:16px 0 6px">Startseite</p><button class="btn sec2" data-act="start-sheet">${ic('house')}Startseite gestalten</button>
   <label class="fld" style="margin-top:16px" data-notr>Sprache · Language · Dil<select data-change="lang">${LANGS.map(([k, l]) => `<option value="${k}" ${LANG === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
   <label class="fld" style="margin-top:16px">Feiertage im Kalender<select data-change="land">${LANDS.map(([k, l]) => `<option value="${k}" ${(st.land || '') === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label></section>`
 )}

 ${setGroup(
   'set-priv',
   'shield',
   'Datenschutz & Daten',
   s.priv,
   `${STORE.current === 'own' ? backupCard() + tmCard() : ''}
  ${storageCard()}`
 )}

 ${setGroup('set-help', 'mail', 'Hilfe & Feedback', s.help, feedbackCard() + learnCard() + empfehlenKarte())}

 ${setGroup(
   'set-about',
   'home',
   'Über WirHaus',
   s.about,
   `<section class="card" id="install-card"><h2>App & Updates</h2>${installHtml()}
   <div class="sec upd-row"><span><span class="t">Version ${APP_VERSION} · Test-Version</span><span class="m">${IS_ONLINE_SITE ? 'Neue Versionen werden automatisch gemeldet.' : 'In der Vorschau kannst du dir den Hinweis ansehen.'}</span></span><button class="btn small sec2" data-act="${IS_ONLINE_SITE ? 'check-update' : 'demo-update'}">${ic('repeat')}${IS_ONLINE_SITE ? 'Nach Updates suchen' : 'Update-Hinweis zeigen'}</button></div></section>
  <section class="card" id="about-card"><h2>WirHaus</h2><p class="note" style="margin:4px 0 6px">Der gemeinsame Kalender, die Aufgaben und die Einkaufsliste für euer Zuhause. Ohne Werbung, ohne Tracking.</p>
   <div class="set-links"><a href="ueber.html" target="_blank" rel="noopener">${ic('globe')}Infoseite</a><a href="datenschutz.html" target="_blank" rel="noopener">${ic('shield')}Datenschutzerklärung</a><a href="impressum.html" target="_blank" rel="noopener">${ic('doc')}Impressum</a></div></section>`
 )}

 ${
   SHOW_TESTER
     ? `<details class="more"><summary>Für Tester: Testhaushalte und Selbsttest</summary>
  <section class="card"><p class="note" style="margin-top:0">30 erfundene Testhaushalte: 24 Familien mit Kindern, 6 Paare ohne Kinder. Euer eigener Haushalt bleibt erhalten.</p>
   <div class="qa"><label class="fld" style="flex:1 1 260px">Haushalt anzeigen<select id="hh-select" data-change="household"><option value="own" ${STORE.current === 'own' ? 'selected' : ''}>Eigener Haushalt: ${esc(STORE.households.own.name)}</option>${testHouseholdLabels()
     .map(
       (l, i) =>
         `<option value="test-${i}" ${STORE.current === 'test-' + i ? 'selected' : ''}>Test ${i + 1}: ${esc(l)}</option>`
     )
     .join('')}</select></label></div>
   <div class="qa" style="margin-top:10px"><button class="btn" data-act="run-test">${ic('flask')}Selbsttest starten</button><button class="btn sec2" data-act="reset">Eigenen Haushalt zurücksetzen</button></div></section>
 </details>`
     : ''
 }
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
