// WirHaus · Seiten
// Start, Aufgaben, Kalender, Einkauf und Mein Zuhause.

const P = {};
P.start = () => {
  const t = TODAY(),
    me = member(S.me),
    h = new Date().getHours();
  const today = S.tasks
    .filter(x => !x.done && x.due && x.due <= t)
    .sort((a, b) => a.due.localeCompare(b.due));
  const shop = S.shop.filter(x => !x.done);
  const occ = occurrences(t, addDays(t, 60)),
    evToday = occ.filter(o => o.date === t && o.ev.type !== 'feiertag'),
    rem = myReminders();
  const urgent = rem.filter(r => r.k === 'warn').length;
  const face = m => {
    const ts = S.tasks.filter(x => !x.done && x.who === m.id && x.due && x.due <= t),
      away = isAway(m, t);
    return `<button class="face ${away ? 'away' : ''}" style="--c:${esc(m.color)}" data-act="person-tasks" data-id="${esc(m.id)}"><span class="big">${esc(m.name.slice(0, 1).toUpperCase())}</span><span class="fb"><span class="fn">${esc(m.name)}${m.id === S.me ? ' (ich)' : ''}</span><span class="fs">${away ? 'Unterwegs' : ts.length ? ts.length + ' offen' : 'Heute frei'}${kidStar(m)}</span></span></button>`;
  };
  const welcome = () => {
    if (!S.welcome) return '';
    const others = active().filter(m => m.id !== S.me && m.role !== 'Kind'),
      mu = S.events.some(e => e.type === 'muell'),
      wb = 'background:#fff;color:#0A5BD6';
    return `<section class="card welcome"><div class="sec"><h2>Willkommen zuhause${me ? ', ' + esc(me.name) : ''}!</h2><button class="ib" data-act="welcome-close" aria-label="Schließen">${ic('x')}</button></div>
  <p class="m" style="margin:2px 0 14px">Das ist eure Startseite. ${(n => (n ? `${n} ${n > 1 ? 'Aufgaben sind' : 'Aufgabe ist'} schon fair verteilt` : 'Noch keine Aufgaben – entscheidet gemeinsam im Familienrat (Aufgaben → ⋯), was ihr braucht'))(S.tasks.filter(x => !x.done).length)}${mu ? ', die Müllabfuhr steht im Kalender' : ''}.</p>
  <p style="margin:0 0 10px;font-weight:800">Jetzt gemeinsam starten</p><div class="acts stack">${others.length ? others.map(m => `<button class="btn" style="${wb}" data-act="ob-invite" data-id="${esc(m.id)}">${ic('mail')}${esc(m.name)} einladen</button>`).join('') : `<button class="btn" style="${wb}" data-act="invite">${ic('mail')}Jemanden einladen</button>`}<button class="btn" style="background:rgba(255,255,255,.18);color:#fff" data-act="welcome-close">Später</button></div></section>`;
  };
  const nowHM =
    String(new Date().getHours()).padStart(2, '0') + ':' + String(new Date().getMinutes()).padStart(2, '0');
  const nx = occ.find(o => o.ev.time && (o.date > t || (o.date === t && o.ev.time >= nowHM)));
  const live = () => {
    if (!nx) return '';
    const e = nx.ev,
      [hh, mm] = e.time.split(':').map(Number),
      now = new Date(),
      mins = nx.date === t ? hh * 60 + mm - (now.getHours() * 60 + now.getMinutes()) : null;
    const cd =
      mins == null
        ? dayLabel(nx.date)
        : mins < 60
          ? 'in ' + mins + ' Min'
          : 'in ' + Math.floor(mins / 60) + ':' + String(mins % 60).padStart(2, '0');
    const who =
      e.members && e.members.length
        ? e.members.map(mName).filter(Boolean).map(esc).join(', ')
        : esc((ET[e.type] || ET.familie)[0]);
    return `<button class="live" ${e.auto ? 'data-act="noop"' : `data-act="edit-event" data-id="${esc(e.id)}"`} aria-label="Nächster Termin: ${esc(e.title)} ${esc(cd)}"><span class="li" style="background:${evColor(e)}">${ic('cal')}</span><span class="lt"><b>${esc(e.title)}</b><span>${who} · ${esc(e.time)}</span></span><span class="lc">${esc(cd)}</span>${mins != null ? `<span class="lb"><i style="width:${Math.max(6, Math.min(96, 100 - mins / 7.2))}%"></i></span>` : ''}</button>`;
  };
  const evT = evToday.filter(o => o !== nx);
  const shopTxt = shop.length
    ? shop
        .slice(0, 3)
        .map(x => esc(x.title))
        .join(', ') + (shop.length > 3 ? ` und ${shop.length - 3} weitere` : '')
    : 'Alles da – nichts fehlt.';
  return `<h1>${h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend'}${me ? ', ' + esc(me.name) : ''}</h1>
 <p class="sub">${WD[new Date().getDay()]}, ${fmtDate(t)} · ${today.length ? `heute ${today.length} ${today.length > 1 ? 'Aufgaben' : 'Aufgabe'}` : 'heute alles erledigt'}</p>
 ${S.demo ? `<button class="hint demo" data-act="ob-open">${ic('house')}<span>Das ist eine Beispielfamilie. <u>Euren eigenen Haushalt einrichten</u> – dauert 2 Minuten.</span>${ic('right')}</button>` : ''}
 ${welcome()}
 ${S.demo ? '' : installBanner() || helpHint()}
 <div class="qrow" role="group" aria-label="Schnell eintragen"><button class="qb" data-act="qadd" data-k="task">${ic('plus')}Aufgabe</button><button class="qb" data-act="new-event" data-d="${t}">${ic('plus')}Termin</button><button class="qb" data-act="qadd" data-k="shop">${ic('plus')}Einkauf</button></div>
 ${live()}
 ${urgent ? `<button class="hint" data-act="bell">${ic('alert')}<span>${urgent} ${urgent > 1 ? 'Dinge brauchen' : 'Sache braucht'} eure Aufmerksamkeit</span>${ic('right')}</button>` : ''}
 <div class="dash">
  <section class="card span2" id="start-today"><div class="sec"><h2>Heute</h2><button class="link" data-nav="aufgaben">Alle Aufgaben</button></div>
   ${(m => `<button class="mealrow" data-act="meal" data-d="${t}"><span class="ti t2">${ic('food')}</span><span class="tmain"><span class="m">Heute gibt’s</span><span class="t">${m ? esc(m.title) : 'Noch nichts geplant – antippen'}</span></span>${ic('right')}</button>`)(mealOn(t))}
   ${evT.map(evRow).join('')}<div class="rows">${today.slice(0, 6).map(taskRow).join('') || (evT.length ? '' : empty('Alles erledigt. Schön!'))}</div>${today.length > 6 ? `<button class="link" data-nav="aufgaben">+ ${today.length - 6} weitere</button>` : ''}</section>
  <section class="fam card" aria-label="Wir heute"><div class="sec"><h2>Wir heute</h2>${kidsList().length && starsOn() ? `<button class="link" data-act="rewards">⭐ Belohnungen</button>` : `<button class="link" data-act="invite">+ Einladen</button>`}</div>
   <div class="faces" id="who-today">${active().map(face).join('')}</div></section>
  <button class="card shopsum" data-nav="einkauf"><span class="ti t2">${ic('cart')}</span><span class="tmain"><span class="t">Einkaufsliste${shop.length ? ` · ${shop.length}` : ''}</span><span class="m">${shopTxt}</span></span>${ic('right')}</button>
 </div>`;
};

P.aufgaben = () => {
  const t = TODAY();
  let list = S.tasks.slice();
  if (FILTER === 'meine') list = list.filter(x => x.who === S.me);
  else if (FILTER.startsWith('m:')) list = list.filter(x => x.who === FILTER.slice(2));
  const open = list.filter(x => !x.done),
    done = list.filter(x => x.done).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || ''));
  const g = {
    Heute: open.filter(x => x.due && x.due <= t).sort((a, b) => a.due.localeCompare(b.due)),
    Demnächst: open.filter(x => x.due && x.due > t).sort((a, b) => a.due.localeCompare(b.due)),
    'Ohne Datum': open.filter(x => !x.due)
  };
  const who = FILTER.startsWith('m:') ? mName(FILTER.slice(2)) : FILTER === 'meine' ? 'dich' : '';
  return `${head('Aufgaben', `${open.length} offen${who ? ' für ' + esc(who) : ''} · Kreis antippen = erledigt`, 'task-more')}
 <div class="one">
 ${addBar('quick-task', 'quick-task', who ? `Neue Aufgabe für ${who} …` : 'z. B. Bad putzen Samstag', 'qt-err', 'Neue Aufgabe')}
 ${ratHint()}
 <div class="chips sx">${[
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
   .join('')}</div>
 <section class="card">
  ${
    Object.entries(g)
      .filter(([, l]) => l.length)
      .map(([k, l]) => `<p class="grp">${k}</p><div class="rows">${l.map(taskRow).join('')}</div>`)
      .join('') || empty('Keine offenen Aufgaben. Stark!')
  }
  ${done.length ? `<details class="more"><summary>Erledigt (${done.length})</summary><div class="rows">${done.slice(0, 20).map(taskRow).join('')}</div></details>` : ''}
 </section>
 ${weekCard()}
 </div>`;
};

P.kalender = () => {
  const t = TODAY();
  if (!CAL) CAL = { y: +t.slice(0, 4), m: +t.slice(5, 7) - 1, sel: t };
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
  return `${head('Kalender', 'Tag antippen, Termin eintippen – fertig.', 'cal-more')}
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
   ${sel.map(evRow).join('') || empty('Nichts geplant.')}
   ${up.length ? `<p class="grp">Danach</p>${up.slice(0, 5).map(evRow).join('')}` : ''}</section>
 </div>`;
};

P.einkauf = () => {
  const open = S.shop.filter(x => !x.done),
    done = S.shop.filter(x => x.done);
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
  return `${head('Einkauf', open.length ? `${open.length} ${open.length > 1 ? 'Sachen fehlen' : 'Sache fehlt'} · antippen = im Wagen` : 'Alles da!', 'shop-more')}
 <div class="one">
 ${tabs}
 ${addBar('shop', 'shop-title', 'Was fehlt? z. B. Milch, Brot', 'sh-err', 'Artikel hinzufügen')}
 ${favs.length ? `<div class="chips sx" aria-label="Schnell nachkaufen">${favs.map(([f, i]) => `<button class="chip" data-act="add-fav" data-i="${i}">${ic('plus')}${esc(f.title)}</button>`).join('')}</div>` : ''}
 ${open.length ? `<button class="btn shopgo" data-act="shop-mode">${ic('cart')}Im Laden – Liste groß anzeigen</button>` : ''}
 <section class="card">
  ${
    catOrder()
      .map(c => {
        const l = open.filter(x => catOf(x) === c);
        return l.length ? `<p class="grp">${c}</p><div class="rows">${l.map(shopRow).join('')}</div>` : '';
      })
      .join('') || empty('Alles eingekauft!')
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
 <div class="tiles sm">${keys.map(tile).join('')}<button class="tile sm add" data-nav="einstellungen"><span class="ti">${ic('plus')}</span><span><span class="t">Mehr Bereiche</span><span class="m">Budget, Haustiere, Putzplan …</span></span></button></div>`;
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
  <button class="tmain" data-act="edit-entry" data-k="${k}" data-id="${esc(e.id)}"><span class="t">${esc(e.name)}</span><span class="m">${esc(c.sub(e))}</span>${al ? `<span class="pill warn" style="display:inline-block;margin-top:4px;white-space:normal;line-height:1.35;border-radius:12px">${esc(al)}</span>` : ''}${e.datei ? `<img src="${esc(e.datei)}" alt="" style="display:block;max-width:160px;max-height:120px;border-radius:10px;margin-top:6px">` : ''}</button>
  ${c.action ? `<button class="btn small sec2" data-act="entry-action" data-k="${k}" data-id="${esc(e.id)}">${c.action[0]}</button>` : ''}</div>`;
     })
     .join('') || empty('Noch keine Einträge. Lege den ersten an.')
 }</div></div>`;
}
