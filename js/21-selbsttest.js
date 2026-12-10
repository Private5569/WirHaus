// WirHaus · Selbsttest
// Prüft alle Funktionen mit den 30 Testhaushalten (Adresse …#selbsttest).

let LASTTEST = null;

// Abgeschotteter Gerätespeicher für den Selbsttest.
// Solange der Test läuft, lesen und schreiben alle Programmteile nur in eine Kopie im Arbeitsspeicher.
// Der echte Gerätespeicher (Haushalt, Zeitmaschine, Einstellungen) wird nie verändert – auch nicht,
// wenn ein Test „Speicher voll“ nachstellt und dabei Sicherungen kürzt. Danach ist alles wie vorher.
function storageSandbox() {
  const P = Storage.prototype,
    real = {
      get: P.getItem,
      set: P.setItem,
      del: P.removeItem,
      key: P.key,
      clear: P.clear,
      len: Object.getOwnPropertyDescriptor(P, 'length')
    };
  let ls = null;
  try {
    ls = window.localStorage;
  } catch (e) {
    return { writes: 0, end() {} }; // gesperrter Speicher: dann gibt es nichts zu schützen
  }
  const mem = new Map();
  for (let i = 0; i < real.len.get.call(ls); i++) {
    const k = real.key.call(ls, i);
    mem.set(k, real.get.call(ls, k));
  }
  const box = { writes: 0 };
  P.getItem = function (k) {
    if (this !== ls) return real.get.call(this, k);
    k = String(k);
    return mem.has(k) ? mem.get(k) : null;
  };
  P.setItem = function (k, v) {
    if (this !== ls) return real.set.call(this, k, v);
    box.writes++;
    mem.set(String(k), String(v));
  };
  P.removeItem = function (k) {
    if (this !== ls) return real.del.call(this, k);
    box.writes++;
    mem.delete(String(k));
  };
  P.key = function (i) {
    if (this !== ls) return real.key.call(this, i);
    const a = [...mem.keys()];
    return i >= 0 && i < a.length ? a[i] : null;
  };
  P.clear = function () {
    if (this !== ls) return real.clear.call(this);
    box.writes++;
    mem.clear();
  };
  Object.defineProperty(P, 'length', {
    configurable: true,
    get() {
      return this === ls ? mem.size : real.len.get.call(this);
    }
  });
  box.end = () => {
    Object.assign(P, {
      getItem: real.get,
      setItem: real.set,
      removeItem: real.del,
      key: real.key,
      clear: real.clear
    });
    Object.defineProperty(P, 'length', real.len);
  };
  return box;
}

// n = Anzahl Testhaushalte (normal 30; die Speicher-Prüfseite nimmt weniger, damit sie schnell ist)
// Doppelt abgesichert:
//  1. Die Zeitmaschine bekommt einen eigenen Speicher im Arbeitsspeicher (25: tmUseStore).
//  2. Alle übrigen Speicherzugriffe gehen in eine Kopie (storageSandbox).
// Der Abgleich mit der Cloud ist im Test aus (cloudOn() prüft !TEST; save() schreibt im Test nicht).
// try/finally: auch bei einem Fehler mitten im Test ist danach alles wieder wie vorher.
function runSelfTest(n = 30) {
  const box = storageSandbox();
  tmUseStore(tmMemStore());
  const keep = { store: STORE, s: S, test: TEST };
  try {
    return runSelfTestInner(n);
  } finally {
    tmUseStore(null);
    box.end(); // echter Speicher wieder angebunden
    if (TEST) {
      // Abbruch mitten im Test: Haushalt und Testmodus zurücksetzen
      STORE = keep.store;
      S = keep.s;
      TEST = keep.test;
    }
  }
}

function runSelfTestInner(n = 30) {
  const t0 = performance.now(),
    bk = {
      store: STORE,
      s: S,
      route: ROUTE,
      filter: FILTER,
      cal: CAL,
      calf: new Set(CALF),
      start: START,
      tsort: TSORT,
      tarea: TAREA,
      calv: CALV,
      shoplist: SHOPLIST
    };
  TEST = true;
  START = startDefault(); // eigene Startseiten-Anordnung des Geräts nicht stören
  const rows = [];
  const click = sel => {
    const el = view.querySelector(sel) || document.querySelector(sel);
    if (!el) throw new Error('nicht gefunden: ' + sel);
    el.click();
    return el;
  };
  for (let i = 0; i < n; i++) {
    const h = genHousehold(i);
    STORE = { v: 2, current: 't', households: { own: h, t: h } };
    S = h;
    FILTER = 'alle';
    CAL = null;
    CALF.clear();
    // Einstellungen dieses Geräts (Sortierung, Ansicht, Liste) nicht mittesten
    TSORT = 'datum';
    TAREA = '';
    CALV = 'monat';
    SHOPLIST = '';
    const checks = [],
      ok = (n, c) => checks.push([n, !!c]),
      T = TODAY();
    const step = (n, fn) => {
      try {
        ok(n, fn());
      } catch (err) {
        ok(n + ' (' + err.message + ')', false);
      }
    };
    const kids = h.members.filter(m => m.role === 'Kind'),
      adults = h.members.filter(m => m.role !== 'Kind');
    step('Haushaltstyp stimmt', () =>
      h.type === 'familie' ? kids.length > 0 && adults.length >= 1 : kids.length === 0 && adults.length === 2
    );
    for (const [r, t] of [
      ['start', ''],
      ['aufgaben', 'Aufgaben'],
      ['kalender', 'Kalender'],
      ['einkauf', 'Einkauf'],
      ['zuhause', 'Mein Zuhause'],
      ['einstellungen', 'Einstellungen']
    ])
      step('Navigation: ' + (t || 'Start'), () => {
        click(`nav [data-nav="${r}"],header [data-nav="${r}"]`);
        const h1 = view.querySelector('h1');
        return ROUTE === r && h1 && (!t || h1.textContent === t) && !view.textContent.includes('Hoppla');
      });
    step('Aufgabe abhaken', () => {
      click('nav [data-nav="aufgaben"]');
      const x = h.tasks.find(y => !y.done && y.repeat === 'none');
      click(`[data-act="toggle-task"][data-id="${x.id}"]`);
      const a = x.done && x.doneBy === h.me;
      click(`[data-act="toggle-task"][data-id="${x.id}"]`);
      return a && !x.done;
    });
    step('Erledigt-Liste zeigt Haken', () => {
      const x = h.tasks.find(y => !y.done);
      click(`[data-act="toggle-task"][data-id="${x.id}"]`);
      const b = view.querySelector(`[data-act="toggle-task"][data-id="${x.id}"]`);
      const r =
        b && b.getAttribute('aria-pressed') === 'true' && b.closest('.row').classList.contains('done');
      click(`[data-act="toggle-task"][data-id="${x.id}"]`);
      return r;
    });
    step('Wiederkehrende Aufgabe wird neu angelegt', () => {
      const x = h.tasks.find(y => !y.done && y.repeat !== 'none' && y.due);
      const nd = nextDate(x.due, x.repeat);
      click(`[data-act="toggle-task"][data-id="${x.id}"]`);
      return h.tasks.some(y => y !== x && y.title === x.title && !y.done && y.due === nd);
    });
    step('Zu spät abgehakt: nächste Wiederholung nicht überfällig', () => {
      const m = active()[0];
      h.tasks.push(
        {
          id: 'late-d',
          title: 'Täglich (Test)',
          who: m.id,
          due: addDays(T, -3),
          prio: 'normal',
          repeat: 'daily',
          rotate: false,
          remind: true,
          done: false,
          doneAt: '',
          doneBy: ''
        },
        {
          id: 'late-w',
          title: 'Wöchentlich (Test)',
          who: m.id,
          due: addDays(T, -2),
          prio: 'normal',
          repeat: 'weekly',
          rotate: false,
          remind: true,
          done: false,
          doneAt: '',
          doneBy: ''
        }
      );
      toggleTask('late-d');
      toggleTask('late-w');
      const d = h.tasks.find(y => y.title === 'Täglich (Test)' && !y.done),
        w = h.tasks.find(y => y.title === 'Wöchentlich (Test)' && !y.done);
      const ok = d && d.due === addDays(T, 1) && w && w.due === addDays(T, 5);
      h.tasks = h.tasks.filter(y => y.title !== 'Täglich (Test)' && y.title !== 'Wöchentlich (Test)');
      return ok;
    });
    step('Nach Abwesenheit zurückverteilt', () => {
      const a = adults[0];
      const mine = h.tasks
        .filter(y => !y.done && y.who === a.id && y.due && y.due <= addDays(T, 2))
        .map(y => y.id);
      if (!mine.length)
        (h.tasks.push({
          id: 'back-1',
          title: 'Rückgabe (Test)',
          who: a.id,
          due: T,
          prio: 'normal',
          repeat: 'none',
          rotate: false,
          remind: true,
          done: false,
          doneAt: '',
          doneBy: ''
        }),
          mine.push('back-1'));
      a.awayFrom = T;
      a.awayTo = addDays(T, 2);
      fixAbsent();
      const moved = mine.every(id => {
        const y = h.tasks.find(z => z.id === id);
        return y.who !== a.id && y.origWho === a.id;
      });
      a.awayFrom = a.awayTo = '';
      returnFromAbsence();
      const back = mine.every(id => {
        const y = h.tasks.find(z => z.id === id);
        return y.who === a.id && !y.origWho;
      });
      h.tasks = h.tasks.filter(y => y.id !== 'back-1');
      return moved && back;
    });
    step('Aufgabe spontan hinzufügen', () => {
      const inp = view.querySelector('#quick-task');
      inp.value = 'Testaufgabe ' + (i + 1);
      inp.form.requestSubmit();
      const n = h.tasks.find(y => y.title === 'Testaufgabe ' + (i + 1));
      return n && member(n.who) && view.textContent.includes('Testaufgabe ' + (i + 1));
    });
    step('Leere Aufgabe wird abgelehnt', () => {
      const c = h.tasks.length;
      const inp = view.querySelector('#quick-task');
      inp.value = '  ';
      inp.form.requestSubmit();
      return h.tasks.length === c && view.querySelector('#qt-err').textContent.length > 0;
    });
    step('Aufgabe mit Details anlegen', () => {
      click('[data-act="task-more"]');
      click('#sheet [data-act="new-task"]');
      const f = sheet.querySelector('form');
      f.elements.title.value = 'Fenster putzen (Test)';
      f.elements.repeat.value = 'monthly';
      f.elements.due.value = addDays(T, 2);
      f.requestSubmit();
      const n = h.tasks.find(y => y.title === 'Fenster putzen (Test)');
      return n && n.repeat === 'monthly' && n.due === addDays(T, 2) && ovl.hidden;
    });
    step('Abwesende bekommen keine Aufgaben', () => {
      const a = adults[0];
      a.awayFrom = T;
      a.awayTo = addDays(T, 3);
      click('[data-act="task-more"]');
      click('#sheet [data-act="distribute"]');
      const bad = h.tasks.some(y => !y.done && y.who === a.id && (!y.due || y.due <= addDays(T, 3)));
      a.awayFrom = a.awayTo = '';
      return !bad;
    });
    step('Aufgaben gerecht verteilt', () => {
      click('[data-act="task-more"]');
      click('#sheet [data-act="distribute"]');
      const closed = ovl.hidden;
      // Erwachsene untereinander gerecht; Kinder bekommen wegen der Altersgrenzen eher weniger, nie mehr.
      const L = m => openLoad(m.id) / weight(m),
        ad = active()
          .filter(m => m.role !== 'Kind')
          .map(L),
        ki = active()
          .filter(m => m.role === 'Kind')
          .map(L);
      return (
        closed && Math.max(...ad) - Math.min(...ad) <= 2.01 && ki.every(x => x <= Math.max(...ad) + 2.01)
      );
    });
    step('Aufgabenübersicht pro Person', () => {
      const m = h.members[h.members.length - 1];
      click(`[data-act="filter"][data-f="m:${m.id}"]`);
      const ids = [...view.querySelectorAll('[data-act="toggle-task"]')].map(b => b.dataset.id);
      return ids.every(id => h.tasks.find(y => y.id === id).who === m.id);
    });
    step('Einkauf: Kategorie automatisch', () => {
      click('nav [data-nav="einkauf"]');
      view.querySelector('#shop-title').value = 'Shampoo (Test)';
      view.querySelector('#shop-title').form.requestSubmit();
      const x = h.shop.find(y => y.title === 'Shampoo (Test)');
      return x && x.cat === 'Drogerie' && x.by === h.me;
    });
    step('Einkauf: abhaken', () => {
      const x = h.shop.find(y => y.title === 'Shampoo (Test)');
      click(`[data-act="toggle-shop"][data-id="${x.id}"]`);
      return x.done;
    });
    step('Einkauf: Favorit speichern und wieder hinzufügen', () => {
      const x = h.shop.find(y => y.title === 'Shampoo (Test)');
      click(`[data-act="edit-shop"][data-id="${x.id}"]`);
      click('#sheet [data-act="fav"]');
      const fi = h.favs.findIndex(f => f.title === 'Shampoo (Test)');
      click(`[data-act="add-fav"][data-i="${fi}"]`);
      return fi >= 0 && h.shop.filter(y => y.title === 'Shampoo (Test)' && !y.done).length === 1;
    });
    step('Einkauf: doppelter Artikel wird abgefangen', () => {
      const c = h.shop.length;
      view.querySelector('#shop-title').value = 'shampoo (test)';
      view.querySelector('#shop-title').form.requestSubmit();
      return h.shop.length === c;
    });
    step('Anderes Familienmitglied trägt ein', () => {
      const o = h.members.find(m => m.id !== h.me);
      click('[data-act="pick-me"]');
      click(`[data-act="set-me"][data-id="${o.id}"]`);
      view.querySelector('#shop-title').value = 'Kekse (Test)';
      view.querySelector('#shop-title').form.requestSubmit();
      const x = h.shop.find(y => y.title === 'Kekse (Test)');
      h.me = h.tester;
      return x && x.by === o.id;
    });
    step('Wiederkehrender Einkauf', () => {
      h.shopRepeat.push({
        id: uid(),
        title: 'Toilettenpapier',
        qty: '1',
        cat: 'Haushalt',
        every: 7,
        last: addDays(T, -8)
      });
      autoRepeatShop();
      return h.shop.some(y => y.title === 'Toilettenpapier' && !y.done);
    });
    step('Kalender: Termin anlegen', () => {
      click('nav [data-nav="kalender"]');
      click('[data-act="cal-more"]');
      click('#sheet [data-act="new-event"]');
      const f = sheet.querySelector('form');
      f.elements.title.value = 'Hochzeitstag (Test)';
      f.elements.date.value = addDays(T, 5);
      f.elements.type.value = 'familie';
      f.elements.repeat.value = 'yearly';
      f.requestSubmit();
      return h.events.some(e => e.title === 'Hochzeitstag (Test)');
    });
    step('Kalender: jährliche Wiederholung', () => {
      const d = addMonths(addDays(T, 5), 12);
      return occurrences(d, d).some(o => o.ev.title === 'Hochzeitstag (Test)');
    });
    step('Kalender: Monat blättern', () => {
      click('nav [data-nav="kalender"]');
      const a = view.querySelector('#cal-title').textContent;
      click('[data-act="cal-next"]');
      const b = view.querySelector('#cal-title').textContent;
      click('[data-act="cal-prev"]');
      return a !== b && view.querySelector('#cal-title').textContent === a;
    });
    step('Kalender: Geburtstage automatisch', () => {
      const m = h.members[0];
      const nb = `${+T.slice(0, 4) + (m.birthday.slice(5) < T.slice(5) ? 1 : 0)}-${m.birthday.slice(5)}`;
      return occurrences(nb, nb).some(o => o.ev.auto && o.ev.title.includes(m.name));
    });
    step('Kalender: wiederkehrende Müllabfuhr', () => {
      const ev = h.events.find(e => e.type === 'muell');
      return occurrences(T, addDays(T, 27)).filter(o => o.ev === ev).length >= 4;
    });
    step('Funktion einschalten (Haustiere)', () => {
      h.modules.haustiere = false;
      click('header [data-nav="einstellungen"]');
      const s = view.querySelector('[data-mod="haustiere"]');
      s.click();
      click('nav [data-nav="zuhause"]');
      return h.modules.haustiere && view.querySelector('[data-nav="c-haustiere"]');
    });
    step('Funktion benutzen (Eintrag anlegen)', () => {
      click('[data-nav="c-haustiere"]');
      click('[data-act="new-entry"]');
      const f = sheet.querySelector('form');
      f.elements.name.value = 'Tierarzt (Test)';
      f.elements.naechstes.value = T;
      f.requestSubmit();
      return (
        h.coll.haustiere.some(e => e.name === 'Tierarzt (Test)') &&
        reminders().some(r => r.text.includes('Tierarzt (Test)'))
      );
    });
    step('Funktion ausschalten', () => {
      click('header [data-nav="einstellungen"]');
      view.querySelector('[data-mod="haustiere"]').click();
      click('nav [data-nav="zuhause"]');
      return !h.modules.haustiere && !view.querySelector('[data-nav="c-haustiere"]');
    });
    step('Alle 9 Zusatzfunktionen öffnen', () =>
      MODS.every(k => {
        h.modules[k] = true;
        go('c-' + k);
        const ok = view.querySelector('h1').textContent === COLL[k].title;
        h.modules[k] = false;
        return ok;
      })
    );
    step('Putzplan: als geputzt markieren', () => {
      h.modules.putzplan = true;
      go('c-putzplan');
      const e = h.coll.putzplan[0];
      click(`[data-act="entry-action"][data-id="${e.id}"]`);
      return e.zuletzt === T;
    });
    step('Mitglied einladen', () => {
      go('zuhause');
      click('[data-act="invite"]');
      sheet.querySelector('#inv-name').value = 'Oma (Test)';
      sheet.querySelector('#inv-phone').value = '0151 / 234 567-89';
      sheet.querySelector('form').requestSubmit();
      const m = h.members.find(x => x.name === 'Oma (Test)');
      const wa = sheet.querySelector('a[href^="https://wa.me/4915123456789?text="]'),
        sms = sheet.querySelector('a[href^="sms:+4915123456789"]');
      closeSheet();
      return m && m.invited && m.code && m.phone === '+4915123456789' && wa && sms && !active().includes(m);
    });
    step('Falsche Handynummer wird abgelehnt', () => {
      click('[data-act="invite"]');
      sheet.querySelector('#inv-name').value = 'Falsch';
      sheet.querySelector('#inv-phone').value = '12ab';
      sheet.querySelector('form').requestSubmit();
      const ok =
        !h.members.some(x => x.name === 'Falsch') && sheet.querySelector('#inv-err').textContent.length > 0;
      closeSheet();
      return (
        ok &&
        normPhone('+43 660 1234567') === '+436601234567' &&
        normPhone('0049 30 1234567') === '+49301234567'
      );
    });
    step('Feiertage: Ostern, Weihnachten, Bundesland', () => {
      const h = holidays(2026);
      const ok =
        h['2026-04-03'] === 'Karfreitag' &&
        h['2026-05-25'] === 'Pfingstmontag' &&
        h['2026-12-25'] &&
        !h['2026-11-01'];
      const old = S.settings.land;
      S.settings.land = 'NW';
      const nw = holName('2026-11-01') === 'Allerheiligen';
      S.settings.land = old;
      return ok && nw;
    });
    step('Müllabfuhr: an Feiertagen verschoben oder ausgefallen', () => {
      const ev = {
        id: 'tst-m',
        title: 'Testmüll',
        date: '2026-12-25',
        time: '06:00',
        type: 'muell',
        members: [],
        repeat: 'weekly',
        hol: 'shift'
      };
      S.events.push(ev);
      const ds = () =>
        occurrences('2026-12-20', '2027-01-12')
          .filter(o => o.ev === ev)
          .map(o => o.date);
      const a = ds();
      ev.hol = 'skip';
      const b = ds();
      S.events.splice(S.events.indexOf(ev), 1);
      return (
        a.includes('2026-12-28') &&
        a.includes('2027-01-02') &&
        a.includes('2027-01-08') &&
        !b.includes('2026-12-28') &&
        b.includes('2027-01-08')
      );
    });
    step('Formulare: Knöpfe gleich breit, Löschen darunter', () => {
      const m = active()[0];
      memberSheet(m);
      const acts = sheet.querySelector('.acts'),
        bs = [...acts.querySelectorAll('.btn')].map(b => Math.round(b.getBoundingClientRect().width));
      const del = sheet.querySelector('.btn.del');
      closeSheet();
      return bs.length === 2 && Math.abs(bs[0] - bs[1]) <= 1 && (S.members.length < 2 || !!del);
    });
    step('Aufgabe verschieben und diesmal auslassen', () => {
      const m = adults[0];
      const x = {
        id: 'mv-1',
        title: 'Verschieben (Test)',
        who: m.id,
        due: T,
        prio: 'normal',
        repeat: 'weekly',
        rotate: false,
        remind: true,
        done: false,
        doneAt: '',
        doneBy: ''
      };
      h.tasks.push(x);
      taskSheet(x);
      click('#sheet [data-act="task-move"][data-n="1"]');
      const a = x.due === addDays(T, 1) && ovl.hidden;
      taskSheet(x);
      click('#sheet [data-act="task-skip"]');
      const b = x.due === addDays(T, 8) && !x.done;
      const y = { ...x, id: 'mv-2', repeat: 'none', due: addDays(T, -2) };
      h.tasks.push(y);
      taskSheet(y);
      const c = !sheet.querySelector('[data-act="task-skip"]');
      click('#sheet [data-act="task-move"][data-n="7"]');
      const d = y.due === addDays(T, 7);
      taskSheet(y);
      click('#sheet [data-act="task-done"]');
      const e = y.done;
      h.tasks = h.tasks.filter(z => z.title !== 'Verschieben (Test)');
      return a && b && c && d && e;
    });
    step('Kinder: kein Löschen, keine Einstellungen', () => {
      if (!kids.length) return true;
      const k = kids[0],
        x = h.tasks.find(y => !y.done);
      h.me = k.id;
      taskSheet(x);
      const noDel = !sheet.querySelector('.btn.del');
      closeSheet();
      go('einstellungen');
      const before = h.modules.haustiere;
      view.querySelector('[data-mod="haustiere"]').click();
      const same = h.modules.haustiere === before;
      // auch Schalter, Zuständigkeit, Haushaltsname und Essensprofil bleiben unverändert
      const st0 = JSON.stringify(h.settings),
        name0 = h.name;
      view.querySelector('[data-set="kidsHalf"]').click();
      const rs = view.querySelector('#resp-card select');
      if (rs && adults[0]) {
        rs.value = adults[0].id;
        rs.dispatchEvent(new Event('change', { bubbles: true }));
      }
      $('#hh-input').value = 'Kind war hier';
      view.querySelector('form[data-form="hh"]').requestSubmit();
      A.diet();
      click('#sheet [data-act="diet-set"][data-g="art"][data-v="vegan"]');
      closeSheet();
      const locked = JSON.stringify(h.settings) === st0 && h.name === name0;
      if (!locked) throw new Error('Kind konnte Einstellungen ändern');
      const n = h.members.length;
      go('zuhause');
      const inv = view.querySelector('[data-act="invite"]');
      if (inv) inv.click();
      const noInv = ovl.hidden;
      closeSheet();
      h.me = h.tester;
      return noDel && same && noInv && h.members.length === n;
    });
    step('Eltern-PIN schützt das Elternprofil', () => {
      if (!kids.length) return true;
      const k = kids[0],
        a = adults[0];
      h.settings.pin = '4711';
      h.me = k.id;
      click('[data-act="pick-me"]');
      click(`[data-act="set-me"][data-id="${a.id}"]`);
      const blocked = h.me === k.id && !!sheet.querySelector('#pin-in');
      sheet.querySelector('#pin-in').value = '0000';
      sheet.querySelector('form').requestSubmit();
      const wrong = h.me === k.id && sheet.querySelector('#pin-err').textContent.length > 0;
      sheet.querySelector('#pin-in').value = '4711';
      sheet.querySelector('form').requestSubmit();
      const right = h.me === a.id && ovl.hidden;
      click('[data-act="pick-me"]');
      click(`[data-act="set-me"][data-id="${k.id}"]`);
      const down = h.me === k.id;
      h.settings.pin = '';
      h.me = h.tester;
      return blocked && wrong && right && down;
    });
    step('Wochenrückblick und Sterne', () => {
      const x = h.tasks.find(y => !y.done && y.repeat === 'none');
      const k = kids[0];
      if (k) {
        h.me = k.id;
      }
      toggleTask(x.id);
      go('start');
      const star = !k || view.querySelector('#who-today').textContent.includes('⭐');
      go('aufgaben');
      const card = view.querySelector('#week-card');
      toggleTask(x.id);
      h.me = h.tester;
      return card && card.textContent.includes(mName(x.doneBy || x.who) || '') && star;
    });
    step('Handy-Kalender: Export mit Erinnerung', () => {
      const ics = buildICS(),
        mu = h.events.find(e => e.type === 'muell');
      return (
        ics.startsWith('BEGIN:VCALENDAR') &&
        ics.trim().endsWith('END:VCALENDAR') &&
        (!mu || ics.includes('SUMMARY:' + icsEsc(mu.title))) &&
        ics.includes('BEGIN:VALARM') &&
        !ics.includes('SUMMARY:Neujahr')
      );
    });
    step('Müllkalender (.ics) importieren', () => {
      const d1 = addDays(T, 3).replace(/-/g, ''),
        d2 = addDays(T, 10).replace(/-/g, '');
      const txt = [
        'BEGIN:VCALENDAR',
        'BEGIN:VEVENT',
        'SUMMARY:Restmüll (Test)',
        'DTSTART;VALUE=DATE:' + d1,
        'RRULE:FREQ=WEEKLY;INTERVAL=2',
        'END:VEVENT',
        'BEGIN:VEVENT',
        'SUMMARY:Elternabend\\, Klasse 3 (Test)',
        'DTSTART;TZID=Europe/Berlin:' + d2 + 'T193000',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');
      const r = importICS(txt),
        m = h.events.find(e => e.title === 'Restmüll (Test)'),
        e = h.events.find(e => e.title === 'Elternabend, Klasse 3 (Test)');
      const again = importICS(txt);
      const ok =
        r.n === 2 &&
        m &&
        m.type === 'muell' &&
        m.repeat === 'biweekly' &&
        e &&
        e.time === '19:30' &&
        e.type === 'familie' &&
        again.n === 0;
      h.events = h.events.filter(x => !x.title.endsWith('(Test)') || x.title === 'Hochzeitstag (Test)');
      return ok;
    });
    step('Rezept in die Einkaufsliste einfügen', () => {
      go('einkauf');
      click('[data-act="shop-more"]');
      click('#sheet [data-act="paste-list"]');
      sheet.querySelector('#paste-txt').value =
        '• 200 g Dinkelmehl (fein)\n3 Wachteleier\n1 Bund Kerbel, gehackt\n\n2. 1 Prise Meersalz';
      sheet.querySelector('form').requestSubmit();
      const L = ['Dinkelmehl', 'Wachteleier', 'Kerbel', 'Meersalz'],
        f = t => h.shop.find(y => y.title === t && !y.done);
      const ok =
        f(L[0]) &&
        f(L[0]).qty === '200 g' &&
        f(L[1]) &&
        f(L[1]).qty === '3' &&
        f(L[2]) &&
        f(L[2]).qty === '1 Bund' &&
        f(L[3]) &&
        f(L[3]).qty === '1 Prise' &&
        ovl.hidden;
      h.shop = h.shop.filter(y => !L.includes(y.title));
      return ok;
    });
    step('Sync: Änderungen von zwei Handys zusammenführen', () => {
      const b = {
        name: 'X',
        tasks: [
          { id: 'a', t: 1 },
          { id: 'b', t: 1 },
          { id: 'c', t: 1 }
        ],
        shop: [{ id: 's1' }],
        settings: { x: 1, y: 1 },
        favs: [{ title: 'Milch' }],
        coll: { geraete: [{ id: 'g1', n: 1 }] }
      };
      const l = jclone(b),
        r = jclone(b);
      l.tasks[0].t = 2;
      l.tasks.push({ id: 'd', t: 1 });
      l.tasks = l.tasks.filter(x => x.id !== 'c');
      l.settings.x = 2;
      l.shop.unshift({ id: 's2' });
      l.favs.push({ title: 'Brot' });
      l.coll.geraete[0].n = 5;
      r.tasks[1].t = 3;
      r.tasks.push({ id: 'e', t: 1 });
      r.settings.y = 3;
      r.name = 'Y';
      r.shop.unshift({ id: 's3' });
      r.coll.geraete.push({ id: 'g2', n: 1 });
      const m = merge3(b, l, r, '');
      const l2 = jclone(b),
        r2 = jclone(b);
      l2.tasks = l2.tasks.filter(x => x.id !== 'b');
      r2.tasks[1].t = 9;
      const m2 = merge3(b, l2, r2, '');
      const l3 = jclone(b),
        r3 = jclone(b);
      r3.tasks = r3.tasks.filter(x => x.id !== 'a');
      const m3 = merge3(b, l3, r3, '');
      return (
        m.tasks.map(x => x.id).join() === 'a,b,d,e' &&
        m.tasks[0].t === 2 &&
        m.tasks[1].t === 3 &&
        m.settings.x === 2 &&
        m.settings.y === 3 &&
        m.name === 'Y' &&
        m.shop.map(x => x.id).join() === 's3,s2,s1' &&
        m.favs.length === 2 &&
        m.coll.geraete.length === 2 &&
        m.coll.geraete[0].n === 5 &&
        m2.tasks.some(x => x.id === 'b' && x.t === 9) &&
        m3.tasks.map(x => x.id).join() === 'b,c'
      );
    });
    step('Sync: Profil und Schlüssel bleiben auf dem Gerät', () => {
      const x = shareable(Object.assign({}, h, { cloud: { id: '1', secret: 'geheim' }, welcome: true }));
      return (
        !('me' in x) &&
        !('cloud' in x) &&
        !('welcome' in x) &&
        !J(x).includes('geheim') &&
        x.tasks.length === h.tasks.length &&
        !cloudOn()
      );
    });
    step('Push: Müll am Vorabend, Aufgaben am Morgen', () => {
      const m = adults[0],
        oa = [m.awayFrom, m.awayTo];
      m.awayFrom = m.awayTo = '';
      const ev = {
        id: 'pp-1',
        title: 'Müllabfuhr',
        date: addDays(T, 1),
        time: '06:00',
        type: 'muell',
        members: [],
        repeat: 'none',
        hol: 'keep',
        remind: true
      };
      h.events.push(ev);
      const tk = {
        id: 'pp-t',
        title: 'Push-Test-Aufgabe',
        who: m.id,
        due: T,
        prio: 'normal',
        repeat: 'none',
        rotate: false,
        remind: true,
        done: false,
        doneAt: '',
        doneBy: ''
      };
      h.tasks.push(tk);
      const p = buildPushPlan(),
        e = p.find(x => x.d === T && x.s === 'e' && x.x.startsWith('Morgen kommt die Müllabfuhr')),
        mo = p.find(x => x.d === T && x.s === 'm' && x.m === m.id && x.x.includes('Push-Test-Aufgabe'));
      tk.done = true;
      const gone = !buildPushPlan().some(x => x.x.includes('Push-Test-Aufgabe'));
      h.events = h.events.filter(x => x !== ev);
      h.tasks = h.tasks.filter(x => x !== tk);
      [m.awayFrom, m.awayTo] = oa;
      return !!e && !e.m && !!mo && gone && p.length <= 400;
    });
    step('Einrichtung: alle Schritte durchklicken', () => {
      obStart(1);
      const nx = () => click('#ob [data-act="ob-next"]');
      const s = [];
      nx();
      s.push(OB.step === 2);
      click('#ob [data-k="haustiere"]');
      nx();
      nx();
      s.push(OB.step === 3 && OB.err.length > 0);
      const n = document.querySelector('#ob-name');
      n.value = 'Sam';
      n.dispatchEvent(new Event('input', { bubbles: true }));
      nx();
      s.push(OB.step === 4);
      document.querySelector('#ob-mem-name').value = 'Kim';
      document.querySelector('#ob-mem-role').value = 'Partner/in';
      click('#ob [data-act="ob-add"]');
      document.querySelector('#ob-mem-name').value = 'Ole';
      document.querySelector('#ob-mem-role').value = 'Kind';
      click('#ob [data-act="ob-add"]');
      nx();
      s.push(OB.step === 5 && OB.type === 'familie' && OB.mem.length === 2);
      nx();
      s.push(OB.step === 6 && OB.sug.some(x => x.kid) && OB.sug.some(x => x.title === 'Haustier füttern'));
      // Schritt 6 ist der letzte: „Fertig“ führt direkt zur Startseite (hier nicht getippt – es würde den Test-Haushalt ersetzen)
      s.push(
        OBSTEPS === 6 &&
          /Fertig/.test(document.querySelector('#ob .ob-foot [data-act="ob-next"]').textContent) &&
          /Schritt 6 von 6/.test(document.querySelector('#ob .ob-top').textContent)
      );
      obClose();
      // Die Tour gibt es weiterhin auf Wunsch (Einstellungen → „Kurze Tour“)
      obStart(7);
      s.push(!!document.querySelector('#ob .ob-tut'));
      for (let k = 0; k < 4; k++) nx();
      s.push(OB && OB.tut === 4);
      nx();
      s.push(!OB);
      obClose();
      return s.every(Boolean) && $('#ob').hidden;
    });
    step('Einrichtung: Haushalt aus den Antworten', () => {
      OB = {
        int: new Set(['fair', 'putzplan', 'haustiere']),
        me: { name: 'Sam', role: 'Papa', color: COLORS[2], birthday: '' },
        mem: [
          { name: 'Kim', role: 'Partner/in' },
          { name: 'Ole', role: 'Kind' },
          { name: 'Pia', role: 'Kind' }
        ],
        type: 'familie',
        name: '',
        land: 'BY',
        sug: null,
        muell: { on: true, wd: '2', every: 'biweekly', kind: 'Restmüll' }
      };
      obSuggest();
      // Nichts ist vorausgewählt – hier wählt „die Familie“ alles aus
      const noneOn = OB.sug.every(s => !s.on);
      OB.sug.forEach(s => (s.on = true));
      const nh = obBuild(OB);
      OB = null;
      const prevS = S;
      S = nh;
      const kt = nh.tasks.filter(x => x.title.startsWith('Schulranzen'));
      const mu = nh.events.find(e => e.type === 'muell');
      const ok =
        noneOn &&
        nh.members.length === 4 &&
        nh.me === nh.members[0].id &&
        nh.members[0].color === COLORS[2] &&
        nh.modules.putzplan &&
        nh.modules.haustiere &&
        !nh.modules.budget &&
        nh.tasks.length >= 10 &&
        nh.tasks.every(x => member(x.who)) &&
        kt.length === 2 &&
        kt.every(x => member(x.who).role === 'Kind') &&
        mu &&
        mu.hol === 'shift' &&
        mu.repeat === 'biweekly' &&
        parse(mu.date).getDay() === 2 &&
        nh.settings.land === 'BY' &&
        nh.welcome;
      const loads = nh.members.filter(m => m.role !== 'Kind').map(m => openLoad(m.id));
      S = prevS;
      return ok && Math.max(...loads) - Math.min(...loads) <= 2;
    });
    step('Kennenlernen: Tour und Tipps jederzeit', () => {
      go('einstellungen');
      click('[data-act="ob-tour"]');
      const a = OB && OB.only && OB.step === 7;
      click('#ob [data-act="ob-close"]');
      click('[data-act="tips"]');
      const b = sheet.querySelectorAll('details').length === TIPS.length;
      closeSheet();
      return a && b && $('#ob').hidden;
    });
    step('Start: Wer hat heute was zu tun', () => {
      go('start');
      const w = view.querySelector('#who-today').textContent;
      return active().every(m => w.includes(m.name));
    });
    step('Start: Heute, Einkauf und Schnell-Knöpfe', () => {
      go('start');
      return (
        !!view.querySelector('#start-today') &&
        !!view.querySelector('.shopsum') &&
        view.querySelectorAll('.qrow .qb').length === 3 &&
        Array.isArray(reminders())
      );
    });
    step('Start: Aufgabe und Einkauf mit einem Tipp', () => {
      click('[data-act="qadd"][data-k="task"]');
      sheet.querySelector('#qa-in').value = 'blumen gießen (Test)';
      sheet.querySelector('form').requestSubmit();
      const a = h.tasks.find(y => y.title === 'Blumen gießen (Test)');
      const ok1 = a && member(a.who) && ovl.hidden;
      click('[data-act="qadd"][data-k="shop"]');
      sheet.querySelector('form').requestSubmit();
      const e1 = !ovl.hidden && sheet.querySelector('#qa-err').textContent.length > 0;
      sheet.querySelector('#qa-in').value = '500 g Hack (Test)';
      sheet.querySelector('form').requestSubmit();
      const b = h.shop.find(y => y.title === 'Hack (Test)' && !y.done);
      h.tasks = h.tasks.filter(y => y !== a);
      h.shop = h.shop.filter(y => y !== b);
      return ok1 && e1 && b && b.qty === '500 g' && ovl.hidden;
    });
    step('Einkauf: Menge direkt mit eintippen', () => {
      go('einkauf');
      const i = view.querySelector('#shop-title');
      i.value = '2 l Milch (Test)';
      i.form.requestSubmit();
      const x = h.shop.find(y => y.title === 'Milch (Test)');
      const ok = x && x.qty === '2 l' && view.textContent.includes('Milch (Test)');
      h.shop = h.shop.filter(y => y !== x);
      return ok;
    });
    step('Kalender: Termin mit Uhrzeit eintippen', () => {
      go('kalender');
      click(`[data-act="cal-day"][data-d="${addDays(T, 2)}"]`);
      const i = view.querySelector('#quick-event');
      i.value = 'zahnarzt Lea um 15:30 Uhr';
      i.form.requestSubmit();
      const e = h.events.find(x => x.title === 'Zahnarzt Lea');
      const j = view.querySelector('#quick-event');
      j.value = 'Elterntreff X7 19 Uhr';
      j.form.requestSubmit();
      const f = h.events.find(x => x.title === 'Elterntreff X7');
      const k = view.querySelector('#quick-event');
      k.value = 'Gelbe Tonne X7';
      k.form.requestSubmit();
      const g = h.events.find(x => x.title === 'Gelbe Tonne X7');
      const ok =
        e &&
        e.date === addDays(T, 2) &&
        e.time === '15:30' &&
        f &&
        f.time === '19:00' &&
        g &&
        g.time === '' &&
        g.type === 'muell' &&
        view.textContent.includes('Zahnarzt Lea');
      h.events = h.events.filter(x => ![e, f, g].includes(x));
      CAL = null;
      return ok;
    });
    step('Wischen löscht, Rückgängig holt zurück', () => {
      go('aufgaben');
      const x = h.tasks.find(y => !y.done);
      const row = view.querySelector(`[data-swipe="task:${x.id}"]`);
      const c = h.tasks.length;
      swipeDelete(row.dataset.swipe);
      const a = h.tasks.length === c - 1 && !h.tasks.includes(x);
      click('[data-act="undo"]');
      go('einkauf');
      const s = h.shop.find(y => !y.done);
      const sc = h.shop.length;
      swipeDelete('shop:' + s.id);
      const b = h.shop.length === sc - 1;
      click('[data-act="undo"]');
      return a && b && h.tasks.includes(x) && h.shop.includes(s);
    });
    step('Kinder können nicht wegwischen', () => {
      if (!kids.length) return true;
      h.me = kids[0].id;
      go('aufgaben');
      const none = !view.querySelector('[data-swipe]') && !view.querySelector('.rdel');
      const x = h.tasks.find(y => !y.done),
        c = h.tasks.length;
      swipeDelete('task:' + x.id);
      h.me = h.tester;
      return none && h.tasks.length === c;
    });
    step('Mehr-Menüs öffnen und schließen', () =>
      ['aufgaben:task-more', 'kalender:cal-more', 'einkauf:shop-more'].every(p => {
        const [r, a] = p.split(':');
        go(r);
        click(`[data-act="${a}"]`);
        const ok = !ovl.hidden && sheet.querySelectorAll('.mi').length >= 2;
        closeSheet();
        return ok;
      })
    );
    step('Löschen und Rückgängig', () => {
      go('aufgaben');
      const x = h.tasks.find(y => !y.done);
      const c = h.tasks.length;
      click(`[data-act="edit-task"][data-id="${x.id}"]`);
      click('[data-act="del-task"]');
      const a = h.tasks.length === c - 1;
      click('[data-act="undo"]');
      return a && h.tasks.length === c;
    });
    step('Update-Hinweis anzeigen und aktualisieren', () => {
      const ok1 =
        newer('0.10.0', '0.9.9') && !newer(APP_VERSION, APP_VERSION) && !newer('0.2.9', APP_VERSION);
      click('header [data-nav="einstellungen"]');
      // In der Vorschau gibt es den Knopf „Update-Hinweis zeigen“, online „Nach Updates suchen“ – darum direkt aufrufen.
      A['demo-update']();
      const el = $('#upd'),
        shown = !el.hidden && el.textContent.includes('0.4.0');
      click('[data-act="do-update"]');
      return ok1 && shown && el.hidden && !UPDATE;
    });
    step('Datum gleich mit eintippen', () => {
      FILTER = 'alle';
      quickTask('Bad putzen X9 morgen');
      quickTask('Fenster X9 am 24.12.');
      quickTask('Keller X9 nächsten Samstag');
      quickTask('Wochenende planen X9');
      const f = t => h.tasks.find(y => y.title === t),
        a = f('Bad putzen X9'),
        b = f('Fenster X9'),
        c = f('Keller X9'),
        d = f('Wochenende planen X9');
      const y = +T.slice(0, 4),
        xm = `${y}-12-24` < T ? `${y + 1}-12-24` : `${y}-12-24`;
      const ok =
        a &&
        a.due === addDays(T, 1) &&
        b &&
        b.due === xm &&
        c &&
        parse(c.due).getDay() === 6 &&
        c.due > T &&
        c.due <= addDays(T, 7) &&
        d &&
        d.due === T &&
        parseWhen('Zahnarzt übermorgen').date === addDays(T, 2) &&
        parseWhen('in 3 Tagen Reifen').date === addDays(T, 3) &&
        parseWhen('Milch').date === null;
      h.tasks = h.tasks.filter(y => !/X9/.test(y.title));
      return ok;
    });
    step('Mehrere Artikel auf einmal', () => {
      const e = quickShop('Milch X9, Brot X9 und 6 Eier X9');
      const f = t => h.shop.find(y => y.title === t && !y.done);
      const ok = !e && f('Milch X9') && f('Brot X9') && f('Eier X9') && f('Eier X9').qty === '6';
      const e2 = quickShop('milch x9 und brot x9');
      h.shop = h.shop.filter(y => !/X9/i.test(y.title));
      return ok && e2.length > 0;
    });
    step('Laden-Kategorien automatisch', () =>
      [
        ['Apfelsaft', 'Getränke'],
        ['Tomatenmark', 'Vorrat'],
        ['Bananen', 'Obst & Gemüse'],
        ['Reis', 'Vorrat'],
        ['Eis', 'Tiefkühl'],
        ['Hackfleisch', 'Fleisch & Fisch'],
        ['Vollkornbrot', 'Brot & Backwaren'],
        ['Shampoo', 'Drogerie'],
        ['Gouda Käse', 'Kühlregal'],
        ['Kartoffelchips', 'Süßes & Snacks'],
        ['Toilettenpapier', 'Haushalt'],
        ['Couscous', 'Vorrat']
      ].every(([t, c]) => guessCat(t) === c)
    );
    step('Im Laden: groß abhaken und fertig', () => {
      const keep = h.shop.slice();
      go('laden');
      const a = view.querySelector('h1').textContent === 'Im Laden' && ROUTE === 'laden';
      const x = h.shop.find(y => !y.done);
      if (x) click(`[data-act="toggle-shop"][data-id="${x.id}"]`);
      const b = !x || x.done;
      h.shop.forEach(y => (y.done = true));
      go('laden');
      click('[data-act="laden-finish"]');
      const c = h.shop.length === 0 && ROUTE === 'einkauf';
      click('[data-act="undo"]');
      const d = h.shop.length === keep.length;
      h.shop = keep;
      keep.forEach(y => (y.done = false));
      return a && b && c && d;
    });
    step('Reihenfolge der Gänge ändern', () => {
      const i = catOrder().indexOf('Drogerie');
      A['cat-move']({ dataset: { c: 'Drogerie', n: '-1' } });
      const ok = catOrder().indexOf('Drogerie') === i - 1;
      A['cat-reset']();
      closeSheet();
      return ok && catOrder().indexOf('Drogerie') === i;
    });
    step('Essensplan: Gericht mit Zutaten auf die Liste', () => {
      go('einkauf');
      click('[data-act="shop-tab"][data-t="essen"]');
      const d = addDays(T, 2);
      click(`[data-act="meal"][data-d="${d}"]`);
      sheet.querySelector('#meal-title').value = 'lasagne X9';
      sheet.querySelector('#meal-ingr').value = '500 g Hack X9\n1 Packung Lasagneplatten X9';
      click('#sheet [data-act="meal-save-shop"]');
      const m = h.meals.find(x => x.date === d),
        it = h.shop.find(y => y.title === 'Hack X9' && !y.done);
      const ok =
        m &&
        m.title === 'Lasagne X9' &&
        m.ingr.length === 2 &&
        it &&
        it.qty === '500 g' &&
        ovl.hidden &&
        view.textContent.includes('Lasagne X9');
      const c = h.shop.length;
      click('[data-act="meal-week-shop"]');
      const nodup = h.shop.length === c;
      h.meals = h.meals.filter(x => x !== m);
      h.shop = h.shop.filter(y => !/X9/.test(y.title));
      SHOPTAB = 'liste';
      return ok && nodup;
    });
    step('Belohnungen: Sterne einlösen', () => {
      if (!kids.length) return true;
      const k = kids[0],
        a = adults[0];
      h.me = a.id;
      const add = [0, 1, 2].map(i => ({
        id: 'rw-t' + i,
        title: 'Stern X9',
        who: k.id,
        due: T,
        prio: 'normal',
        repeat: 'none',
        rotate: false,
        remind: true,
        done: true,
        doneAt: T,
        doneBy: k.id
      }));
      h.tasks.push(...add);
      A.rewards();
      sheet.querySelector('#rw-title').value = 'Kino X9';
      sheet.querySelector('#rw-cost').value = '2';
      sheet.querySelector('form').requestSubmit();
      const r = h.rewards.find(x => x.title === 'Kino X9');
      const b0 = starBal(k.id);
      click(`#sheet [data-act="reward-redeem"][data-id="${r.id}"][data-k="${k.id}"]`);
      const ok =
        r && h.redeemed.some(x => x.who === k.id && x.title === 'Kino X9') && starBal(k.id) === b0 - 2;
      h.me = k.id;
      rewardsSheet();
      const kidNoDel = !sheet.querySelector('[data-act="reward-del"]') && !sheet.querySelector('#rw-title');
      closeSheet();
      h.me = h.tester;
      h.tasks = h.tasks.filter(x => !add.includes(x));
      h.rewards = h.rewards.filter(x => x !== r);
      h.redeemed = h.redeemed.filter(x => x.title !== 'Kino X9');
      return ok && kidNoDel;
    });
    step('Monatsrückblick', () => {
      const x = h.tasks.find(y => !y.done);
      toggleTask(x.id);
      A['month-review']();
      const ok =
        !ovl.hidden &&
        sheet.textContent.includes('Monatsrückblick') &&
        sheet.querySelectorAll('.wkr').length === active().length;
      closeSheet();
      toggleTask(x.id);
      return ok;
    });
    step('Daten sichern und wiederherstellen', () => {
      const o = { app: 'WirHaus', saved: new Date().toISOString(), data: shareable(h) };
      const txt = JSON.stringify(o);
      const chk = backupCheck(txt) && !backupCheck('{}') && !backupCheck('kein json');
      const before = S,
        me = h.me;
      h.tasks.push({ id: 'bk-x', title: 'Nach Sicherung X9', who: me, due: T, done: false });
      backupApply(backupCheck(txt));
      const ok =
        S !== before &&
        !S.tasks.some(x => x.id === 'bk-x') &&
        S.tasks.length === o.data.tasks.length &&
        S.me === me;
      STORE.households[STORE.current] = before;
      S = before;
      h.tasks = h.tasks.filter(x => x.id !== 'bk-x');
      return chk && ok;
    });
    step('Sprachen: Englisch und Türkisch', () => {
      const old = LANG;
      LANG = 'en';
      const en =
        trText('Aufgaben') === 'Tasks' &&
        trText('3 offen') === '3 open' &&
        trText('Peter · Heute') === 'Peter · Today' &&
        trText('Obst & Gemüse') === 'Fruit & veg';
      LANG = 'tr';
      const t = trText('Einkauf') === 'Alışveriş' && trText('Im Wagen (2)') === 'Sepette (2)';
      LANG = old;
      return en && t;
    });
    step('Pinnwand unter Mein Zuhause', () => {
      go('zuhause');
      click('[data-nav="c-pinnwand"]');
      const a = view.querySelector('h1').textContent === 'Pinnwand';
      click('[data-act="new-entry"]');
      const f = sheet.querySelector('form');
      f.elements.name.value = 'WLAN X9';
      f.elements.inhalt.value = 'Passwort 1234';
      f.requestSubmit();
      const e = h.coll.pinnwand.find(x => x.name === 'WLAN X9');
      h.coll.pinnwand = h.coll.pinnwand.filter(x => x !== e);
      return a && e && e.inhalt === 'Passwort 1234';
    });
    step(
      'Abgleich: gleichzeitige Änderung desselben Felds wird erkannt und nicht unbemerkt überschrieben',
      () => {
        const base = { tasks: [{ id: 'k1', title: 'Müll', due: '2030-01-01', prio: 'normal' }] };
        const mine = { tasks: [{ id: 'k1', title: 'Müll raus', due: '2030-01-01', prio: 'hoch' }] };
        const theirs = { tasks: [{ id: 'k1', title: 'Müll runter', due: '2030-01-02', prio: 'normal' }] };
        MERGE_LOG = [];
        const m = merge3(base, mine, theirs, '');
        const found = MERGE_LOG.slice();
        MERGE_LOG = null;
        // verschiedene Felder: beide bleiben; gleiches Feld (Titel): dieses Gerät gilt, Konflikt notiert
        const t = m.tasks[0];
        const merged = t.title === 'Müll raus' && t.prio === 'hoch' && t.due === '2030-01-02';
        const noted =
          found.length === 1 &&
          found[0].field === 'Titel' &&
          found[0].lost === 'Müll runter' &&
          found[0].ctx === 'Müll';
        // ohne Konflikt nichts notiert
        MERGE_LOG = [];
        merge3(base, mine, base, '');
        const quiet = MERGE_LOG.length === 0;
        MERGE_LOG = null;
        conflictNote(found);
        const text = (SY.conflicts || [])[0] || '';
        SY.conflicts = null;
        return merged && noted && quiet && /„Müll raus“ gilt, „Müll runter“ wurde überschrieben/.test(text);
      }
    );
    step(
      'Essensplan → Einkauf: keine Dopplungen, Mengen zusammengezählt, zweimal tippen zählt nicht doppelt',
      () => {
        const oldShop = h.shop,
          oldRoute = ROUTE;
        h.shop = [];
        ROUTE = 'start';
        const q =
          mergeQty('2', '4') === '6' &&
          mergeQty('500 g', '250 g') === '750 g' &&
          mergeQty('1,5 l', '0,5 l') === '2 l' &&
          mergeQty('2 Pck.', '300 g') === null &&
          mergeQty('', '2') === null;
        const r1 = pasteItems('2 Eier\nMehl', 'meal:a');
        const r2 = pasteItems('4 Eier\nMehl', 'meal:b'); // anderes Gericht: Eier addieren, Mehl ohne Menge bleibt einmal
        const r3 = pasteItems('4 Eier', 'meal:b'); // dasselbe Gericht nochmal: nichts ändern
        const eggs = h.shop.filter(x => x.title === 'Eier'),
          flour = h.shop.filter(x => x.title === 'Mehl');
        const ok1 = r1.n === 2 && r2.merged === 1 && r2.dup === 1 && r3.dup === 1 && r3.merged === 0;
        const ok2 = eggs.length === 1 && eggs[0].qty === '6' && flour.length === 1;
        // Abgehakte Artikel zählen nicht: neue Zutat kommt dann wieder auf die Liste
        eggs[0].done = true;
        const r4 = pasteItems('2 Eier', 'meal:c');
        const ok3 = r4.n === 1 && h.shop.filter(x => x.title === 'Eier' && !x.done).length === 1;
        h.shop = oldShop;
        ROUTE = oldRoute;
        return q && ok1 && ok2 && ok3;
      }
    );
    step('Leere Sammlung zeigt Beispiele, volle nicht', () => {
      const old = h.coll.pinnwand;
      h.coll.pinnwand = [];
      go('c-pinnwand');
      const leer = !!view.querySelector('.coll-empty .coll-bsp') && /WLAN-Passwort/.test(view.textContent);
      h.coll.pinnwand = [{ id: 'bsp-test', name: 'Testzettel', inhalt: 'x' }];
      go('c-pinnwand');
      const voll = !view.querySelector('.coll-empty');
      h.coll.pinnwand = old;
      go('zuhause');
      const alle = Object.keys(COLL).every(k => COLL_BSP[k]);
      return leer && voll && alle;
    });
    // Grenzfälle: Monatsende, Schaltjahr, unmögliche Daten, Abhaken rückgängig, Aufräumen
    step(
      'Monatsende: 31. bleibt der 31.',
      () =>
        addMonths('2027-01-31', 1) === '2027-02-28' &&
        addMonths('2028-01-31', 1) === '2028-02-29' &&
        nextDate('2027-02-28', 'monthly', 31) === '2027-03-31' &&
        addMonths('2027-03-31', -1) === '2027-02-28' &&
        addMonths('2028-02-29', 12) === '2029-02-28' &&
        nextDate('2029-02-28', 'yearly', 29) === '2030-02-28' &&
        nextDate('2031-02-28', 'yearly', 29) === '2032-02-29' &&
        addMonths('2026-12-15', 1) === '2027-01-15'
    );
    step('Monatlicher Termin am 31.', () => {
      const ev = {
        id: 'm31-x9',
        title: 'Miete X9',
        date: '2027-01-31',
        time: '',
        type: 'familie',
        members: [],
        repeat: 'monthly',
        hol: 'keep',
        remind: false,
        note: ''
      };
      h.events.push(ev);
      const ds = occurrences('2027-01-01', '2027-05-31')
        .filter(o => o.ev === ev)
        .map(o => o.date)
        .join(',');
      h.events = h.events.filter(x => x !== ev);
      return ds === '2027-01-31,2027-02-28,2027-03-31,2027-04-30,2027-05-31';
    });
    step('Geburtstag am 29. Februar', () => {
      const m = h.members[0],
        old = m.birthday;
      m.birthday = '2016-02-29';
      const a = occurrences('2027-02-01', '2027-03-05').some(
          o => o.ev.id === 'bd-' + m.id && o.date === '2027-02-28'
        ),
        b = occurrences('2028-02-01', '2028-03-05').some(
          o => o.ev.id === 'bd-' + m.id && o.date === '2028-02-29'
        );
      m.birthday = old;
      return a && b;
    });
    step(
      'Unmögliches Datum wird nicht übernommen',
      () =>
        parseWhen('Arzt 31.2.').date === null &&
        parseWhen('Arzt 30.4.').date !== null &&
        parseWhen('Fest 29.2.2028').date === '2028-02-29'
    );
    step('Abhaken rückgängig: keine doppelte Wiederholung', () => {
      const x = {
        id: 'rp-x9',
        title: 'Gießen X9',
        who: h.me,
        due: T,
        prio: 'normal',
        repeat: 'weekly',
        rotate: false,
        remind: true,
        done: false,
        doneAt: '',
        doneBy: ''
      };
      h.tasks.push(x);
      toggleTask(x.id);
      const a = h.tasks.filter(y => y.title === 'Gießen X9' && !y.done).length === 1 && x.nextId;
      toggleTask(x.id);
      const b = h.tasks.filter(y => y.title === 'Gießen X9').length === 1 && !x.spawned;
      toggleTask(x.id);
      const c = h.tasks.filter(y => y.title === 'Gießen X9').length === 2;
      h.tasks = h.tasks.filter(y => y.title !== 'Gießen X9');
      return a && b && c;
    });
    step('Altes Erledigtes wird aufgeräumt, Sterne bleiben', () => {
      const k = h.me,
        b0 = starsEarned(k),
        old = {
          id: 'old-x9',
          title: 'Alt X9',
          who: k,
          due: '2020-01-01',
          prio: 'normal',
          repeat: 'none',
          done: true,
          doneAt: '2020-01-02',
          doneBy: k
        };
      h.tasks.push(old);
      const b1 = starsEarned(k);
      const n = pruneDone(),
        ok = n >= 1 && !h.tasks.includes(old) && starsEarned(k) === b1 && b1 === b0 + 1;
      h.starsOld[k]--;
      return ok;
    });
    // --- Altersgrenzen ---
    step('Altersgrenzen: Richtwerte', () => {
      const r = [
        ['Bügeln', 14],
        ['Abendessen kochen', 12],
        ['Rasen mähen', 16],
        ['Rechnungen prüfen', 18],
        ['Bad putzen', 10],
        ['Müll rausbringen', 8],
        ['Spülmaschine ausräumen', 6],
        ['Tisch decken', 0],
        ['Kinderzimmer aufräumen', 0],
        ['Zähne putzen', 0]
      ];
      return r.every(([t, a]) => minAge(t) === a);
    });
    step('Zu junge Kinder bekommen schwere Aufgaben nicht', () => {
      const k = {
          id: 'age-k9',
          name: 'Kiki',
          role: 'Kind',
          birthday: addMonths(T, -12 * 6),
          color: COLORS[0]
        },
        u = { id: 'age-u9', name: 'Ulli', role: 'Kind', birthday: '', color: COLORS[1] },
        b = {
          id: 'age-b9',
          name: 'Bo',
          role: 'Kind',
          birthday: '',
          born: new Date().getFullYear() - 15,
          color: COLORS[2]
        };
      h.members.push(k, u, b);
      const a =
        ageOf(k) === 6 &&
        ageOf(b) === 15 &&
        !canDo(k, 'Bügeln') &&
        canDo(k, 'Tisch decken') &&
        canDo(k, 'Spülmaschine ausräumen') &&
        !canDo(u, 'Bad putzen') &&
        canDo(u, 'Schulranzen packen') &&
        canDo(b, 'Bügeln') &&
        !canDo(b, 'Auto tanken') &&
        canDo(
          h.members.find(m => m.role !== 'Kind'),
          'Auto tanken'
        );
      // viele schwere Aufgaben verteilen: nie an ein zu junges Kind
      const add = ['Bügeln X9', 'Kochen X9', 'Rasen mähen X9', 'Fenster putzen X9', 'Bad putzen X9'].map(
        t => ({
          id: 'age-' + t,
          title: t,
          who: null,
          due: T,
          prio: 'normal',
          repeat: 'none',
          done: false
        })
      );
      h.tasks.push(...add);
      rebalance();
      const ok = h.tasks.filter(x => !x.done).every(x => canDo(member(x.who), x.title));
      const w = ageWarn(k, 'Bügeln X9');
      const off = ((h.settings.ageCheck = false), canDo(k, 'Bügeln'));
      delete h.settings.ageCheck;
      h.tasks = h.tasks.filter(x => !add.includes(x));
      h.members = h.members.filter(m => ![k, u, b].includes(m));
      rebalance();
      return a && ok && /ab etwa 14/.test(w) && off;
    });
    step('Eltern werden gewarnt, wenn sie ein kleines Kind einteilen', () => {
      const k = {
        id: 'age-w9',
        name: 'Wim',
        role: 'Kind',
        birthday: addMonths(T, -12 * 5),
        color: COLORS[3]
      };
      h.members.push(k);
      taskSheet(null);
      const f = sheet.querySelector('form');
      f.elements.title.value = 'Bügeln X9';
      f.elements.who.value = k.id;
      f.requestSubmit();
      const warned =
        /ab etwa 14/.test($('#sh-err').textContent) && !h.tasks.some(x => x.title === 'Bügeln X9');
      f.requestSubmit();
      const t = h.tasks.find(x => x.title === 'Bügeln X9');
      const saved = t && t.who === k.id && ovl.hidden;
      go('aufgaben');
      const shown = view.textContent.includes('eher ab 14');
      h.tasks = h.tasks.filter(x => x !== t);
      h.members = h.members.filter(m => m !== k);
      return warned && saved && shown;
    });
    // --- Familienrat ---
    step('Familienrat: vorschlagen, abstimmen, aufnehmen', () => {
      const a = adults[0],
        o = h.members.find(m => m.id !== a.id && !m.invited);
      h.me = a.id;
      A.familienrat();
      const opened = !!sheet.querySelector('.ratsheet');
      $('#prop-in').value = 'fenster X9 putzen';
      $('#prop-rep').value = 'monthly';
      sheet.querySelector('form[data-form="propose"]').requestSubmit();
      const p = h.proposals.find(x => x.title === 'Fenster X9 putzen');
      const proposed = p && p.repeat === 'monthly' && p.votes[a.id] === 1;
      h.me = o.id;
      click(`#sheet [data-act="vote"][data-k="p"][data-id="${p.id}"][data-v="1"]`);
      const voted = p.votes[o.id] === 1;
      h.me = a.id;
      ratSheet();
      click(`#sheet [data-act="prop-accept"][data-id="${p.id}"]`);
      const t = h.tasks.find(x => x.title === 'Fenster X9 putzen' && !x.done);
      const ok =
        opened &&
        proposed &&
        voted &&
        t &&
        t.repeat === 'monthly' &&
        !h.proposals.includes(p) &&
        member(t.who);
      h.tasks = h.tasks.filter(x => x !== t);
      closeSheet();
      h.me = h.tester;
      return ok;
    });
    step('Familienrat: Abgewähltes entfernen, rückgängig', () => {
      const a = adults[0],
        o = h.members.find(m => m.id !== a.id && !m.invited);
      const x = {
        id: 'rat-x9',
        title: 'Silber polieren X9',
        who: a.id,
        due: T,
        prio: 'normal',
        repeat: 'weekly',
        done: false
      };
      h.tasks.push(x);
      h.me = a.id;
      A.familienrat();
      click(`#sheet [data-act="vote"][data-k="t"][data-id="${x.id}"][data-v="-1"]`);
      h.me = o.id;
      click(`#sheet [data-act="vote"][data-k="t"][data-id="${x.id}"][data-v="-1"]`);
      const out = ratGroups().find(g => g.t === x).out;
      // Kinder dürfen nicht entfernen
      let kidBlocked = true;
      if (kids.length) {
        h.me = kids[0].id;
        ratSheet();
        kidBlocked = !sheet.querySelector('[data-act="rat-remove"]');
      }
      h.me = a.id;
      ratSheet();
      click('#sheet [data-act="rat-remove"]');
      const gone = !h.tasks.includes(x);
      click('[data-act="undo"]');
      const back = h.tasks.includes(x);
      h.tasks = h.tasks.filter(y => y !== x);
      closeSheet();
      h.me = h.tester;
      return out && kidBlocked && gone && back;
    });
    step('Aufgaben-Seite zeigt den Familienrat', () => {
      const add = [...Array(9)].map((_, i) => ({
        id: 'rh' + i,
        title: 'Hinweis X9 ' + i,
        who: h.me,
        due: T,
        repeat: 'none',
        done: false
      }));
      h.tasks.push(...add);
      go('aufgaben');
      const ok = !!view.querySelector('[data-act="familienrat"]');
      h.tasks = h.tasks.filter(x => !add.includes(x));
      return ok;
    });
    // --- Essen nach eurer Art ---
    step('Essen: vegan, ohne Nüsse, Thermomix', () => {
      const old = h.settings.diet;
      h.settings.diet = { art: 'vegan', ziele: ['eiweiss'], ohne: ['nuss'], tm: true };
      const ideas = dietIdeas(8);
      const a = ideas.length >= 5 && ideas.every(r => r.tags.has('vg') && !r.tags.has('n'));
      const b = ideas[0].tags.has('p') && ideas[0].tags.has('tm');
      h.settings.diet = { art: 'veg', ziele: [], ohne: ['laktose', 'gluten'], tm: false };
      const c = dietIdeas(40).every(
        r => (r.tags.has('v') || r.tags.has('vg')) && r.tags.has('lf') && r.tags.has('gf')
      );
      h.settings.diet = { art: 'pesc', ziele: [], ohne: [], tm: false };
      const d = dietIdeas(40).every(r => !r.tags.has('m'));
      h.settings.diet = old;
      return a && b && c && d && RECIPES.length >= 40;
    });
    step('Essen: Küchen aus aller Welt, Merkmale stimmen mit Zutaten', () => {
      if (i) return true; // reine Daten-Prüfung: einmal reicht
      const bad = [],
        has = (r, re) => r.z.some(z => re.test(z));
      const DAIRY =
          /(?<!Kokos)Milch(?!reis)|Sahne|Käse|Joghurt|Feta|Quark|Skyr|(?<!Erdnuss)Butter|Mozzarella|Parmesan|Paneer|Schmand|Sirene|Kefalotyri|Hüttenkäse/i,
        GLUTEN =
          /Mehl|(?<!Reisband)Nudel|Spaghetti|Penne|Lasagne|Bulgur|Couscous|Brot|Baguette|Wrap|Tortilla|Teig|Spätzle|Pita|Naan|Kritharaki|Pierogi|Haferflocken|Fischstäbchen|Yufka|Filo|Pizza|Weißbrot/i,
        ANIMAL =
          /\bEi(?![a-zäöüß])|Eier|Hack|Hähnchen|Pute|Rind|Schwein|Lachs|Thunfisch|Würstchen|[Hh]uhn|Fisch/;
      for (const r of RECIPES) {
        const ku = [...r.tags].filter(x => KUECHEN.some(k => k[0] === x));
        if (ku.length !== 1) bad.push(r.t + ': Küche');
        if (r.tags.has('vg') && (!r.tags.has('v') || has(r, DAIRY) || has(r, ANIMAL)))
          bad.push(r.t + ': vegan');
        if (r.tags.has('v') && has(r, /Hack|Hähnchen|Pute|Rind|Schwein|Lachs|Thunfisch|Würstchen|[Hh]uhn/))
          bad.push(r.t + ': veg');
        if (r.tags.has('lf') && has(r, DAIRY)) bad.push(r.t + ': laktosefrei');
        if (r.tags.has('gf') && has(r, GLUTEN)) bad.push(r.t + ': glutenfrei');
        if (!r.tags.has('n') && has(r, /Walnüss|Erdnuss|Mandel|Haselnuss|Cashew/i)) bad.push(r.t + ': Nüsse');
        if (!r.tags.has('m') && !r.tags.has('f') && !r.tags.has('v')) bad.push(r.t + ': Art fehlt');
      }
      if (bad.length) throw new Error(bad.slice(0, 3).join(', '));
      const perKu = KUECHEN.every(([k]) => RECIPES.filter(r => r.ku === k).length >= 3),
        uniq = new Set(RECIPES.map(r => r.t)).size === RECIPES.length;
      const old = h.settings.diet;
      h.settings.diet = { art: 'alles', ziele: [], ohne: [], kueche: ['ge'], tm: false };
      const ge = dietIdeas(4).every(r => r.ku === 'ge');
      h.settings.diet = { art: 'veg', ziele: [], ohne: [], kueche: ['tr'], tm: true };
      const tr = dietIdeas(2).every(r => r.ku === 'tr' && r.tags.has('tm') && r.tags.has('v'));
      const sum = /Türkisch/.test(dietSummary(h.settings.diet));
      // Rezept suchen: Thermomix → Cookidoo, sonst Chefkoch
      mealSheet(TODAY());
      $('#meal-title').value = 'Mercimek Çorbası – rote Linsensuppe';
      const u1 = A['meal-recipe']();
      h.settings.diet = old;
      if (!old) delete h.settings.diet;
      $('#meal-title').value = 'Moussaka';
      const u2 = A['meal-recipe']();
      closeSheet();
      return (
        RECIPES.length >= 90 &&
        perKu &&
        uniq &&
        ge &&
        tr &&
        sum &&
        /^https:\/\/cookidoo\.de\/search\/de-DE\?query=Mercimek%20/.test(u1) &&
        /^https:\/\/www\.chefkoch\.de\/rs\/s0\/Moussaka\/Rezepte\.html$/.test(u2)
      );
    });
    step('Essen: Profil wählen und Woche füllen', () => {
      const old = h.settings.diet,
        oldMeals = h.meals.slice();
      go('einkauf');
      click('[data-act="shop-tab"][data-t="essen"]');
      click('[data-act="diet"]');
      click('#sheet [data-act="diet-set"][data-g="art"][data-v="veg"]');
      click('#sheet [data-act="diet-set"][data-g="tm"]');
      const prof = h.settings.diet && h.settings.diet.art === 'veg' && h.settings.diet.tm;
      closeSheet();
      MEALW = 1;
      render();
      click('[data-act="meal-fill"]');
      const s = addDays(T, 7),
        wk = [...Array(7)].map((_, i) => mealOn(addDays(s, i)));
      const filled =
        wk.every(Boolean) &&
        wk.every(m => {
          const r = recipe(m.title);
          return !r || r.tags.has('v') || r.tags.has('vg');
        });
      // Gericht-Fenster: Idee antippen füllt Name und Zutaten
      click(`[data-act="meal"][data-d="${addDays(s, 0)}"]`);
      const chip = sheet.querySelector('[data-act="meal-idea"]');
      chip.click();
      const pick = $('#meal-title').value === chip.dataset.t && $('#meal-ingr').value.split('\n').length >= 2;
      closeSheet();
      MEALW = 0;
      SHOPTAB = 'liste';
      h.meals = oldMeals;
      h.settings.diet = old;
      if (!old) delete h.settings.diet;
      return prof && filled && pick;
    });
    // --- Installieren & Test-Version ---
    step('Installieren: Anleitung und Test-Version-Hinweis', () => {
      installSheet();
      const a = !!(
        sheet.querySelector('.bigsteps') ||
        sheet.querySelector('[data-act="install"]') ||
        /installiert/.test(sheet.textContent)
      );
      closeSheet();
      go('einstellungen');
      // In der Vorschau (als Datei geöffnet) gibt es nichts zu installieren – dort fehlt der Knopf absichtlich.
      const b =
        view.textContent.includes('Test-Version') &&
        (!IS_ONLINE_SITE || !!view.querySelector('[data-act="install-help"]'));
      return (
        a && b && /ändern/.test(BETA_TEXT) && /noch nicht offiziell/.test(BETA_TEXT) && /Zeit/.test(BETA_TEXT)
      );
    });
    // --- Einstellungen: Gruppen, Feedback, Zuständigkeiten ---
    step('Einstellungen: kurze Übersicht, Bereiche klappen auf, Sprünge öffnen den richtigen Bereich', () => {
      // von einer anderen Seite kommen: auf derselben Seite bleiben offene Bereiche beim Neuzeichnen absichtlich offen
      SET_OPEN.clear();
      SET_Q = '';
      go('start');
      go('einstellungen');
      const grps = [...view.querySelectorAll('details.setgrp')];
      // eigener Haushalt: 10 Bereiche; Testhaushalte ohne „Gemeinsam“ (nur Platzhalter)
      const overview =
        grps.length === SET_GROUPS.length - (STORE.current === 'own' ? 0 : 1) && grps.every(d => !d.open);
      const status = settingsStatus();
      const remOn = ['remTasks', 'remEvents', 'remBirthdays', 'remHome'].filter(k => S.settings[k]).length;
      const statusOk =
        status.ben[0] === `${remOn} von 4 an` &&
        status.ext[0] === `${MODS.filter(k => S.modules[k]).length} von ${MODS.length} eingeschaltet` &&
        view.querySelector('#set-ben summary').textContent.includes(status.ben[0]);
      // Sprung aus der Glocke / Erste Schritte: Karte liegt in „Datenschutz & Daten“ bzw. „Benachrichtigungen“
      settingsShow('rem-card');
      const remOpen = view.querySelector('#set-ben').open && SET_OPEN.has('set-ben');
      // bleibt beim Neuzeichnen offen
      render();
      const stays = view.querySelector('#set-ben').open;
      SET_OPEN.clear();
      go('start');
      go('zuhause');
      click('[data-act="set-jump"][data-to="set-ext"]');
      const extOpen = ROUTE === 'einstellungen' && view.querySelector('#set-ext').open;
      SET_OPEN.clear();
      go('einstellungen');
      const ids = SET_GROUPS.every(([id]) => view.querySelector('#' + id)),
        jumps = overview && statusOk && remOpen && stays && extOpen,
        fb = [...view.querySelectorAll('a[href="' + FEEDBACK_URL + '"]')],
        fbOk = fb.length >= 2 && fb.every(a => a.target === '_blank' && !a.dataset.act),
        keep = [
          '#hh-input',
          '#me-select',
          '#rem-card',
          '#kids-card',
          '#look-card',
          '#install-card',
          '#feedback-card',
          '#hh-select',
          '[data-set="kidsHalf"]',
          '[data-set="remHome"]'
        ].every(s => view.querySelector(s));
      settingsShow('feedback-card');
      const helpOpen = view.querySelector('#set-help').open;
      // Suche: filtert beim Tippen, klappt Treffer auf, bleibt beim Neuzeichnen gefiltert, „nichts gefunden“ bei Unsinn
      const typeQ = v => {
        const q = view.querySelector('#set-q');
        q.value = v;
        q.dispatchEvent(new Event('input', { bubbles: true }));
      };
      const shown = () => [...view.querySelectorAll('details.setgrp')].filter(d => !d.hidden).map(d => d.id);
      typeQ('sprache');
      const s1 = shown();
      const noneShown = () => getComputedStyle(view.querySelector('#set-none')).display !== 'none';
      const found =
        s1.includes('set-look') &&
        s1.length < grps.length &&
        view.querySelector('#set-look').open &&
        !noneShown();
      render();
      const kept = view.querySelector('#set-hh').hidden && !view.querySelector('#set-look').hidden;
      typeQ('xqzxqz');
      const none = shown().length === 0 && noneShown();
      // ein Sprung hebt die Suche auf, damit das Ziel sichtbar ist
      settingsShow('rem-card');
      const jumpClears =
        SET_Q === '' && !view.querySelector('#set-ben').hidden && view.querySelector('#set-ben').open;
      typeQ('');
      const all = shown().length === grps.length && view.querySelector('#set-none').hidden;
      // Profil: eigenes Bild, Knopf öffnet das eigene Profil
      const meOk =
        !!view.querySelector('#set-me .set-av .av') &&
        !!view.querySelector(`#me-card [data-act="edit-member"][data-id="${S.me}"]`);
      const search = found && kept && none && jumpClears && all && meOk;
      SET_OPEN.clear();
      SET_Q = '';
      return ids && jumps && helpOpen && fbOk && keep && search && /forms\.gle/.test(FEEDBACK_URL);
    });
    step('Formulare: unsinnige Zahlen werden abgelehnt', () => {
      if (i) return true;
      const n0 = h.coll.versicherungen.length,
        res = [];
      for (const val of ['-5', '1e12', '12.345']) {
        entrySheet('versicherungen', null);
        const f = sheet.querySelector('form');
        f.elements.name.value = 'Testversicherung';
        f.elements.beitrag.value = val;
        f.requestSubmit();
        res.push(($('#sh-err') || {}).textContent || 'gespeichert');
        closeSheet();
      }
      const saved =
        h.coll.versicherungen.length === n0 + 1 && h.coll.versicherungen.some(e => e.beitrag === 12.35);
      h.coll.versicherungen = h.coll.versicherungen.filter(e => e.name !== 'Testversicherung');
      return /Bitte prüfen/.test(res[0]) && /Bitte prüfen/.test(res[1]) && res[2] === 'gespeichert' && saved;
    });
    step('Sicherheitsnetz: beschädigte Daten werden repariert', () => {
      if (i) return true;
      const bad = {
        name: '',
        members: [{ id: 'a', name: 'Anna', role: 'Mama' }, null, 'x', { name: 'Ohne ID' }],
        tasks: 5,
        events: null,
        shop: [{ title: 'Milch' }],
        coll: { geraete: 'kaputt', dokumente: [null, 'x', { name: 'Pass' }] },
        notes: 'x',
        meals: {},
        rewards: [null, { title: 'Kino', cost: 5 }]
      };
      migrate(bad);
      const ok1 =
        bad.name === 'Unser Haushalt' &&
        bad.members.length === 2 &&
        bad.members.every(m => m.id && m.role) &&
        Array.isArray(bad.tasks) &&
        Array.isArray(bad.events) &&
        bad.shop[0].id &&
        Array.isArray(bad.coll.geraete) &&
        Array.isArray(bad.notes) &&
        Array.isArray(bad.meals) &&
        bad.coll.dokumente.length === 1 &&
        !!bad.coll.dokumente[0].id &&
        bad.rewards.length === 1 &&
        fmtDate('irgendwann') === DATE_INVALID;
      // mit dem reparierten Haushalt lässt sich jede Seite anzeigen
      const S0 = S;
      S = bad;
      let ok2 = true;
      try {
        for (const r of ['start', 'aufgaben', 'kalender', 'einkauf', 'zuhause', 'einstellungen']) go(r);
      } catch (e) {
        ok2 = false;
      } finally {
        S = S0;
        go('start');
      }
      const n0 = ERRS.length;
      softError('Testfehler');
      return ok1 && ok2 && ERRS.length === Math.min(20, n0 + 1) && typeof rescueData() === 'string';
    });
    step('Gemeinsamer Haushalt: Abgleich hängt nicht bei schwachem Netz', () => {
      if (i) return true;
      // fetch kurz ersetzen: prüfen, dass jede Anfrage ein Abbruch-Signal und ein Zeitlimit hat
      const f0 = window.fetch;
      let opts = null;
      window.fetch = (u, o) => {
        opts = o;
        return Promise.resolve(new Response('5', { status: 200 }));
      };
      try {
        rpc('wh_rev', { p_id: 'x', p_secret: 'y' });
      } finally {
        window.fetch = f0;
      }
      return !!(opts && opts.signal && typeof opts.signal.aborted === 'boolean') && RPC_TIMEOUT <= 30000;
    });
    step('Benachrichtigungen pro Person (Zuständigkeit, Aufgaben, Glocke)', () => {
      const ad = adults[0],
        other = h.members.find(m => m.id !== ad.id && !m.invited),
        oldResp = h.settings.resp,
        oldItems = h.coll.geraete.slice(),
        oldRem = h.settings.remHome,
        oldMe = h.me;
      h.settings.remHome = true;
      h.coll.geraete.push({ id: 'st-g', name: 'Testgerät', garantie: addDays(T, 10) });
      const isHome = x => x.cat === 'home' && x.go === 'c-geraete' && /Testgerät/.test(x.text);
      // ohne Zuständigkeit: alle Erwachsenen, keine Kinder
      const a1 = reminders().find(isHome),
        r1 = !!a1 && remFor(a1, ad.id) && (!kids.length || !remFor(a1, kids[0].id));
      // Zuständigkeit über die Auswahl in den Einstellungen setzen
      go('einstellungen');
      const sel = view.querySelector('#resp-card select[data-k="geraete"]');
      sel.value = ad.id;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      const a2 = reminders().find(isHome),
        r2 = respOf('geraete') === ad.id && remFor(a2, ad.id) && !remFor(a2, other.id);
      h.me = other.id;
      const r3 = !myReminders().some(isHome);
      h.me = ad.id;
      const r4 = myReminders().some(isHome);
      // Aufgaben gehen nur an die Person, die dran ist
      const tk = h.tasks.find(t => !t.done && t.who && t.due <= T && h.settings.remTasks);
      const r5 =
        !tk ||
        reminders()
          .filter(x => x.cat === 'tasks')
          .every(x => Array.isArray(x.who));
      // Glocke: Chips „Für mich“, „Alle“ und je Person
      A.bell();
      const chips = sheet.querySelectorAll('[data-act="bell"]').length === 1 + active().length;
      click('[data-act="bell"][data-f="all"]');
      const allOk = BELLF === 'all' && /Testgerät/.test(sheet.textContent);
      click('[data-act="bell"][data-f="' + other.id + '"]');
      const otherOk = !/Testgerät/.test(sheet.textContent);
      BELLF = 'me';
      closeSheet();
      // zurück auf „Alle Erwachsenen“
      go('einstellungen');
      const sel2 = view.querySelector('#resp-card select[data-k="geraete"]');
      sel2.value = '';
      sel2.dispatchEvent(new Event('change', { bubbles: true }));
      const r6 = !respOf('geraete');
      h.coll.geraete = oldItems;
      h.settings.remHome = oldRem;
      h.settings.resp = oldResp;
      if (!oldResp) delete h.settings.resp;
      h.me = oldMe;
      return r1 && r2 && r3 && r4 && r5 && chips && allOk && otherOk && r6;
    });
    step('Schriftgröße umschalten', () => {
      const old = ZOOM;
      go('einstellungen');
      const segOk = view.querySelectorAll('[data-act="zoom"]').length === 3;
      click('[data-act="zoom"][data-v="1.3"]');
      const zf = +document.documentElement.style.getPropertyValue('--zf'),
        big = ZOOM === '1.3' && zf > 1 && zf <= 1.3 && document.documentElement.classList.contains('zbig');
      const pressed =
        view.querySelector('[data-act="zoom"][data-v="1.3"]').getAttribute('aria-pressed') === 'true';
      click('[data-act="zoom"][data-v="' + old + '"]');
      return segOk && big && pressed && ZOOM === old;
    });
    step('Einkaufsliste als Text zum Teilen', () => {
      const oldShop = h.shop;
      h.shop = [
        { id: uid(), title: 'Milch', cat: 'Kühlregal', done: false },
        { id: uid(), title: 'Äpfel', qty: '1 kg', cat: 'Obst & Gemüse', done: false },
        { id: uid(), title: 'Brot', cat: 'Backwaren', done: true }
      ];
      const t = shopText();
      const ok1 =
        t.includes('• Milch') && t.includes('• Äpfel (1 kg)') && !t.includes('Brot') && t.startsWith('🛒');
      go('einkauf');
      A['shop-more']();
      const item = !!sheet.querySelector('[data-act="shop-share"]');
      closeSheet();
      h.shop = h.shop.map(x => ({ ...x, done: true }));
      const empty = shopText() === '';
      h.shop = oldShop;
      return ok1 && item && empty;
    });
    step('Teilen mit WirHaus: Einkauf und Pinnwand', () => {
      const ad = adults[0],
        oldMe = h.me,
        oldShop = h.shop.slice(),
        oldPin = h.coll.pinnwand.slice();
      h.me = ad.id;
      sharedSheet('Einkauf für Sonntag\n2 Zitronen (Test)\nOlivenöltest');
      const menuOk =
        ['shared-shop', 'shared-task', 'shared-event', 'shared-note'].every(a =>
          sheet.querySelector(`[data-act="${a}"]`)
        ) && /Zitronen/.test(sheet.querySelector('.shared-prev').textContent);
      click('[data-act="shared-shop"]');
      const shopOk = h.shop.some(x => x.title === 'Olivenöltest') && ROUTE === 'einkauf';
      sharedSheet('WLAN (Test)\nPasswort: geheim123');
      click('[data-act="shared-note"]');
      const pin = h.coll.pinnwand[0],
        pinOk = pin && pin.name === 'WLAN (Test)' && /geheim123/.test(pin.inhalt) && ROUTE === 'c-pinnwand';
      // Kinder dürfen nichts an die Pinnwand hängen
      let kidOk = true;
      if (kids.length) {
        h.me = kids[0].id;
        const n = h.coll.pinnwand.length;
        sharedSheet('Kind (Test)');
        click('[data-act="shared-note"]');
        kidOk = h.coll.pinnwand.length === n;
        closeSheet();
      }
      // Aufgabe: Schnell-Eingabe ist mit der ersten Zeile vorbelegt
      h.me = ad.id;
      sharedSheet('Fahrrad reparieren (Test)\nSchlauch kaufen');
      click('[data-act="shared-task"]');
      const taskOk =
        ROUTE === 'aufgaben' &&
        sheet.querySelector('#qa-in') &&
        sheet.querySelector('#qa-in').value === 'Fahrrad reparieren (Test)';
      closeSheet();
      h.shop = oldShop;
      h.coll.pinnwand = oldPin;
      h.me = oldMe;
      SHARED = null;
      return menuOk && shopOk && pinOk && kidOk && taskOk;
    });
    step('Teilen aus Adresse lesen', () => {
      const keep = location.search;
      return typeof sharedIn === 'function' && (keep.includes('share-') || sharedIn() === null);
    });
    step('Seitenwechsel mit Übergang klappt', () => {
      navGo('kalender');
      const a = ROUTE === 'kalender' && !!view.querySelector('#cal-title');
      navGo('start');
      return a && ROUTE === 'start' && goPlain === go;
    });
    // --- Startseite selbst gestalten (23-startseite.js) ---
    const startIds = () => [...view.querySelectorAll('#start-dash .wg')].map(x => x.dataset.wg);
    step('Startseite: Kacheln in Standard-Reihenfolge', () => {
      START = startDefault();
      go('start');
      const ids = startIds(),
        order = ids.every((id, i) => i === 0 || START.order.indexOf(ids[i - 1]) < START.order.indexOf(id));
      return (
        order &&
        ids.includes('heute') &&
        ids.includes('wir') &&
        !ids.includes('woche') &&
        !!view.querySelector('#start-today')
      );
    });
    step('Startseite: Bearbeiten sperrt Antippen, „–“ blendet aus', () => {
      START = startDefault();
      go('start');
      click('[data-act="start-edit"]');
      const editing = START_EDIT && view.querySelector('#start-dash').classList.contains('editing');
      click('#start-dash [data-act="qadd"]'); // darf im Bearbeiten-Modus nichts öffnen
      const blocked = ovl.hidden;
      click('#start-dash [data-act="start-hide"][data-id="wir"]');
      const hidden = !startIds().includes('wir') && START.off.includes('wir') && START_EDIT;
      click('[data-act="start-done"]');
      const done = !START_EDIT && !view.querySelector('#start-dash').classList.contains('editing');
      return editing && blocked && hidden && done;
    });
    step('Startseite: Fenster mit Schaltern und Pfeilen', () => {
      START = startDefault();
      go('start');
      A['start-sheet']();
      const rows = sheet.querySelectorAll('.start-row').length === WIDGETS.length;
      const sw = sheet.querySelector('[data-start-toggle="woche"]');
      sw.checked = true;
      sw.dispatchEvent(new Event('change', { bubbles: true }));
      const shown = startIds().includes('woche');
      // Einkauf ganz nach oben schieben
      while (START.order[0] !== 'einkauf') click('#sheet [data-act="start-up"][data-id="einkauf"]');
      const first = startIds()[0] === 'einkauf';
      const upOff = sheet.querySelector('[data-act="start-up"][data-id="einkauf"]').disabled;
      click('#sheet [data-act="start-reset"]');
      const reset = JSON.stringify(START) === JSON.stringify(startDefault()) && !startIds().includes('woche');
      closeSheet();
      return rows && shown && first && upOff && reset;
    });
    step('Startseite: Zusatz-Kacheln zeigen etwas', () => {
      START = { order: startDefault().order, off: [] };
      go('start');
      const ok =
        ['woche', 'essen', 'pinnwand'].every(id => view.querySelector(`[data-wg="${id}"] .card`)) &&
        !view.textContent.includes('Hoppla');
      START = startDefault();
      go('start');
      return ok;
    });
    step('Startseite: beschädigte Anordnung wird repariert', () => {
      const a = startNormalize({ order: ['heute', 'gibtsnicht', 'heute', 5], off: 'kaputt' }),
        b = startNormalize(null);
      return (
        a.order.length === WIDGETS.length &&
        a.order[0] === 'heute' &&
        !a.order.includes('gibtsnicht') &&
        a.off.includes('woche') &&
        JSON.stringify(b) === JSON.stringify(startDefault())
      );
    });
    // --- Suche überall (24-suche.js) ---
    step(
      'Suche: Umlaute und Schreibweisen egal',
      () =>
        normText('Müll') === normText('Muell') &&
        normText('Café') === normText('cafe') &&
        normText('Straße') === normText('strasse')
    );
    step('Suche: findet in allen Bereichen und öffnet den Treffer', () => {
      const tk = {
          id: uid(),
          title: 'Zahnbürste Suchtest',
          who: adults[0].id,
          due: T,
          prio: 'normal',
          repeat: 'none',
          done: false
        },
        ev = {
          id: uid(),
          title: 'Suchtest Elternabend',
          date: T,
          time: '19:00',
          type: 'familie',
          members: [],
          repeat: 'none',
          note: ''
        },
        sh = { id: uid(), title: 'Suchtest-Milch', cat: 'Kühlregal', done: false },
        pin = { id: uid(), name: 'WLAN', inhalt: 'Passwort Suchtest123' };
      h.tasks.push(tk);
      h.events.push(ev);
      h.shop.push(sh);
      h.coll.pinnwand.push(pin);
      const groups = searchFind('suchtest').map(g => g.group);
      const all = ['Aufgaben', 'Termine', 'Einkauf', 'Mein Zuhause'].every(g => groups.includes(g));
      const umlaut = searchFind('zahnburste').some(g => g.hits.some(x => x.title === tk.title));
      const twoWords = searchFind('wlan suchtest123').length === 1 && searchFind('wlan nichtda').length === 0;
      // Fenster: tippen → Treffer → antippen öffnet die Aufgabe
      A.search();
      const inp = sheet.querySelector('#search-in');
      inp.value = 'Zahnbürste Such';
      inp.dispatchEvent(new Event('input'));
      const mark = !!sheet.querySelector('.search-hit mark');
      sheet.querySelector('.search-hit').click();
      const opened = sheet.querySelector('#sh-title').textContent === 'Aufgabe bearbeiten';
      closeSheet();
      h.tasks = h.tasks.filter(x => x !== tk);
      h.events = h.events.filter(x => x !== ev);
      h.shop = h.shop.filter(x => x !== sh);
      h.coll.pinnwand = h.coll.pinnwand.filter(x => x !== pin);
      return all && umlaut && twoWords && mark && opened;
    });
    step('Suche: Eingaben werden sicher angezeigt', () => {
      const evil = '<img src=x onerror="window.__st=1">Böse';
      const tk = { id: uid(), title: evil, who: '', due: '', prio: 'normal', repeat: 'none', done: false };
      h.tasks.push(tk);
      A.search();
      const inp = sheet.querySelector('#search-in');
      inp.value = '<img';
      inp.dispatchEvent(new Event('input'));
      const safe =
        !sheet.querySelector('#search-out img') && sheet.querySelector('.search-hit') && !window.__st;
      inp.value = 'gibtesbestimmtnicht';
      inp.dispatchEvent(new Event('input'));
      const none = /Nichts gefunden/.test(sheet.textContent);
      closeSheet();
      h.tasks = h.tasks.filter(x => x !== tk);
      return safe && none;
    });
    // --- Unser Jahr (26-jahresrueckblick.js) ---
    step('Unser Jahr: Zahlen stimmen und Fenster öffnet', () => {
      const y = String(new Date().getFullYear()),
        st = yearStats(+y),
        want = h.tasks.filter(t => t.done && (t.doneAt || '').startsWith(y)).length;
      const sums = st.perMonth.reduce((a, b) => a + b, 0) === want && st.done.length === want;
      const perPerson = st.perPerson.reduce((a, p) => a + p.n, 0) <= want;
      A['year-review']();
      const sheetOk =
        sheet.querySelector('#sh-title').textContent === 'Unser Jahr' &&
        sheet.querySelectorAll('.yr-big').length === 2;
      const noNext = sheet.querySelector('[data-act="year-step"][data-n="1"]').disabled;
      click('#sheet [data-act="year-step"][data-n="-1"]');
      const prevYear = sheet.textContent.includes(String(+y - 1));
      closeSheet();
      const tile = widget('jahr') && /gemeinsam geschafft/.test(widget('jahr').html());
      return sums && perPerson && sheetOk && noNext && prevYear && tile;
    });
    // --- Speicherschutz (27-speicherschutz.js) ---
    // Speicher-Fehler werden nachgestellt; die echten Daten (KEY) werden dabei nie geschrieben.
    const withFakeStorage = (full, fn) => {
      const orig = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k === KEY) {
          if (full()) throw new DOMException('voll', 'QuotaExceededError');
          return; // „gespeichert“ (nur so getan)
        }
        return orig.call(this, k, v);
      };
      try {
        return fn();
      } finally {
        Storage.prototype.setItem = orig;
      }
    };
    step('Speicherschutz: bei vollem Speicher erst Zeitmaschine kürzen', () => {
      const tk = 'wirhaus-zeitmaschine-selbsttest';
      localStorage.setItem(
        tk,
        JSON.stringify([
          { day: T, data: {} },
          { day: T, data: {} },
          { day: T, data: {} },
          { day: T, data: {} }
        ])
      );
      // voll, solange noch mehr als 1 Sicherung da ist
      const ok = withFakeStorage(
        () => JSON.parse(localStorage.getItem(tk) || '[]').length > 1,
        () => storageFull('{}')
      );
      const left = JSON.parse(localStorage.getItem(tk) || '[]').length;
      localStorage.removeItem(tk);
      return ok === true && left === 1 && !STORAGE_ALARM;
    });
    step('Speicherschutz: deutliche Warnung, wenn gar nichts mehr geht', () => {
      const ok = withFakeStorage(
        () => true,
        () => storageFull('{}')
      );
      const alarm = !ok && STORAGE_ALARM && !!$('#store-alarm [data-act="backup-save"]');
      storageSaved(); // nächstes Speichern klappt wieder
      return alarm && !STORAGE_ALARM && !$('#store-alarm');
    });
    step('Speicherschutz: beschädigte Daten werden aufgehoben', () => {
      const old = lsGet(BROKEN_KEY);
      keepBrokenData('{"kaputt":');
      const kept = BROKEN.kept && lsGet(BROKEN_KEY) === '{"kaputt":';
      brokenSheet();
      const sheetOk = !!sheet.querySelector('[data-act="broken-download"]');
      closeSheet();
      BROKEN = null;
      if (old == null) localStorage.removeItem(BROKEN_KEY);
      else localStorage.setItem(BROKEN_KEY, old);
      return kept && sheetOk;
    });
    step('Speicherschutz: Karte in den Einstellungen', () => {
      go('einstellungen');
      const c = view.querySelector('#storage-card');
      return c && c.querySelector('.store-bar i') && /MB/.test(c.textContent) && storageUsedMB() >= 0;
    });
    // --- Wochenplan drucken (28-wochenplan-drucken.js) ---
    step('Wochenplan: Wiederholungen an jedem ihrer Tage', () => {
      WP_WEEK = 1; // nächste Woche: unabhängig vom heutigen Wochentag
      const mo = wpMonday(),
        su = addDays(mo, 6),
        base = { id: 'x', who: '', prio: 'normal', done: false };
      const daily = wpTaskDays({ ...base, title: 'a', due: mo, repeat: 'daily' }, mo, su).length === 7;
      const weekly =
        wpTaskDays({ ...base, title: 'b', due: addDays(mo, -7), repeat: 'weekly' }, mo, su).join() === mo;
      const once =
        wpTaskDays({ ...base, title: 'c', due: addDays(mo, 2), repeat: 'none' }, mo, su).length === 1;
      const doneNo =
        wpTaskDays({ ...base, title: 'd', due: mo, repeat: 'daily', done: true }, mo, su).length === 0;
      WP_WEEK = 0;
      return daily && weekly && once && doneNo && new Date(mo + 'T12:00').getDay() === 1;
    });
    step('Wochenplan: Fenster, Einkaufsliste an/aus, Drucken (sicher maskiert)', () => {
      const evil = {
          id: uid(),
          title: '<img src=x onerror="window.__wp=1">Plan',
          who: adults[0].id,
          due: T,
          prio: 'normal',
          repeat: 'none',
          done: false
        },
        item = { id: uid(), title: 'Wochenplan-Milch', done: false };
      h.tasks.push(evil);
      h.shop.push(item);
      A['print-week']();
      const rows = sheet.querySelectorAll('.wp-table tbody tr').length === 7;
      const today =
        !!sheet.querySelector('.wp-today') && sheet.querySelector('.wp-preview').textContent.includes('Plan');
      const withShop = sheet.querySelector('.wp-preview').textContent.includes('Wochenplan-Milch');
      const cb = sheet.querySelector('#wp-shop');
      cb.checked = false;
      cb.dispatchEvent(new Event('change'));
      const noShop = !sheet.querySelector('.wp-preview').textContent.includes('Wochenplan-Milch');
      cb.checked = true;
      cb.dispatchEvent(new Event('change'));
      const area = wpPrint();
      const printed =
        area.querySelectorAll('.wp-table tbody tr').length === 7 &&
        !area.querySelector('img') &&
        !document.querySelector('.wp-preview img') &&
        !window.__wp;
      area.remove();
      closeSheet();
      h.tasks = h.tasks.filter(x => x !== evil);
      h.shop = h.shop.filter(x => x !== item);
      return rows && today && withShop && noShop && printed;
    });
    // --- Aufgaben: Bereiche, Sortieren, Fortschritt (29-aufgaben-plus.js) ---
    step(
      'Aufgaben: Bereich wird am Namen erkannt',
      () =>
        guessArea('Spülmaschine ausräumen') === 'kueche' &&
        guessArea('Bad putzen') === 'bad' &&
        guessArea('Wäsche waschen') === 'waesche' &&
        guessArea('Müll rausbringen') === 'putzen' &&
        guessArea('Pflanzen gießen') === 'garten' &&
        guessArea('Xyz') === 'sonst' &&
        areaOf({ title: 'Bad putzen', area: 'garten' }) === 'garten' &&
        areaOf({ title: 'Bad putzen', area: 'quatsch' }) === 'bad'
    );
    step('Aufgaben: Bereich-Filter zeigt nur diesen Bereich', () => {
      const a = {
          id: uid(),
          title: 'Herd putzen (Bereichstest)',
          who: adults[0].id,
          due: T,
          prio: 'normal',
          repeat: 'none',
          done: false
        },
        b = {
          id: uid(),
          title: 'Rasen mähen (Bereichstest)',
          who: adults[0].id,
          due: T,
          prio: 'normal',
          repeat: 'none',
          done: false
        };
      h.tasks.push(a, b);
      FILTER = 'alle';
      go('aufgaben');
      click('[data-act="task-area"][data-a="kueche"]');
      const only = view.textContent.includes(a.title) && !view.textContent.includes(b.title);
      click('[data-act="task-area"][data-a=""]');
      const both = view.textContent.includes(a.title) && view.textContent.includes(b.title);
      h.tasks = h.tasks.filter(x => x !== a && x !== b);
      return only && both && TAREA === '';
    });
    step('Aufgaben: Sortieren (Wichtig, Person, Name) und zurück', () => {
      const x = {
        id: uid(),
        title: 'Aaa Sortiertest',
        who: adults[0].id,
        due: addDays(T, 5),
        prio: 'hoch',
        repeat: 'none',
        done: false
      };
      h.tasks.push(x);
      FILTER = 'alle';
      go('aufgaben');
      const pick = s => {
        click('[data-act="task-sort-menu"]');
        click(`#sheet [data-act="task-sort"][data-s="${s}"]`);
      };
      pick('wichtig');
      const g1 = view.querySelector('.grp');
      // Die erste Gruppenüberschrift steht in der Zeile mit dem Sortier-Knopf, darunter ihre Liste
      const r1 = view.querySelector('.sorthead + .rows');
      const imp =
        g1 &&
        g1.parentElement.classList.contains('sorthead') &&
        g1.textContent === 'Wichtig' &&
        r1 &&
        r1.textContent.includes(x.title);
      pick('person');
      const per = [...view.querySelectorAll('.grp')].some(g => g.textContent === adults[0].name);
      pick('name');
      const first = view.querySelector('.rows .tmain .t');
      const nam = first && first.textContent === x.title;
      pick('datum');
      const back = [...view.querySelectorAll('.grp')].some(g =>
        /Heute|Demnächst|Ohne Datum/.test(g.textContent)
      );
      h.tasks = h.tasks.filter(y => y !== x);
      return imp && per && nam && back && TSORT === 'datum' && ovl.hidden;
    });
    step('Aufgaben: Fortschritt zählt Abhaken mit', () => {
      const x = {
        id: uid(),
        title: 'Fortschrittstest',
        who: h.me,
        due: T,
        prio: 'normal',
        repeat: 'none',
        done: false
      };
      h.tasks.push(x);
      const p0 = dayProgress();
      go('aufgaben');
      click(`[data-act="toggle-task"][data-id="${x.id}"]`);
      const p1 = dayProgress();
      const card = view.querySelector('.prog .pbar i');
      h.tasks = h.tasks.filter(y => y !== x);
      return p1.done === p0.done + 1 && p1.total === p0.total && p1.pct >= p0.pct && !!card;
    });
    step('Aufgabe mit selbst gewähltem Bereich anlegen und ändern', () => {
      go('aufgaben');
      click('[data-act="task-more"]');
      click('#sheet [data-act="new-task"]');
      const f = sheet.querySelector('form');
      f.elements.title.value = 'Bereichsfeld (Test)';
      f.elements.area.value = 'garten';
      f.requestSubmit();
      const n = h.tasks.find(y => y.title === 'Bereichsfeld (Test)');
      const made = n && n.area === 'garten' && areaOf(n) === 'garten';
      click(`[data-act="edit-task"][data-id="${n.id}"]`);
      const f2 = sheet.querySelector('form');
      const shown = f2.elements.area.value === 'garten';
      f2.elements.area.value = '';
      f2.requestSubmit();
      const auto = !n.area && areaOf(n) === 'sonst';
      h.tasks = h.tasks.filter(y => y !== n);
      return made && shown && auto;
    });
    step('Startseite: Kachel „Haushalt heute“ (standardmäßig aus, einschaltbar)', () => {
      go('start');
      const hidden = START.off.includes('fortschritt') && !view.querySelector('[data-wg="fortschritt"]');
      START.off = START.off.filter(id => id !== 'fortschritt');
      go('start');
      const k = view.querySelector('[data-wg="fortschritt"] .hh-prog');
      const shown =
        k &&
        k.querySelector('.ring') &&
        START.order.indexOf('fortschritt') === START.order.indexOf('hinweise') + 1;
      START = startDefault();
      return hidden && shown;
    });
    // --- Kalender: Woche und Tag (30-kalender-ansichten.js) ---
    step('Kalender: Woche, Tag und zurück zum Monat', () => {
      CAL = null;
      go('kalender');
      click('[data-act="cal-view"][data-v="woche"]');
      const week = view.querySelectorAll('.wk-day').length === 7 && !!view.querySelector('.wk-day.is-today');
      click('[data-act="cal-step"][data-n="7"]');
      const moved = CAL.sel === addDays(T, 7) && !view.querySelector('.wk-day.is-today');
      click('[data-act="cal-today"]');
      const d = addDays(T, 1);
      click(`[data-act="cal-open-day"][data-d="${d}"]`);
      // volles Stundenraster nur, wenn es Termine mit Uhrzeit gibt; sonst ein kurzer Hinweis
      const day =
        CALV === 'tag' &&
        CAL.sel === d &&
        (view.querySelectorAll('.dh').length >= 15 || !!view.querySelector('.dday-empty'));
      const inp = view.querySelector('#quick-event');
      inp.value = 'Tagesansicht-Test 16 Uhr';
      inp.form.requestSubmit();
      const ev = h.events.find(e => e.title.startsWith('Tagesansicht-Test'));
      const added =
        ev &&
        ev.date === d &&
        ev.time === '16:00' &&
        view.querySelector('.dh .cev') &&
        view.textContent.includes('Tagesansicht-Test');
      click('[data-act="cal-view"][data-v="monat"]');
      const month = !!view.querySelector('.cal .cd') && CALV === 'monat';
      h.events = h.events.filter(e => e !== ev);
      CAL = null;
      return week && moved && day && added && month;
    });
    step(
      'Kalender: Kalenderwoche richtig',
      () => isoWeek('2026-01-01') === 1 && isoWeek('2026-12-28') === 53 && isoWeek('2027-01-04') === 1
    );
    // --- Mehrere Einkaufslisten (31-einkaufslisten.js) ---
    step('Einkaufslisten: anlegen, eintragen, löschen ohne Verlust', () => {
      const oldMe = h.me;
      h.me = adults[0].id; // Listen anlegen dürfen nur Erwachsene
      go('einkauf');
      SHOPTAB = 'liste';
      render();
      click('[data-act="shoplist-new"]');
      $('#sl-name').value = 'Drogerie (Test)';
      sheet.querySelector('form').requestSubmit();
      const l = shopLists().find(x => x.name === 'Drogerie (Test)');
      const made = l && shopListCur() === l.id && ovl.hidden;
      const inp = view.querySelector('#shop-title');
      inp.value = 'Listentest-Zahnpasta';
      inp.form.requestSubmit();
      const it = h.shop.find(x => x.title === 'Listentest-Zahnpasta');
      const onList = it && it.list === l.id && view.textContent.includes('Listentest-Zahnpasta');
      click('[data-act="shoplist-pick"][data-id=""]');
      const hidden = !view.textContent.includes('Listentest-Zahnpasta');
      click(`[data-act="shoplist-pick"][data-id="${l.id}"]`);
      click('[data-act="shoplist-edit"]');
      click('#sheet [data-act="shoplist-del"]');
      const kept =
        h.shop.includes(it) &&
        !it.list &&
        !shopLists().length &&
        shopListCur() === '' &&
        view.textContent.includes('Listentest-Zahnpasta');
      h.shop = h.shop.filter(x => x !== it);
      h.me = oldMe;
      return made && onList && hidden && kept;
    });
    step('Einkaufslisten: doppelter Name abgelehnt, Kinder dürfen keine anlegen', () => {
      const oldMe = h.me;
      h.me = adults[0].id;
      go('einkauf');
      click('[data-act="shoplist-new"]');
      $('#sl-name').value = 'einkauf';
      sheet.querySelector('form').requestSubmit();
      const refused = !shopLists().length && $('#sl-err').textContent.length > 0;
      closeSheet();
      h.me = oldMe;
      return refused && KIDBLOCK.has('shoplist-new') && KIDBLOCK.has('shoplist-del');
    });
    // --- Räume (Mein Zuhause) ---
    step('Räume: Seite öffnet und zählt die Geräte im Raum', () => {
      const r = { id: uid(), name: 'Testraum', groesse: 12 },
        g = { id: uid(), name: 'Testlampe', raum: ' testraum ' };
      h.coll.raeume.push(r);
      h.coll.geraete.push(g);
      go('c-raeume');
      const ok1 =
        view.querySelector('h1').textContent === 'Räume' &&
        view.textContent.includes('Testraum') &&
        COLL.raeume.sub(r).includes('1 Gerät');
      h.coll.raeume = h.coll.raeume.filter(x => x !== r);
      h.coll.geraete = h.coll.geraete.filter(x => x !== g);
      return ok1;
    });
    // --- Flüssig (32-fluessig.js): abgeglichene Seite muss genau der frisch gebauten entsprechen ---
    step('Flüssig: Abgleich ergibt dieselbe Seite wie neu bauen', () => {
      const norm = el => {
        const c = el.cloneNode(true);
        c.querySelectorAll('details').forEach(d => d.removeAttribute('open'));
        // Live-Countdown („in 1:32“) hängt von der Uhrzeit ab – springt die Minute zwischen beiden Aufbauten, wäre der
        // Vergleich zufällig falsch. Deshalb hier nicht mitvergleichen.
        c.querySelectorAll('.live').forEach(x => x.replaceChildren());
        c.querySelectorAll('.live').forEach(x => x.removeAttribute('aria-label'));
        return c.outerHTML;
      };
      const fresh = () => {
        const tpl = document.createElement('template');
        const r = ROUTE;
        tpl.innerHTML = `<div class="view">${r.startsWith('c-') ? collPage(r.slice(2)) : P[r]()}</div>`;
        return norm(tpl.content.firstElementChild);
      };
      let same = true;
      for (const r of ['start', 'aufgaben', 'kalender', 'einkauf', 'zuhause']) {
        FILTER = 'alle';
        go(r);
        const x = h.tasks.find(y => !y.done);
        toggleTask(x.id); // Zustand ändern, dann neu zeichnen (Abgleich)
        render();
        const a = norm(view.firstElementChild) === fresh();
        toggleTask(x.id);
        h.shop.unshift({ id: 'fl-' + r, title: 'Flüssig-Test ' + r, qty: '', cat: 'Sonstiges', done: false });
        render();
        const b = norm(view.firstElementChild) === fresh();
        h.shop = h.shop.filter(y => y.id !== 'fl-' + r);
        render();
        const c = norm(view.firstElementChild) === fresh();
        if (!(a && b && c)) same = false;
      }
      return same;
    });
    step('Flüssig: unveränderte Zeilen bleiben dieselben (kein Neuaufbau)', () => {
      FILTER = 'alle';
      go('aufgaben');
      const rows = [...view.querySelectorAll('[data-swipe]')];
      const keep = rows[rows.length - 1],
        first = rows[0];
      h.tasks.push({
        id: uid(),
        title: 'Flüssig neu',
        who: h.me,
        due: '',
        prio: 'normal',
        repeat: 'none',
        done: false
      });
      render();
      const kept = view.contains(keep) && view.contains(first);
      h.tasks = h.tasks.filter(t => t.title !== 'Flüssig neu');
      render();
      return kept && !view.textContent.includes('Flüssig neu');
    });
    step('Flüssig: Kachel „Euer Tag“ und Fenster schließt sofort', () => {
      go('start');
      // Die Kachel erscheint nur mit Sätzen, die sonst nirgends stehen – z. B. Überfälliges
      const od = {
        id: uid(),
        title: 'Überfällig (Test)',
        who: h.me,
        due: addDays(TODAY(), -2),
        prio: 'normal',
        repeat: 'none',
        done: false
      };
      h.tasks.push(od);
      render();
      const k = view.querySelector('[data-wg="tag"] .day-brief li');
      h.tasks = h.tasks.filter(x => x !== od);
      render();
      A['task-sort-menu']();
      const open = !ovl.hidden;
      closeSheet();
      return (
        k &&
        open &&
        ovl.hidden &&
        !document.querySelector('.sheet-ghost') &&
        START.order.indexOf('tag') === START.order.indexOf('schnell') + 1
      );
    });
    step('„Euer Tag“: Fortschritt und ehrlicher Satz, wenn nichts ansteht', () => {
      const saved = h.tasks;
      const T = TODAY(),
        mk = o => Object.assign({ id: uid(), title: 'Tag-Test', who: null, repeat: 'none', done: false }, o);
      const txt = () => daySentences(startData()).map(s => s[1]);
      h.tasks = [];
      const empty = txt().includes('Heute steht keine Aufgabe an.');
      h.tasks = [mk({ done: true, due: T, doneAt: T })];
      const allDone = txt().includes('Heute sind alle Aufgaben erledigt.');
      h.tasks.push(mk({ due: T }), mk({ due: T }));
      const s = txt();
      const progress = s.includes('2 Aufgaben stehen heute an.') && s.includes('Schon geschafft: 1 Aufgabe.');
      h.tasks = saved;
      return empty && allDone && progress;
    });
    step('Startseite: verspätete Scroll-Meldung bricht langes Drücken nicht ab', () => {
      go('start');
      const w = view.querySelector('#start-dash .wg');
      if (!w) return true;
      const r = w.getBoundingClientRect(),
        x = r.left + r.width / 2,
        y = r.top + Math.min(20, r.height / 2);
      const pe = type =>
        w.dispatchEvent(
          new PointerEvent(type, { bubbles: true, pointerId: 9, clientX: x, clientY: y, button: 0 })
        );
      pe('pointerdown');
      const armed = !!HOLD;
      window.dispatchEvent(new Event('scroll')); // Seite hat sich NICHT bewegt
      const kept = !!HOLD;
      holdCancel();
      return armed && kept && !HOLD && !START_EDIT;
    });
    step('Sicherung: Erinnerung nur wenn nötig, Antippen führt zu „Daten sichern“', () => {
      const T = TODAY(),
        old = addDays(T, -20),
        set = h.settings.lastBackup,
        cloud = h.cloud,
        demo = h.demo,
        cur = STORE.current;
      STORE.current = 'own'; // nur der eigene Haushalt wird erinnert (und hat die Karte „Daten sichern“)
      h.demo = false;
      h.cloud = null;
      h.settings.lastBackup = '';
      const enough = h.tasks.length + h.events.length + h.shop.length >= BACKUP_MIN_ITEMS;
      const fresh = backupDue(h, T, T) === null; // gerade erst angefangen
      const never = backupDue(h, old, T);
      h.settings.lastBackup = addDays(T, -5);
      const recent = backupDue(h, old, T) === null;
      h.settings.lastBackup = addDays(T, -40);
      const stale = backupDue(h, old, T);
      h.cloud = { id: 'x' };
      const shared = backupDue(h, old, T) === null;
      h.cloud = null;
      h.settings.lastBackup = '';
      // In der Glocke (nur Erwachsene) und Antippen springt zur Karte
      const r = reminders().some(x => x.cat === 'daten'); // FIRST_USE ist im Test leer → keine Erinnerung
      const kids = active().filter(m => m.role === 'Kind'),
        item = { k: 'warn', cat: 'daten', who: 'adults', text: 't', go: 'backup' };
      const kidFree = !kids.length || !remFor(item, kids[0].id);
      go('start');
      A['bell-go']({ dataset: { go: 'backup' } });
      const jumped = ROUTE === 'einstellungen' && !!document.getElementById('backup-card');
      h.settings.lastBackup = set;
      h.cloud = cloud;
      h.demo = demo;
      STORE.current = cur;
      return (
        (!enough || (never && never.never && fresh && recent && stale && stale.days === 40 && shared)) &&
        !r &&
        kidFree &&
        jumped
      );
    });
    step('Datenschutz: Teilen nur mit Einwilligung, Nachweis wird vermerkt', () => {
      const cloud = h.cloud,
        cur = STORE.current,
        had = h.settings.cloudConsent;
      STORE.current = 'own';
      h.cloud = null;
      delete h.settings.cloudConsent;
      const notShared = !consentMissing(h); // nicht geteilt → nichts zu bestätigen
      h.cloud = { id: 'x' };
      const missing = consentMissing(h) && reminders().some(x => x.go === 'consent');
      go('start');
      A['bell-go']({ dataset: { go: 'consent' } });
      const sheetOpen = !!document.getElementById('consent-box');
      A['consent-yes'](); // ohne Häkchen
      const refused =
        !consentGiven(h) && /einverstanden/.test(document.getElementById('consent-err').textContent);
      document.getElementById('consent-box').checked = true;
      A['consent-yes']();
      const given = consentGiven(h) && h.settings.cloudConsent.by === (S.me || '') && !consentMissing(h);
      const closed = !document.getElementById('consent-box');
      const noAskInTest = !needAsk(); // der Selbsttest fragt nie
      h.cloud = cloud;
      if (had) h.settings.cloudConsent = had;
      else delete h.settings.cloudConsent;
      STORE.current = cur;
      return notShared && missing && sheetOpen && refused && given && closed && noAskInTest;
    });
    step('Erste Schritte: Karte nur für neue Haushalte, Fortschritt aus eigenen Daten, ausblendbar', () => {
      const cur = STORE.current,
        had = h.settings.firstSteps,
        demo = h.demo,
        tasks = h.tasks,
        shop = h.shop,
        events = h.events;
      STORE.current = 'own';
      h.demo = false;
      delete h.settings.firstSteps;
      go('start');
      const oldHidden = !document.getElementById('first-steps'); // bestehende Haushalte: keine Karte
      h.settings.firstSteps = { since: T };
      h.tasks = tasks.map(x => ({ ...x, done: false, doneAt: '' }));
      h.shop = [];
      h.events = events.filter(e => !OWN_EVENT(e));
      go('start');
      const card = document.getElementById('first-steps');
      const fresh =
        !!card &&
        firstList(h).every(s => !s.ok) &&
        card.querySelectorAll('.row').length === Math.min(FIRST_SHOW, firstList(h).length);
      h.shop = [{ id: uid(), title: 'Milch', qty: '', cat: 'Sonstiges', done: false }];
      const learned = firstList(h).find(s => s.id === 'einkauf').ok;
      go('start');
      const shown = /1 von/.test(document.getElementById('first-steps').textContent);
      h.settings.firstSteps.since = addDays(T, -FIRST_DAYS - 1);
      const expires = !firstOn(h);
      h.settings.firstSteps.since = T;
      click('[data-act="first-off"]');
      const off = h.settings.firstSteps.off === true && !document.getElementById('first-steps');
      go('einstellungen');
      const trust =
        !!document.getElementById('trust-card') &&
        /kein Tracking/.test(document.getElementById('trust-card').textContent);
      h.tasks = tasks;
      h.shop = shop;
      h.events = events;
      h.demo = demo;
      if (had) h.settings.firstSteps = had;
      else delete h.settings.firstSteps;
      STORE.current = cur;
      go('start');
      return oldHidden && fresh && learned && shown && expires && off && trust;
    });
    step('Glocke: Zahl zeigt nur Neues, Öffnen = gesehen, Tägliches morgen wieder neu', () => {
      const keep = BELL_SEEN,
        tasks = h.tasks,
        settings = { ...h.settings };
      BELL_SEEN = {};
      h.settings.remTasks = true;
      h.tasks = tasks.concat([
        {
          id: 'bg1',
          title: 'Glockentest',
          who: h.me,
          due: T,
          prio: 'normal',
          repeat: 'none',
          remind: true,
          done: false,
          doneAt: '',
          doneBy: ''
        }
      ]);
      go('start');
      const badge = () => ($('#bell-n').hidden ? 0 : +$('#bell-n').textContent);
      const before = badge(),
        all = myReminders().length;
      A.bell();
      closeSheet();
      render();
      const after = badge(),
        gone = getComputedStyle($('#bell-n')).display === 'none'; // wirklich unsichtbar, keine rote „0“
      const k1 =
        bellKey({ cat: 'home', text: 'Garantie endet in 20 Tagen' }) ===
        bellKey({ cat: 'home', text: 'Garantie endet in 19 Tagen' });
      const k2 =
        bellKey({ cat: 'home', text: 'Garantie endet in 20 Tagen' }) !==
        bellKey({ cat: 'home', text: 'Garantie endet heute' });
      const k3 = bellKey({ cat: 'tasks', text: 'Heute fällig: X' }).endsWith('|' + T);
      h.tasks.push({
        id: 'bg2',
        title: 'Neu dazu',
        who: h.me,
        due: T,
        prio: 'normal',
        repeat: 'none',
        remind: true,
        done: false,
        doneAt: '',
        doneBy: ''
      });
      render();
      const fresh = badge() === 1;
      h.tasks = tasks;
      Object.assign(h.settings, settings);
      BELL_SEEN = keep;
      render();
      return before === all && before > 0 && after === 0 && gone && k1 && k2 && k3 && fresh;
    });
    step('Testserver: nur mit ?ns=beta…, Einladung bleibt im selben Modus', () => {
      const c = h.cloud;
      h.cloud = { code: 'ABCD2345' };
      const l = joinLink();
      h.cloud = c;
      const same = SB_STAGING === /^beta/.test(NS);
      return (
        same &&
        (SB_STAGING
          ? SB_URL.includes('uhcsahcnfpdwesisgrfa') &&
            l.includes('ns=' + NS + '&code=') &&
            document.documentElement.classList.contains('staging')
          : SB_URL.includes('olkuoeowlojhlctvjfdk') &&
            !l.includes('ns=') &&
            !document.documentElement.classList.contains('staging'))
      );
    });
    step(
      'Beitreten: Server-Meldungen werden verständlich (Code falsch, Bremse, Netz)',
      () =>
        joinFehlerText('Code unbekannt').startsWith('Diesen Code gibt es nicht') &&
        joinFehlerText(
          'Gerade gibt es sehr viele Beitrittsversuche. Bitte in 10 Minuten noch einmal versuchen.'
        ) === JOIN_GEBREMST &&
        joinFehlerText('Failed to fetch').startsWith('Verbindung hat nicht geklappt') &&
        joinFehlerText(undefined).startsWith('Verbindung') &&
        !!I18N.en[JOIN_GEBREMST] &&
        !!I18N.tr[JOIN_GEBREMST]
    );
    step('Weiterempfehlen: fester Text mit Infoseite, keine Haushaltsdaten, nicht für Kinder', () => {
      const t = empfehlenText(),
        card = empfehlenKarte(),
        noData =
          !t.includes(h.name) &&
          !(h.cloud && h.cloud.code && t.includes(h.cloud.code)) &&
          !/\?(ns|code|ref)=/.test(t);
      return (
        t.endsWith(EMPFEHLEN_URL) &&
        /ueber\.html$/.test(EMPFEHLEN_URL) &&
        noData &&
        card.includes('data-act="empfehlen"') &&
        KIDBLOCK.has('empfehlen') &&
        typeof A.empfehlen === 'function' &&
        !!I18N.en['WirHaus weiterempfehlen'] &&
        !!I18N.tr['Link teilen']
      );
    });
    step('Einladen: wer schon im Haushalt steht, wird angetippt – kein doppelter Name', () => {
      const other = active().find(m => m.id !== h.me);
      if (!other) return true;
      const before = h.members.length;
      A.invite();
      const offered = !!sheet.querySelector(`[data-act="ob-invite"][data-id="${other.id}"]`),
        partner = sheet.querySelector('#inv-role').value === 'Partner/in';
      sheet.querySelector('#inv-name').value = ' ' + other.name.toUpperCase() + ' ';
      sheet.querySelector('form').requestSubmit();
      const noDup = h.members.length === before && !!other.code;
      closeSheet();
      return offered && partner && noDup;
    });
    step(
      'Für alle Haushaltsformen: Rolle passt zur WG, allein ohne „Wir heute“ und ohne Personen-Filter',
      () => {
        obStart(1);
        OB.me.name = 'Ria';
        OB.mem = [
          { name: 'Tom', role: 'Mitbewohner/in', age: '' },
          { name: 'Aylin', role: 'Mitbewohner/in', age: '' }
        ];
        OB.step = 4;
        obNext();
        const wg = OB.type === 'wg' && OB.me.role === 'Mitbewohner/in';
        OB.me.roleSet = true;
        OB.me.role = 'Papa';
        A['ob-type']({ dataset: { t: 'paar' } });
        const kept = OB.me.role === 'Papa';
        obClose();
        const mem = h.members,
          f = FILTER;
        h.members = mem.filter(m => m.id === h.me);
        FILTER = 'alle';
        const noWir = widget('wir').html(startData()) === '';
        go('aufgaben');
        const noChips = !view.querySelector('[data-act="filter"][data-f="meine"]');
        h.members = mem;
        FILTER = f;
        go('aufgaben');
        const chipsBack = !!view.querySelector('[data-act="filter"][data-f="meine"]');
        go('start');
        return wg && kept && noWir && noChips && chipsBack;
      }
    );
    step('Formulare: Wiederholungs-Felder nur bei Wiederholung', () => {
      taskSheet(null);
      const f = sheet.querySelector('form'),
        gone = el => getComputedStyle(el.closest('label')).display === 'none', // wirklich unsichtbar, nicht nur markiert
        rot = () => gone(f.elements.rotate);
      const hid = rot();
      f.elements.repeat.value = 'weekly';
      f.elements.repeat.dispatchEvent(new Event('change', { bubbles: true }));
      const shown = !rot();
      const shortLabel = [...f.elements.who.options].some(
        o => o.value === 'auto' && o.textContent === 'Fair verteilen'
      );
      closeSheet();
      eventSheet(null, T);
      const hol = gone(sheet.querySelector('form').elements.hol);
      closeSheet();
      return hid && shown && shortLabel && hol;
    });
    step('Startseite ohne Doppelungen: „Euer Tag“ nur mit Neuem, Essen nur bei Essensplan', () => {
      const tasks = h.tasks,
        meals = h.meals;
      h.tasks = [
        { id: 'd1', title: 'Heute (Test)', who: h.me, due: T, prio: 'normal', repeat: 'none', done: false }
      ];
      h.meals = [];
      const brief = dayBrief(startData()).map(s => s[1]);
      const noCount = !brief.some(x => /stehen? heute an\.$|steht heute an\.$/.test(x));
      go('start');
      const noMeal = !view.querySelector('#start-today .mealrow');
      h.tasks.push({
        id: 'd2',
        title: 'Alt (Test)',
        who: h.me,
        due: addDays(T, -3),
        prio: 'normal',
        repeat: 'none',
        done: false
      });
      const overdue = dayBrief(startData()).some(s => /überfällig/.test(s[1]));
      h.tasks = tasks;
      h.meals = meals;
      render();
      return noCount && noMeal && overdue;
    });
    step(
      'Aufgaben: „Heute geschafft“ erst, wenn etwas geschafft ist; Kalender-Monat zeigt Aufgaben des Tages',
      () => {
        const tasks = h.tasks,
          cal = CAL,
          v = CALV;
        h.tasks = [
          { id: 'p1', title: 'Offen (Test)', who: h.me, due: T, prio: 'normal', repeat: 'none', done: false }
        ];
        const none = taskProgressCard(h.tasks) === '';
        CAL = null;
        CALV = 'monat';
        go('kalender');
        const shownCal =
          !!view.querySelector(`.wk-tasks[data-d="${T}"]`) &&
          !/Nichts geplant/.test(view.querySelector('.grid2 .card:last-child').textContent);
        h.tasks = tasks;
        CAL = cal;
        CALV = v;
        go('start');
        return none && shownCal;
      }
    );
    step('Problem melden: Text zeigt Technik, aber keine Haushaltsdaten', () => {
      const t = problemText('abgleich'),
        priv = [h.name, ...h.members.map(m => m.name), ...h.tasks.slice(0, 5).map(x => x.title)].filter(
          s => s && s.length > 2
        );
      const noData = !priv.some(s => t.includes(s)) && !(h.cloud && h.cloud.code && t.includes(h.cloud.code));
      go('einstellungen');
      const btn = !!view.querySelector('#feedback-card [data-act="problem"]');
      A.problem();
      const types = sheet.querySelectorAll('[data-act="problem"][data-t]').length === PROBLEM_TYPES.length;
      A.problem({ dataset: { t: 'daten' } });
      const shown =
        !!sheet.querySelector('.problem-txt') &&
        /Zeitmaschine/.test(sheet.textContent) &&
        !!sheet.querySelector('a[href="' + FEEDBACK_URL + '"]');
      closeSheet();
      return (
        noData &&
        btn &&
        types &&
        shown &&
        t.includes('Version: ' + APP_VERSION) &&
        /Worum geht es: Die anderen/.test(t)
      );
    });
    step('Störungshinweis: erscheint auf der Startseite, maskiert, wegtippbar', () => {
      const old = lsGet(NOTICE_KEY);
      noticeSet('<b>Abgleich gestört</b> – eure Daten sind sicher.');
      go('start');
      const card = view.querySelector('.notice');
      const fs = view.querySelector('.first-steps');
      const safe =
        card &&
        !card.querySelector('b') &&
        /Abgleich gestört/.test(card.textContent) &&
        (!fs || !!(card.compareDocumentPosition(fs) & Node.DOCUMENT_POSITION_FOLLOWING));
      A['notice-off']();
      const gone = !view.querySelector('.notice');
      noticeSet('');
      lsSet(NOTICE_KEY, old || '');
      render();
      return safe && gone && NOTICE === '';
    });
    step('Technik: Gerätespeicher-Helfer halten auch gesperrten Speicher aus', () => {
      const k = 'wirhaus-selbsttest-ls';
      const roundTrip = lsSet(k, '1') === true && lsGet(k) === '1';
      lsDel(k);
      const deleted = lsGet(k) === null;
      // gesperrten Speicher nachstellen (privater Modus, strenge Einstellungen)
      const get = Storage.prototype.getItem,
        set = Storage.prototype.setItem,
        del = Storage.prototype.removeItem;
      const fail = () => {
        throw new Error('gesperrt');
      };
      let locked;
      try {
        Storage.prototype.getItem = Storage.prototype.setItem = Storage.prototype.removeItem = fail;
        lsDel(k);
        locked = lsGet(k) === null && lsSet(k, '1') === false;
      } finally {
        Object.assign(Storage.prototype, { getItem: get, setItem: set, removeItem: del });
      }
      return roundTrip && deleted && locked;
    });
    step('Technik: Programmdateien laden parallel, laufen aber in fester Reihenfolge', () => {
      const s = [...document.querySelectorAll('script[src*="js/"]')];
      const names = s.map(x => x.getAttribute('src').replace(/^.*js\/|\?.*$/g, ''));
      const sorted = names.every((n, i) => !i || names[i - 1] < n);
      return s.length > 30 && s.every(x => x.defer) && sorted && names[names.length - 1] === '99-start.js';
    });
    step('Ehrliche Leerzustände: leere Einkaufsliste und Tag ohne Aufgaben', () => {
      const shop = h.shop,
        tasks = h.tasks,
        list = SHOPLIST;
      SHOPLIST = '';
      h.shop = [];
      go('einkauf');
      const emptyOk =
        /Die Liste ist leer/.test(view.textContent) &&
        /Noch nichts auf der Liste/.test(view.textContent) &&
        !/Alles eingekauft/.test(view.textContent);
      h.shop = [{ id: 'e1', title: 'Brot', qty: '', cat: 'Sonstiges', done: true }];
      go('einkauf');
      const boughtOk = /Alles eingekauft/.test(view.textContent);
      h.tasks = [];
      go('start');
      const none = /heute keine Aufgaben/.test(view.querySelector('.sub').textContent);
      h.tasks = [
        {
          id: 'e2',
          title: 'Erledigt',
          who: h.me,
          due: T,
          prio: 'normal',
          repeat: 'none',
          done: true,
          doneAt: T,
          doneBy: h.me
        }
      ];
      go('start');
      const doneAll = /heute alles erledigt/.test(view.querySelector('.sub').textContent);
      h.shop = shop;
      h.tasks = tasks;
      SHOPLIST = list;
      go('start');
      return emptyOk && boughtOk && none && doneAll;
    });
    // --- Prüfungs-Runde: Mengen, ältere Erledigte, Rückblick nach Pause, Kalender wischen ---
    step('Einkauf: Menge mit − / + ändern', () => {
      const ok1 =
        qtyStep('2', 1) === '3' &&
        qtyStep('2 × 1 l', 1) === '3 × 1 l' &&
        qtyStep('500 g', 1) === '600 g' &&
        qtyStep('100 g', -1) === '100 g' &&
        qtyStep('1 Bund', -1) === '1 Bund' &&
        qtyStep('', 1) === '2' &&
        qtyStep('1,5 kg', 1) === '2,5 kg' &&
        qtyStep('Packung', 1) === '2 × Packung';
      const x = { id: uid(), title: 'Mengentest', qty: '2', cat: 'Sonstiges', done: false };
      h.shop.unshift(x);
      go('einkauf');
      click(`[data-act="edit-shop"][data-id="${x.id}"]`);
      click('#sheet [data-act="qty-step"][data-n="1"]');
      click('#sheet [data-act="qty-step"][data-n="1"]');
      sheet.querySelector('form').requestSubmit();
      const saved = x.qty === '4' && ovl.hidden;
      h.shop = h.shop.filter(y => y !== x);
      return ok1 && saved;
    });
    step('Aufgaben: ältere Erledigte lassen sich nachladen', () => {
      const old = [...Array(30)].map((_, k) => ({
        id: 'old' + k,
        title: 'Alt erledigt ' + k,
        who: h.me,
        due: '',
        prio: 'normal',
        repeat: 'none',
        done: true,
        doneAt: addDays(T, -100 - k),
        doneBy: h.me
      }));
      h.tasks.push(...old);
      FILTER = 'alle';
      DONE_SHOW = 20;
      go('aufgaben');
      const n0 = view.querySelectorAll('details.more .row').length;
      click('[data-act="task-done-more"]');
      const n1 = view.querySelectorAll('details.more .row').length;
      const all = h.tasks.filter(t => t.done).length;
      h.tasks = h.tasks.filter(t => !old.includes(t));
      DONE_SHOW = 20;
      return n0 === 20 && n1 === Math.min(all, 70);
    });
    step('Startseite: Rückblick nach ein paar Tagen Pause', () => {
      const other = h.members.find(m => m.id !== h.me && !m.invited);
      const tk = {
        id: uid(),
        title: 'Pausentest',
        who: other.id,
        due: '',
        prio: 'normal',
        repeat: 'none',
        done: true,
        doneAt: addDays(T, -1),
        doneBy: other.id
      };
      h.tasks.push(tk);
      const c = startData();
      const s = sinceSentence(c, addDays(T, -4)),
        none = sinceSentence(c, addDays(T, -1)) === null && sinceSentence(c, '') === null;
      h.tasks = h.tasks.filter(t => t !== tk);
      return s && s[1].includes(other.name) && /Aufgabe/.test(s[1]) && none;
    });
    step('Kalender: wischen blättert Monat, Woche und Tag', () => {
      CAL = null;
      go('kalender');
      const m0 = CAL.m;
      calSwipe(1);
      const month = CAL.m === (m0 + 1) % 12;
      calSwipe(-1);
      CALV = 'woche';
      calSwipe(1);
      const week = CAL.sel === addDays(T, 7);
      CALV = 'tag';
      calSwipe(-1);
      const day = CAL.sel === addDays(T, 6);
      CALV = 'monat';
      CAL = null;
      return CAL === null && month && week && day;
    });
    step('Kalender: Tag ohne Uhrzeit-Termine ohne leeres Raster, Woche ohne „frei“ neben Aufgaben', () => {
      const d = addDays(T, 40);
      CAL = null;
      CALV = 'tag';
      go('kalender');
      CAL.sel = d;
      render();
      const timed = calOcc(d, d).filter(o => o.ev.time).length;
      const empty1 = timed
        ? !!view.querySelector('.dday')
        : !view.querySelector('.dday') && !!view.querySelector('.dday-empty');
      const ev = {
        id: uid(),
        title: 'Rastertest',
        date: d,
        time: '15:00',
        type: 'familie',
        members: [],
        repeat: 'none',
        hol: 'keep',
        remind: false,
        note: ''
      };
      h.events.push(ev);
      render();
      const grid =
        !!view.querySelector('.dday') && view.querySelector('.dday').textContent.includes('Rastertest');
      h.events = h.events.filter(e => e !== ev);
      CALV = 'woche';
      CAL.sel = T;
      render();
      const wk = [...view.querySelectorAll('.wk-day')].every(x => {
        const free = x.querySelector('.wk-free');
        return !(free && x.querySelector('.wk-tasks') && free.textContent === 'frei');
      });
      CALV = 'monat';
      CAL = null;
      go('start');
      return empty1 && grid && wk;
    });
    step('Zurücksetzen sichert den eigenen Haushalt vorher in der Zeitmaschine', () => {
      const oldCur = STORE.current;
      STORE.current = 'own';
      const key = tmKey();
      TM_STORE.del(key);
      const n = h.tasks.length;
      A['reset-yes']();
      STORE.current = 'own';
      const l = tmList(),
        saved = l.length === 1 && l[0].kind === 'vorher' && l[0].data.tasks.length === n,
        replaced = STORE.households.own !== h;
      TM_STORE.del(key);
      STORE.households.own = STORE.households.t = h;
      STORE.current = oldCur;
      S = h;
      go('start');
      return saved && replaced;
    });
    // --- Zeitmaschine (25-zeitmaschine.js) – zuletzt, weil Zurückspringen den Haushalt austauscht ---
    step('Zeitmaschine: sichern, zurückspringen, wieder vorspringen', () => {
      const daily = tmDaily() === false; // im Selbsttest keine automatische Sicherung
      const oldCur = STORE.current,
        oldMe = h.me;
      STORE.current = 'own'; // die Karte gibt es nur beim eigenen Haushalt
      h.me = adults[0].id;
      const key = tmKey();
      TM_STORE.del(key);
      tmWrite([tmSnapshot('auto')]);
      const n0 = h.tasks.length;
      h.tasks.push({
        id: uid(),
        title: 'Nach der Sicherung (Test)',
        who: '',
        due: '',
        prio: 'normal',
        repeat: 'none',
        done: false
      });
      go('einstellungen');
      const card = !!view.querySelector('#tm-card [data-act="tm-ask"]');
      click('#tm-card [data-act="tm-ask"]');
      click('#sheet [data-act="tm-restore"]');
      const back = S.tasks.length === n0 && !S.tasks.some(t => t.title === 'Nach der Sicherung (Test)');
      const list = tmList(),
        before = list[0] && list[0].kind === 'vorher' && list[0].data.tasks.length === n0 + 1;
      // wieder vorspringen (der Stand „vor dem Zurückspringen“)
      tmRestore(list[0].at);
      const forward = S.tasks.some(t => t.title === 'Nach der Sicherung (Test)');
      const cloudKept = JSON.stringify(S.cloud || null) === JSON.stringify(h.cloud || null);
      TM_STORE.del(key);
      STORE.current = oldCur;
      STORE.households.own = STORE.households.t = h;
      S = h;
      h.me = oldMe;
      h.tasks = h.tasks.filter(t => t.title !== 'Nach der Sicherung (Test)');
      return daily && card && back && before && forward && cloudKept;
    });
    step('Speichern und Laden', () => {
      const j = JSON.stringify(h);
      return JSON.stringify(JSON.parse(j)) === j;
    });
    rows.push({
      name: h.name,
      type: h.type,
      kids: kids.length,
      members: h.members.filter(m => !m.invited).length,
      tester: h.testerLabel,
      father: member(h.tester).role === 'Papa',
      checks
    });
  }
  STORE = bk.store;
  S = bk.s;
  FILTER = bk.filter;
  CAL = bk.cal;
  CALF = bk.calf;
  START = bk.start;
  START_EDIT = false;
  TSORT = bk.tsort;
  TAREA = bk.tarea;
  CALV = bk.calv;
  SHOPLIST = bk.shoplist;
  TEST = false;
  closeSheet();
  $('#toast').hidden = true;
  LASTTEST = {
    rows,
    fam: rows.filter(r => r.type === 'familie').length,
    pairs: rows.filter(r => r.type === 'paar').length,
    fathers: rows.filter(r => r.father).length,
    members: rows.reduce((a, r) => a + r.members, 0),
    kids: rows.reduce((a, r) => a + r.kids, 0),
    ms: Math.round(performance.now() - t0)
  };
  return LASTTEST;
}
