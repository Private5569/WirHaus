// WirHaus · Grundlagen
// Kleine Helfer für Text, Datum und Zahlen, die überall gebraucht werden.

const $ = s => document.querySelector(s);
const esc = v =>
  String(v ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
let UIDN = 0;
const uid = () => Date.now().toString(36) + (UIDN++).toString(36) + Math.random().toString(36).slice(2, 5);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
const TODAY = () => ymd(new Date());
const addDays = (s, n) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
};
// Monate addieren. Der Tag wird am Monatsende gekappt (31. Jan → 28./29. Feb) statt in den Folgemonat zu rutschen.
// day = gewünschter Tag bei Wiederholungen, damit es danach wieder der 31. wird.
const addMonths = (s, n, day) => {
  const [y, m, d] = String(s).split('-').map(Number);
  const x = new Date(y, (m || 1) - 1 + n, 1),
    last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
  x.setDate(Math.min(day || d || 1, last));
  return ymd(x);
};
const diff = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
const WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
// Datum als Text. Schnell: EIN Format-Objekt für alle Aufrufe und jedes Datum nur einmal umrechnen.
// (Vorher legte jeder Aufruf ein neues Format an – über 100 µs pro Datum; bei vielen Aufgaben spürbar.)
// Ergebnis ist genau dasselbe wie toLocaleDateString mit denselben Einstellungen.
const DATE_MEMO_MAX = 4000;
const DATE_INVALID = 'ohne Datum';
function memoDate(opts) {
  const fmt = new Intl.DateTimeFormat('de-DE', opts),
    memo = new Map();
  return s => {
    let v = memo.get(s);
    if (v === undefined) {
      const d = parse(s);
      v = isNaN(d) ? DATE_INVALID : fmt.format(d); // kaputtes Datum: verständlicher Text statt „Invalid Date“
      if (memo.size >= DATE_MEMO_MAX) memo.clear();
      memo.set(s, v);
    }
    return v;
  };
}
const fmtDateMemo = memoDate({ day: 'numeric', month: 'short', year: 'numeric' });
const fmtDate = s => (s ? fmtDateMemo(s) : '');
const fmtShort = memoDate({ weekday: 'short', day: 'numeric', month: 'short' });
const rel = s => {
  const n = diff(s, TODAY());
  return n === 0
    ? 'heute'
    : n === 1
      ? 'morgen'
      : n === -1
        ? 'gestern'
        : n > 1
          ? `in ${n} Tagen`
          : `vor ${-n} Tagen`;
};
const dayLabel = s => {
  const n = diff(s, TODAY());
  return n === 0 ? 'Heute' : n === 1 ? 'Morgen' : n === -1 ? 'Gestern' : fmtShort(s);
};
const eur = n => (+n || 0).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
// Hinweis, wenn eine Geräte-Einstellung (Hell/Dunkel, Schrift, Sprache) nicht gespeichert werden konnte
const DEVICE_NOT_KEPT =
  'Geändert – aber dieses Gerät erlaubt kein Speichern. Nach dem Schließen gilt wieder die alte Einstellung.';
const ic = (n, c = 'i') => `<svg class="${c}"><use href="#i-${n}"/></svg>`;
const nextDate = (s, r, day) =>
  r === 'daily'
    ? addDays(s, 1)
    : r === 'weekly'
      ? addDays(s, 7)
      : r === 'biweekly'
        ? addDays(s, 14)
        : r === 'monthly'
          ? addMonths(s, 1, day)
          : r === 'yearly'
            ? addMonths(s, 12, day)
            : s;
const soon = (s, n) => !!s && diff(s, TODAY()) <= n;

// Kleine Einstellungen pro Gerät (Darstellung, Sprache, Merker) im Gerätespeicher.
// Der Speicher kann gesperrt sein (privater Modus, Speicher voll, strenge Browser-Einstellungen).
// Dann läuft WirHaus ohne diese Merker weiter – deshalb hier zentral abfangen statt an jeder Stelle.
// Nicht für den Haushalt selbst: der läuft über save()/load() mit Speicherschutz (03, 27).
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
    return true;
  } catch (e) {
    return false;
  }
};
const lsDel = k => {
  try {
    localStorage.removeItem(k);
  } catch (e) {
    // gesperrter Speicher: dann gibt es auch nichts zu löschen
  }
};
