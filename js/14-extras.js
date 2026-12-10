// WirHaus · Extras
// Sprechen statt tippen, Essensplan, Im Laden, Belohnungen, Monatsrückblick, Daten sichern, Zahl am App-Symbol.

let SHOPTAB = 'liste',
  MEALW = 0,
  MREV = 0,
  RESTORE = null,
  WAKE = null;
const catOf = x => (CATS.includes(x.cat) ? x.cat : 'Sonstiges');
// --- Sprechen statt tippen ---
let REC = null;
function micStart(btn) {
  const inp = document.getElementById(btn.dataset.for);
  if (!SPEECH || !inp) return;
  if (REC) {
    try {
      REC.stop();
    } catch (e) {
      // Spracherkennung war schon beendet
    }
    return;
  }
  let r;
  try {
    r = new SPEECH();
  } catch (e) {
    toast('Spracheingabe geht in diesem Browser leider nicht');
    return;
  }
  REC = r;
  r.lang = LANG === 'en' ? 'en-US' : LANG === 'tr' ? 'tr-TR' : 'de-DE';
  r.interimResults = true;
  r.maxAlternatives = 1;
  let fin = '',
    started = false,
    heard = false,
    ended = false,
    failed = false;
  const ph = inp.placeholder;
  btn.classList.add('on');
  inp.placeholder = LANG === 'de' ? 'Einen Moment …' : '…';
  // Aufräumen – genau einmal, egal ob durch Ende, Fehler oder Zeitüberschreitung.
  // Früher blieb der Knopf rot hängen, wenn der Browser beim ersten Mal (Mikrofon-Erlaubnis) kein Ende meldete.
  const finish = submit => {
    if (ended) return;
    ended = true;
    clearTimeout(t1);
    clearTimeout(t2);
    clearTimeout(t3);
    REC = null;
    btn.classList.remove('on');
    inp.placeholder = ph;
    try {
      r.abort();
    } catch (e) {
      // Spracherkennung war schon beendet
    }
    const v = (fin || inp.value).trim();
    if (submit && v && inp.form) {
      inp.value = v;
      inp.form.requestSubmit();
    }
  };
  // Startet nicht innerhalb von 10 s (z. B. Erlaubnis-Fenster offen gelassen): abbrechen und erklären.
  const t1 = setTimeout(() => {
    if (!started) {
      finish(false);
      toast('Spracheingabe startet nicht – bitte Mikrofon erlauben und noch einmal tippen');
    }
  }, 10000);
  // Gestartet, aber 8 s nichts gehört: beenden. Spätestens nach 20 s ist Schluss.
  let t2 = 0;
  const listen = () => {
    clearTimeout(t2);
    t2 = setTimeout(() => {
      if (!heard) {
        finish(false);
        toast('Nichts gehört – bitte noch mal');
      }
    }, 8000);
  };
  const t3 = setTimeout(() => finish(true), 20000);
  r.onstart = () => {
    started = true;
    inp.placeholder = LANG === 'de' ? 'Ich höre zu …' : '…';
    listen();
  };
  r.onresult = e => {
    heard = true;
    let s = '';
    for (const x of e.results) {
      s += x[0].transcript;
    }
    inp.value = s.trim();
    if (e.results[e.results.length - 1].isFinal) fin = inp.value;
  };
  r.onerror = e => {
    failed = true;
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed')
      toast('Bitte das Mikrofon für WirHaus erlauben (in den Einstellungen des Handys bzw. Browsers)');
    else if (e.error === 'no-speech') toast('Nichts gehört – bitte noch mal');
    else if (e.error === 'network') toast('Spracheingabe braucht Internet');
    else if (e.error === 'audio-capture') toast('Kein Mikrofon gefunden');
    finish(e.error === 'no-speech' || e.error === 'aborted' ? false : !!fin);
  };
  r.onend = () => finish(!failed);
  try {
    r.start();
  } catch (e) {
    finish(false);
  }
}
// --- Essensplan ---
const mealOn = d => S.meals.find(x => x.date === d);
const mealIdeas = () => {
  const seen = new Set(),
    out = [];
  for (const x of S.meals.slice().sort((a, b) => b.date.localeCompare(a.date))) {
    const k = x.title.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      out.push(x);
    }
  }
  return out.slice(0, 10);
};
function mealsView() {
  const t = TODAY(),
    start = addDays(t, MEALW * 7),
    days = [...Array(7)].map((_, i) => addDays(start, i));
  const ms = days.map(mealOn).filter(Boolean),
    ni = ms.reduce((a, x) => a + (x.ingr || []).length, 0);
  const free = days.filter(d => !mealOn(d)).length;
  return `${dietCard()}<section class="card"><div class="sec"><button class="ib" data-act="meal-week" data-n="-1" aria-label="Woche davor" ${MEALW <= 0 ? 'disabled' : ''}>${ic('left')}</button><h2>${MEALW === 0 ? 'Die nächsten 7 Tage' : MEALW === 1 ? 'Danach' : fmtShort(start) + ' – ' + fmtShort(days[6])}</h2><button class="ib" data-act="meal-week" data-n="1" aria-label="Woche danach">${ic('right')}</button></div>
  <div class="rows">${days
    .map(d => {
      const m = mealOn(d),
        dt = parse(d);
      return `<button class="row meal" data-act="meal" data-d="${d}"><span class="md ${d === t ? 'today' : ''}"><small>${d === t ? 'Heute' : WD[dt.getDay()].slice(0, 2)}</small><b>${dt.getDate()}</b></span><span class="tmain"><span class="t" ${m ? '' : 'style="color:var(--muted);font-weight:600"'}>${m ? esc(m.title) : 'Was gibt’s?'}</span>${m && m.ingr && m.ingr.length ? `<span class="m">${m.ingr.length} Zutaten</span>` : ''}</span>${ic(m ? 'right' : 'plus')}</button>`;
    })
    .join('')}</div>
  ${free ? `<button class="btn sec2" style="width:100%;margin-top:12px" data-act="meal-fill">${ic('star')}${free > 1 ? free + ' freie Tage' : 'Freien Tag'} mit Ideen füllen</button>` : ''}
  ${ni ? `<button class="btn sec2" style="width:100%;margin-top:8px" data-act="meal-week-shop">${ic('cart')}Alle Zutaten dieser Tage auf die Liste</button>` : ''}</section>
  <p class="note" style="margin:0">Tipp: Beim Gericht die Zutaten eintragen – dann landen sie mit einem Tipp auf der Einkaufsliste.</p>`;
}
function mealSheet(d) {
  const m = mealOn(d),
    ideas = mealIdeas().filter(x => !m || x.title !== m.title);
  openSheet(
    dayLabel(d) + (dayLabel(d).length < 10 ? ' · ' + fmtDate(d) : ''),
    `<form data-form="meal" data-d="${d}" style="display:grid;gap:12px">
  <label class="fld" for="meal-title">Was gibt’s?<div class="qline"><input id="meal-title" value="${esc(m ? m.title : '')}" placeholder="z. B. Spaghetti Bolognese" autocomplete="off">${micBtn('meal-title')}</div></label>
  <div><p class="grp" style="margin:0 0 6px">Ideen für euch${dietOf() ? '' : ' · <button type="button" class="link" data-act="diet" style="padding:0">Wie esst ihr?</button>'}</p><div class="chips" id="meal-ideas" style="margin:0">${ideaChips()}</div>
  <button type="button" class="link" data-act="meal-recipe" style="padding:6px 0 0">${ic('globe')}${recipeTm() ? 'Thermomix-Rezept dazu suchen (Cookidoo)' : 'Rezept dazu suchen'}</button></div>
  ${ideas.length ? `<div><p class="grp" style="margin:0 0 6px">Schon mal gekocht</p><div class="chips" style="margin:0">${ideas.map(x => `<button type="button" class="chip" data-act="meal-pick" data-id="${esc(x.id)}">${esc(x.title)}</button>`).join('')}</div></div>` : ''}
  <label class="fld" for="meal-ingr">Zutaten (eine pro Zeile, freiwillig)<textarea id="meal-ingr" rows="5" placeholder="500 g Nudeln&#10;1 Glas Tomatensoße">${esc(m && m.ingr ? m.ingr.join('\n') : '')}</textarea></label>
  <p class="err" id="meal-err"></p>
  <div class="acts"><button type="button" class="btn sec2" data-act="close">Abbrechen</button><button type="submit" class="btn">Speichern</button></div>
  <button type="button" class="btn sec2" data-act="meal-save-shop">${ic('cart')}Speichern & Zutaten auf die Liste</button>
  ${m ? `<button type="button" class="btn del" data-act="meal-del">${ic('trash')}Aus dem Plan nehmen</button>` : ''}</form>`
  );
}
function mealSave(toShop) {
  const f = sheet.querySelector('form[data-form="meal"]');
  if (!f) return;
  const d = f.dataset.d,
    title = cap($('#meal-title').value.trim());
  const ingr = $('#meal-ingr')
    .value.split(/\r?\n/)
    .map(x => x.trim())
    .filter(Boolean)
    .slice(0, 40);
  if (!title) {
    $('#meal-err').textContent = 'Bitte schreib, was es gibt.';
    return;
  }
  let m = mealOn(d);
  if (m) Object.assign(m, { title, ingr });
  else {
    m = { id: uid(), date: d, title, ingr };
    S.meals.push(m);
  }
  S.meals = S.meals.filter(x => x.date >= addDays(TODAY(), -60));
  let msg = `${dayLabel(d)}: ${title}`;
  if (toShop && ingr.length) {
    const r = pasteItems(ingr.join('\n'), 'meal:' + m.id);
    msg += r.n ? ` · ${r.n} Zutaten auf der Liste` : ' · alle Zutaten standen schon drauf';
    if (r.merged) msg += ` · ${r.merged} Mengen zusammengezählt`;
  }
  closeSheet();
  toast(msg);
  commit();
}
// --- Im Laden ---
P.laden = () => {
  // Nur die gewählte Einkaufsliste (31-einkaufslisten.js)
  const mine = S.shop.filter(inCurList),
    open = mine.filter(x => !x.done),
    done = mine.filter(x => x.done),
    tot = open.length + done.length,
    pc = tot ? Math.round((done.length / tot) * 100) : 0;
  const big = x =>
    `<button class="lrow ${x.done ? 'done' : ''}" data-act="toggle-shop" data-id="${esc(x.id)}" aria-pressed="${x.done}"><span class="chk"><span>${ic('tick')}</span></span><span class="tmain"><span class="t">${esc(x.title)}</span>${x.qty ? `<span class="m">${esc(x.qty)}</span>` : ''}</span></button>`;
  return `<div class="ph"><div class="pht"><h1>Im Laden</h1><p class="sub">${done.length} von ${tot} im Wagen · antippen = drin</p></div><button class="btn small" data-act="laden-done" style="margin-top:12px">Fertig</button></div>
 <div class="one"><div class="lbar" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pc}%"></i></div>
 ${
   open.length
     ? `<section class="card">${catOrder()
         .map(c => {
           const l = open.filter(x => catOf(x) === c);
           return l.length ? `<p class="grp">${c}</p>${l.map(big).join('')}` : '';
         })
         .join('')}</section>`
     : `<section class="card" style="text-align:center;padding:28px 18px"><p style="font-size:40px;margin:0">🎉</p><h2>Alles im Wagen!</h2><p class="note">Gut gemacht. Zuhause sehen alle sofort, dass eingekauft ist.</p>${done.length ? `<button class="btn" data-act="laden-finish" style="margin-top:8px">${ic('tick')}Liste leeren & fertig</button>` : ''}</section>`
 }
 ${done.length && open.length ? `<details class="more"><summary>Im Wagen (${done.length})</summary><section class="card">${done.map(big).join('')}</section></details>` : ''}
 <button class="link" data-act="cat-order" style="justify-self:start">${ic('repeat')} Reihenfolge der Gänge anpassen</button></div>`;
};
async function wakeFor(r) {
  try {
    if (r === 'laden' && 'wakeLock' in navigator && !WAKE) {
      WAKE = await navigator.wakeLock.request('screen');
      WAKE.addEventListener('release', () => {
        WAKE = null;
      });
    } else if (r !== 'laden' && WAKE) {
      const w = WAKE;
      WAKE = null;
      w.release();
    }
  } catch (e) {
    // Bildschirm-Sperre war schon aufgehoben
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && ROUTE === 'laden') wakeFor('laden');
});
function catOrderSheet() {
  const o = catOrder();
  openSheet(
    'Reihenfolge im Laden',
    `<p style="margin-top:0">So, wie ihr durch euren Laden geht. „Im Laden“ zeigt die Liste dann genau in dieser Reihenfolge.</p><div class="rows">${o.map((c, i) => `<div class="row"><span class="tmain" style="min-height:0;padding:10px 0"><span class="t">${i + 1}. ${c}</span></span><button class="ib ud" data-act="cat-move" data-c="${esc(c)}" data-n="-1" aria-label="${esc(c)} nach oben" ${i ? '' : 'disabled'}>${ic('left')}</button><button class="ib ud" data-act="cat-move" data-c="${esc(c)}" data-n="1" aria-label="${esc(c)} nach unten" ${i < o.length - 1 ? '' : 'disabled'}>${ic('right')}</button></div>`).join('')}</div><button class="btn sec2" style="width:100%;margin-top:12px" data-act="cat-reset">Standard-Reihenfolge</button>`
  );
}
// --- Belohnungen für Kinder ---
const kidsList = () => active().filter(m => m.role === 'Kind');
const starsEarned = id =>
  ((S.starsOld || {})[id] || 0) + S.tasks.filter(x => x.done && (x.doneBy || x.who) === id).length;
const starBal = id =>
  Math.max(0, starsEarned(id) - S.redeemed.filter(r => r.who === id).reduce((a, r) => a + (+r.cost || 0), 0));
function rewardsSheet() {
  const kids = isKid() ? [member(S.me)] : kidsList(),
    adult = !isKid();
  if (!kidsList().length) {
    openSheet(
      'Belohnungen',
      `<p style="margin-top:0">Belohnungen sind für Kinder gedacht: Für jede erledigte Aufgabe gibt es einen Stern, und Sterne lassen sich gegen Wünsche eintauschen. Tragt dafür ein Kind unter „Mein Zuhause“ ein.</p>`
    );
    return;
  }
  openSheet(
    'Belohnungen',
    `<div class="kidstars">${kids.map(k => `<div class="ks">${av(k)}<span><b>${esc(k.name)}</b><small>⭐ ${starBal(k.id)} ${starBal(k.id) === 1 ? 'Stern' : 'Sterne'}</small></span></div>`).join('')}</div>
  <p class="grp">Wünsche</p><div class="rows">${
    S.rewards
      .slice()
      .sort((a, b) => a.cost - b.cost)
      .map(
        r => `<div class="row"><span class="tmain" style="min-height:0;padding:8px 0"><span class="t">${esc(r.title)}</span><span class="m">${r.cost} ⭐</span></span>
   <span class="rw">${kids
     .map(k => {
       const ok = starBal(k.id) >= r.cost;
       return `<button class="btn small ${ok ? '' : 'sec2'}" data-act="reward-redeem" data-id="${esc(r.id)}" data-k="${esc(k.id)}" ${ok ? '' : 'disabled'}>${kids.length > 1 ? esc(k.name) : 'Einlösen'}</button>`;
     })
     .join('')}</span>
   ${adult ? `<button class="ib" style="border:0;background:none;box-shadow:none" data-act="reward-del" data-id="${esc(r.id)}" aria-label="${esc(r.title)} entfernen">${ic('trash')}</button>` : ''}</div>`
      )
      .join('') || empty('Noch keine Wünsche – unten eintragen.')
  }</div>
  ${adult ? `<form data-form="reward" class="qline" style="margin-top:12px"><input id="rw-title" placeholder="Neuer Wunsch, z. B. Kino" autocomplete="off"><input id="rw-cost" type="number" inputmode="numeric" min="1" max="999" value="10" aria-label="Sterne" style="max-width:84px"><button class="addgo" type="submit" aria-label="Wunsch hinzufügen">${ic('plus')}</button></form><p class="err" id="rw-err"></p>` : ''}
  ${
    S.redeemed.length
      ? `<p class="grp">Zuletzt eingelöst</p><div class="rows">${S.redeemed
          .slice(-5)
          .reverse()
          .map(
            r =>
              `<div class="row"><span class="tmain" style="min-height:0;padding:6px 0"><span class="t" style="font-weight:600">${esc(mName(r.who))}: ${esc(r.title)}</span><span class="m">${fmtShort(r.at)} · ${r.cost} ⭐</span></span></div>`
          )
          .join('')}</div>`
      : ''
  }
  <p class="note">Jede erledigte Aufgabe = 1 Stern.${adult ? ' Kinder können selbst einlösen – ihr seht es dann unter der Glocke.' : ''}</p>`
  );
}
// --- Monatsrückblick ---
function monthSheet() {
  const d0 = new Date();
  d0.setDate(1);
  d0.setMonth(d0.getMonth() + MREV);
  const ym = ymd(d0).slice(0, 7),
    pd = new Date(d0);
  pd.setMonth(pd.getMonth() - 1);
  const pym = ymd(pd).slice(0, 7);
  const done = S.tasks.filter(x => x.done && (x.doneAt || '').startsWith(ym)),
    prev = S.tasks.filter(x => x.done && (x.doneAt || '').startsWith(pym));
  const per = active()
      .map(m => ({ m, n: done.filter(x => (x.doneBy || x.who) === m.id).length }))
      .sort((a, b) => b.n - a.n),
    max = Math.max(1, ...per.map(p => p.n));
  const top = {};
  done.forEach(x => (top[x.title] = (top[x.title] || 0) + 1));
  const tops = Object.entries(top)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const title = d0.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' }),
    diffN = done.length - prev.length;
  openSheet(
    'Monatsrückblick',
    `<div class="sec"><button class="ib" data-act="mrev" data-n="-1" aria-label="Monat davor">${ic('left')}</button><h2>${esc(title)}</h2><button class="ib" data-act="mrev" data-n="1" aria-label="Monat danach" ${MREV >= 0 ? 'disabled' : ''}>${ic('right')}</button></div>
  <p style="margin:4px 0 14px;font-size:17px"><b>${done.length}</b> ${done.length === 1 ? 'Aufgabe' : 'Aufgaben'} gemeinsam erledigt${prev.length || done.length ? ` · <span style="color:${diffN >= 0 ? 'var(--teal)' : 'var(--muted)'}">${diffN >= 0 ? '+' : ''}${diffN} zum Vormonat</span>` : ''}</p>
  <div class="wkb">${per.map(({ m, n }) => `<div class="wkr">${av(m, 's')}<span class="wkn">${esc(m.name)}</span><span class="wkbar">${n ? `<i style="width:${Math.max(6, Math.round((n / max) * 100))}%;background:${esc(m.color)}"></i>` : ''}</span><b>${n}</b></div>`).join('')}</div>
  ${tops.length ? `<p class="grp">Am häufigsten erledigt</p><div class="rows">${tops.map(([t, n]) => `<div class="row"><span class="tmain" style="min-height:0;padding:6px 0"><span class="t" style="font-weight:600">${esc(t)}</span></span><span class="pill">${n}×</span></div>`).join('')}</div>` : ''}
  <p class="note">${done.length ? 'Danke an alle – jede Hand zählt! 💛' : 'In diesem Monat wurde noch nichts abgehakt.'}</p>`
  );
}
// --- Daten sichern ---
function backupCard() {
  return `<section class="card" id="backup-card"><h2>Daten sichern</h2><p class="note" style="margin:4px 0 12px">Alles von „${esc(S.name)}“ als Datei aufs Handy oder in die Cloud legen – falls mal etwas schiefgeht.${S.settings.lastBackup ? ` Zuletzt gesichert: ${fmtDate(S.settings.lastBackup)}.` : ''}</p>
 <div class="acts stack"><button class="btn sec2" data-act="backup-save">${ic('save')}Sicherung herunterladen</button><label class="btn sec2" for="backup-file">${ic('repeat')}Sicherung wiederherstellen</label></div><input type="file" id="backup-file" accept=".json,application/json" style="display:none"></section>`;
}
function backupSave() {
  const o = {
    app: 'WirHaus',
    version: APP_VERSION,
    saved: new Date().toISOString(),
    name: S.name,
    data: shareable(S)
  };
  delete o.data.pushPlan;
  const blob = new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' }),
    url = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = url;
  a.download = `WirHaus-Sicherung-${TODAY()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  S.settings.lastBackup = TODAY();
  commit();
  toast('Sicherung gespeichert – am besten in iCloud, Google Drive oder per Mail an dich');
}
function backupCheck(txt) {
  let o;
  try {
    o = JSON.parse(txt);
  } catch (e) {
    return null;
  }
  const d = o && o.app === 'WirHaus' && o.data;
  return d &&
    typeof d === 'object' &&
    Array.isArray(d.members) &&
    Array.isArray(d.tasks) &&
    Array.isArray(d.events) &&
    Array.isArray(d.shop)
    ? o
    : null;
}
function backupApply(o) {
  const keep = {};
  for (const k of [...LOCALK, 'cloud']) if (S[k] !== undefined) keep[k] = S[k];
  const n = Object.assign(jclone(o.data), keep);
  migrate(n);
  STORE.households[STORE.current] = n;
  S = n;
  if (S.me && !member(S.me)) S.me = active()[0] ? active()[0].id : null;
  log(`${mName(S.me) || 'Jemand'} hat eine Sicherung wiederhergestellt`);
}
// --- App-Symbol: Zahl der heutigen Aufgaben ---
function appBadge() {
  if (TEST) return;
  try {
    if (!navigator.setAppBadge) return;
    const n = S.tasks.filter(x => !x.done && x.who === S.me && x.due && x.due <= TODAY()).length;
    (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
  } catch (e) {
    // Zahl am App-Symbol wird nicht überall unterstützt
  }
}

KIDBLOCK.add('reward-del');
KIDBLOCK.add('reward-add');
KIDBLOCK.add('backup-restore-yes');
KIDBLOCK.add('cloud-rotate');
KIDBLOCK.add('cloud-rotate-yes');
KIDBLOCK.add('cat-reset');
Object.assign(A, {
  mic: el => micStart(el),
  'shop-tab': el => {
    SHOPTAB = el.dataset.t;
    render();
  },
  meal: el => mealSheet(el.dataset.d),
  'meal-week': el => {
    MEALW = Math.max(0, MEALW + +el.dataset.n);
    render();
  },
  'meal-pick': el => {
    const x = S.meals.find(m => m.id === el.dataset.id);
    if (!x) return;
    $('#meal-title').value = x.title;
    $('#meal-ingr').value = (x.ingr || []).join('\n');
  },
  'meal-save-shop': () => mealSave(true),
  'meal-del': () => {
    const f = sheet.querySelector('form[data-form="meal"]'),
      m = f && mealOn(f.dataset.d);
    if (m) removeWithUndo(S.meals, m, 'Gericht');
    closeSheet();
    commit();
  },
  'meal-week-shop': () => {
    const s = addDays(TODAY(), MEALW * 7),
      meals = [...Array(7)].map((_, i) => mealOn(addDays(s, i))).filter(Boolean);
    // pro Gericht mit Herkunft: zweimal tippen zählt nichts doppelt, gleiche Zutaten verschiedener Gerichte werden addiert
    const r = { n: 0, dup: 0, merged: 0 };
    for (const m of meals) {
      const x = pasteItems((m.ingr || []).join('\n'), 'meal:' + m.id);
      r.n += x.n;
      r.dup += x.dup;
      r.merged += x.merged;
    }
    toast(
      r.n || r.merged
        ? `${r.n} Zutaten auf der Liste${r.merged ? ` · ${r.merged} Mengen zusammengezählt` : ''}${r.dup ? ` · ${r.dup} standen schon drauf` : ''}`
        : 'Das steht alles schon auf der Liste'
    );
    commit();
  },
  'shop-mode': () => {
    closeSheet();
    go('laden');
  },
  'laden-done': () => go('einkauf'),
  'laden-finish': () => {
    const d = S.shop.filter(x => x.done && inCurList(x));
    S.shop = S.shop.filter(x => !d.includes(x));
    UNDO = { restoreShop: d };
    log(`${mName(S.me) || 'Jemand'} hat eingekauft`);
    toast(`Eingekauft! ${d.length} Sachen von der Liste`, true);
    save();
    go('einkauf');
  },
  'cat-order': () => catOrderSheet(),
  'cat-move': el => {
    const o = catOrder(),
      i = o.indexOf(el.dataset.c),
      j = i + +el.dataset.n;
    if (i < 0 || j < 0 || j >= o.length) return;
    [o[i], o[j]] = [o[j], o[i]];
    S.settings.catOrder = o;
    save();
    catOrderSheet();
    render();
  },
  'cat-reset': () => {
    delete S.settings.catOrder;
    save();
    catOrderSheet();
    render();
  },
  rewards: () => rewardsSheet(),
  'reward-redeem': el => {
    const r = S.rewards.find(x => x.id === el.dataset.id),
      k = member(el.dataset.k);
    if (!r || !k) return;
    if (isKid() && k.id !== S.me) {
      kidNo();
      return;
    }
    if (starBal(k.id) < r.cost) {
      toast('Noch nicht genug Sterne');
      return;
    }
    const it = { id: uid(), who: k.id, title: r.title, cost: r.cost, at: TODAY() };
    S.redeemed.push(it);
    S.redeemed = S.redeemed.slice(-100);
    UNDO = { list: S.redeemed, added: it };
    log(`${k.name} hat „${r.title}“ eingelöst (${r.cost} ⭐)`);
    save();
    rewardsSheet();
    render();
    toast(`🎉 ${k.name}: ${r.title}!`, true);
  },
  'reward-del': el => {
    S.rewards = S.rewards.filter(x => x.id !== el.dataset.id);
    save();
    rewardsSheet();
  },
  'month-review': () => {
    MREV = 0;
    monthSheet();
  },
  mrev: el => {
    MREV = Math.min(0, MREV + +el.dataset.n);
    monthSheet();
  },
  'backup-save': () => backupSave(),
  'backup-restore-yes': () => {
    if (!RESTORE) return;
    backupApply(RESTORE);
    RESTORE = null;
    closeSheet();
    save();
    toast('Sicherung wiederhergestellt');
    go('start');
  },
  'cloud-rotate': () =>
    openSheet(
      'Neuen Einladungscode erzeugen?',
      `<p style="margin-top:0">Der alte Code ${esc(fmtCode(S.cloud.code))} funktioniert dann nicht mehr. Wer schon dabei ist, bleibt dabei – nur neue Leute brauchen den neuen Code.</p><p class="note">Jemanden ausschließen, der schon beigetreten ist, geht im Moment nur so: „Online-Daten löschen“ und den Haushalt danach neu teilen.</p><div class="acts"><button class="btn sec2" data-act="close">Abbrechen</button><button class="btn" data-act="cloud-rotate-yes">Neuer Code</button></div>`
    ),
  'cloud-rotate-yes': el => {
    el.disabled = true;
    const c = S.cloud;
    rpc('wh_rotate', { p_id: c.id, p_secret: c.secret }).then(
      code => {
        c.code = code;
        save(true);
        closeSheet();
        toast('Neuer Code: ' + fmtCode(code));
        render();
      },
      () => {
        el.disabled = false;
        toast('Hat nicht geklappt – bitte Internet prüfen');
      }
    );
  }
});
XFORM.meal = () => mealSave(false);
XFORM.reward = () => {
  const t = $('#rw-title').value.trim(),
    c = Math.round(+$('#rw-cost').value);
  if (isKid()) {
    kidNo();
    return;
  }
  if (!t) {
    $('#rw-err').textContent = 'Was wünscht ihr euch?';
    return;
  }
  if (!(c >= 1 && c <= 999)) {
    $('#rw-err').textContent = 'Bitte 1 bis 999 Sterne.';
    return;
  }
  S.rewards.push({ id: uid(), title: cap(t), cost: c });
  save();
  rewardsSheet();
};
// Auswahlfelder: Sicherungsdatei und Sprache kommen hier dazu, der Rest geht an die bisherige Funktion.
const xChangeBasis = xChange;
xChange = function (el) {
  if (el.id === 'backup-file') {
    const file = el.files && el.files[0];
    if (!file) return true;
    if (isKid()) {
      kidNo();
      return true;
    }
    const fr = new FileReader();
    fr.onload = () => {
      const o = backupCheck(fr.result);
      el.value = '';
      if (!o) {
        toast('Das ist keine WirHaus-Sicherung');
        return;
      }
      RESTORE = o;
      const d = o.data;
      openSheet(
        'Sicherung wiederherstellen?',
        `<p style="margin-top:0">„${esc(d.name || 'Haushalt')}“ vom ${esc(new Date(o.saved).toLocaleDateString('de-DE'))}: ${d.members.length} Personen, ${d.tasks.filter(x => !x.done).length} offene Aufgaben, ${d.events.length} Termine, ${d.shop.length} Einkäufe.</p><p>Alles, was gerade in „${esc(S.name)}“ steht, wird dadurch ersetzt${cloudOn() ? ' – auch auf den anderen Handys' : ''}.</p><div class="acts"><button class="btn sec2" data-act="close">Abbrechen</button><button class="btn" data-act="backup-restore-yes">Wiederherstellen</button></div>`
      );
    };
    fr.readAsText(file);
    return true;
  }
  if (el.dataset.change === 'lang') {
    LANG = el.value;
    const kept = lsSet('wirhaus-lang', LANG);
    document.documentElement.lang = LANG;
    render();
    toast(
      !kept
        ? DEVICE_NOT_KEPT
        : LANG === 'en'
          ? 'Language: English'
          : LANG === 'tr'
            ? 'Dil: Türkçe'
            : 'Sprache: Deutsch'
    );
    return true;
  }
  return xChangeBasis(el);
};
