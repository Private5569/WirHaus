// WirHaus · Knöpfe & Formulare
// Was passiert, wenn man etwas antippt (data-act) oder ein Formular abschickt (data-form).

const A = {
  close: closeSheet,
  noop: () => {},
  'toggle-task': el => {
    toggleTask(el.dataset.id);
    const t = S.tasks.find(x => x.id === el.dataset.id);
    if (t && t.done && isKid() && starsOn())
      toast(`⭐ Super, ${mName(S.me)}! Schon ${starCount(S.me)} Sterne diese Woche.`);
    else if (t && t.done) {
      const nx = t.nextId && S.tasks.find(x => x.id === t.nextId);
      toast(`Erledigt: ${t.title}` + (nx ? ' · nächstes Mal ' + dayLabel(nx.due) : ''));
    }
    commit();
  },
  'edit-task': el => taskSheet(S.tasks.find(x => x.id === el.dataset.id)),
  'new-task': () => taskSheet(null),
  'del-task': () => {
    removeWithUndo(
      S.tasks,
      S.tasks.find(x => x.id === sheet.dataset.id),
      'Aufgabe'
    );
    closeSheet();
    commit();
  },
  filter: el => {
    FILTER = FILTER === el.dataset.f && el.dataset.f !== 'alle' ? 'alle' : el.dataset.f;
    render();
  },
  distribute: () => {
    closeSheet();
    const n = rebalance();
    toast(`${n} offene Aufgaben gerecht verteilt`);
    commit();
  },
  'fix-absent': () => {
    closeSheet();
    const n = fixAbsent();
    toast(n ? `${n} Aufgaben vertreten` : 'Niemand muss vertreten werden');
    commit();
  },
  'new-event': el => eventSheet(null, el.dataset.d),
  'new-muell': () =>
    eventSheet(null, null, {
      title: 'Müllabfuhr',
      type: 'muell',
      repeat: 'biweekly',
      hol: 'shift',
      time: '06:00'
    }),
  'ob-next': () => obNext(),
  'ob-back': () => obBack(),
  'ob-close': () => obClose(),
  'ob-skip': () => {
    if (OB.only) obClose();
    else obFinish();
  },
  'ob-demo': () => {
    obDone();
    obClose();
    toast('Das ist die Beispielfamilie Müller – schau dich in Ruhe um');
  },
  'ob-int': el => {
    const k = el.dataset.k;
    OB.int.has(k) ? OB.int.delete(k) : OB.int.add(k);
    el.setAttribute('aria-pressed', OB.int.has(k));
  },
  'ob-color': el => {
    OB.me.color = el.dataset.c;
    obRender();
  },
  'ob-add': () => obAddMem(),
  'ob-rm': el => {
    OB.mem.splice(+el.dataset.i, 1);
    obRender();
  },
  'ob-type': el => {
    OB.type = el.dataset.t;
    OB.sug = null;
    obRoleFit();
    obRender();
  },
  'ob-open': () => obStart(1),
  'ob-tour': () => obStart(7),
  'ob-redo': () => {
    openSheet(
      'Haushalt neu einrichten?',
      `<p>Du gehst die Einrichtung noch einmal durch. Erst am Ende wird „${esc(S.name)}“ durch den neuen Haushalt ersetzt – vorher kannst du jederzeit abbrechen.</p><div class="acts"><button class="btn sec2" data-act="close">Abbrechen</button><button class="btn" data-act="ob-redo-yes">Los geht’s</button></div>`
    );
  },
  'ob-redo-yes': () => {
    closeSheet();
    obStart(1);
  },
  tips: () =>
    openSheet(
      'Tipps & Erklärungen',
      `<div style="display:grid;gap:8px">${TIPS.map(([q, a], i) => `<details class="card" style="padding:14px 16px;background:var(--soft)" ${i ? '' : 'open'}><summary style="font-weight:700;cursor:pointer">${esc(q)}</summary><p style="margin:8px 0 0;color:var(--muted)">${esc(a)}</p></details>`).join('')}</div><div class="acts" style="margin-top:14px"><button class="btn" data-act="ob-tour-from-tips">Kurze Tour starten</button></div>`
    ),
  'ob-tour-from-tips': () => {
    closeSheet();
    obStart(7);
  },
  'welcome-close': () => {
    S.welcome = false;
    commit();
  },
  'ob-invite': el => {
    const m = member(el.dataset.id);
    if (!m) return;
    m.code = m.code || newCode();
    save();
    withCloud(() => inviteSentSheet(m));
  },
  'ob-code': () => {
    obDone();
    obClose();
    joinSheet('');
  },
  theme: el => {
    THEME = el.dataset.v;
    const kept = lsSet('wirhaus-theme', THEME);
    applyTheme();
    render();
    if (!kept) toast(DEVICE_NOT_KEPT);
  },
  'edit-event': el => eventSheet(S.events.find(x => x.id === el.dataset.id)),
  'del-event': () => {
    removeWithUndo(
      S.events,
      S.events.find(x => x.id === sheet.dataset.id),
      'Termin'
    );
    closeSheet();
    commit();
  },
  'cal-prev': () => {
    CAL.m--;
    if (CAL.m < 0) {
      CAL.m = 11;
      CAL.y--;
    }
    render();
  },
  'cal-next': () => {
    CAL.m++;
    if (CAL.m > 11) {
      CAL.m = 0;
      CAL.y++;
    }
    render();
  },
  'cal-today': () => {
    CAL = null;
    render();
  },
  'cal-day': el => {
    CAL.sel = el.dataset.d;
    if (+el.dataset.d.slice(5, 7) - 1 !== CAL.m) {
      CAL.y = +el.dataset.d.slice(0, 4);
      CAL.m = +el.dataset.d.slice(5, 7) - 1;
    }
    render();
  },
  'cal-goto': el => {
    const d = el.dataset.d;
    CAL = { y: +d.slice(0, 4), m: +d.slice(5, 7) - 1, sel: d };
    go('kalender');
  },
  'cal-filter': el => {
    const t = el.dataset.t;
    CALF.has(t) ? CALF.delete(t) : CALF.add(t);
    el.setAttribute('aria-pressed', CALF.has(t));
    render();
  },
  'toggle-shop': el => {
    const x = S.shop.find(i => i.id === el.dataset.id);
    if (x) x.done = !x.done;
    commit();
  },
  'edit-shop': el => {
    const x = S.shop.find(i => i.id === el.dataset.id);
    if (!x) return;
    formSheet(
      'Artikel bearbeiten',
      SF,
      x,
      v => {
        Object.assign(x, v);
        toast('Gespeichert');
      },
      'del-shop'
    );
    sheet.dataset.id = x.id;
    const fv = S.favs.some(f => f.title.toLowerCase() === x.title.toLowerCase());
    sheet
      .querySelector('form .acts')
      .insertAdjacentHTML(
        'beforebegin',
        `<button type="button" class="btn small sec2" data-act="fav" data-id="${esc(x.id)}" aria-pressed="${fv}">${ic(fv ? 'starf' : 'star')}${fv ? 'Favorit – nicht mehr merken' : 'Als Favorit merken'}</button>`
      );
  },
  'del-shop': () => {
    removeWithUndo(
      S.shop,
      S.shop.find(x => x.id === sheet.dataset.id),
      'Artikel'
    );
    closeSheet();
    commit();
  },
  fav: el => {
    const x = S.shop.find(i => i.id === el.dataset.id);
    if (!x) return;
    closeSheet();
    const i = S.favs.findIndex(f => f.title.toLowerCase() === x.title.toLowerCase());
    if (i >= 0) {
      S.favs.splice(i, 1);
      toast('Aus Favoriten entfernt');
    } else {
      S.favs.push({ title: x.title, qty: x.qty, cat: x.cat });
      toast('Als Favorit gespeichert');
    }
    commit();
  },
  'add-fav': el => {
    const f = S.favs[+el.dataset.i];
    if (!f) return;
    if (S.shop.some(x => !x.done && x.title.toLowerCase() === f.title.toLowerCase())) {
      toast(`${f.title} steht schon auf der Liste`);
      return;
    }
    addShop(f.title, f.qty, f.cat);
    toast(`${f.title} hinzugefügt`);
    commit();
  },
  'clear-shop': () => {
    closeSheet();
    const d = S.shop.filter(x => x.done);
    if (!d.length) {
      toast('Nichts im Wagen');
      return;
    }
    S.shop = S.shop.filter(x => !x.done);
    UNDO = { restoreShop: d };
    toast(`${d.length} Artikel entfernt`, true);
    commit();
  },
  'repeat-shop': () => {
    openSheet(
      'Wiederkehrende Einkäufe',
      `<div class="rows">${S.shopRepeat.map(r => `<div class="row"><span class="tmain" style="min-height:0"><span class="t">${esc(r.title)}</span><span class="m">${esc(r.qty)} · alle ${r.every} Tage · zuletzt ${fmtShort(r.last)}</span></span><button class="ib" data-act="del-repeat" data-id="${esc(r.id)}" aria-label="Entfernen">${ic('trash')}</button></div>`).join('') || empty('Noch keine wiederkehrenden Einkäufe.')}</div>
  <form data-form="repeat" style="display:grid;gap:10px;margin-top:12px"><label class="fld">Artikel<input id="rp-title" required></label><div class="qa"><label class="fld" style="flex:1">Menge<input id="rp-qty"></label><label class="fld" style="flex:1">Wie oft<select id="rp-every"><option value="7">Jede Woche</option><option value="14">Alle 2 Wochen</option><option value="30">Jeden Monat</option></select></label></div><p class="err" id="rp-err"></p><button class="btn" type="submit">Hinzufügen</button></form>`
    );
  },
  'del-repeat': el => {
    S.shopRepeat = S.shopRepeat.filter(r => r.id !== el.dataset.id);
    save();
    A['repeat-shop']();
    render();
  },
  'new-member': () => memberSheet(null),
  'edit-member': el => {
    const m = member(el.dataset.id);
    if (m && m.invited) inviteSentSheet(m);
    else memberSheet(m);
  },
  install: async () => {
    if (!INSTALL_EVT) return;
    INSTALL_EVT.prompt();
    try {
      const r = await INSTALL_EVT.userChoice;
      if (r.outcome === 'accepted') toast('WirHaus wird installiert');
    } catch (e) {
      // Installations-Dialog abgebrochen oder nicht verfügbar: nichts zu tun
    }
    INSTALL_EVT = null;
    render();
  },
  'open-download': () => {
    location.href = 'installieren.html';
  },
  'do-update': () => doUpdate(),
  'update-later': () => {
    UPDATE_LATER = true;
    showUpdate();
    toast('Okay, wir erinnern dich beim nächsten Öffnen.');
  },
  'check-update': () => checkUpdate(true),
  'demo-update': () => {
    UPDATE = {
      version: '0.4.0',
      neu: ['Fotos statt Buchstaben', 'Putzplan mit Sternen', 'Schnellere Einkaufsliste'],
      demo: true
    };
    UPDATE_LATER = false;
    showUpdate();
    window.scrollTo(0, 0);
  },
  'person-tasks': el => {
    FILTER = 'm:' + el.dataset.id;
    go('aufgaben');
  },
  'edit-invited': el => {
    closeSheet();
    memberSheet(member(el.dataset.id));
  },
  'del-member': () => {
    const m = member(sheet.dataset.id);
    if (!m) return;
    S.members = S.members.filter(x => x !== m);
    S.tasks.forEach(t => {
      if (t.who === m.id) t.who = t.done ? t.who : pickFair(t.due, undefined, t.title);
    });
    if (S.me === m.id) S.me = active()[0] ? active()[0].id : null;
    closeSheet();
    toast(`${m.name} entfernt`);
    commit();
  },
  // Einladen: Wer schon im Haushalt steht (z. B. bei der Einrichtung eingetragen), wird direkt angetippt –
  // vorher entstand sonst ein zweiter „Markus“. Darunter: jemand Neues.
  invite: () => {
    const known = active().filter(m => m.id !== S.me);
    openSheet(
      'Wen möchtest du einladen?',
      `${known.length ? `<div class="acts stack" style="margin-bottom:14px">${known.map(m => `<button class="btn sec2" data-act="ob-invite" data-id="${esc(m.id)}">${av(m, 's')}${esc(m.name)} einladen</button>`).join('')}</div><p class="grp" style="margin:0 0 8px">Oder jemand Neues</p>` : ''}<form data-form="invite" style="display:grid;gap:10px"><label class="fld">Name<input id="inv-name" required></label><label class="fld">Rolle<select id="inv-role">${ROLES.map(r => `<option${r === 'Partner/in' ? ' selected' : ''}>${r}</option>`).join('')}</select></label><label class="fld">Handynummer<input id="inv-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="z. B. 0151 23456789"></label><p class="err" id="inv-err"></p><button class="btn" type="submit">Einladung erstellen</button></form><p class="note">Mit Handynummer kannst du die Einladung direkt per WhatsApp oder SMS verschicken.</p>`
    );
  },
  // Einladung übers Handy-Menü teilen (WhatsApp, SMS …), sonst kopieren
  'copy-invite': el => shareText('Einladung zu WirHaus', el.dataset.txt),

  'accept-invite': el => {
    const m = member(el.dataset.id);
    if (m) {
      m.invited = false;
      log(`${m.name} ist dem Haushalt beigetreten`);
      toast(`${m.name} ist jetzt dabei`);
      closeSheet();
      commit();
    }
  },
  'new-entry': el => entrySheet(el.dataset.k, null),
  'edit-entry': el =>
    entrySheet(
      el.dataset.k,
      S.coll[el.dataset.k].find(e => e.id === el.dataset.id)
    ),
  'del-entry': () => {
    const k = sheet.dataset.k;
    removeWithUndo(
      S.coll[k],
      S.coll[k].find(e => e.id === sheet.dataset.id),
      'Eintrag'
    );
    closeSheet();
    commit();
  },
  'entry-check': el => {
    const c = COLL[el.dataset.k],
      e = S.coll[el.dataset.k].find(x => x.id === el.dataset.id);
    if (e) {
      e[c.check] = !e[c.check];
      commit();
    }
  },
  'entry-action': el => {
    const c = COLL[el.dataset.k],
      e = S.coll[el.dataset.k].find(x => x.id === el.dataset.id);
    if (e) {
      const msg = () => (c.action[2] ? c.action[2](e) : `${e.name}: ${c.action[0].toLowerCase()}`);
      const r = c.action[1](e);
      if (r && typeof r.then === 'function')
        r.then(ok => toast(ok === false ? 'Kopieren geht hier nicht – Text bitte markieren' : msg()));
      else toast(msg());
      commit();
    }
  },
  undo: () => {
    if (!UNDO) return;
    if (UNDO.restoreShop) S.shop.push(...UNDO.restoreShop);
    else if (UNDO.restoreTasks) {
      S.tasks.push(...UNDO.restoreTasks);
      if (!ovl.hidden && sheet.querySelector('.ratsheet')) ratSheet();
    } else if (UNDO.added) {
      const i = UNDO.list.indexOf(UNDO.added);
      if (i >= 0) UNDO.list.splice(i, 1);
      if (!ovl.hidden && sheet.querySelector('.kidstars')) rewardsSheet();
    } else UNDO.list.splice(UNDO.i, 0, UNDO.item);
    UNDO = null;
    $('#toast').hidden = true;
    commit();
  },
  // Benachrichtigungen: zuerst nur, was für mich gilt – nach Gruppen sortiert. Alle anderen per Knopf.
  bell: el => {
    if (el && el.dataset && el.dataset.f) BELLF = el.dataset.f;
    if (BELLF !== 'all' && BELLF !== 'me' && !member(BELLF)) BELLF = 'me';
    const all = reminders(),
      pid = BELLF === 'me' ? S.me : BELLF === 'all' ? null : BELLF,
      r = all.filter(x => remFor(x, pid));
    const chip = (f, l, n) =>
      `<button class="chip" data-act="bell" data-f="${esc(f)}" aria-pressed="${BELLF === f}">${l}${n != null ? ` <b>${n}</b>` : ''}</button>`;
    const chips = `<div class="chips sx" style="margin:0 0 6px">${S.me ? chip('me', 'Für mich', all.filter(x => remFor(x, S.me)).length) : ''}${chip('all', 'Alle', all.length)}${active()
      .filter(m => m.id !== S.me)
      .map(m => chip(m.id, esc(m.name), all.filter(x => remFor(x, m.id)).length))
      .join('')}</div>`;
    const groups = REM_CATS.map(([c, l]) => {
      const L = r.filter(x => x.cat === c);
      return L.length
        ? `<p class="grp">${l} <span style="font-weight:600">(${L.length})</span></p><div class="rows">${L.map(x => `<button class="row" style="width:100%;text-align:left" data-act="bell-go" data-go="${esc(x.go)}"><span class="pill ${x.k}">${x.k === 'warn' ? '!' : '•'}</span><span class="tmain" style="min-height:0"><span class="t" style="font-weight:600">${esc(x.text)}</span></span></button>`).join('')}</div>`
        : '';
    }).join('');
    const unread = S.notes.filter(n => !n.read).length;
    openSheet(
      'Benachrichtigungen',
      `${chips}${groups || empty(BELLF === 'me' ? 'Für dich gibt es gerade nichts. Schön!' : 'Keine Erinnerungen.')}
      ${!isKid() ? `<p class="note" style="margin:12px 0 0">Wer bekommt Garantie, Verträge, Wartung …? <button class="link" data-act="resp-open" style="padding:0">Zuständigkeiten festlegen</button></p>` : ''}
      <details class="more" style="margin-top:14px"><summary>Was im Haushalt passiert ist${unread ? ` (${unread} neu)` : ''}</summary><div class="rows">${S.notes.map(n => `<div class="row"><span class="tmain" style="min-height:0"><span class="t" style="font-weight:${n.read ? 600 : 800}">${esc(n.text)}</span><span class="m">${esc(n.at)}</span></span></div>`).join('') || empty('Noch keine Aktivitäten.')}</div></details>`
    );
    S.notes.forEach(n => (n.read = true));
    save();
    render();
  },
  'resp-open': () => {
    closeSheet();
    settingsShow('resp-card');
  },
  // Einstellungen: zu einem Bereich oder einer Karte springen (klappt den Bereich auf)
  'set-jump': el => settingsShow(el.dataset.to),
  'bell-go': el => {
    closeSheet();
    go(el.dataset.go);
  },
  'pick-me': () => {
    openSheet(
      'Wer bist du?',
      `<div class="rows">${active()
        .map(
          m =>
            `<button class="row" style="width:100%;text-align:left" data-act="set-me" data-id="${esc(m.id)}">${av(m)}<span class="tmain" style="min-height:0"><span class="t">${esc(m.name)}</span><span class="m">${esc(m.role)}</span></span>${m.id === S.me ? '<span class="pill ok">aktiv</span>' : ''}</button>`
        )
        .join('')}</div><p class="note">Alles, was du einträgst, wird diesem Profil zugeordnet.</p>`
    );
  },
  'set-me': el => {
    closeSheet();
    if (switchMe(el.dataset.id)) {
      toast(`Du bist jetzt ${mName(S.me)}`);
      commit();
    }
  },
  'run-test': () => {
    runSelfTest();
    go('test');
  },
  reset: () => {
    openSheet(
      'Eigenen Haushalt zurücksetzen?',
      `<p>Alle Einträge im eigenen Haushalt werden durch die Beispieldaten ersetzt.</p><p class="note">Der jetzige Stand wird vorher in der Zeitmaschine gesichert (Einstellungen → Datenschutz & Daten).</p><div class="acts"><button class="btn sec2" data-act="close">Abbrechen</button><button class="btn danger" data-act="reset-yes">Zurücksetzen</button></div>`
    );
  },
  'reset-yes': () => {
    // Sicherheitsnetz: jetzigen Stand des eigenen Haushalts vorher in die Zeitmaschine (25-zeitmaschine.js)
    const cur = STORE.current;
    STORE.current = 'own';
    S = STORE.households.own;
    if (!S.demo) tmWrite([tmSnapshot('vorher'), ...tmList()]);
    STORE.current = cur;
    STORE.households.own = seedOwn();
    STORE.current = 'own';
    S = STORE.households.own;
    closeSheet();
    toast('Zurückgesetzt');
    go('start');
    save();
  }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act],[data-nav]');
  if (!el) {
    if (e.target === ovl) closeSheet();
    return;
  }
  if (el.dataset.nav) {
    e.preventDefault();
    if (!ovl.hidden) closeSheet();
    if (el.dataset.nav !== ROUTE || el.closest('nav')) FILTER = el.closest('nav') ? 'alle' : FILTER;
    navGo(el.dataset.nav); // mit sanftem Übergang (22-modern.js)
    return;
  }
  const f = A[el.dataset.act];
  if (f) {
    e.preventDefault();
    if (isKid() && KIDBLOCK.has(el.dataset.act)) {
      kidNo();
      return;
    }
    f(el);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !ovl.hidden) closeSheet();
});
document.addEventListener('change', e => {
  const el = e.target;
  if (xChange(el)) return;
  if (el.dataset.mod) {
    S.modules[el.dataset.mod] = el.checked;
    toast(`${COLL[el.dataset.mod].title} ${el.checked ? 'eingeschaltet' : 'ausgeschaltet'}`);
    commit();
  } else if (el.dataset.set) {
    S.settings[el.dataset.set] = el.checked;
    // kurze Bestätigung mit dem Namen des Schalters, damit klar ist, dass es gespeichert ist
    const lbl = el.closest('.sw') && el.closest('.sw').querySelector('.t');
    if (lbl) toast(`${lbl.textContent}: ${el.checked ? 'an' : 'aus'}`);
    commit();
  } else if (el.dataset.change === 'resp') {
    // Zuständig für einen Bereich von „Mein Zuhause“ (leer = alle Erwachsenen)
    const r = Object.assign({}, S.settings.resp || {});
    if (el.value) r[el.dataset.k] = el.value;
    else delete r[el.dataset.k];
    S.settings.resp = r;
    toast(
      el.value
        ? `Erinnerungen dazu bekommt jetzt ${mName(el.value)}`
        : 'Erinnerungen dazu bekommen alle Erwachsenen'
    );
    commit();
  } else if (el.dataset.change === 'me') {
    if (switchMe(el.value)) commit();
  } else if (el.dataset.change === 'land') {
    S.settings.land = el.value;
    toast(el.value ? 'Feiertage: ' + LANDS.find(l => l[0] === el.value)[1] : 'Nur bundesweite Feiertage');
    commit();
  } else if (el.dataset.change === 'household') {
    switchHousehold(el.value);
    toast(`${S.name} geladen`);
    go('start');
  }
});
document.addEventListener('submit', e => {
  const f = e.target,
    k = f.dataset.form;
  if (!k) return;
  e.preventDefault();
  if (XFORM[k]) {
    XFORM[k](f);
    return;
  }
  const QF = {
    'quick-task': ['#quick-task', '#qt-err', quickTask],
    shop: ['#shop-title', '#sh-err', quickShop],
    'quick-event': ['#quick-event', '#qe-err', v => quickEvent(v, CAL ? CAL.sel : TODAY())]
  };
  if (QF[k]) {
    const [is, es, fn] = QF[k],
      i = f.querySelector(is),
      er = fn(i.value);
    if (er) {
      $(es).textContent = er;
      i.focus();
      return;
    }
    commit();
    const n = $(is);
    if (n && !TEST) n.focus();
    return;
  }
  if (k === 'qadd') {
    const i = $('#qa-in'),
      er = (f.dataset.k === 'shop' ? quickShop : quickTask)(i.value, true);
    if (er) {
      $('#qa-err').textContent = er;
      i.focus();
      return;
    }
    closeSheet();
    commit();
    return;
  }
  if (k === 'hh') {
    if (isKid()) return kidNo();
    const v = $('#hh-input').value.trim();
    if (v) {
      S.name = v;
      toast('Gespeichert');
      commit();
    }
    return;
  }
  if (k === 'repeat') {
    const v = $('#rp-title').value.trim();
    if (!v) {
      $('#rp-err').textContent = 'Bitte einen Artikel eingeben.';
      return;
    }
    S.shopRepeat.push({
      id: uid(),
      title: v,
      qty: $('#rp-qty').value.trim(),
      cat: guessCat(v),
      every: +$('#rp-every').value,
      last: ''
    });
    autoRepeatShop();
    save();
    A['repeat-shop']();
    render();
    return;
  }
  if (k === 'invite') {
    const name = $('#inv-name').value.trim();
    if (!name) {
      $('#inv-err').textContent = 'Bitte einen Namen eingeben.';
      return;
    }
    const rawPhone = $('#inv-phone').value.trim(),
      phone = rawPhone ? normPhone(rawPhone) : '';
    if (rawPhone && !phone) {
      $('#inv-err').textContent =
        'Diese Handynummer sieht nicht richtig aus. Beispiel: 0151 23456789 oder +49 151 23456789';
      return;
    }
    // Gleicher Name wie jemand, der schon da ist? Dann diese Person einladen statt sie doppelt anzulegen.
    const same = S.members.find(x => x.name.trim().toLowerCase() === name.toLowerCase());
    if (same) {
      if (phone && !same.phone) same.phone = phone;
      closeSheet();
      return A['ob-invite']({ dataset: { id: same.id } });
    }
    const role = $('#inv-role').value,
      code =
        'WH-' +
        Math.random().toString(36).slice(2, 6).toUpperCase() +
        '-' +
        Math.random().toString(36).slice(2, 6).toUpperCase();
    const m = addMember(S, name, role, '', { invited: true, code, phone });
    log(`${name} wurde eingeladen`);
    save();
    render();
    closeSheet();
    withCloud(() => inviteSentSheet(m));
    return;
  }
  if (k === 'sheet' && ONSAVE) {
    const v = readForm(f, ONSAVE.fields),
      err = $('#sh-err');
    const miss = ONSAVE.fields.filter(x => x.req && (v[x.k] === '' || v[x.k] == null));
    if (miss.length) {
      err.textContent = 'Bitte ausfüllen: ' + miss.map(x => x.l).join(', ');
      return;
    }
    // Zahlen auf Sinn prüfen: Beträge 0 bis 1 Mio. €, Anzahl/Intervalle ganze Zahlen 0 bis 10 000
    const odd = ONSAVE.fields.filter(x => {
      const n = v[x.k];
      if (n === '' || n == null) return false;
      if (x.t === 'money') return !isFinite(n) || n < 0 || n > 1e6;
      if (x.t === 'number') return !isFinite(n) || n < 0 || n > 10000;
      return false;
    });
    if (odd.length) {
      err.textContent =
        'Bitte prüfen: ' +
        odd.map(x => x.l.replace(/\s*\(.*\)$/, '')).join(', ') +
        ' – die Zahl passt nicht.';
      return;
    }
    for (const x of ONSAVE.fields)
      if (x.t === 'number' && typeof v[x.k] === 'number') v[x.k] = Math.round(v[x.k]);
    for (const x of ONSAVE.fields)
      if (x.t === 'money' && typeof v[x.k] === 'number') v[x.k] = Math.round(v[x.k] * 100) / 100;
    try {
      const r = ONSAVE.onSave(v);
      if (r && r.then) {
        r.then(
          () => {
            closeSheet();
            toast('Gespeichert');
            commit();
          },
          x => (err.textContent = x.message)
        );
        return;
      }
      closeSheet();
      commit();
    } catch (x) {
      err.textContent = x.message;
    }
  }
});

function switchHousehold(id) {
  if (id !== 'own' && !STORE.households[id]) {
    const i = +id.split('-')[1];
    STORE.households[id] = genHousehold(i);
  }
  STORE.current = id;
  S = STORE.households[id];
  migrate(S);
  autoRepeatShop();
  CAL = null;
  FILTER = 'alle';
  save();
}
