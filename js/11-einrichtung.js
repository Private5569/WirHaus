// WirHaus · Erste Schritte
// Einrichtung beim ersten Öffnen, kurze Tour und die Tipps.

const INTERESTS = [
  ['fair', 'Aufgaben fair verteilen', 'users'],
  ['termine', 'Termine & Kalender', 'cal'],
  ['einkauf', 'Gemeinsam einkaufen', 'cart'],
  ['putzplan', 'Putzplan', 'broom', 'putzplan'],
  ['kinder', 'Kinder organisieren', 'child', 'kinder'],
  ['haustiere', 'Haustiere', 'paw', 'haustiere'],
  ['budget', 'Ausgaben im Blick', 'wallet', 'budget'],
  ['vertraege', 'Verträge & Abos', 'sub', 'vertraege'],
  ['geschenke', 'Geschenke & Geburtstage', 'gift', 'geschenke'],
  ['urlaub', 'Urlaub planen', 'plane', 'urlaub'],
  ['ablage', 'Dokumente ablegen', 'folder', 'ablage'],
  ['notfall', 'Notfallinfos', 'sos', 'notfall']
];
const HTYPES = [
  ['familie', 'Familie mit Kindern', 'child'],
  ['allein-erz', 'Alleinerziehend', 'users'],
  ['paar', 'Paar', 'users'],
  ['wg', 'WG', 'house'],
  ['allein', 'Ich wohne allein', 'home']
];
const TUT = [
  [
    'home',
    '#0A7AFF',
    'Eure Startseite',
    'Hier steht, was heute dran ist – und wer was zu tun hat. Mit „+ Aufgabe“, „+ Termin“ und „+ Einkauf“ tragt ihr blitzschnell etwas ein.'
  ],
  [
    'check',
    '#28A745',
    'Abhaken & Löschen',
    'Kreis antippen = erledigt. Nach links wischen = löschen. Vertippt? Einfach „Rückgängig“.'
  ],
  [
    'plus',
    '#F26B1D',
    'Schnell eintragen',
    'Oben auf jeder Seite eintippen und Enter – fertig. „Zahnarzt 15 Uhr“ oder „2 l Milch“ versteht WirHaus von selbst.'
  ],
  [
    'bell',
    '#A04FD9',
    'Erinnerungen',
    'Die Glocke oben zeigt, was heute wichtig ist: Überfälliges, Termine, Geburtstage und Fristen.'
  ],
  [
    'cart',
    '#F0365E',
    'Zusammen einkaufen',
    'Alle schreiben auf dieselbe Liste. Im Laden einfach abhaken – zuhause sieht man es sofort.'
  ]
];
// 6 Schritte bis zur Startseite. Die kurze Tour (Schritt 7) läuft nur noch auf Wunsch (Einstellungen → „Kurze Tour“):
// vorher kamen nach der Einrichtung 5 Erklär-Bildschirme – die Karte „Erste Schritte“ zeigt dasselbe beim Benutzen.
const OBSTEPS = 6;
let OB = null;
const obDone = () => {
  try {
    localStorage.setItem('wirhaus-onboarded', '1');
  } catch (e) {}
};
const obSeen = () => {
  try {
    return !!localStorage.getItem('wirhaus-onboarded');
  } catch (e) {
    return false;
  }
};
const newCode = () =>
  'WH-' +
  Math.random().toString(36).slice(2, 6).toUpperCase() +
  '-' +
  Math.random().toString(36).slice(2, 6).toUpperCase();
function obStart(step) {
  OB = {
    step: step || 1,
    int: new Set(['fair', 'termine', 'einkauf']),
    me: { name: '', role: 'Mama', color: COLORS[0], birthday: '' },
    mem: [],
    type: '',
    name: '',
    land: (S && S.settings && S.settings.land) || '',
    sug: null,
    muell: { on: true, wd: '2', every: 'biweekly', kind: 'Restmüll' },
    tut: 0,
    only: step === 7,
    err: ''
  };
  const o = $('#ob');
  o.hidden = false;
  scrollLock();
  obRender();
}
function obClose() {
  OB = null;
  const o = $('#ob');
  o.hidden = true;
  o.innerHTML = '';
  scrollLock();
}
function obSuggest() {
  const kids = OB.mem.some(m => m.role === 'Kind'),
    pets = OB.int.has('haustiere');
  const L = [
    ['Müll rausbringen', 'weekly'],
    ['Spülmaschine ausräumen', 'daily'],
    ['Wäsche waschen', 'weekly'],
    ['Bad putzen', 'weekly'],
    ['Staubsaugen', 'weekly'],
    ['Großeinkauf erledigen', 'weekly'],
    ['Bettwäsche wechseln', 'biweekly'],
    ['Pflanzen gießen', 'weekly', 0, 0],
    ['Rechnungen prüfen', 'monthly', 0, 0]
  ];
  if (OB.type === 'wg') L.push(['Gemeinsame Küche putzen', 'weekly']);
  if (kids)
    L.push(
      ['Schulranzen packen', 'daily', 1],
      ['Kinderzimmer aufräumen', 'weekly', 1],
      ['Pausenbrote vorbereiten', 'daily'],
      ['Elternbriefe durchsehen', 'weekly']
    );
  if (pets) L.push(['Haustier füttern', 'daily'], ['Tierarzt-Termine prüfen', 'monthly', 0, 0]);
  const old = OB.sug ? Object.fromEntries(OB.sug.map(s => [s.title, s.on])) : {};
  // Nichts ist vorausgewählt: die Familie entscheidet selbst, was sie wirklich braucht.
  OB.sug = L.map(([title, repeat, kid]) => ({
    title,
    repeat,
    kid: !!kid,
    on: title in old ? old[title] : false
  }));
}
function obBuild(o) {
  const type = o.type === 'allein-erz' ? 'familie' : o.type || 'familie';
  const h = baseHousehold(o.name.trim() || (type === 'familie' ? 'Unsere Familie' : 'Unser Zuhause'), type);
  h.settings.land = o.land || '';
  const me = addMember(h, o.me.name.trim(), o.me.role, o.me.birthday || '', { color: o.me.color });
  h.me = me.id;
  const free = COLORS.filter(c => c !== o.me.color);
  o.mem.forEach((x, i) =>
    addMember(h, x.name, x.role, '', {
      color: free[i % free.length],
      phone: x.phone || '',
      // nur das Geburtsjahr (ungefähr) – ein genauer Geburtstag kann später im Profil eingetragen werden
      born: x.age !== '' && x.age != null ? new Date().getFullYear() - x.age : ''
    })
  );
  INTERESTS.forEach(([k, , , mod]) => {
    if (mod && o.int.has(k)) h.modules[mod] = true;
  });
  const prev = S;
  S = h;
  const t = TODAY(),
    kids = h.members.filter(m => m.role === 'Kind');
  let n = 0;
  const push = (title, repeat, who) => {
    const due =
      repeat === 'daily'
        ? t
        : addDays(
            t,
            n++ % (repeat === 'weekly' ? 7 : repeat === 'biweekly' ? 14 : repeat === 'monthly' ? 28 : 1)
          );
    h.tasks.push({
      id: uid(),
      title,
      who: who || pickFair(due, undefined, title),
      due,
      prio: 'normal',
      repeat,
      rotate: !who,
      remind: true,
      done: false,
      doneAt: '',
      doneBy: ''
    });
  };
  for (const s of (o.sug || []).filter(s => s.on)) {
    if (s.kid && kids.length)
      kids.forEach(k => push(kids.length > 1 ? `${s.title} (${k.name})` : s.title, s.repeat, k.id));
    else push(s.title, s.repeat);
  }
  if (o.muell && o.muell.on) {
    let d = t;
    for (let g = 0; g < 7 && parse(d).getDay() !== +o.muell.wd; g++) d = addDays(d, 1);
    h.events.push({
      id: uid(),
      title: o.muell.kind + '-Abfuhr',
      date: d,
      time: '06:00',
      type: 'muell',
      members: [],
      repeat: o.muell.every,
      hol: 'shift',
      remind: true,
      note: ''
    });
  }
  h.welcome = true;
  S = prev;
  return h;
}
function obFinish() {
  const h = obBuild(OB);
  STORE.households.own = h;
  STORE.current = 'own';
  S = h;
  migrate(S);
  CAL = null;
  FILTER = 'alle';
  obDone();
  lsSet('wirhaus-help-seen', '1'); // die Tour war gerade Teil der Einrichtung
  obClose();
  save();
  go('start');
  toast('Euer WirHaus ist eingerichtet');
}
function obNext() {
  const o = OB;
  o.err = '';
  if (o.step === 3 && !o.me.name.trim()) {
    o.err = 'Bitte gib deinen Namen ein.';
    return obRender();
  }
  if (o.step === 4) {
    const i = $('#ob-mem-name');
    if (i && i.value.trim()) obAddMem();
  }
  if (o.step === 4 && !o.type) {
    const kids = o.mem.some(m => m.role === 'Kind'),
      adults = o.mem.filter(m => m.role !== 'Kind').length;
    o.type = kids
      ? adults
        ? 'familie'
        : 'allein-erz'
      : adults === 1 && o.mem.length === 1
        ? 'paar'
        : o.mem.length
          ? 'wg'
          : 'allein';
  }
  if (o.step === 4) obRoleFit();
  if (o.step === 5) obSuggest();
  if (o.step === OBSTEPS && !o.only) return obFinish();
  if (o.step === 7) {
    if (o.tut < TUT.length - 1) {
      o.tut++;
      return obRender();
    }
    if (o.only) {
      obClose();
      return;
    }
    return obFinish();
  }
  o.step++;
  obRender();
  const el = $('#ob');
  if (el) el.scrollTop = 0;
}
// „Ich bin: Mama“ ist nur für Familien ein guter Vorschlag. Hat die Person ihre Rolle nicht selbst gewählt,
// passt WirHaus sie an den Haushalt an (WG → Mitbewohner/in, Paar → Partner/in).
function obRoleFit() {
  const o = OB;
  if (!o || o.me.roleSet) return;
  o.me.role = o.type === 'wg' ? 'Mitbewohner/in' : o.type === 'paar' ? 'Partner/in' : 'Mama';
}
function obBack() {
  const o = OB;
  o.err = '';
  if (o.step === 7 && o.tut > 0) {
    o.tut--;
    return obRender();
  }
  if (o.step === 7 && o.only) return obClose();
  if (o.step > 1) {
    o.step--;
    obRender();
  }
}
function obAddMem() {
  const i = $('#ob-mem-name'),
    r = $('#ob-mem-role');
  const name = i ? i.value.trim() : '';
  if (!name) {
    OB.err = 'Bitte einen Namen eingeben.';
    return obRender();
  }
  const ag = $('#ob-mem-age'),
    age = ag && ag.value !== '' ? Math.max(0, Math.min(25, Math.round(+ag.value))) : '';
  OB.mem.push({ name, role: r ? r.value : 'Kind', age });
  OB.err = '';
  obRender();
  const n = $('#ob-mem-name');
  if (n && !TEST) n.focus();
}
function obRender() {
  const o = OB,
    el = $('#ob');
  if (!o || !el) return;
  const sel = (v, list, attr) =>
    `<select ${attr}>${list
      .map(x => {
        const [a, b] = Array.isArray(x) ? x : [x, x];
        return `<option value="${esc(a)}" ${String(v) === String(a) ? 'selected' : ''}>${esc(b)}</option>`;
      })
      .join('')}</select>`;
  const err = o.err ? `<p class="err" role="alert" style="margin-top:10px">${esc(o.err)}</p>` : '';
  const back = `<button class="btn sec2" data-act="ob-back">Zurück</button>`,
    next = l => `<button class="btn" data-act="ob-next">${l || 'Weiter'}</button>`;
  let body = '',
    foot = '';
  if (o.step === 1) {
    body = `<div class="ob-hero"><svg class="ob-logo"><use href="#logo"/></svg><h1 style="margin-top:22px">Willkommen bei WirHaus</h1><p class="sub" style="margin:6px auto 0;max-width:400px">Die App, die euren Haushalt mitdenkt – damit nicht alles an einer Person hängen bleibt.</p><button class="btn small sec2" data-act="ob-code" style="margin-top:14px">${ic('users')}Ich habe einen Einladungscode</button></div>
  <div class="ob-list"><div class="ob-li"><span class="ti">${ic('users')}</span>Wer macht was – fair verteilt, auch wenn jemand unterwegs ist</div><div class="ob-li"><span class="ti t2">${ic('cal')}</span>Termine, Müllabfuhr und Feiertage an einem Ort</div><div class="ob-li"><span class="ti">${ic('bell')}</span>Erinnert die Richtigen – nicht immer dieselbe Person</div></div>
  <p class="note" style="text-align:center;margin-top:16px">In 2 Minuten eingerichtet. Ohne Konto, ohne E-Mail.</p>
  ${betaNote()}
`;
    foot = `<button class="btn sec2" data-act="ob-demo">Umschauen</button>${next('Los geht’s')}`;
  } else if (o.step === 2) {
    body = `<h1>Was soll WirHaus euch abnehmen?</h1><p class="sub" style="margin:0">Wähle alles, was passt. Du kannst es später jederzeit ändern.</p>
  <div class="ob-grid">${INTERESTS.map(([k, l, icn]) => `<button class="ob-tile" data-act="ob-int" data-k="${k}" aria-pressed="${o.int.has(k)}"><span class="ti">${ic(icn)}</span>${l}</button>`).join('')}</div>`;
    foot = back + next();
  } else if (o.step === 3) {
    const ini = (o.me.name.trim()[0] || '?').toUpperCase();
    body = `<h1>Wer bist du?</h1><p class="sub" style="margin:0">So erkennen dich die anderen in WirHaus.</p>
  <div style="display:flex;justify-content:center;margin-top:16px"><div class="face" style="--c:${esc(o.me.color)};flex:none;width:136px"><span class="big" id="ob-prev-i">${esc(ini)}</span><span class="fb"><span class="fn" id="ob-prev-n">${esc(o.me.name.trim() || 'Dein Name')}</span><span class="fs">${esc(o.me.role)}</span></span></div></div>
  <div class="ob-form"><label class="fld">Dein Vorname *<input id="ob-name" data-ob="me.name" value="${esc(o.me.name)}" autocomplete="given-name" placeholder="z. B. Sandra"></label>
  <label class="fld half">Ich bin${sel(
    o.me.role,
    ROLES.filter(r => r !== 'Kind'),
    'data-ob="me.role" data-rerender="1"'
  )}</label><label class="fld half">Geburtstag<input type="date" data-ob="me.birthday" value="${esc(o.me.birthday)}"></label>
  <div class="fld">Deine Farbe<div class="swatches" role="group" aria-label="Farbe">${COLORS.map((c, i) => `<button data-act="ob-color" data-c="${c}" aria-pressed="${o.me.color === c}" aria-label="${['Grün', 'Orange', 'Blau', 'Lila', 'Gelb', 'Pink', 'Türkis', 'Grau'][i]}" style="background:${c}"></button>`).join('')}</div></div></div>${err}`;
    foot = back + next();
  } else if (o.step === 4) {
    body = `<h1>Wer wohnt mit dir?</h1><p class="sub" style="margin:0">Trag alle ein – auch Kinder ohne eigenes Handy. Einladen kannst du sie am Ende.</p>
  ${o.mem.map((m, i) => `<div class="ob-row"><span class="av" style="background:${COLORS.filter(c => c !== o.me.color)[i % 7]}">${esc(m.name[0].toUpperCase())}</span><span class="tmain" style="min-height:0"><span class="t">${esc(m.name)}</span><span class="m">${esc(m.role)}${m.age !== '' && m.age != null ? ' · ' + esc(m.age) + ' Jahre' : ''}</span></span><button class="ib" data-act="ob-rm" data-i="${i}" aria-label="${esc(m.name)} entfernen">${ic('x')}</button></div>`).join('')}
  <div class="ob-form"><label class="fld">Name<input id="ob-mem-name" placeholder="z. B. Markus" autocomplete="off"></label>
  <label class="fld half">Rolle${sel(o.mem.some(m => m.role !== 'Kind') ? 'Kind' : 'Partner/in', ROLES, 'id="ob-mem-role"')}</label><label class="fld half">Alter (bei Kindern)<input id="ob-mem-age" type="number" min="0" max="25" inputmode="numeric" placeholder="z. B. 8"></label>
  <button class="btn sec2" data-act="ob-add" style="min-height:50px">${ic('plus')}Hinzufügen</button></div>
  <p class="note" style="margin:8px 0 0">Mit dem Alter bekommen Kinder nur Aufgaben, die sie auch schaffen – Bügeln oder Kochen erst, wenn sie alt genug sind.</p>${err}
  ${o.mem.length ? '' : '<p class="note" style="margin-top:14px">Du wohnst allein? Dann einfach auf „Weiter“.</p>'}`;
    foot = back + next();
  } else if (o.step === 5) {
    body = `<h1>Was für ein Haushalt seid ihr?</h1><p class="sub" style="margin:0">Danach richten sich unsere Vorschläge.</p>
  <div class="ob-grid">${HTYPES.map(([k, l, icn]) => `<button class="ob-tile" data-act="ob-type" data-t="${k}" aria-pressed="${o.type === k}"><span class="ti">${ic(icn)}</span>${l}</button>`).join('')}</div>
  <div class="ob-form"><label class="fld">Name eures Haushalts<input data-ob="name" value="${esc(o.name)}" placeholder="z. B. Familie Becker"></label>
  <label class="fld">Bundesland (für Feiertage im Kalender)${sel(o.land, LANDS, 'data-ob="land"')}</label></div>`;
    foot = back + next();
  } else if (o.step === 6) {
    const mods = INTERESTS.filter(([k, , , m]) => m && o.int.has(k)).map(x => x[1]);
    body = `<h1>Was wollt ihr euch aufteilen?</h1><p class="sub" style="margin:0">Nichts ist vorgegeben. Tippt nur an, was bei euch wirklich anfällt – WirHaus verteilt es fair. Alles andere könnt ihr später gemeinsam im Familienrat vorschlagen.</p>
  <h2 style="margin:18px 0 2px">Routinen</h2>${o.sug.map((s, i) => `<label class="ob-sug"><input type="checkbox" data-sug="${i}" ${s.on ? 'checked' : ''}><span class="tmain" style="min-height:0"><span class="t">${esc(s.title)}</span><span class="m">${REPL[s.repeat]}${s.kid ? ' · für die Kinder' : ' · wird fair verteilt'}</span></span></label>`).join('')}
  <h2 style="margin:20px 0 2px">Müllabfuhr</h2><div class="card" style="margin-top:8px"><label class="fld chkf"><input type="checkbox" data-ob="muell.on" ${o.muell.on ? 'checked' : ''}>In den Kalender eintragen</label>
  <div class="ob-form" style="margin-top:12px"><label class="fld">Tonne${sel(o.muell.kind, ['Restmüll', 'Biotonne', 'Gelber Sack', 'Papiertonne'], 'data-ob="muell.kind"')}</label>
  <label class="fld half">Wochentag${sel(
    o.muell.wd,
    [
      ['1', 'Montag'],
      ['2', 'Dienstag'],
      ['3', 'Mittwoch'],
      ['4', 'Donnerstag'],
      ['5', 'Freitag'],
      ['6', 'Samstag']
    ],
    'data-ob="muell.wd"'
  )}</label><label class="fld half">Rhythmus${sel(
    o.muell.every,
    [
      ['weekly', 'Jede Woche'],
      ['biweekly', 'Alle 2 Wochen']
    ],
    'data-ob="muell.every"'
  )}</label></div>
  <p class="note" style="margin:10px 0 0">An Feiertagen rutscht der Termin automatisch einen Werktag nach hinten.</p></div>
  ${mods.length ? `<p class="note" style="margin-top:16px">Wird eingeschaltet: <b>${mods.map(esc).join(', ')}</b></p>` : ''}`;
    foot = back + next('Fertig – los geht’s');
  } else {
    const [icn, c, ti, tx] = TUT[o.tut];
    body = `<div class="ob-tut"><p class="eyebrow">Kurze Tour · ${o.tut + 1} von ${TUT.length}</p><div class="big" style="--c:${c}">${ic(icn)}</div><h1>${ti}</h1><p>${tx}</p><div class="dots2">${TUT.map((_, i) => `<i class="${i === o.tut ? 'on' : ''}"></i>`).join('')}</div></div>`;
    foot =
      (o.tut || !o.only ? back : '') +
      next(o.tut < TUT.length - 1 ? 'Weiter' : o.only ? 'Fertig' : 'Zur Startseite');
  }
  const pct = Math.round((Math.min(o.step, OBSTEPS) / OBSTEPS) * 100);
  const top = o.only
    ? `<span></span><span></span><button class="link" data-act="ob-close">Schließen</button>`
    : o.step === 1
      ? ''
      : `<button class="ib" data-act="ob-back" aria-label="Zurück">${ic('left')}</button><div><small>Schritt ${o.step} von ${OBSTEPS}</small><div class="ob-prog"><i style="width:${pct}%"></i></div></div>${o.step === 7 ? '<button class="link" data-act="ob-skip">Überspringen</button>' : o.step === 2 ? '<button class="link" data-act="ob-next">Später</button>' : '<span></span>'}`;
  el.innerHTML = `<div class="ob-in"><div class="ob-top">${top}</div><div class="ob-body" key="${o.step}-${o.tut}">${body}</div><div class="ob-foot">${foot}</div></div>`;
}
$('#ob').addEventListener('input', e => {
  const t = e.target;
  if (!OB) return;
  if (t.dataset.sug != null) {
    OB.sug[+t.dataset.sug].on = t.checked;
    return;
  }
  const k = t.dataset.ob;
  if (!k) return;
  const [a, b] = k.split('.'),
    v = t.type === 'checkbox' ? t.checked : t.value;
  if (b) OB[a][b] = v;
  else OB[a] = v;
  if (k === 'me.role') OB.me.roleSet = true;
  if (k === 'me.name') {
    const n = t.value.trim();
    $('#ob-prev-i').textContent = (n[0] || '?').toUpperCase();
    $('#ob-prev-n').textContent = n || 'Dein Name';
  }
  if (t.dataset.rerender) obRender();
});
$('#ob').addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.target.id === 'ob-mem-name' || e.target.id === 'ob-mem-age')) {
    e.preventDefault();
    obAddMem();
  } else if (e.key === 'Enter' && e.target.id === 'ob-name') {
    e.preventDefault();
    obNext();
  }
});
const TIPS = [
  [
    'Schnell bedienen',
    'Oben auf jeder Seite eintippen und Enter – fertig. Kreis antippen = erledigt. Nach links wischen = löschen (mit „Rückgängig“). Alles Weitere steckt hinter den drei Punkten ⋯ oben rechts.'
  ],
  [
    'Wer macht was?',
    'Aufgaben ohne Namen verteilt WirHaus automatisch fair. Kinder zählen halb – das lässt sich in den Einstellungen abschalten.'
  ],
  [
    'Jemand ist unterwegs',
    'Im Profil „Abwesend von / bis“ eintragen. Die Aufgaben übernehmen andere und kommen danach automatisch zurück.'
  ],
  [
    'Wiederkehrendes',
    'Täglich, wöchentlich, alle 2 Wochen … Nach dem Abhaken plant WirHaus das nächste Mal ein – auch wenn ihr mal zu spät dran wart.'
  ],
  [
    'Müllabfuhr & Feiertage',
    'Kalender → ⋯ → „Müllabfuhr eintragen“. An Feiertagen rutscht die Abholung einen Werktag nach hinten. Euer Bundesland wählt ihr in den Einstellungen.'
  ],
  [
    'Einkaufsliste',
    'Einfach „2 l Milch“ eintippen – Menge und Kategorie erkennt WirHaus selbst. Artikel antippen → „Als Favorit merken“: dann steht er oben zum schnellen Nachkaufen. Unter ⋯ → „Regelmäßig kaufen“ kommt z. B. Milch jede Woche von selbst auf die Liste.'
  ],
  [
    'Mein Zuhause',
    'Geräte, Garantien, Versicherungen und Dokumente – WirHaus erinnert rechtzeitig vor Fristen.'
  ],
  ['Aufs Handy holen', 'Einstellungen → „App & Updates“. Auf dem iPhone: Teilen → „Zum Home-Bildschirm“.'],
  ['Hell oder Dunkel', 'Einstellungen → „Darstellung“.']
];
TIPS.unshift([
  'Alle sehen dasselbe',
  'Einstellungen → „Gemeinsamer Haushalt“ → teilen. Den Code bekommen Partner und Kinder per WhatsApp. Ohne Konto, ohne E-Mail – jede Änderung ist in Sekunden auf allen Handys. Der grüne Haken oben zeigt: alles gespeichert.'
]);
TIPS.splice(1, 0, [
  'Erinnerungen aufs Handy',
  'Einstellungen → „Erinnerungen“ → einschalten. Morgens um 7 Uhr kommen deine Aufgaben, abends um 19 Uhr, was morgen ansteht – zum Beispiel die Müllabfuhr. Auf dem iPhone klappt das, wenn WirHaus auf dem Home-Bildschirm ist.'
]);
TIPS.push(
  [
    'Verschieben oder auslassen',
    'Aufgabe antippen: oben gibt es „Erledigt“, „Morgen“ und – bei Wiederholungen – „Diesmal auslassen“. Dann bleibt nichts rot als überfällig stehen.'
  ],
  [
    'Kinder & Eltern-PIN',
    'Kinder dürfen abhaken und eintragen, aber nichts löschen. Mit der Eltern-PIN (Einstellungen) kann ein Kind nicht einfach ins Elternprofil wechseln. Für jede erledigte Aufgabe gibt es einen Stern.'
  ],
  [
    'Handy-Kalender & Müllkalender',
    'Kalender → ⋯ → „Handy-Kalender & Import“: Termine mit Erinnerung ins Handy übernehmen. Den Müllkalender eurer Stadt (.ics-Datei) könnt ihr dort auch importieren.'
  ],
  [
    'Sprechen statt tippen',
    'Aufs Mikrofon im Eingabefeld tippen und sagen: „Milch, Brot und Eier“ oder „Bad putzen Samstag“. Tage wie „morgen“, „Freitag“ oder „24.12.“ versteht WirHaus auch beim Tippen.'
  ],
  [
    'Im Laden',
    'Einkauf → „Im Laden“: große Liste, sortiert wie euer Laden, der Bildschirm bleibt an. Reihenfolge unter ⋯ anpassen.'
  ],
  [
    'Essensplan',
    'Einkauf → „Essensplan“: Was gibt’s wann? Zutaten eintragen – mit einem Tipp stehen sie auf der Einkaufsliste.'
  ],
  [
    'Belohnungen für Kinder',
    'Jede erledigte Aufgabe bringt einen Stern. Unter Aufgaben → ⋯ → „Belohnungen“ legt ihr Wünsche fest, z. B. „15 Sterne = Kino“.'
  ],
  [
    'Daten sichern',
    'Einstellungen → „Daten sichern“: Alles als Datei speichern und bei Bedarf wiederherstellen.'
  ],
  [
    'Schneller Zugriff',
    'Ist WirHaus installiert: lange aufs App-Symbol drücken → „Neue Aufgabe“, „Einkauf“ oder „Im Laden“. Am Symbol steht, wie viele Aufgaben heute für dich offen sind.'
  ],
  [
    'Rezept auf die Einkaufsliste',
    'Einkauf → ⋯ → „Rezept oder Liste einfügen“: Zutaten kopieren, einfügen, fertig. Mengen wie „200 g“ werden erkannt.'
  ]
);
const learnCard = () =>
  `<section class="card"><h2>WirHaus kennenlernen</h2><p class="note" style="margin:4px 0 12px">Tour, Tipps und Erklärungen – jederzeit wieder.</p><div class="acts stack"><button class="btn" data-act="ob-tour">${ic('star')}Kurze Tour (5 Schritte)</button><button class="btn sec2" data-act="tips">${ic('doc')}Tipps & Erklärungen</button><button class="btn sec2" data-act="ob-redo">${ic('repeat')}Haushalt neu einrichten</button></div></section>`;
