// WirHaus · Seiten
// Start, Aufgaben, Kalender, Einkauf und Mein Zuhause.

const P = {};
// Startseite: oben Begrüßung und Hinweise, darunter die Kacheln (selbst gestaltbar, siehe 23-startseite.js)
P.start = () => {
  const c = startData(),
    h = new Date().getHours(),
    n = c.today.length;
  const welcome = () => {
    if (!S.welcome) return '';
    const others = active().filter(m => m.id !== S.me && m.role !== 'Kind'),
      mu = S.events.some(e => e.type === 'muell'),
      wb = 'background:#fff;color:#0A5BD6';
    return `<section class="card welcome"><div class="sec"><h2>Willkommen zuhause${c.me ? ', ' + esc(c.me.name) : ''}!</h2><button class="ib" data-act="welcome-close" aria-label="Schließen">${ic('x')}</button></div>
  <p class="m" style="margin:2px 0 14px">Das ist eure Startseite. ${(n => (n ? `${n} ${n > 1 ? 'Aufgaben sind' : 'Aufgabe ist'} schon fair verteilt` : 'Noch keine Aufgaben – entscheidet gemeinsam im Familienrat (Aufgaben → ⋯), was ihr braucht'))(S.tasks.filter(x => !x.done).length)}${mu ? ', die Müllabfuhr steht im Kalender' : ''}.</p>
  <p style="margin:0 0 10px;font-weight:800">Jetzt gemeinsam starten</p><div class="acts stack">${others.length ? others.map(m => `<button class="btn" style="${wb}" data-act="ob-invite" data-id="${esc(m.id)}">${ic('mail')}${esc(m.name)} einladen</button>`).join('') : `<button class="btn" style="${wb}" data-act="invite">${ic('mail')}Jemanden einladen</button>`}<button class="btn" style="background:rgba(255,255,255,.18);color:#fff" data-act="welcome-close">Später</button></div></section>`;
  };
  return `<h1>${h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend'}${c.me ? ', ' + esc(c.me.name) : ''}</h1>
 <p class="sub">${WD[new Date().getDay()]}, ${fmtDate(c.t)} · ${n ? `heute ${n} ${n > 1 ? 'Aufgaben' : 'Aufgabe'}` : S.tasks.some(x => x.done && String(x.doneAt || '').startsWith(c.t)) ? 'heute alles erledigt' : 'heute keine Aufgaben'}</p>
 ${S.demo ? `<button class="hint demo" data-act="ob-open">${ic('house')}<span>Das ist eine Beispielfamilie. <u>Euren eigenen Haushalt einrichten</u> – dauert 2 Minuten.</span>${ic('right')}</button>` : ''}
 ${welcome()}
 ${S.demo ? '' : installBanner() || helpHint()}
 ${startDash(c)}`;
};

P.aufgaben = () => {
  const t = TODAY();
  let list = S.tasks.slice();
  if (FILTER === 'meine') list = list.filter(x => x.who === S.me);
  else if (FILTER.startsWith('m:')) list = list.filter(x => x.who === FILTER.slice(2));
  const allOpen = list.filter(x => !x.done);
  // Bereich-Filter und Sortierung: siehe 29-aufgaben-plus.js
  if (TAREA) list = list.filter(x => areaOf(x) === TAREA);
  const open = list.filter(x => !x.done),
    done = list.filter(x => x.done).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || ''));
  const g = taskGroups(open, TSORT);
  const who = FILTER.startsWith('m:') ? mName(FILTER.slice(2)) : FILTER === 'meine' ? 'dich' : '';
  return `${head('Aufgaben', `${open.length} offen${who ? ' für ' + esc(who) : ''} · Kreis antippen = erledigt`, 'task-more')}
 <div class="one">
 ${addBar('quick-task', 'quick-task', who ? `Neue Aufgabe für ${who} …` : 'z. B. Bad putzen Samstag', 'qt-err', 'Neue Aufgabe')}
 ${taskProgressCard(list)}
 ${ratHint()}
 ${
   active().length < 2 && FILTER === 'alle'
     ? ''
     : `<div class="chips sx">${[
         ['alle', 'Alle'],
         ['meine', 'Meine']
       ]
         .map(
           ([k, l]) =>
             `<button class="chip" data-act="filter" data-f="${k}" aria-pressed="${FILTER === k}">${l}</button>`
         )
         .join('')}${active()
         .filter(m => m.id !== S.me)
         .map(
           m =>
             `<button class="chip pchip" data-act="filter" data-f="m:${esc(m.id)}" aria-pressed="${FILTER === 'm:' + m.id}">${av(m, 's')}${esc(m.name)}${isAway(m, t) ? ' ✈︎' : ''}</button>`
         )
         .join('')}</div>`
 }
 ${areaChips(allOpen)}
 <section class="card">
  <div class="sorthead">${g.length ? `<p class="grp">${esc(g[0][0])}</p>` : ''}${sortBtn()}</div>
  ${
    g
      .map(
        ([k, l], i) =>
          `${i ? `<p class="grp">${esc(k)}</p>` : ''}<div class="rows">${l.map(taskRow).join('')}</div>`
      )
      .join('') || empty(TAREA ? 'In diesem Bereich ist nichts offen.' : 'Keine offenen Aufgaben. Stark!')
  }
  ${done.length ? `<details class="more"><summary>Erledigt (${done.length})</summary><div class="rows">${done.slice(0, DONE_SHOW).map(taskRow).join('')}</div>${done.length > DONE_SHOW ? `<button class="btn small sec2 more-btn" data-act="task-done-more">Ältere zeigen (${Math.min(DONE_STEP, done.length - DONE_SHOW)} von ${done.length - DONE_SHOW})</button>` : ''}</details>` : ''}
 </section>
 ${weekCard()}
 </div>`;
};

P.kalender = () => {
  const t = TODAY();
  if (!CAL) CAL = { y: +t.slice(0, 4), m: +t.slice(5, 7) - 1, sel: t };
  // Woche und Tag: siehe 30-kalender-ansichten.js
  if (CALV !== 'monat')
    return `${head('Kalender', 'Tag antippen, Termin eintippen – fertig.', 'cal-more')}${calViewSeg()}<div class="one">${calAltView()}</div>`;
  const first = new Date(CAL.y, CAL.m, 1),
    start = addDays(ymd(first), -((first.getDay() + 6) % 7)),
    end = addDays(start, 41);
  const occ = occurrences(start, end).filter(o => !CALF.size || CALF.has(o.ev.type));
  const cells = [...Array(42)].map((_, i) => addDays(start, i));
  const sel = occ.filter(o => o.date === CAL.sel),
    up = occurrences(addDays(CAL.sel, 1), addDays(CAL.sel, 45)).filter(
      o => !CALF.size || CALF.has(o.ev.type)
    );
  const title = first.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' }),
    dl = dayLabel(CAL.sel);
  return `${head('Kalender', 'Tag antippen, Termin eintippen – fertig.', 'cal-more')}${calViewSeg()}
 <div class="grid2">
  <section class="card"><div class="sec"><button class="ib" data-act="cal-prev" aria-label="Vorheriger Monat">${ic('left')}</button><h2 id="cal-title">${esc(title)}</h2><button class="ib" data-act="cal-next" aria-label="Nächster Monat">${ic('right')}</button></div>
   <div class="cal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => `<span class="dn">${d}</span>`).join('')}${cells
     .map(d => {
       const os = occ.filter(o => o.date === d && o.ev.type !== 'feiertag'),
         hn = holName(d);
       return `<button class="cd ${+d.slice(5, 7) - 1 !== CAL.m ? 'out' : ''} ${d === t ? 'today' : ''} ${hn ? 'hol' : ''}" data-act="cal-day" data-d="${d}" aria-pressed="${d === CAL.sel}" aria-label="${fmtDate(d)}${hn ? ', ' + esc(hn) : ''}, ${os.length} Termine" ${hn ? `title="${esc(hn)}"` : ''}>${parse(d).getDate()}<span class="dots">${os
         .slice(0, 3)
         .map(o => `<i style="background:${evColor(o.ev)}"></i>`)
         .join('')}</span></button>`;
     })
     .join('')}</div></section>
  <section class="card"><div class="sec"><h2>${esc(dl)}${dl.length < 10 ? ' · ' + fmtDate(CAL.sel) : ''}${holName(CAL.sel) ? `<span class="hl">${esc(holName(CAL.sel))}</span>` : ''}</h2>${CAL.sel !== t ? `<button class="link" data-act="cal-today">Heute</button>` : ''}</div>
   ${addBar('quick-event', 'quick-event', `${dl.length < 10 ? dl : fmtShort(CAL.sel)}: z. B. Arzt 15 Uhr`, 'qe-err', 'Neuer Termin')}
   ${sel.map(evRow).join('')}${(n => (n ? `<button class="wk-tasks" data-act="cal-open-day" data-d="${CAL.sel}">${ic('check')}${n} ${n > 1 ? 'Aufgaben' : 'Aufgabe'}</button>` : ''))(calTasksOn(CAL.sel).length)}${sel.length || calTasksOn(CAL.sel).length ? '' : empty('Nichts geplant.')}
   ${up.length ? `<p class="grp">Danach</p>${up.slice(0, 5).map(evRow).join('')}` : ''}</section>
 </div>`;
};

P.einkauf = () => {
  // Nur die gewählte Einkaufsliste (mehrere Listen: siehe 31-einkaufslisten.js)
  const mine = S.shop.filter(inCurList),
    open = mine.filter(x => !x.done),
    done = mine.filter(x => x.done);
  const favs = S.favs
    .map((f, i) => [f, i])
    .filter(([f]) => !open.some(x => x.title.toLowerCase() === f.title.toLowerCase()));
  const tabs = `<div class="seg" role="group" aria-label="Ansicht">${[
    ['liste', 'Liste'],
    ['essen', 'Essensplan']
  ]
    .map(
      ([k, l]) =>
        `<button data-act="shop-tab" data-t="${k}" aria-pressed="${SHOPTAB === k}">${ic(k === 'liste' ? 'cart' : 'food')}${l}</button>`
    )
    .join('')}</div>`;
  if (SHOPTAB === 'essen')
    return `${head('Einkauf', 'Was essen wir diese Woche?', 'shop-more')}<div class="one">${tabs}${mealsView()}</div>`;
  // Leere Liste ehrlich benennen: „Alles eingekauft!“ nur, wenn wirklich etwas im Wagen liegt
  const blank = !open.length && !done.length;
  return `${head('Einkauf', open.length ? `${open.length} ${open.length > 1 ? 'Sachen fehlen' : 'Sache fehlt'} · antippen = im Wagen` : blank ? 'Die Liste ist leer' : 'Alles da!', 'shop-more')}
 <div class="one">
 ${tabs}
 ${shopListBar()}
 ${addBar('shop', 'shop-title', shopListCur() ? `Was fehlt bei „${listName(shopListCur())}“?` : 'Was fehlt? z. B. Milch, Brot', 'sh-err', 'Artikel hinzufügen')}
 ${favs.length ? `<div class="chips sx" aria-label="Schnell nachkaufen">${favs.map(([f, i]) => `<button class="chip" data-act="add-fav" data-i="${i}">${ic('plus')}${esc(f.title)}</button>`).join('')}</div>` : ''}
 ${open.length ? `<button class="btn shopgo" data-act="shop-mode">${ic('cart')}Im Laden – Liste groß anzeigen</button>` : ''}
 <section class="card">
  ${
    catOrder()
      .map(c => {
        const l = open.filter(x => catOf(x) === c);
        return l.length ? `<p class="grp">${c}</p><div class="rows">${l.map(shopRow).join('')}</div>` : '';
      })
      .join('') ||
    empty(
      blank ? 'Noch nichts auf der Liste. Schreibt oben, was fehlt – z. B. „2 l Milch“.' : 'Alles eingekauft!'
    )
  }
  ${done.length ? `<details class="more"${open.length ? '' : ' open'}><summary>Im Wagen (${done.length})</summary><div class="rows">${done.map(shopRow).join('')}</div><button class="btn small sec2" style="margin-top:10px" data-act="clear-shop">${ic('trash')}Aus der Liste entfernen</button></details>` : ''}
 </section>
 </div>`;
};

P.zuhause = () => {
  const t = TODAY(),
    keys = [...Object.keys(COLL).filter(k => COLL[k].core), ...MODS.filter(k => S.modules[k])];
  const tile = k => {
    const c = COLL[k],
      l = S.coll[k],
      al = c.alert ? l.filter(e => c.alert(e)).length : 0;
    return `<button class="tile sm" data-nav="c-${k}"><span class="ti ${c.core ? '' : 't2'}">${ic(c.icon)}</span><span><span class="t">${c.title}</span><span class="m">${al ? `<b style="color:var(--amber)">${al} Hinweis${al > 1 ? 'e' : ''}</b>` : l.length ? l.length + (l.length > 1 ? ' Einträge' : ' Eintrag') : 'Noch leer'}</span></span></button>`;
  };
  return `${head('Mein Zuhause', 'Alles rund ums Haus an einem Ort.')}
 <section class="card home"><div class="sec"><h2>${esc(S.name)}</h2><button class="btn small" style="background:var(--bandInk);color:var(--band)" data-act="invite">${ic('mail')}Einladen</button></div>
  <div class="mems">${S.members.map(m => `<button data-act="edit-member" data-id="${esc(m.id)}" class="mem">${av(m)}<span><b>${esc(m.name)}</b><small>${esc(m.role)}${m.invited ? ' · eingeladen' : ''}${isAway(m, t) ? ' · unterwegs' : ''}</small></span></button>`).join('')}<button data-act="new-member" class="mem add">+ Person</button></div></section>
 <div class="tiles sm">${keys.map(tile).join('')}<button class="tile sm add" data-act="set-jump" data-to="set-ext"><span class="ti">${ic('plus')}</span><span><span class="t">Mehr Bereiche</span><span class="m">Budget, Haustiere, Putzplan …</span></span></button></div>`;
};

function collPage(k) {
  const c = COLL[k];
  if (!c || (!c.core && !S.modules[k])) return P.zuhause();
  const l = S.coll[k].slice(),
    sum = c.summary && c.summary(l);
  return `<button class="link" data-nav="zuhause" style="display:inline-flex;align-items:center;gap:4px;padding:0">${ic('left')}Mein Zuhause</button>
 <h1>${c.title}</h1><p class="sub">${c.desc}</p>
 ${sum ? `<div class="card" style="margin-bottom:14px;font-weight:700">${esc(sum)}</div>` : ''}
 <div class="qa" style="margin-bottom:14px"><button class="btn" data-act="new-entry" data-k="${k}">${ic('plus')}Eintrag hinzufügen</button></div>
 <div class="card"><div class="rows">${
   l
     .map(e => {
       const al = c.alert && c.alert(e);
       return `<div class="row ${c.check && e[c.check] ? 'done' : ''}">${c.check ? `<button class="chk" data-act="entry-check" data-k="${k}" data-id="${esc(e.id)}" aria-pressed="${!!e[c.check]}" aria-label="Abhaken: ${esc(e.name)}"><span>${ic('tick')}</span></button>` : `<span class="ti" style="width:38px;height:38px">${ic(c.icon)}</span>`}
  <button class="tmain" data-act="edit-entry" data-k="${k}" data-id="${esc(e.id)}"><span class="t">${esc(e.name)}</span><span class="m">${esc(c.sub(e))}</span>${al ? `<span class="pill warn" style="display:inline-block;margin-top:4px;white-space:normal;line-height:1.35;border-radius:12px">${esc(al)}</span>` : ''}${/^data:image\//.test(e.datei || '') ? `<img src="${esc(e.datei)}" alt="" style="display:block;max-width:160px;max-height:120px;border-radius:10px;margin-top:6px">` : ''}</button>
  ${c.action ? `<button class="btn small sec2" data-act="entry-action" data-k="${k}" data-id="${esc(e.id)}">${c.action[0]}</button>` : ''}</div>`;
     })
     .join('') || collEmpty(k)
 }</div></div>`;
}

// Leere Sammlung: statt nur „nichts da“ ein paar Beispiele, damit klar ist, was hineingehört
const COLL_BSP = {
  pinnwand: 'WLAN-Passwort, Müllabfuhr, Abholzeiten der Kita',
  geraete: 'Waschmaschine, Kühlschrank, Fernseher',
  raeume: 'Wohnzimmer, Kinderzimmer, Bad',
  versicherungen: 'Haftpflicht, Hausrat, Autoversicherung',
  dokumente: 'Reisepässe, Impfpässe, Ersatzschlüssel',
  wartung: 'Heizung warten, Rauchmelder testen, Filter wechseln',
  kontakte: 'Hausmeister, Elektriker, Kinderarzt',
  budget: 'Lebensmittel, Tanken, Kita-Beitrag',
  vertraege: 'Handyvertrag, Strom, Streaming-Abo',
  ablage: 'Mietvertrag, Zeugnisse, Kaufbelege',
  geschenke: 'Omas Geburtstag, Weihnachten, Hochzeitstag',
  kinder: 'Schwimmkurs, Elternabend, Fußballtraining',
  haustiere: 'Impfung, Futter, Wurmkur',
  putzplan: 'Bad putzen, Staubsaugen, Fenster putzen',
  notfall: 'Hausarzt, Giftnotruf, Nachbarn mit Ersatzschlüssel',
  urlaub: 'Packliste, Reisepässe prüfen, Blumen gießen lassen'
};
const collEmpty = k =>
  COLL_BSP[k]
    ? `<div class="coll-empty">${empty('Noch keine Einträge.')}<p class="m">Zum Beispiel:</p><p class="coll-bsp">${COLL_BSP[k]}</p></div>`
    : empty('Noch keine Einträge. Lege den ersten an.');
