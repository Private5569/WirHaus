// WirHaus · Speichern & Laden
// Der Haushalt im Speicher des Geräts: Beispiel-Haushalt, Laden, Umstellen auf neue Versionen, Speichern.

const NS = (() => {
  try {
    return (new URLSearchParams(location.search).get('ns') || '').replace(/\W/g, '').slice(0, 12);
  } catch (e) {
    return '';
  }
})();
const KEY = 'wirhaus-v2' + (NS ? '-' + NS : '');
let STORE,
  S,
  TEST = false,
  ROUTE = 'start',
  FILTER = 'alle',
  BELLF = 'me', // Benachrichtigungen: 'me' = für mich, 'all' = alle, sonst Personen-ID
  CALF = new Set(),
  CAL = null,
  UNDO = null,
  ONSAVE = null;
const member = id => S.members.find(m => m.id === id);
const mName = id => {
  const m = member(id);
  return m ? m.name : '';
};
const active = () => S.members.filter(m => !m.invited);
const isAway = (m, d) => !!(m && m.awayFrom && d >= m.awayFrom && d <= (m.awayTo || m.awayFrom));
const av = (m, s = '') =>
  m
    ? `<span class="av ${s}" style="background:${esc(m.color)}" title="${esc(m.name)}">${esc(m.name.slice(0, 1).toUpperCase())}</span>`
    : '';

function baseHousehold(name, type) {
  return {
    id: uid(),
    name,
    type,
    members: [],
    me: null,
    tasks: [],
    events: [],
    shop: [],
    favs: [],
    shopRepeat: [],
    notes: [],
    coll: Object.fromEntries(Object.keys(COLL).map(k => [k, []])),
    modules: Object.fromEntries(MODS.map(k => [k, false])),
    settings: { kidsHalf: true, remTasks: true, remEvents: true, remBirthdays: true, remHome: true },
    invites: [],
    meals: [],
    rewards: [],
    redeemed: [],
    proposals: []
  };
}
function addMember(h, name, role, birthday, extra) {
  const m = {
    id: uid(),
    name,
    role,
    birthday: birthday || '',
    color: COLORS[h.members.length % COLORS.length],
    awayFrom: '',
    awayTo: '',
    ...extra
  };
  h.members.push(m);
  return m;
}

function seedOwn() {
  const t = TODAY(),
    d = n => addDays(t, n),
    y = new Date().getFullYear();
  const h = baseHousehold('Familie Müller', 'familie');
  const a = addMember(h, 'Anna', 'Mama', `${y - 38}-03-14`),
    p = addMember(h, 'Peter', 'Papa', `${y - 40}-${t.slice(5, 7)}-${pad(Math.min(28, +t.slice(8) + 4))}`),
    l = addMember(h, 'Lena', 'Kind', `${y - 9}-09-02`),
    tm = addMember(h, 'Tom', 'Kind', `${y - 12}-05-21`);
  h.me = p.id;
  const T = (title, who, due, prio, repeat, done) =>
    h.tasks.push({
      id: uid(),
      title,
      who,
      due,
      prio: prio || 'normal',
      repeat: repeat || 'none',
      rotate: false,
      remind: true,
      done: !!done,
      doneAt: done ? t : '',
      doneBy: done ? who : ''
    });
  T('Müll rausbringen', p.id, t, 'hoch', 'weekly');
  T('Bad putzen', a.id, d(1), 'normal', 'weekly');
  T('Wäsche waschen', a.id, t, 'normal', 'weekly');
  T('Spülmaschine ausräumen', tm.id, t, 'normal', 'daily');
  T('Kinderzimmer aufräumen', l.id, d(2), 'niedrig', 'weekly');
  T('Schulranzen packen', l.id, t, 'normal', 'daily', true);
  T('Pflanzen gießen', p.id, d(3), 'niedrig', 'weekly');
  T('Geschenk für Oma besorgen', a.id, d(5), 'hoch');
  T('Altpapier wegbringen', tm.id, d(-1), 'normal', 'biweekly');
  const E = (title, date, time, type, members, repeat) =>
    h.events.push({
      id: uid(),
      title,
      date,
      time: time || '',
      type,
      members: members || [],
      repeat: repeat || 'none',
      remind: true,
      note: ''
    });
  E('Zahnarzt Lena', d(0), '15:30', 'arzt', [l.id, a.id]);
  E('Elternabend Klasse 3b', d(1), '19:00', 'schule', [a.id, p.id]);
  E('Fußballtraining', d(2), '16:00', 'freizeit', [tm.id], 'weekly');
  E('Restmüll-Abfuhr', d((3 - new Date().getDay() + 7) % 7), '06:00', 'muell', [], 'weekly');
  E('Grillabend mit Nachbarn', d(9), '18:30', 'familie', [a.id, p.id, l.id, tm.id]);
  E('Vorsorge Kinderarzt Tom', d(16), '09:15', 'arzt', [tm.id, p.id]);
  const SH = (title, qty, cat, done, by) =>
    h.shop.push({ id: uid(), title, qty, cat, done: !!done, by: by || a.id, at: t });
  SH('Milch', '2 × 1 l', 'Kühlregal');
  SH('Vollkornbrot', '1', 'Brot & Backwaren', true);
  SH('Äpfel', '1 kg', 'Obst & Gemüse', false, l.id);
  SH('Zahnpasta', '2', 'Drogerie');
  SH('Spülmittel', '1', 'Haushalt', false, p.id);
  SH('Müsli', '1 Packung', 'Vorrat', false, tm.id);
  SH('Tomaten', '500 g', 'Obst & Gemüse', false, a.id);
  h.favs = [
    { title: 'Milch', qty: '2 × 1 l', cat: 'Kühlregal' },
    { title: 'Bananen', qty: '1 Bund', cat: 'Obst & Gemüse' },
    { title: 'Toilettenpapier', qty: '1 Packung', cat: 'Haushalt' }
  ];
  h.shopRepeat = [{ id: uid(), title: 'Milch', qty: '2 × 1 l', cat: 'Kühlregal', every: 7, last: t }];
  h.meals = [
    {
      id: uid(),
      date: t,
      title: 'Spaghetti Bolognese',
      ingr: ['500 g Spaghetti', '400 g Hackfleisch', '1 Dose Tomaten', '1 Zwiebel']
    },
    { id: uid(), date: d(1), title: 'Gemüsesuppe', ingr: ['1 kg Kartoffeln', '3 Möhren', '1 Lauch'] },
    { id: uid(), date: d(3), title: 'Pfannkuchen', ingr: ['250 g Mehl', '4 Eier', '500 ml Milch'] }
  ];
  h.rewards = [
    { id: uid(), title: 'Eis essen gehen', cost: 5 },
    { id: uid(), title: 'Länger aufbleiben (30 Min.)', cost: 8 },
    { id: uid(), title: 'Kino', cost: 15 }
  ];
  h.redeemed = [];
  h.coll.pinnwand.push(
    { id: uid(), name: 'WLAN', inhalt: 'Netz: Mueller-Home · Passwort: hier eintragen' },
    {
      id: uid(),
      name: 'Schule Lena',
      inhalt: 'Grundschule am Park · 8:00–13:15 Uhr · Sekretariat 0123 45678'
    },
    { id: uid(), name: 'Müll', inhalt: 'Restmüll mittwochs · Gelber Sack alle 2 Wochen freitags' }
  );
  const C = (k, e) => h.coll[k].push({ id: uid(), ...e });
  C('geraete', {
    name: 'Waschmaschine',
    raum: 'Keller',
    kauf: addMonths(t, -23),
    garantie: addDays(t, 20),
    anleitung: 'Ordner „Geräte“, Flurschrank'
  });
  C('geraete', { name: 'Kühlschrank', raum: 'Küche', kauf: addMonths(t, -40), garantie: addMonths(t, -4) });
  C('raeume', { name: 'Küche', etage: 'EG', groesse: 14, farbe: 'Weiß, Fliesen grau' });
  C('raeume', { name: 'Wohnzimmer', etage: 'EG', groesse: 28, farbe: 'Alpinaweiß matt' });
  C('raeume', { name: 'Keller', etage: 'UG', groesse: 20, notiz: 'Sicherungskasten links neben der Tür' });
  C('versicherungen', {
    name: 'Privathaftpflicht',
    art: 'Haftpflicht',
    beitrag: 6.5,
    faellig: addMonths(t, 4)
  });
  C('versicherungen', { name: 'Hausrat', art: 'Hausrat', beitrag: 11.9, faellig: addDays(t, 25) });
  C('dokumente', {
    name: 'Reisepass',
    kat: 'Ausweis & Pass',
    person: p.id,
    ort: 'Schreibtisch, oberste Schublade',
    gueltig: addDays(t, 45)
  });
  C('dokumente', { name: 'Geburtsurkunden', kat: 'Urkunden', ort: 'Ordner „Familie“' });
  C('wartung', {
    name: 'Heizungswartung',
    geraet: 'Gastherme',
    intervall: 12,
    zuletzt: addMonths(t, -12),
    firma: 'Heizung Schulz'
  });
  C('wartung', {
    name: 'Filter Dunstabzug wechseln',
    geraet: 'Küche',
    intervall: 3,
    zuletzt: addMonths(t, -1)
  });
  C('kontakte', { name: 'Heizung Schulz', beruf: 'Heizung', tel: 'Nummer eintragen' });
  h.modules.putzplan = true;
  h.modules.notfall = true;
  C('putzplan', { name: 'Bad putzen', raum: 'Bad', intervall: 7, zuletzt: d(-7), wer: a.id });
  C('putzplan', { name: 'Fenster putzen', raum: 'Wohnzimmer', intervall: 60, zuletzt: d(-20), wer: p.id });
  C('putzplan', {
    name: 'Kühlschrank auswischen',
    raum: 'Küche',
    intervall: 30,
    zuletzt: d(-31),
    wer: tm.id
  });
  C('notfall', {
    name: 'Notruf Feuerwehr & Rettungsdienst',
    art: 'Notruf',
    tel: '112',
    info: 'Europaweit, kostenlos'
  });
  C('notfall', { name: 'Hausarzt', art: 'Arzt', tel: 'Nummer eintragen' });
  return h;
}

function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.households && s.households[s.current]) STORE = s;
    }
  } catch (e) {
    // unlesbare Daten: direkt darunter gesichert und erklärt (keepBrokenData)
  }
  // Daten da, aber nicht lesbar: Kopie aufheben, bevor irgendetwas überschrieben wird (27-speicherschutz.js)
  if (raw && !STORE && typeof keepBrokenData === 'function') keepBrokenData(raw);
  let fresh = false;
  if (!STORE) {
    const own = seedOwn();
    own.demo = true;
    STORE = { v: 2, current: 'own', households: { own } };
    fresh = true;
  }
  S = STORE.households[STORE.current];
  migrate(S);
  if (S.demo === undefined)
    S.demo =
      S.name === 'Familie Müller' &&
      S.members.some(m => m.name === 'Anna') &&
      S.members.some(m => m.name === 'Peter');
  return fresh;
}
function migrate(h) {
  // Selbstheilung: Listen, die beschädigt sind (kein Array), werden leer neu angelegt; kaputte Einträge fallen weg
  for (const k of ['members', 'tasks', 'events', 'shop'])
    h[k] = (Array.isArray(h[k]) ? h[k] : [])
      .filter(x => x && typeof x === 'object')
      .map(x => (x.id ? x : Object.assign(x, { id: uid() })));
  if (typeof h.name !== 'string' || !h.name.trim()) h.name = 'Unser Haushalt';
  for (const m of h.members) {
    m.name = String(m.name || '?');
    m.role = m.role || 'Partner/in';
  }
  for (const t of h.tasks) t.title = String(t.title || 'Aufgabe');
  for (const e of h.events) {
    e.title = String(e.title || 'Termin');
    if (e.time && !/^\d\d:\d\d$/.test(e.time)) e.time = ''; // kaputte Uhrzeit → ganztags
  }
  for (const m of h.members || []) {
    let i = OLDCOLORS.indexOf(m.color);
    if (i < 0) i = EARTHCOLORS.indexOf(m.color);
    if (i >= 0) m.color = COLORS[i];
  }
  h.coll = h.coll || {};
  for (const k in COLL) h.coll[k] = h.coll[k] || [];
  h.modules = h.modules || {};
  for (const k of MODS) h.modules[k] = !!h.modules[k];
  const arr = x => (Array.isArray(x) ? x : []);
  h.notes = arr(h.notes);
  h.favs = arr(h.favs);
  h.shopRepeat = arr(h.shopRepeat);
  h.invites = arr(h.invites);
  h.meals = arr(h.meals);
  h.rewards = arr(h.rewards);
  h.redeemed = arr(h.redeemed);
  h.proposals = arr(h.proposals); // Familienrat: Vorschläge für neue Aufgaben
  for (const k in COLL) if (!Array.isArray(h.coll[k])) h.coll[k] = [];
  // Auch hier: kaputte Einträge (null, Text) fallen weg, fehlende Kennungen werden ergänzt – sonst stürzt jede Seite ab
  const objs = list =>
    list.filter(x => x && typeof x === 'object').map(x => (x.id ? x : Object.assign(x, { id: uid() })));
  for (const k in COLL) h.coll[k] = objs(h.coll[k]);
  for (const k of ['notes', 'meals', 'rewards', 'proposals']) h[k] = objs(h[k]);
  h.settings = Object.assign(
    { kidsHalf: true, remTasks: true, remEvents: true, remBirthdays: true, remHome: true, land: '' },
    h.settings || {}
  );
}
function save(noSync) {
  if (TEST) return;
  const json = JSON.stringify(STORE);
  try {
    localStorage.setItem(KEY, json);
    if (typeof storageSaved === 'function') storageSaved();
  } catch (e) {
    if (typeof storageFull === 'function') storageFull(json); // Platz schaffen und nochmal versuchen, sonst deutlich warnen (27-speicherschutz.js)
  }
  if (!noSync && typeof scheduleSync === 'function')
    try {
      scheduleSync();
    } catch (e) {
      // Lokal ist gespeichert; der Abgleich holt es beim nächsten Mal nach
      softError('Abgleich planen: ' + e.message, true);
    }
}
function log(text) {
  S.notes.unshift({
    id: uid(),
    text,
    at: new Date().toLocaleString('de-DE', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }),
    read: false
  });
  S.notes.length = Math.min(S.notes.length, 40);
}
