// WirHaus · Moderne Handy-Funktionen (Stand 2026/27)
// Schriftgröße, Teilen übers Handy-Menü, „Teilen mit WirHaus“ aus anderen Apps,
// fließende Seitenwechsel und ein kurzes Vibrieren beim Abhaken.

// --- Schriftgröße (gilt für dieses Gerät, z. B. für Oma und Opa größer) ---
const ZOOMS = [
  ['1', 'Normal'],
  ['1.15', 'Groß'],
  ['1.3', 'Sehr groß']
];
let ZOOM = lsGet('wirhaus-zoom') || '1';
if (!ZOOMS.some(z => z[0] === ZOOM)) ZOOM = '1';
// Nur so groß, dass die App noch wie auf einem 320 px breiten Handy Platz hat (sonst bricht die Leiste)
function applyZoom() {
  const r = document.documentElement,
    w = window.innerWidth || 390,
    z = Math.round(Math.min(+ZOOM, Math.max(1, w / 320)) * 100) / 100;
  r.style.zoom = z === 1 ? '' : String(z);
  r.style.setProperty('--zf', String(z));
  r.classList.toggle('zbig', z > 1);
}
applyZoom();
let ZOOMW = window.innerWidth;
window.addEventListener('resize', () => {
  if (ZOOM === '1' || window.innerWidth === ZOOMW) return;
  ZOOMW = window.innerWidth;
  applyZoom();
});
const zoomSeg = () =>
  `<div class="seg" role="group" aria-label="Schriftgröße" style="margin-top:10px">${ZOOMS.map(([v, l]) => `<button data-act="zoom" data-v="${v}" aria-pressed="${ZOOM === v}" style="font-size:${Math.round(15 * +v)}px">${l}</button>`).join('')}</div>`;

// --- Teilen übers Handy-Menü (WhatsApp, Signal, Mail …); sonst kopieren ---
async function shareText(title, text) {
  if (!TEST && navigator.share) {
    try {
      await navigator.share({ title, text });
      return 'geteilt';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'abgebrochen';
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    if (!TEST) toast('Kopiert – jetzt z. B. in WhatsApp einfügen');
    return 'kopiert';
  } catch (e) {
    if (!TEST) toast('Teilen geht hier nicht – Text bitte markieren');
    return 'fehler';
  }
}
// Einkaufsliste als Text, sortiert wie im Laden
function shopText() {
  const open = S.shop.filter(x => !x.done);
  if (!open.length) return '';
  const order = typeof catOrder === 'function' ? catOrder() : [];
  const cats = [...new Set(open.map(x => x.cat || 'Sonstiges'))].sort(
    (a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99)
  );
  return (
    `🛒 Einkaufsliste ${S.name}\n` +
    cats
      .map(
        c =>
          `\n${c}:\n` +
          open
            .filter(x => (x.cat || 'Sonstiges') === c)
            .map(x => `• ${x.title}${x.qty ? ' (' + x.qty + ')' : ''}`)
            .join('\n')
      )
      .join('\n')
  );
}

// --- „Teilen mit WirHaus“: Text aus anderen Apps (Rezept, Liste, Termin …) ---
// Das Handy öffnet index.html?share-title=…&share-text=…&share-url=… (siehe manifest.webmanifest)
function sharedIn() {
  try {
    const q = new URLSearchParams(location.search),
      parts = [q.get('share-title'), q.get('share-text'), q.get('share-url')]
        .map(x => (x || '').trim())
        .filter(Boolean);
    if (!parts.length) return null;
    // Titel nicht doppelt, wenn der Text ihn schon enthält
    if (parts.length > 1 && parts[1].startsWith(parts[0])) parts.shift();
    return parts.join('\n').slice(0, 4000);
  } catch (e) {
    return null;
  }
}
let SHARED = null;
function sharedSheet(txt) {
  SHARED = txt;
  const lines = txt.split(/\r?\n/).filter(l => l.trim()).length;
  openSheet(
    'Geteilt mit WirHaus',
    `<p style="margin-top:0">Was soll daraus werden?</p><div class="shared-prev">${esc(txt.slice(0, 400))}${txt.length > 400 ? ' …' : ''}</div>
  ${menu([
    [
      'shared-shop',
      'cart',
      'Auf die Einkaufsliste',
      lines > 1 ? `Jede Zeile wird ein Artikel (${lines} Zeilen)` : 'Als Artikel eintragen'
    ],
    ['shared-task', 'check', 'Als Aufgabe', 'Wird fair verteilt'],
    ['shared-event', 'cal', 'Als Termin', 'Datum und Uhrzeit wählst du gleich'],
    ['shared-note', 'pin', 'An die Pinnwand', 'Für alle sichtbar, z. B. Rezept oder Info']
  ])}`
  );
}
const sharedTitle = () => (SHARED || '').split(/\r?\n/).find(l => l.trim()) || '';

// --- Kurzes Vibrieren als Bestätigung (Android; iPhones ignorieren das) ---
const tick = () => {
  if (TEST || !navigator.vibrate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    navigator.vibrate(12);
  } catch (e) {
    // Vibrieren nicht erlaubt: nur ein Extra
  }
};
document.addEventListener(
  'click',
  e => {
    const el = e.target.closest('[data-act="toggle-task"],[data-act="toggle-shop"],[data-act="task-done"]');
    if (el) tick();
  },
  true
);

// --- Fließende Seitenwechsel (View Transitions; ältere Browser wechseln einfach sofort) ---
// Nur beim Antippen von Leiste und Seiten-Links: der Wechsel passiert dabei einen Moment später.
// Alle anderen Stellen rufen go() direkt auf und finden die neue Seite sofort vor.
const VT = !!document.startViewTransition;
if (VT) document.documentElement.classList.add('vt');
const goPlain = go;
function navGo(r) {
  const calm = TEST || !VT || r === ROUTE || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) return go(r);
  try {
    document.startViewTransition(() => go(r));
  } catch (e) {
    go(r);
  }
}

KIDBLOCK.add('shared-note');
Object.assign(A, {
  zoom: el => {
    ZOOM = el.dataset.v;
    const kept = lsSet('wirhaus-zoom', ZOOM);
    applyZoom();
    render();
    toast(kept ? 'Schriftgröße: ' + ZOOMS.find(z => z[0] === ZOOM)[1] : DEVICE_NOT_KEPT);
  },
  'shop-share': async () => {
    const t = shopText();
    if (!t) return toast('Die Liste ist leer');
    closeSheet();
    return shareText('Einkaufsliste', t);
  },
  'shared-shop': () => {
    const r = pasteItems(SHARED || '');
    closeSheet();
    SHOPTAB = 'liste';
    goPlain('einkauf');
    toast(
      r.n || r.merged
        ? `${r.n} ${r.n === 1 ? 'Sache' : 'Sachen'} auf der Liste${r.merged ? ` · ${r.merged} Mengen zusammengezählt` : ''}${r.dup ? ` · ${r.dup} schon drauf` : ''}`
        : 'Nichts Neues – alles schon auf der Liste'
    );
    save();
  },
  'shared-task': () => {
    const t = sharedTitle().slice(0, 120);
    closeSheet();
    goPlain('aufgaben');
    A.qadd({ dataset: { k: 'task' } });
    $('#qa-in').value = t;
  },
  'shared-event': () => {
    const t = sharedTitle().slice(0, 120),
      rest = (SHARED || '').slice(t.length).trim();
    closeSheet();
    goPlain('kalender');
    eventSheet(null, TODAY(), { title: t, note: rest.slice(0, 1000) });
  },
  'shared-note': () => {
    const t = sharedTitle().slice(0, 80),
      rest = (SHARED || '').slice(t.length).trim();
    S.coll.pinnwand.unshift({ id: uid(), name: t || 'Geteilt', inhalt: rest || t });
    closeSheet();
    goPlain('c-pinnwand');
    toast('Auf die Pinnwand gelegt');
    commit();
  }
});
