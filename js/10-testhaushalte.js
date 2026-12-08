// WirHaus · Testhaushalte
// 30 erfundene Haushalte für den Selbsttest.

const SURN = [
  'Müller',
  'Schmidt',
  'Yılmaz',
  'Schneider',
  'Fischer',
  'Weber',
  'Kowalski',
  'Meyer',
  'Wagner',
  'Becker',
  'Hoffmann',
  'Nguyen',
  'Schulz',
  'Koch',
  'Richter',
  'Klein',
  'Wolf',
  'Neumann',
  'Schwarz',
  'Popović',
  'Zimmermann',
  'Braun',
  'Krüger',
  'Hartmann',
  'Lange',
  'Werner',
  'Krause',
  'Lehmann',
  'Schmid',
  'Öztürk'
];
const FM = [
  'Peter',
  'Ahmet',
  'Lukas',
  'Jonas',
  'Daniel',
  'Michael',
  'Tobias',
  'Marco',
  'Sven',
  'Thomas',
  'Jan',
  'Florian',
  'Stefan',
  'Murat',
  'David',
  'Christian',
  'Kevin',
  'Matthias',
  'Ali',
  'Andreas',
  'Patrick',
  'Sebastian',
  'Tim',
  'Nico',
  'Felix',
  'Paul',
  'Max',
  'Julian',
  'Simon',
  'Oliver'
];
const FF = [
  'Anna',
  'Ayşe',
  'Laura',
  'Julia',
  'Sarah',
  'Lisa',
  'Katrin',
  'Nina',
  'Sandra',
  'Maria',
  'Elif',
  'Christina',
  'Melanie',
  'Jana',
  'Sophie',
  'Lea',
  'Svenja',
  'Nadine',
  'Fatma',
  'Miriam',
  'Carina',
  'Vanessa',
  'Hannah',
  'Lena',
  'Clara',
  'Eva',
  'Petra',
  'Judith',
  'Sabine',
  'Franziska'
];
const KN = [
  'Mia',
  'Ben',
  'Emma',
  'Noah',
  'Lina',
  'Leon',
  'Ella',
  'Finn',
  'Mila',
  'Elias',
  'Ida',
  'Emil',
  'Leni',
  'Henry',
  'Marie',
  'Theo',
  'Zeynep',
  'Can',
  'Amelie',
  'Luca',
  'Frieda',
  'Jakob',
  'Nele',
  'Karl'
];
const TPL = [
  ['Müll rausbringen', 'weekly'],
  ['Bad putzen', 'weekly'],
  ['Wäsche waschen', 'weekly'],
  ['Staubsaugen', 'weekly'],
  ['Spülmaschine ausräumen', 'daily'],
  ['Pflanzen gießen', 'weekly'],
  ['Großeinkauf erledigen', 'weekly'],
  ['Altpapier wegbringen', 'biweekly'],
  ['Bettwäsche wechseln', 'biweekly'],
  ['Küche wischen', 'weekly'],
  ['Rechnungen prüfen', 'monthly'],
  ['Auto tanken', 'none']
];
const KTPL = [
  ['Hausaufgaben kontrollieren', 'daily'],
  ['Kinderzimmer aufräumen', 'weekly'],
  ['Pausenbrote vorbereiten', 'daily'],
  ['Sportsachen packen', 'weekly'],
  ['Elternbrief unterschreiben', 'none']
];
const POOL = [
  ['Milch', '2 l'],
  ['Brot', '1'],
  ['Eier', '10 Stück'],
  ['Bananen', '1 Bund'],
  ['Käse', '200 g'],
  ['Nudeln', '2 Packungen'],
  ['Tomaten', '500 g'],
  ['Joghurt', '4'],
  ['Kaffee', '500 g'],
  ['Zahnpasta', '1'],
  ['Duschgel', '1'],
  ['Windeln', '1 Packung'],
  ['Waschmittel', '1'],
  ['Müllbeutel', '1 Rolle'],
  ['Küchenrolle', '2'],
  ['Äpfel', '1 kg'],
  ['Haferflocken', '500 g'],
  ['Butter', '1']
];
const ACT = ['Fußballtraining', 'Schwimmkurs', 'Musikschule', 'Turnen', 'Reiten', 'Judo'];
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
function genHousehold(i, lite) {
  const r = rng(1000 + i * 7919),
    pick = a => a[Math.floor(r() * a.length)],
    t = TODAY(),
    y = +t.slice(0, 4),
    ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const fam = i < 24,
    singleF = [5, 11, 17].includes(i),
    singleM = [8, 20].includes(i),
    sn = SURN[i];
  const h = baseHousehold(fam ? `Familie ${sn}` : '', 'familie');
  h.type = fam ? 'familie' : 'paar';
  const bd = age => `${y - age}-${pad(ri(1, 12))}-${pad(ri(1, 28))}`;
  let mom, dad;
  if (fam) {
    if (!singleM) dad = addMember(h, FM[i], 'Papa', bd(ri(29, 52)));
    if (!singleF) mom = addMember(h, FF[i], 'Mama', bd(ri(28, 50)));
    const n = i % 7 === 0 ? 4 : ri(1, 3);
    for (let k = 0; k < n; k++) addMember(h, KN[(i * 3 + k) % KN.length], 'Kind', bd(ri(1, 16)));
  } else {
    const a = addMember(h, i === 27 ? FM[i] : FF[i], 'Partner/in', bd(ri(24, 60))),
      b = addMember(h, i === 28 ? FF[(i + 5) % 30] : FM[(i + 7) % 30], 'Partner/in', bd(ri(24, 60)));
    h.name = `${a.name} & ${b.name} ${sn}`;
  }
  // testende Person: in Familien mit geradem Index der Vater, Alleinerziehende selbst, sonst die Mutter
  const tester = fam ? (singleF ? dad : singleM ? mom : i % 2 === 0 ? dad : mom) : h.members[0];
  h.me = tester.id;
  h.tester = tester.id;
  h.testerLabel = `${tester.name} (${tester.role === 'Papa' ? 'Vater' : tester.role === 'Mama' ? 'Mutter' : 'Partner/in'})`;
  if (lite) return h;
  const prev = S;
  S = h;
  const kids = h.members.filter(m => m.role === 'Kind');
  const tp = TPL.slice()
    .sort(() => r() - 0.5)
    .slice(0, ri(6, 9))
    .concat(
      kids.length
        ? KTPL.slice()
            .sort(() => r() - 0.5)
            .slice(0, ri(1, 3))
        : []
    );
  for (const [title, repeat] of tp) {
    const due = addDays(t, ri(-2, 6)),
      done = due <= t && r() < 0.25;
    h.tasks.push({
      id: uid(),
      title,
      who: null,
      due,
      prio: r() < 0.2 ? 'hoch' : r() < 0.3 ? 'niedrig' : 'normal',
      repeat,
      rotate: r() < 0.4,
      remind: true,
      done,
      doneAt: done ? t : '',
      doneBy: ''
    });
  }
  rebalance();
  h.tasks.forEach(x => {
    if (x.done) {
      x.who = x.who || h.members[0].id;
      x.doneBy = x.who;
    }
  });
  h.tasks.push({
    id: uid(),
    title: 'Kleinigkeit ohne Termin',
    who: null,
    due: '',
    prio: 'niedrig',
    repeat: 'none',
    rotate: false,
    remind: false,
    done: false,
    doneAt: '',
    doneBy: ''
  });
  const E = (title, date, time, type, members, repeat) =>
    h.events.push({
      id: uid(),
      title,
      date,
      time,
      type,
      members,
      repeat: repeat || 'none',
      remind: true,
      note: ''
    });
  E(
    pick(['Restmüll', 'Biotonne', 'Gelbe Tonne']) + '-Abfuhr',
    addDays(t, ri(0, 6)),
    '06:00',
    'muell',
    [],
    'weekly'
  );
  if (fam) {
    kids.forEach((k, j) => {
      if (j < 2)
        E(
          `${ACT[(i + j) % ACT.length]} ${k.name}`,
          addDays(t, ri(0, 6)),
          `${ri(14, 17)}:${pick(['00', '30'])}`,
          'freizeit',
          [k.id],
          'weekly'
        );
    });
    E('Elternabend', addDays(t, ri(3, 25)), '19:30', 'schule', [tester.id]);
    E(`Kinderarzt ${kids[0].name}`, addDays(t, ri(1, 20)), `${ri(8, 11)}:15`, 'arzt', [
      kids[0].id,
      tester.id
    ]);
    E(
      'Familienausflug',
      addDays(t, ri(5, 30)),
      '10:00',
      'familie',
      h.members.map(m => m.id)
    );
  } else {
    E(
      'Abendessen mit Freunden',
      addDays(t, ri(2, 10)),
      '19:00',
      'familie',
      h.members.map(m => m.id)
    );
    E('Yoga', addDays(t, ri(0, 6)), '18:30', 'freizeit', [h.members[0].id], 'weekly');
    E('Zahnarzt', addDays(t, ri(3, 30)), '08:30', 'arzt', [h.members[1].id]);
  }
  for (const [title, qty] of POOL.slice()
    .sort(() => r() - 0.5)
    .slice(0, ri(5, 9)))
    if (kids.length || title !== 'Windeln')
      h.shop.push({
        id: uid(),
        title,
        qty,
        cat: guessCat(title),
        done: r() < 0.2,
        by: pick(h.members).id,
        at: t
      });
  h.favs = [
    { title: 'Milch', qty: '2 l', cat: 'Lebensmittel' },
    { title: 'Brot', qty: '1', cat: 'Lebensmittel' }
  ];
  h.shopRepeat = [
    { id: uid(), title: 'Kaffee', qty: '500 g', cat: 'Lebensmittel', every: 14, last: addDays(t, -ri(0, 13)) }
  ];
  const C = (k, e) => h.coll[k].push({ id: uid(), ...e });
  C('geraete', {
    name: 'Waschmaschine',
    raum: 'Bad',
    kauf: addMonths(t, -ri(3, 60)),
    garantie: addMonths(t, ri(-12, 14))
  });
  C('geraete', { name: 'Geschirrspüler', raum: 'Küche', kauf: addMonths(t, -ri(3, 60)) });
  C('wartung', {
    name: 'Heizungswartung',
    geraet: 'Heizung',
    intervall: 12,
    zuletzt: addMonths(t, -ri(2, 13))
  });
  C('kontakte', { name: 'Hausverwaltung', beruf: 'Hausverwaltung' });
  h.modules.putzplan = true;
  ['Bad', 'Küche', 'Flur'].forEach(raum =>
    C('putzplan', {
      name: raum + ' putzen',
      raum,
      intervall: pick([7, 7, 14]),
      zuletzt: addDays(t, -ri(0, 14)),
      wer: pick(h.members).id
    })
  );
  if (r() < 0.35) {
    h.modules.haustiere = true;
    const tier = pick(['Hund Bello', 'Katze Minka', 'Kaninchen Hoppel']);
    C('haustiere', {
      name: 'Füttern',
      tier,
      art: 'Fütterung',
      wann: 'täglich 7:00 und 18:00',
      wer: pick(h.members).id
    });
    C('haustiere', { name: 'Impfung', tier, art: 'Impfung', naechstes: addDays(t, ri(1, 40)) });
  }
  if (r() < 0.5) {
    h.modules.budget = true;
    ['Wocheneinkauf', 'Tanken', 'Kino'].forEach((n, j) =>
      C('budget', {
        name: n,
        betrag: ri(15, 140) + 0.5 * j,
        kat: ['Lebensmittel', 'Mobilität', 'Freizeit'][j],
        datum: addDays(t, -ri(0, 10)),
        wer: tester.id
      })
    );
  }
  if (fam && r() < 0.5) {
    h.modules.kinder = true;
    C('kinder', { name: 'Schulfotos', kind: kids[0].id, bereich: 'Schule', datum: addDays(t, ri(1, 20)) });
  }
  S = prev;
  return h;
}
