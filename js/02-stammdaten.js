// WirHaus · Stammdaten
// Feste Listen: Symbole, Rollen, Farben, Feiertage, Laden-Kategorien und die Bereiche von „Mein Zuhause“.

const ROLES = ['Mama', 'Papa', 'Partner/in', 'Kind', 'Großeltern', 'Mitbewohner/in'];
const COLORS = ['#28A745', '#F26B1D', '#0A7AFF', '#A04FD9', '#E8900C', '#F0365E', '#12A4B5', '#7C7C85'];
const OLDCOLORS = ['#2D806A', '#BC5E3C', '#386D9B', '#8A5CB8', '#B7791F', '#C2477A', '#4C8C2B', '#5B6B73'];
const EARTHCOLORS = ['#5E7A4E', '#BC5E3C', '#4F6E8F', '#8B5A7C', '#C08A2E', '#C0546A', '#7A8A3A', '#7A6A5E'];
const PRIO = [
  ['hoch', 'Hoch'],
  ['normal', 'Normal'],
  ['niedrig', 'Niedrig']
];
const REP_T = [
  ['none', 'Einmalig'],
  ['daily', 'Täglich'],
  ['weekly', 'Wöchentlich'],
  ['biweekly', 'Alle 2 Wochen'],
  ['monthly', 'Monatlich']
];
const REP_E = [
  ['none', 'Einmalig'],
  ['weekly', 'Wöchentlich'],
  ['biweekly', 'Alle 2 Wochen'],
  ['monthly', 'Monatlich'],
  ['yearly', 'Jährlich']
];
const REPL = Object.fromEntries([...REP_T, ...REP_E]);
// Termin-Farben: dunkel genug für weiße Schrift (Kontrast mindestens 4,5 : 1)
const ET = {
  familie: ['Familie', '#0066D6'],
  arzt: ['Arzttermin', '#D4204A'],
  geburtstag: ['Geburtstag', '#B25E00'],
  schule: ['Schule & Kita', '#8A3CC2'],
  freizeit: ['Freizeit', '#1E7E34'],
  muell: ['Müllabfuhr', '#636368'],
  feiertag: ['Feiertag', '#C4261D']
};
/* Darstellung: auto (wie das Handy), hell oder dunkel. Gilt pro Gerät. */
let THEME = lsGet('wirhaus-theme') || 'auto';
function applyTheme() {
  const r = document.documentElement;
  if (THEME === 'light' || THEME === 'dark') r.dataset.theme = THEME;
  else delete r.dataset.theme;
  const dark = THEME === 'dark' || (THEME === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const mt = document.querySelector('meta[name=theme-color]');
  if (mt) mt.content = dark ? '#000000' : '#F2F2F7';
}
applyTheme();
/* Gesetzliche Feiertage in Deutschland: bundesweit plus Bundesland (Einstellungen). */
const LANDS = [
  ['', 'Nur bundesweite'],
  ['BW', 'Baden-Württemberg'],
  ['BY', 'Bayern'],
  ['BE', 'Berlin'],
  ['BB', 'Brandenburg'],
  ['HB', 'Bremen'],
  ['HH', 'Hamburg'],
  ['HE', 'Hessen'],
  ['MV', 'Mecklenburg-Vorpommern'],
  ['NI', 'Niedersachsen'],
  ['NW', 'Nordrhein-Westfalen'],
  ['RP', 'Rheinland-Pfalz'],
  ['SL', 'Saarland'],
  ['SN', 'Sachsen'],
  ['ST', 'Sachsen-Anhalt'],
  ['SH', 'Schleswig-Holstein'],
  ['TH', 'Thüringen']
];
const HOLC = {};
function holidays(y) {
  const land = (typeof S !== 'undefined' && S && S.settings && S.settings.land) || '',
    key = y + '-' + land;
  if (HOLC[key]) return HOLC[key];
  const a = y % 19,
    b = Math.floor(y / 100),
    c = y % 100,
    d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451),
    q = h + l - 7 * m + 114;
  const p2 = n => String(n).padStart(2, '0'),
    D = (mm, dd) => `${y}-${p2(mm)}-${p2(dd)}`,
    os = D(Math.floor(q / 31), (q % 31) + 1),
    E = n => addDays(os, n),
    L = s => !!land && s.split(' ').includes(land);
  const r = {
    [D(1, 1)]: 'Neujahr',
    [E(-2)]: 'Karfreitag',
    [E(1)]: 'Ostermontag',
    [D(5, 1)]: 'Tag der Arbeit',
    [E(39)]: 'Christi Himmelfahrt',
    [E(50)]: 'Pfingstmontag',
    [D(10, 3)]: 'Tag der Deutschen Einheit',
    [D(12, 25)]: '1. Weihnachtstag',
    [D(12, 26)]: '2. Weihnachtstag'
  };
  if (L('BW BY ST')) r[D(1, 6)] = 'Heilige Drei Könige';
  if (L('BE MV')) r[D(3, 8)] = 'Frauentag';
  if (L('BW BY HE NW RP SL')) r[E(60)] = 'Fronleichnam';
  if (L('SL BY')) r[D(8, 15)] = 'Mariä Himmelfahrt';
  if (L('TH')) r[D(9, 20)] = 'Weltkindertag';
  if (L('BB HB HH MV NI SN ST SH TH')) r[D(10, 31)] = 'Reformationstag';
  if (L('BW BY NW RP SL')) r[D(11, 1)] = 'Allerheiligen';
  if (L('SN')) {
    const wd = new Date(y, 10, 23).getDay(),
      back = (wd - 3 + 7) % 7 || 7;
    r[D(11, 23 - back)] = 'Buß- und Bettag';
  }
  return (HOLC[key] = r);
}
const holName = d => (d ? holidays(+d.slice(0, 4))[d] || '' : '');
/* Wiederkehrender Termin an einem Feiertag: normal / einen Werktag später / fällt aus */
function holAdjust(ev, d) {
  const r = ev.hol || 'keep';
  if (r === 'keep' || !holName(d)) return d;
  if (r === 'skip') return null;
  let x = addDays(d, 1);
  for (let g = 0; g < 7 && (holName(x) || parse(x).getDay() === 0); g++) x = addDays(x, 1);
  return x;
}
/* Kategorien in typischer Laden-Reihenfolge (lässt sich pro Haushalt umsortieren) */
const CATS = [
  'Obst & Gemüse',
  'Brot & Backwaren',
  'Kühlregal',
  'Fleisch & Fisch',
  'Lebensmittel',
  'Vorrat',
  'Tiefkühl',
  'Getränke',
  'Süßes & Snacks',
  'Drogerie',
  'Haushalt',
  'Sonstiges'
];
// Reihenfolge der Prüfung ist wichtig („Apfelsaft“ = Getränk, „Tomatenmark“ = Vorrat). „=wort“ heißt: Wort beginnt so.
const KW = {
  Getränke: [
    'wasser',
    'saft',
    'cola',
    'limo',
    'bier',
    'wein',
    'sprudel',
    'schorle',
    'sekt',
    '=eistee',
    'smoothie'
  ],
  Drogerie: [
    'shampoo',
    'zahnpasta',
    'duschgel',
    'seife',
    'deo',
    'windel',
    'creme',
    'tampon',
    'binden',
    'rasier',
    'zahnbürste',
    'taschentücher',
    'pflaster',
    'sonnencreme',
    'haargel',
    'wattepads',
    'spülung',
    'zahnseide'
  ],
  Haushalt: [
    'spülmittel',
    'waschmittel',
    'müllbeutel',
    'küchenrolle',
    'toilettenpapier',
    'klopapier',
    'schwamm',
    'batterie',
    'glühbirne',
    'reiniger',
    'alufolie',
    'backpapier',
    'spültabs',
    'weichspüler',
    'frischhaltefolie',
    'kerzen',
    'servietten',
    'gefrierbeutel'
  ],
  Tiefkühl: ['tiefkühl', '=tk', 'pizza', '=eis', '=speiseeis', 'fischstäbchen', 'pommes', '=eiscreme', 'tk-'],
  'Süßes & Snacks': [
    'schoko',
    'chips',
    'keks',
    'gummibär',
    'bonbon',
    'nutella',
    'süßigkeit',
    'riegel',
    'popcorn',
    'nüsse',
    'salzstangen',
    'lakritz',
    '=kuchen'
  ],
  'Brot & Backwaren': [
    'brot',
    'brötchen',
    'toast',
    'croissant',
    'brezel',
    'baguette',
    'semmel',
    '=wrap',
    '=laugen'
  ],
  'Fleisch & Fisch': [
    'fleisch',
    '=hack',
    'wurst',
    'schinken',
    'salami',
    'hähnchen',
    'hühnchen',
    '=pute',
    'steak',
    'schnitzel',
    'lachs',
    'fisch',
    'garnelen',
    'speck',
    'aufschnitt',
    'frikadelle',
    'bratwurst'
  ],
  Kühlregal: [
    'milch',
    'joghurt',
    'quark',
    'käse',
    'butter',
    'sahne',
    '=eier',
    'schmand',
    'mozzarella',
    '=feta',
    'margarine',
    'pudding',
    '=hefe',
    'frischkäse',
    '=skyr',
    'kefir',
    'buttermilch'
  ],
  Vorrat: [
    'nudel',
    'spaghetti',
    '=reis',
    'mehl',
    'zucker',
    '=salz',
    'pfeffer',
    '=öl',
    'olivenöl',
    'essig',
    'müsli',
    'haferflocken',
    'konserve',
    '=dose',
    'tomatenmark',
    'passierte',
    'linsen',
    'bohnen',
    'honig',
    'marmelade',
    'senf',
    'ketchup',
    'mayo',
    'brühe',
    'gewürz',
    'backpulver',
    'cornflakes',
    'kaffee',
    '=tee',
    'kakao',
    'penne',
    'fusilli',
    'couscous',
    '=mais'
  ],
  'Obst & Gemüse': [
    'apfel',
    'äpfel',
    'banane',
    'birne',
    'orange',
    'zitrone',
    'tomate',
    'gurke',
    'salat',
    'paprika',
    'kartoffel',
    'zwiebel',
    'knoblauch',
    'möhre',
    'karotte',
    'brokkoli',
    'zucchini',
    'pilz',
    'champignon',
    'beere',
    'trauben',
    'avocado',
    '=obst',
    'gemüse',
    'kräuter',
    'petersilie',
    'schnittlauch',
    'basilikum',
    'kerbel',
    'lauch',
    'spinat',
    'kiwi',
    'mango',
    'ananas',
    'ingwer',
    'aubergine',
    '=kohl',
    'blumenkohl',
    'rucola',
    'radieschen',
    'sellerie',
    'melone',
    'pfirsich',
    'pflaume',
    'limette'
  ],
  Sonstiges: ['geschenk', '=karte', 'blumen', 'briefmarken']
};
const guessCat = t => {
  const l = t.toLowerCase(),
    w = l.split(/[^a-zäöüß]+/).filter(Boolean);
  for (const c in KW)
    if (KW[c].some(k => (k[0] === '=' ? w.some(x => x.startsWith(k.slice(1))) : l.includes(k)))) return c;
  return 'Lebensmittel';
};
const catOrder = () => {
  const o = (S.settings.catOrder || []).filter(c => CATS.includes(c));
  return [...o, ...CATS.filter(c => !o.includes(c))];
};
const F = (k, l, t = 'text', req = 0, opt) => ({ k, l, t, req, opt });

// Sammlungen: Mein Zuhause (core) und zuschaltbare Funktionen
const COLL = {
  pinnwand: {
    core: 1,
    title: 'Pinnwand',
    icon: 'pin',
    desc: 'WLAN-Passwort, Schulzeiten, Notfallnummern – was alle wissen müssen.',
    fields: [F('name', 'Überschrift', 'text', 1), F('inhalt', 'Was steht drauf?', 'note')],
    sub: e => e.inhalt || '',
    action: [
      'Kopieren',
      // Gibt ein Promise zurück: true = kopiert, false = Zwischenablage nicht erlaubt
      e => {
        try {
          return navigator.clipboard.writeText(e.inhalt || e.name).then(
            () => true,
            () => false
          );
        } catch (x) {
          return Promise.resolve(false); // kein Zugriff auf die Zwischenablage
        }
      },
      e => `„${e.name}“ kopiert`
    ]
  },
  geraete: {
    core: 1,
    title: 'Geräte & Inventar',
    icon: 'device',
    desc: 'Geräte mit Kaufdatum, Garantie und Bedienungsanleitung.',
    fields: [
      F('name', 'Gerät', 'text', 1),
      F('raum', 'Raum'),
      F('kauf', 'Kaufdatum', 'date'),
      F('garantie', 'Garantie bis', 'date'),
      F('anleitung', 'Bedienungsanleitung (Link oder Ablageort)'),
      F('notiz', 'Notiz', 'note')
    ],
    sub: e =>
      [
        e.raum,
        e.kauf && 'gekauft ' + fmtDate(e.kauf),
        e.garantie && 'Garantie bis ' + fmtDate(e.garantie),
        e.anleitung && 'Anleitung: ' + e.anleitung
      ]
        .filter(Boolean)
        .join(' · '),
    alert: e =>
      e.garantie && diff(e.garantie, TODAY()) >= 0 && soon(e.garantie, 30)
        ? `Garantie von ${e.name} endet ${rel(e.garantie)}`
        : null
  },
  // Räume: Größe, Wandfarbe, Notizen – und welche Geräte dort stehen (Feld „Raum“ bei Geräte & Inventar)
  raeume: {
    core: 1,
    title: 'Räume',
    icon: 'house',
    desc: 'Jeder Raum mit Größe, Wandfarbe und was dort steht.',
    fields: [
      F('name', 'Raum', 'text', 1),
      F('etage', 'Etage'),
      F('groesse', 'Größe in m²', 'number'),
      F('farbe', 'Wandfarbe / Boden'),
      F('notiz', 'Notiz', 'note')
    ],
    sub: e => {
      const n = S.coll.geraete.filter(
        g =>
          String(g.raum || '')
            .trim()
            .toLowerCase() ===
          String(e.name || '')
            .trim()
            .toLowerCase()
      ).length;
      return [
        e.etage,
        e.groesse ? e.groesse + ' m²' : '',
        e.farbe,
        n ? n + (n > 1 ? ' Geräte' : ' Gerät') : '',
        e.notiz
      ]
        .filter(Boolean)
        .join(' · ');
    },
    summary: l => {
      const m2 = l.reduce((s, e) => s + (+e.groesse || 0), 0);
      return l.length > 1 && m2 ? `${l.length} Räume · zusammen ${Math.round(m2)} m²` : '';
    }
  },
  versicherungen: {
    core: 1,
    title: 'Versicherungen',
    icon: 'shield',
    desc: 'Policen, Beiträge und Fälligkeiten.',
    fields: [
      F('name', 'Versicherung', 'text', 1),
      F('art', 'Art', 'select', 0, [
        'Haftpflicht',
        'Hausrat',
        'Kranken',
        'Kfz',
        'Leben',
        'Rechtsschutz',
        'Wohngebäude',
        'Sonstige'
      ]),
      F('firma', 'Gesellschaft'),
      F('nummer', 'Vertragsnummer'),
      F('beitrag', 'Beitrag pro Monat (€)', 'money'),
      F('faellig', 'Nächste Fälligkeit / Verlängerung', 'date')
    ],
    sub: e =>
      [e.art, e.firma, e.beitrag && eur(e.beitrag) + '/Monat', e.faellig && 'fällig ' + fmtDate(e.faellig)]
        .filter(Boolean)
        .join(' · '),
    alert: e =>
      e.faellig && diff(e.faellig, TODAY()) >= 0 && soon(e.faellig, 30)
        ? `${e.name}: fällig ${rel(e.faellig)}`
        : null,
    summary: l =>
      l.length ? `Zusammen ${eur(l.reduce((a, e) => a + (+e.beitrag || 0), 0))} pro Monat` : null
  },
  dokumente: {
    core: 1,
    title: 'Wichtige Dokumente',
    icon: 'doc',
    desc: 'Wo liegt was – und wann läuft es ab?',
    fields: [
      F('name', 'Dokument', 'text', 1),
      F('kat', 'Kategorie', 'select', 0, [
        'Ausweis & Pass',
        'Urkunden',
        'Verträge',
        'Zeugnisse',
        'Medizin',
        'Finanzen',
        'Sonstiges'
      ]),
      F('person', 'Gehört zu', 'member'),
      F('ort', 'Ablageort'),
      F('gueltig', 'Gültig bis', 'date')
    ],
    sub: e =>
      [e.kat, mName(e.person), e.ort && 'liegt: ' + e.ort, e.gueltig && 'gültig bis ' + fmtDate(e.gueltig)]
        .filter(Boolean)
        .join(' · '),
    alert: e =>
      e.gueltig && soon(e.gueltig, 60)
        ? `${e.name}${e.person ? ' (' + mName(e.person) + ')' : ''} ${diff(e.gueltig, TODAY()) < 0 ? 'ist abgelaufen' : 'läuft ' + rel(e.gueltig) + ' ab'}`
        : null
  },
  wartung: {
    core: 1,
    title: 'Wartung & Reparaturen',
    icon: 'wrench',
    desc: 'Filterwechsel, Heizungswartung und alles mit Intervall.',
    fields: [
      F('name', 'Was', 'text', 1),
      F('geraet', 'Gerät / Ort'),
      F('intervall', 'Intervall in Monaten', 'number'),
      F('zuletzt', 'Zuletzt erledigt', 'date'),
      F('firma', 'Firma / Ansprechpartner'),
      F('kosten', 'Kosten (€)', 'money')
    ],
    next: e => (e.zuletzt && +e.intervall ? addMonths(e.zuletzt, +e.intervall) : null),
    sub: e => {
      const n = COLL.wartung.next(e);
      return [
        e.geraet,
        +e.intervall ? `alle ${e.intervall} Monate` : '',
        n && 'nächste: ' + fmtDate(n),
        e.firma
      ]
        .filter(Boolean)
        .join(' · ');
    },
    alert: e => {
      const n = COLL.wartung.next(e);
      return n && soon(n, 14)
        ? `${e.name} ${diff(n, TODAY()) < 0 ? 'ist überfällig' : 'steht ' + rel(n) + ' an'}`
        : null;
    },
    action: [
      'Heute erledigt',
      e => {
        e.zuletzt = TODAY();
      }
    ]
  },
  kontakte: {
    core: 1,
    title: 'Ansprechpartner & Handwerker',
    icon: 'phone',
    desc: 'Wer hilft, wenn etwas kaputt ist.',
    fields: [
      F('name', 'Name / Firma', 'text', 1),
      F('beruf', 'Bereich', 'select', 0, [
        'Elektriker',
        'Installateur',
        'Heizung',
        'Schornsteinfeger',
        'Hausverwaltung',
        'Vermieter',
        'Hausarzt',
        'Kinderarzt',
        'Sonstiges'
      ]),
      F('tel', 'Telefon', 'tel'),
      F('notiz', 'Notiz', 'note')
    ],
    sub: e => [e.beruf, e.tel, e.notiz].filter(Boolean).join(' · ')
  },
  budget: {
    title: 'Haushaltsbudget',
    icon: 'wallet',
    desc: 'Ausgaben im Blick behalten.',
    fields: [
      F('name', 'Ausgabe', 'text', 1),
      F('betrag', 'Betrag (€)', 'money', 1),
      F('kat', 'Kategorie', 'select', 0, [
        'Lebensmittel',
        'Wohnen',
        'Mobilität',
        'Kinder',
        'Freizeit',
        'Gesundheit',
        'Sonstiges'
      ]),
      F('datum', 'Datum', 'date'),
      F('wer', 'Bezahlt von', 'member')
    ],
    sub: e => [eur(e.betrag), e.kat, e.datum && fmtDate(e.datum), mName(e.wer)].filter(Boolean).join(' · '),
    summary: l => {
      const mo = TODAY().slice(0, 7);
      const m = l.filter(e => (e.datum || '').startsWith(mo));
      const by = {};
      m.forEach(e => (by[e.kat || 'Sonstiges'] = (by[e.kat || 'Sonstiges'] || 0) + (+e.betrag || 0)));
      return (
        `Diesen Monat: ${eur(m.reduce((a, e) => a + (+e.betrag || 0), 0))}` +
        (Object.keys(by).length
          ? ' · ' +
            Object.entries(by)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 3)
              .map(([k, v]) => `${k} ${eur(v)}`)
              .join(', ')
          : '')
      );
    }
  },
  vertraege: {
    title: 'Verträge & Abos',
    icon: 'sub',
    desc: 'Kündigungsfristen nicht vergessen.',
    fields: [
      F('name', 'Vertrag / Abo', 'text', 1),
      F('anbieter', 'Anbieter'),
      F('kosten', 'Kosten pro Monat (€)', 'money'),
      F('kuendigen', 'Kündigen bis', 'date'),
      F('notiz', 'Notiz', 'note')
    ],
    sub: e =>
      [e.anbieter, e.kosten && eur(e.kosten) + '/Monat', e.kuendigen && 'kündbar bis ' + fmtDate(e.kuendigen)]
        .filter(Boolean)
        .join(' · '),
    alert: e =>
      e.kuendigen && diff(e.kuendigen, TODAY()) >= 0 && soon(e.kuendigen, 30)
        ? `${e.name}: Kündigungsfrist endet ${rel(e.kuendigen)}`
        : null,
    summary: l =>
      l.length
        ? `${eur(l.reduce((a, e) => a + (+e.kosten || 0), 0))} pro Monat · ${eur(12 * l.reduce((a, e) => a + (+e.kosten || 0), 0))} pro Jahr`
        : null
  },
  ablage: {
    title: 'Dokumentenablage',
    icon: 'folder',
    desc: 'Fotos und Scans wichtiger Unterlagen an einem Ort.',
    fields: [
      F('name', 'Titel', 'text', 1),
      F('kat', 'Ordner', 'select', 0, [
        'Rechnungen',
        'Verträge',
        'Behörden',
        'Schule',
        'Gesundheit',
        'Garantiebelege',
        'Sonstiges'
      ]),
      F('datum', 'Datum', 'date'),
      F('datei', 'Foto / Scan (Bild, max. 400 KB)', 'file'),
      F('notiz', 'Notiz', 'note')
    ],
    sub: e => [e.kat, e.datum && fmtDate(e.datum), e.datei ? 'mit Bild' : ''].filter(Boolean).join(' · ')
  },
  geschenke: {
    title: 'Geschenke & Geburtstage',
    icon: 'gift',
    desc: 'Ideen sammeln und rechtzeitig besorgen.',
    fields: [
      F('name', 'Für wen', 'text', 1),
      F('anlass', 'Anlass', 'select', 0, ['Geburtstag', 'Weihnachten', 'Jahrestag', 'Hochzeit', 'Sonstiges']),
      F('datum', 'Datum', 'date'),
      F('idee', 'Geschenkidee'),
      F('budget', 'Budget (€)', 'money'),
      F('besorgt', 'Schon besorgt', 'check')
    ],
    check: 'besorgt',
    sub: e =>
      [e.anlass, e.datum && fmtDate(e.datum), e.idee, e.budget && eur(e.budget)].filter(Boolean).join(' · '),
    alert: e =>
      !e.besorgt && e.datum && diff(e.datum, TODAY()) >= 0 && soon(e.datum, 14)
        ? `Geschenk für ${e.name} besorgen (${rel(e.datum)})`
        : null
  },
  kinder: {
    title: 'Kinderorganisation',
    icon: 'child',
    desc: 'Schule, Kita und Hobbys der Kinder.',
    fields: [
      F('name', 'Was', 'text', 1),
      F('kind', 'Kind', 'member'),
      F('bereich', 'Bereich', 'select', 0, ['Schule', 'Kita', 'Hobby', 'Arzt', 'Freunde', 'Sonstiges']),
      F('wann', 'Wann (z. B. Di 16:00)'),
      F('datum', 'Wichtiges Datum', 'date'),
      F('notiz', 'Notiz', 'note')
    ],
    sub: e => [mName(e.kind), e.bereich, e.wann, e.datum && fmtDate(e.datum)].filter(Boolean).join(' · '),
    alert: e =>
      e.datum && diff(e.datum, TODAY()) >= 0 && soon(e.datum, 3)
        ? `${mName(e.kind) || 'Kinder'}: ${e.name} ${rel(e.datum)}`
        : null
  },
  haustiere: {
    title: 'Haustiere',
    icon: 'paw',
    desc: 'Fütterung, Tierarzt und Medikamente.',
    fields: [
      F('name', 'Aufgabe', 'text', 1),
      F('tier', 'Tier'),
      F('art', 'Art', 'select', 0, ['Fütterung', 'Tierarzt', 'Medikament', 'Pflege', 'Impfung']),
      F('wann', 'Wann (z. B. täglich 7:00)'),
      F('naechstes', 'Nächster Termin', 'date'),
      F('wer', 'Zuständig', 'member')
    ],
    sub: e =>
      [e.tier, e.art, e.wann, e.naechstes && 'nächstes: ' + fmtDate(e.naechstes), mName(e.wer)]
        .filter(Boolean)
        .join(' · '),
    alert: e =>
      e.naechstes && soon(e.naechstes, 3)
        ? `${e.tier ? e.tier + ': ' : ''}${e.name} ${diff(e.naechstes, TODAY()) < 0 ? 'ist überfällig' : rel(e.naechstes)}`
        : null
  },
  putzplan: {
    title: 'Putzplan',
    icon: 'broom',
    desc: 'Räume und Reinigungsintervalle.',
    fields: [
      F('name', 'Aufgabe', 'text', 1),
      F('raum', 'Raum'),
      F('intervall', 'Alle … Tage', 'number', 1),
      F('zuletzt', 'Zuletzt geputzt', 'date'),
      F('wer', 'Zuständig', 'member')
    ],
    next: e => (e.zuletzt && +e.intervall ? addDays(e.zuletzt, +e.intervall) : TODAY()),
    sub: e => {
      const n = COLL.putzplan.next(e);
      return [e.raum, `alle ${e.intervall} Tage`, 'nächstes Mal: ' + dayLabel(n), mName(e.wer)]
        .filter(Boolean)
        .join(' · ');
    },
    alert: e => {
      const n = COLL.putzplan.next(e);
      return n <= TODAY() ? `Putzplan: ${e.name}${e.raum ? ' (' + e.raum + ')' : ''} ist dran` : null;
    },
    action: [
      'Geputzt',
      e => {
        e.zuletzt = TODAY();
      }
    ]
  },
  notfall: {
    title: 'Notfallinformationen',
    icon: 'sos',
    desc: 'Wichtige Nummern und Infos für den Ernstfall.',
    fields: [
      F('name', 'Name', 'text', 1),
      F('art', 'Art', 'select', 0, ['Notruf', 'Arzt', 'Familie', 'Nachbarn', 'Schule / Kita', 'Sonstiges']),
      F('tel', 'Telefon', 'tel'),
      F('info', 'Info (Allergien, Blutgruppe, Schlüssel …)', 'note')
    ],
    sub: e => [e.art, e.tel, e.info].filter(Boolean).join(' · ')
  },
  urlaub: {
    title: 'Urlaubsplanung',
    icon: 'plane',
    desc: 'Packlisten und Reisevorbereitung.',
    fields: [
      F('name', 'Was einpacken / erledigen', 'text', 1),
      F('reise', 'Reise'),
      F('wer', 'Für wen', 'member'),
      F('datum', 'Bis wann', 'date'),
      F('erledigt', 'Erledigt', 'check')
    ],
    check: 'erledigt',
    sub: e => [e.reise, mName(e.wer), e.datum && 'bis ' + fmtDate(e.datum)].filter(Boolean).join(' · '),
    summary: l => (l.length ? `${l.filter(e => e.erledigt).length} von ${l.length} erledigt` : null)
  }
};
const MODS = Object.keys(COLL).filter(k => !COLL[k].core);
