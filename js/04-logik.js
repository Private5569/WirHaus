// WirHaus · Regeln
// Faire Verteilung, Vertretung bei Abwesenheit, Abhaken mit Wiederholung, Termine im Kalender, Erinnerungen.

const weight = m => (m.role === 'Kind' && S.settings.kidsHalf ? 0.5 : 1);
const openLoad = id => S.tasks.filter(t => !t.done && t.who === id).length;
// Überfällige oder undatierte Aufgaben sind „jetzt“ dran – maßgeblich ist dann heute.
const effDate = d => (!d || d < TODAY() ? TODAY() : d);
// --- Altersgrenzen ---
// Manche Aufgaben sind für kleine Kinder zu schwer oder gefährlich (Bügeleisen, Herd, Leiter, Geld, Behörden).
// Richtwerte; die erste passende Zeile zählt (von oben nach unten). Eltern können trotzdem selbst zuteilen – mit Warnung.
const AGE_RULES = [
  [
    18,
    /rechnung|steuer|versicherung|vertrag|bank|überweis|eltern(abend|brief)|arzt|auto|tanken|reifen|kontrollier|behörde|amt\b|finanz/i
  ],
  [16, /rasen\s?mäh|mähen|motorsäge|heizung|grill/i],
  [14, /bügeln|großeinkauf|einkauf erledigen|wocheneinkauf|babysit|fenster putzen/i],
  [
    12,
    /koch|herd|backofen|backen|essen machen|mittagessen|abendessen|wäsche waschen|waschmaschine|leiter|glühbirne|fenster/i
  ],
  [
    10,
    /bad putzen|toilette|\bklo|gassi|pausenbrot|bettwäsche|küche wischen|küche putzen|kühlschrank|einkaufen/i
  ],
  [8, /staubsaug|wischen|wäsche|altpapier|müll|spülmaschine einräumen|abwasch|abspülen/i],
  [6, /spülmaschine|tisch abräumen|füttern|schulranzen|aufhängen/i]
];
const minAge = title => {
  for (const [a, re] of AGE_RULES) if (re.test(title || '')) return a;
  return 0;
};
const ageOf = m => {
  if (m && !m.birthday && +m.born) return new Date().getFullYear() - +m.born;
  if (!m || !m.birthday) return null;
  const b = parse(m.birthday),
    n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
  return a;
};
const ageCheckOn = () => S.settings.ageCheck !== false;
// Kann dieses Familienmitglied die Aufgabe übernehmen? Erwachsene immer.
// Kinder ohne Geburtstag: nur leichte Aufgaben (unter 10 Jahren), bis die Eltern das Alter eintragen.
function canDo(m, title) {
  if (!m || m.role !== 'Kind' || !ageCheckOn()) return true;
  const need = minAge(title);
  if (!need) return true;
  const a = ageOf(m);
  return a == null ? need < 10 : a >= need;
}
function ageWarn(m, title) {
  if (!m || canDo(m, title)) return '';
  const a = ageOf(m);
  return `${m.name} ${a == null ? '(Alter nicht eingetragen)' : 'ist ' + a}: „${title}“ ist erst ab etwa ${minAge(title)} Jahren geeignet.`;
}

// Wer hat gerade am wenigsten zu tun? Kinder zählen halb; zu junge Kinder bekommen die Aufgabe gar nicht.
function pickFair(date, exclude, title) {
  const d = effDate(date);
  const c = active().filter(m => !isAway(m, d) && m.id !== exclude && canDo(m, title));
  if (!c.length) return null;
  return c.slice().sort((a, b) => openLoad(a.id) / weight(a) - openLoad(b.id) / weight(b))[0].id;
}
function rebalance() {
  const open = S.tasks.filter(t => !t.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  open.forEach(t => {
    t.who = null;
    delete t.origWho;
  });
  for (const t of open) t.who = pickFair(t.due, undefined, t.title);
  return open.length;
}
// Vertretung: wer wegen Abwesenheit übernimmt, merkt sich die eigentlich zuständige Person (origWho).
function fixAbsent() {
  let n = 0;
  for (const t of S.tasks) {
    if (t.done) continue;
    const m = member(t.who);
    if (!m || isAway(m, effDate(t.due))) {
      const nw = pickFair(t.due, undefined, t.title);
      if (nw !== t.who) {
        if (m && !t.origWho) t.origWho = m.id;
        t.who = nw;
        n++;
      }
    }
  }
  return n;
}
// Zurück aus der Abwesenheit: vertretene Aufgaben gehen an die eigentlich zuständige Person zurück.
function returnFromAbsence() {
  let n = 0;
  for (const t of S.tasks) {
    if (!t.origWho) continue;
    if (t.done) {
      delete t.origWho;
      continue;
    }
    const o = member(t.origWho);
    if (!o || o.invited) {
      delete t.origWho;
      continue;
    }
    if (!isAway(o, effDate(t.due))) {
      t.who = o.id;
      delete t.origWho;
      n++;
    }
  }
  return n;
}
// Nächster Termin einer wiederkehrenden Aufgabe im gewohnten Rhythmus, aber nie in der Vergangenheit:
// wer zu spät abhakt, ist nicht sofort wieder überfällig. Monatlich/jährlich bleibt der ursprüngliche Tag (z. B. der 31.).
function nextDue(t) {
  const day = /^(monthly|yearly)$/.test(t.repeat) ? +t.day || +(t.due || TODAY()).slice(8) : 0;
  let due = nextDate(t.due || TODAY(), t.repeat, day);
  for (let g = 0; due <= TODAY() && g < 1000; g++) due = nextDate(due, t.repeat, day);
  return { due, day };
}
function toggleTask(id) {
  const t = S.tasks.find(x => x.id === id);
  if (!t) return;
  t.done = !t.done;
  if (t.done) {
    t.doneAt = TODAY();
    t.doneBy = S.me;
    if (t.repeat && t.repeat !== 'none' && !t.spawned) {
      const { due, day } = nextDue(t),
        owner = t.origWho || t.who;
      const nt = {
        ...t,
        id: uid(),
        done: false,
        doneAt: '',
        doneBy: '',
        spawned: false,
        due,
        origWho: undefined,
        nextId: undefined,
        who: t.rotate ? pickFair(due, owner, t.title) : owner
      };
      if (day) nt.day = day;
      S.tasks.push(nt);
      t.spawned = true;
      t.nextId = nt.id;
    }
    log(`${mName(S.me) || 'Jemand'} hat „${t.title}“ erledigt`);
  } else {
    t.doneAt = '';
    t.doneBy = '';
    // Aus Versehen abgehakt: die schon angelegte nächste Runde wieder wegnehmen, damit sie nicht doppelt dasteht.
    if (t.spawned && t.nextId) {
      const i = S.tasks.findIndex(x => x.id === t.nextId && !x.done);
      if (i >= 0) {
        S.tasks.splice(i, 1);
        t.spawned = false;
        delete t.nextId;
      }
    }
  }
}
// Erledigtes, das älter als ein Jahr ist, wird aufgeräumt – sonst wachsen die Daten endlos. Die Sterne bleiben erhalten.
function pruneDone() {
  const lim = addDays(TODAY(), -365),
    old = S.tasks.filter(x => x.done && x.doneAt && x.doneAt < lim);
  if (!old.length) return 0;
  S.starsOld = S.starsOld || {};
  for (const x of old) {
    const k = x.doneBy || x.who;
    if (k) S.starsOld[k] = (S.starsOld[k] || 0) + 1;
  }
  S.tasks = S.tasks.filter(x => !old.includes(x));
  return old.length;
}
function occurrences(from, to) {
  const out = [];
  for (const ev of S.events) {
    if (!ev.date) continue;
    let d = ev.date,
      n = 0;
    const day = +ev.date.slice(8);
    if (ev.repeat && ev.repeat !== 'none') {
      while (d < from && n < 3000) {
        d = nextDate(d, ev.repeat, day);
        n++;
      }
      while (d <= to && n < 6000) {
        const a = holAdjust(ev, d);
        if (a) out.push(a === d ? { ev, date: d } : { ev, date: a, moved: d });
        d = nextDate(d, ev.repeat, day);
        n++;
      }
    } else if (d >= from && d <= to) out.push({ ev, date: d });
  }
  for (let yr = +from.slice(0, 4); yr <= +to.slice(0, 4); yr++)
    for (const [d, name] of Object.entries(holidays(yr)))
      if (d >= from && d <= to)
        out.push({
          ev: { id: 'hol-' + d, title: name, type: 'feiertag', time: '', members: [], auto: true },
          date: d
        });
  for (const m of active()) {
    if (!m.birthday) continue;
    const [by, bm, bd] = m.birthday.split('-');
    for (let yr = +from.slice(0, 4); yr <= +to.slice(0, 4); yr++) {
      const d =
        bm + bd === '0229' && new Date(yr, 1, 29).getMonth() !== 1 ? `${yr}-02-28` : `${yr}-${bm}-${bd}`;
      if (d >= from && d <= to)
        out.push({
          ev: {
            id: 'bd-' + m.id,
            title: `Geburtstag ${m.name} (${yr - +by})`,
            type: 'geburtstag',
            time: '',
            members: [m.id],
            auto: true
          },
          date: d
        });
    }
  }
  return out.sort((a, b) => (a.date + (a.ev.time || '')).localeCompare(b.date + (b.ev.time || '')));
}
// Erinnerungen für den ganzen Haushalt. Jede hat eine Gruppe (cat) und gilt für bestimmte Personen (who):
// null = alle, 'adults' = alle Erwachsenen, sonst eine Liste von Personen-IDs.
// Rund ums Haus (Garantie, Verträge, Wartung …) geht an die Person, die dafür zuständig ist (S.settings.resp).
const REM_CATS = [
  ['tasks', 'Zu tun'],
  ['events', 'Termine'],
  ['home', 'Rund ums Haus'],
  ['birthdays', 'Geburtstage'],
  ['away', 'Unterwegs']
];
const respOf = k => (S.settings.resp || {})[k] || '';
function reminders() {
  const r = [],
    t = TODAY();
  if (S.settings.remTasks) {
    for (const x of S.tasks.filter(x => !x.done && x.due && x.due < t))
      r.push({
        k: 'warn',
        cat: 'tasks',
        who: x.who ? [x.who] : null,
        text: `Überfällig: ${x.title}${x.who ? ' (' + mName(x.who) + ')' : ''}`,
        go: 'aufgaben'
      });
    for (const x of S.tasks.filter(x => !x.done && x.due === t && x.remind))
      r.push({
        k: '',
        cat: 'tasks',
        who: x.who ? [x.who] : null,
        text: `Heute fällig: ${x.title}${x.who ? ' (' + mName(x.who) + ')' : ''}`,
        go: 'aufgaben'
      });
  }
  if (S.settings.remEvents)
    for (const o of occurrences(t, addDays(t, 2)).filter(o => o.ev.remind && !o.ev.auto))
      r.push({
        k: '',
        cat: 'events',
        who: o.ev.members && o.ev.members.length ? o.ev.members.slice() : null,
        text: `${dayLabel(o.date)}${o.ev.time ? ' ' + o.ev.time : ''}: ${o.ev.title}`,
        go: 'kalender'
      });
  if (S.settings.remBirthdays)
    for (const o of occurrences(t, addDays(t, 14)).filter(o => o.ev.auto && o.ev.type === 'geburtstag'))
      r.push({ k: 'ok', cat: 'birthdays', who: null, text: `${o.ev.title} ${rel(o.date)}`, go: 'kalender' });
  for (const m of active())
    if (isAway(m, t))
      r.push({
        k: '',
        cat: 'away',
        who: null,
        text: `${m.name} ist abwesend bis ${fmtShort(m.awayTo || m.awayFrom)}`,
        go: 'aufgaben'
      });
  if (S.settings.remHome)
    for (const k in COLL) {
      if (!COLL[k].core && !S.modules[k]) continue;
      const a = COLL[k].alert;
      if (!a) continue;
      const resp = respOf(k);
      for (const e of S.coll[k]) {
        const s = a(e);
        if (s)
          r.push({
            k: 'warn',
            cat: 'home',
            who: resp && member(resp) ? [resp] : 'adults',
            text: s,
            go: 'c-' + k
          });
      }
    }
  return r;
}
// Gilt diese Erinnerung für die Person id? (ohne id: alles)
function remFor(x, id) {
  if (!id || x.who == null) return true;
  if (x.who === 'adults') return (member(id) || {}).role !== 'Kind';
  return x.who.includes(id);
}
const myReminders = () => reminders().filter(x => remFor(x, S.me));
function autoRepeatShop() {
  for (const r of S.shopRepeat) {
    if (!r.last || diff(TODAY(), r.last) >= (+r.every || 7)) {
      if (!S.shop.some(x => !x.done && x.title.toLowerCase() === r.title.toLowerCase()))
        S.shop.unshift({
          id: uid(),
          title: r.title,
          qty: r.qty || '',
          cat: r.cat || guessCat(r.title),
          done: false,
          by: null,
          at: TODAY(),
          auto: true
        });
      r.last = TODAY();
    }
  }
}
function addShop(title, qty, cat) {
  const it = {
    id: uid(),
    title,
    qty: qty || '',
    cat: cat && cat !== 'auto' ? cat : guessCat(title),
    done: false,
    by: S.me,
    at: TODAY()
  };
  S.shop.unshift(it);
  log(`${mName(S.me) || 'Jemand'} hat „${title}“ auf die Einkaufsliste gesetzt`);
  return it;
}
