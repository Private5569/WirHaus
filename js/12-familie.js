// WirHaus · Familie
// Kinderrechte, Eltern-PIN, Sterne, Wochenrückblick, Handy-Kalender (.ics) und Rezept einfügen.

const isKid = () => {
  const m = member(S.me);
  return !!m && m.role === 'Kind';
};
const KIDBLOCK = new Set([
  'del-task',
  'del-event',
  'del-member',
  'del-entry',
  'del-shop',
  'del-repeat',
  'distribute',
  'reset',
  'reset-yes',
  'ob-redo',
  'ob-redo-yes',
  'new-member',
  'edit-member',
  'invite',
  'ob-invite',
  'set-pin',
  'diet-set',
  'resp-open'
]);
const kidNo = () => toast('Das dürfen nur Erwachsene – frag Mama oder Papa 🙂');
const starsOn = () => S.settings.stars !== false;
const weekDone = () => {
  const t = TODAY(),
    f = addDays(t, -6);
  return S.tasks.filter(x => x.done && x.doneAt >= f && x.doneAt <= t);
};
const starCount = id => weekDone().filter(x => (x.doneBy || x.who) === id).length;
const kidStar = m => (m.role === 'Kind' && starsOn() ? (n => (n ? ' · ⭐ ' + n : ''))(starCount(m.id)) : '');
function weekCard() {
  const done = weekDone();
  if (!done.length) return '';
  const per = active().map(m => ({ m, n: done.filter(x => (x.doneBy || x.who) === m.id).length })),
    max = Math.max(1, ...per.map(p => p.n));
  return `<section class="card span3" id="week-card"><div class="sec"><h2>Diese Woche geschafft</h2><span class="pill ok">${done.length} ${done.length > 1 ? 'Aufgaben' : 'Aufgabe'}</span></div><p class="note" style="margin:2px 0 12px">Gemeinsam schafft ihr mehr, als man denkt. Danke an alle!</p><div class="wkb">${per.map(({ m, n }) => `<div class="wkr">${av(m, 's')}<span class="wkn">${esc(m.name)}</span><span class="wkbar">${n ? `<i style="width:${Math.max(6, Math.round((n / max) * 100))}%;background:${esc(m.color)}"></i>` : ''}</span><b>${n}${m.role === 'Kind' && starsOn() && n ? ' ⭐' : ''}</b></div>`).join('')}</div></section>`;
}
function switchMe(id) {
  const to = member(id);
  if (!to) return false;
  if (isKid() && to.role !== 'Kind' && S.settings.pin) {
    openSheet(
      'Eltern-PIN',
      `<form data-form="pin" data-id="${esc(id)}" style="display:grid;gap:10px"><p style="margin:0">Um zu ${esc(to.name)} zu wechseln, bitte die Eltern-PIN eingeben.</p><label class="fld" for="pin-in">PIN<input id="pin-in" type="password" inputmode="numeric" autocomplete="off" maxlength="8"></label><p class="err" id="pin-err"></p><div class="acts"><button type="button" class="btn sec2" data-act="close">Abbrechen</button><button class="btn" type="submit">Weiter</button></div></form>`
    );
    render();
    return false;
  }
  S.me = id;
  return true;
}
const familyCard = sw => {
  const st = S.settings;
  return `<section class="card" id="kids-card"><h2>Kinder & Eltern</h2><p class="note" style="margin:4px 0 6px">Kinder dürfen abhaken und eintragen. Löschen und Einstellungen ändern dürfen nur Erwachsene.</p>
 ${sw('', 'Sterne für Kinder', 'Jede erledigte Aufgabe bringt einen Stern', starsOn(), 'data-set="stars"')}
 ${sw('', 'Kinder zählen halb', 'Bei der fairen Verteilung bekommen Kinder weniger Aufgaben', st.kidsHalf, 'data-set="kidsHalf"')}
 ${sw('', 'Aufgaben nach Alter', 'Bügeln, Kochen, Rasenmähen … bekommen nur Kinder, die alt genug sind. Dafür beim Kind den Geburtstag eintragen.', ageCheckOn(), 'data-set="ageCheck"')}
 <div class="sec" style="margin:10px 0 0;padding-top:12px;border-top:1px solid var(--border)"><span><span class="t">Eltern-PIN</span><span class="m">${st.pin ? 'Ist eingerichtet' : 'Optional: Kinder können dann nicht ins Elternprofil wechseln'}</span></span><button class="btn small sec2" data-act="set-pin">${st.pin ? 'Ändern' : 'Festlegen'}</button></div></section>`;
};
// --- Handy-Kalender (.ics) ---
const icsEsc = s =>
  String(s || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/[,;]/g, m => '\\' + m);
const icsD = d => d.replace(/-/g, '');
function buildICS() {
  const t = TODAY(),
    now = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const occ = occurrences(t, addDays(t, 365)).filter(o => o.ev.type !== 'feiertag');
  const L = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WirHaus//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:' + icsEsc('WirHaus – ' + S.name)
  ];
  for (const o of occ) {
    const e = o.ev,
      id = String(e.id || e.title).replace(/[^\w-]/g, '');
    L.push('BEGIN:VEVENT', 'UID:wirhaus-' + id + '-' + icsD(o.date) + '@wirhaus', 'DTSTAMP:' + now);
    if (e.time) {
      const s = icsD(o.date) + 'T' + e.time.replace(':', '') + '00',
        [hh, mm] = e.time.split(':').map(Number),
        end =
          hh >= 23
            ? icsD(o.date) + 'T235900'
            : icsD(o.date) + 'T' + String(hh + 1).padStart(2, '0') + String(mm).padStart(2, '0') + '00';
      L.push('DTSTART:' + s, 'DTEND:' + end);
    } else L.push('DTSTART;VALUE=DATE:' + icsD(o.date), 'DTEND;VALUE=DATE:' + icsD(addDays(o.date, 1)));
    L.push('SUMMARY:' + icsEsc(e.title));
    if (e.note) L.push('DESCRIPTION:' + icsEsc(e.note));
    if (e.remind !== false) {
      const tr =
        e.type === 'muell' && e.time
          ? '-PT' + Math.max(1, Math.min(12, +e.time.slice(0, 2) + 4)) + 'H'
          : e.time
            ? '-PT1H'
            : '-PT4H';
      L.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'DESCRIPTION:' + icsEsc(e.title),
        'TRIGGER:' + tr,
        'END:VALARM'
      );
    }
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}
function downloadICS() {
  const blob = new Blob([buildICS()], { type: 'text/calendar;charset=utf-8' }),
    url = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = url;
  a.download = 'WirHaus-Termine.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function parseICS(txt) {
  const lines = String(txt)
      .replace(/\r?\n[ \t]/g, '')
      .split(/\r?\n/),
    out = [];
  let cur = null;
  const un = v =>
    v
      .replace(/\\n/gi, '\n')
      .replace(/\\([,;\\])/g, '$1')
      .trim();
  for (const l of lines) {
    if (l === 'BEGIN:VEVENT') {
      cur = {};
      continue;
    }
    if (l === 'END:VEVENT') {
      if (cur && cur.date && cur.title) out.push(cur);
      cur = null;
      if (out.length >= 1500) break;
      continue;
    }
    if (!cur) continue;
    const i = l.indexOf(':');
    if (i < 0) continue;
    const key = l.slice(0, i).split(';')[0].toUpperCase(),
      val = l.slice(i + 1);
    if (key === 'SUMMARY') cur.title = un(val).replace(/\s+/g, ' ');
    else if (key === 'DESCRIPTION') cur.note = un(val).slice(0, 300);
    else if (key === 'DTSTART') {
      const m = val.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
      if (m) {
        if (m[4] && /Z$/.test(val)) {
          const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
          cur.date = ymd(d);
          cur.time = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        } else {
          cur.date = `${m[1]}-${m[2]}-${m[3]}`;
          if (m[4]) cur.time = `${m[4]}:${m[5]}`;
        }
      }
    } else if (key === 'RRULE') {
      const f = (val.match(/FREQ=(\w+)/) || [])[1],
        iv = +((val.match(/INTERVAL=(\d+)/) || [])[1] || 1);
      cur.repeat =
        f === 'WEEKLY' && iv === 1
          ? 'weekly'
          : f === 'WEEKLY' && iv === 2
            ? 'biweekly'
            : f === 'MONTHLY' && iv === 1
              ? 'monthly'
              : f === 'YEARLY' && iv === 1
                ? 'yearly'
                : 'none';
    }
  }
  return out;
}
function importICS(txt) {
  const evs = parseICS(txt),
    old = addDays(TODAY(), -31),
    isM = t => /m[üu]ll|abfall|tonne|papier|gelbe[rn]? sack|biotonne|bioabfall|wertstoff|restm/i.test(t);
  let n = 0,
    skip = 0;
  for (const e of evs) {
    if (e.date < old && (!e.repeat || e.repeat === 'none')) {
      skip++;
      continue;
    }
    if (S.events.some(x => x.title === e.title && x.date === e.date)) {
      skip++;
      continue;
    }
    S.events.push({
      id: uid(),
      title: e.title.slice(0, 80),
      date: e.date,
      time: e.time || '',
      type: isM(e.title) ? 'muell' : 'familie',
      members: [],
      repeat: e.repeat || 'none',
      hol: 'keep',
      remind: true,
      note: e.note || ''
    });
    n++;
  }
  return { n, skip, total: evs.length };
}
// --- Rezept / Liste einfügen ---
const QTYRE =
  /^((?:\d+(?:[.,/]\d+)?|[½¼¾⅓⅔])(?:\s*[-–]\s*\d+)?\s*(?:kg|g|ml|cl|dl|l|el|tl|stk\.?|stück|prisen?|dosen?|dose|pck\.?|packungen?|päckchen|bund|becher|gläser|glas|zehen?|scheiben?|tassen?|msp\.?|handvoll)?\.?)\s+(.+)$/i;
function parseItem(l) {
  l = l
    .replace(/^[\s•\-–*·▢☐□✓✔]+/, '')
    .replace(/^\d+[.)]\s+/, '')
    .trim();
  if (!l) return null;
  let qty = '',
    title = l;
  const m = l.match(QTYRE);
  if (m) {
    qty = m[1].trim();
    title = m[2];
  }
  title = title
    .replace(/\(.*?\)/g, '')
    .split(',')[0]
    .trim();
  if (!title || title.length > 60) return null;
  return { qty, title: title[0].toUpperCase() + title.slice(1) };
}
// Mengen zusammenzählen, wenn das sicher geht: gleiche Einheit („2“ + „4“ = „6“, „500 g“ + „250 g“ = „750 g“).
// Sonst null – dann bleibt der Eintrag, wie er ist (lieber nichts erfinden).
function mergeQty(a, b) {
  const num = q => {
    const m = String(q || '')
      .trim()
      .match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
    return m ? [parseFloat(m[1].replace(',', '.')), m[2].trim().toLowerCase(), m[2].trim()] : null;
  };
  const x = num(a),
    y = num(b);
  if (!x || !y || x[1] !== y[1]) return null;
  const sum = Math.round((x[0] + y[0]) * 100) / 100;
  return (String(sum).replace('.', ',') + (x[2] ? ' ' + x[2] : '')).trim();
}
// Mehrere Zeilen auf die Einkaufsliste (Liste einfügen, Zutaten eines Gerichts).
// Steht etwas schon auf DERSELBEN Liste: nicht doppelt anlegen, Mengen wenn möglich zusammenzählen.
// src (z. B. „meal:<id>“): kommt dieselbe Zutat erneut aus derselben Quelle, wird nichts doppelt gezählt.
function pasteItems(txt, src) {
  let n = 0,
    dup = 0,
    merged = 0;
  const target = typeof shopTarget === 'function' ? shopTarget() : '';
  const sameList = x => (typeof listOf === 'function' ? listOf(x) === target : true);
  for (const l of String(txt).split(/\r?\n/).slice(0, 80)) {
    const it = parseItem(l);
    if (!it) continue;
    const old = S.shop.find(x => !x.done && sameList(x) && x.title.toLowerCase() === it.title.toLowerCase());
    if (old) {
      const q = src && (old.src || []).includes(src) ? null : mergeQty(old.qty, it.qty);
      if (q) {
        old.qty = q;
        if (src) old.src = [...(old.src || []), src];
        merged++;
      } else dup++;
      continue;
    }
    const added = addShop(it.title, it.qty, 'auto');
    if (src && added) added.src = [src];
    n++;
  }
  return { n, dup, merged };
}

Object.assign(A, {
  'task-done': () => {
    const id = sheet.dataset.id;
    closeSheet();
    A['toggle-task']({ dataset: { id } });
  },
  'task-move': el => {
    const t = S.tasks.find(x => x.id === sheet.dataset.id);
    if (!t) return;
    t.due = addDays(TODAY(), +el.dataset.n);
    fixAbsent();
    closeSheet();
    toast(`„${t.title}“ → ${dayLabel(t.due)}`);
    commit();
  },
  'task-skip': () => {
    const t = S.tasks.find(x => x.id === sheet.dataset.id);
    if (!t || !t.repeat || t.repeat === 'none') return;
    const { due: d, day } = nextDue(t);
    t.due = d;
    if (day) t.day = day;
    fixAbsent();
    log(`${mName(S.me) || 'Jemand'} hat „${t.title}“ diesmal ausgelassen`);
    closeSheet();
    toast(`Diesmal ausgelassen · nächstes Mal ${dayLabel(d)}`);
    commit();
  },
  'set-pin': () =>
    openSheet(
      'Eltern-PIN',
      `<form data-form="setpin" style="display:grid;gap:10px"><p style="margin:0">4 bis 8 Ziffern. Wer ein Kinderprofil benutzt, braucht die PIN, um ins Elternprofil zu wechseln.</p><label class="fld" for="pin-new">Neue PIN<input id="pin-new" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8"></label><p class="err" id="pin-err2"></p><div class="acts"><button type="button" class="btn sec2" data-act="close">Abbrechen</button><button class="btn" type="submit">Speichern</button></div>${S.settings.pin ? '<button type="button" class="btn del" data-act="pin-off">PIN entfernen</button>' : ''}</form><p class="note">Hinweis: Die PIN ist eine Kindersicherung im Familienalltag, kein Passwortschutz.</p>`
    ),
  'pin-off': () => {
    S.settings.pin = '';
    closeSheet();
    toast('Eltern-PIN entfernt');
    commit();
  },
  'cal-sync': () =>
    openSheet(
      'Handy-Kalender',
      `<p style="margin-top:0">Holt eure Termine der nächsten 12 Monate in den Kalender eures Handys – mit Erinnerung. Bei der Müllabfuhr kommt sie am Abend vorher.</p><div class="acts stack"><button class="btn" data-act="ics-export">${ic('cal')}In Handy-Kalender übernehmen</button><label class="btn sec2" for="ics-file">${ic('plus')}Kalender-Datei importieren (.ics)</label></div><input type="file" id="ics-file" accept=".ics,text/calendar" style="display:none"><p class="note">Tipp: Viele Städte bieten den Müllkalender als .ics-Datei zum Herunterladen an – hier importieren und alle Abholtermine sind drin. Auch Google- und Apple-Kalender können .ics-Dateien exportieren.</p>`
    ),
  'ics-export': () => {
    downloadICS();
    toast('Kalender-Datei erstellt – öffnen und „Alle hinzufügen“ tippen');
  },
  'paste-list': () =>
    openSheet(
      'Rezept einfügen',
      `<form data-form="paste" style="display:grid;gap:10px"><label class="fld" for="paste-txt">Eine Zutat pro Zeile<textarea id="paste-txt" rows="8" placeholder="200 g Mehl&#10;3 Eier&#10;1 Bund Petersilie"></textarea></label><p class="err" id="paste-err"></p><div class="acts"><button type="button" class="btn sec2" data-act="close">Abbrechen</button><button class="btn" type="submit">Hinzufügen</button></div></form>`
    )
});
const XFORM = {
  pin: f => {
    if ($('#pin-in').value === S.settings.pin) {
      S.me = f.dataset.id;
      closeSheet();
      toast(`Du bist jetzt ${mName(S.me)}`);
      commit();
    } else {
      $('#pin-err').textContent = 'Die PIN stimmt nicht.';
      $('#pin-in').value = '';
    }
  },
  setpin: () => {
    const v = $('#pin-new').value.trim();
    if (!/^\d{4,8}$/.test(v)) {
      $('#pin-err2').textContent = 'Bitte 4 bis 8 Ziffern eingeben.';
      return;
    }
    S.settings.pin = v;
    closeSheet();
    toast('Eltern-PIN gespeichert');
    commit();
  },
  paste: () => {
    const r = pasteItems($('#paste-txt').value);
    if (!r.n && !r.merged) {
      $('#paste-err').textContent = r.dup
        ? 'Das steht alles schon auf der Liste.'
        : 'Bitte mindestens eine Zutat einfügen.';
      return;
    }
    closeSheet();
    toast(
      `${r.n} Artikel hinzugefügt${r.merged ? ` · ${r.merged} Mengen zusammengezählt` : ''}${r.dup ? ` · ${r.dup} standen schon drauf` : ''}`
    );
    commit();
  }
};
function xChange(el) {
  if (el.id === 'ics-file') {
    const file = el.files && el.files[0];
    if (!file) return true;
    const fr = new FileReader();
    fr.onload = () => {
      const r = importICS(fr.result);
      closeSheet();
      toast(
        r.n
          ? `${r.n} Termine importiert${r.skip ? ` · ${r.skip} übersprungen` : ''}`
          : r.total
            ? 'Alle Termine waren schon da'
            : 'In der Datei wurden keine Termine gefunden'
      );
      commit();
    };
    fr.onerror = () => toast('Datei konnte nicht gelesen werden');
    fr.readAsText(file);
    return true;
  }
  // Kinder dürfen Haushalts-Einstellungen nicht ändern (Sprache und Darstellung fürs eigene Gerät schon)
  if (
    isKid() &&
    (el.dataset.mod || el.dataset.set || ['land', 'resp', 'household'].includes(el.dataset.change))
  ) {
    kidNo();
    render();
    return true;
  }
  return false;
}
