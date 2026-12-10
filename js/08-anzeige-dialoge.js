// WirHaus · Anzeige & Fenster
// Seite neu zeichnen, zwischen Seiten wechseln, Fenster (Sheets) mit Formularen, Hinweise unten (Toast).

const view = $('#view');
function render() {
  if (returnFromAbsence()) save();
  const r = ROUTE;
  let html;
  try {
    html = r.startsWith('c-') ? collPage(r.slice(2)) : (P[r] || P.start)();
  } catch (err) {
    console.error(err);
    // Verständlich statt technisch; die genaue Meldung landet still in „Problem melden“
    softError('Seite ' + r + ': ' + (err && err.message), true);
    html = `<div class="card"><h1>Hoppla</h1><p>Diese Seite ließ sich gerade nicht anzeigen. Eure Daten sind sicher.</p><p class="note">Wenn das öfter passiert, bitte unter Einstellungen → Hilfe & Feedback „Problem melden“ tippen.</p><button class="btn" data-nav="start">Zur Startseite</button></div>`;
  }
  // Nur Geändertes austauschen, damit nichts flackert (32-fluessig.js); beim Start noch der einfache Weg
  if (typeof paintView === 'function') paintView(html, r);
  else view.innerHTML = `<div class="view">${html}</div>`;
  const navR = r.startsWith('c-')
    ? 'zuhause'
    : r === 'test'
      ? 'einstellungen'
      : r === 'laden'
        ? 'einkauf'
        : r;
  // Hauptleiste und Zahnrad oben: der aktuelle Bereich ist immer markiert
  document
    .querySelectorAll('.nb, .top .ib[data-nav]')
    .forEach(b =>
      b.dataset.nav === navR ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')
    );
  $('#hh-name').textContent = S.name;
  const me = member(S.me);
  $('#me-btn').innerHTML = me ? `${av(me, 's')}<span>${esc(me.name)}</span>` : 'Profil';
  // Die Zahl an der Glocke zählt nur, was für die Person gilt, die gerade WirHaus benutzt.
  const n = myReminders().length,
    b = $('#bell-n');
  b.hidden = !n;
  b.textContent = n > 99 ? '99+' : n;
  document.title = 'WirHaus';
  trAll();
  appBadge();
}
function go(r) {
  ROUTE = r;
  if (!TEST) {
    try {
      history.replaceState(history.state, '', '#' + r); // Zustand behalten: daran hängt die Zurück-Taste (41)
    } catch (e) {
      // Adresszeile nicht änderbar (z. B. eingebettet oder Datei-Vorschau): unwichtig
    }
    window.scrollTo(0, 0);
    wakeFor(r);
  }
  render();
  if (r !== 'start') backPush(); // 41-zurueck.js: Zurück führt erst zur Startseite
}
function commit() {
  save();
  render();
}

// ================= Sheets (Dialoge) =================
const ovl = $('#ovl'),
  sheet = $('#sheet');
function openSheet(title, body) {
  sheet.innerHTML = `<div class="sh"><h2 id="sh-title">${esc(title)}</h2><button class="ib" data-act="close" aria-label="Schließen">${ic('x')}</button></div>${body}`;
  tr(sheet);
  ovl.hidden = false;
  scrollLock();
  sheet.scrollTop = 0;
  const f = sheet.querySelector('input:not([type=checkbox]),select,textarea');
  if (f && !TEST) f.focus();
  backPush(); // 41-zurueck.js: Zurück schließt erst das Fenster
}
function closeSheet() {
  const was = !ovl.hidden;
  ovl.hidden = true;
  sheet.innerHTML = '';
  ONSAVE = null;
  scrollLock();
  if (was) backAfterClose();
}
function scrollLock() {
  if (TEST) return;
  const on = !ovl.hidden || !$('#ob').hidden;
  document.documentElement.classList.toggle('lock', on);
  vvSync();
}
/* Fenster immer im sichtbaren Bereich halten – auch wenn die Handy-Tastatur aufgeht (iPhone verschiebt sonst alles) */
function vvSync() {
  const v = window.visualViewport,
    s = document.documentElement.style;
  if (!v) return;
  s.setProperty('--vvh', Math.round(v.height) + 'px');
  s.setProperty('--vvt', Math.round(v.offsetTop) + 'px');
}
if (window.visualViewport) {
  visualViewport.addEventListener('resize', vvSync);
  visualViewport.addEventListener('scroll', vvSync);
}
document.addEventListener('focusin', () => setTimeout(vvSync, 60));
document.addEventListener('focusout', () => setTimeout(vvSync, 120));
/* Hinter einem offenen Fenster bewegt sich nichts: nur im Fenster selbst darf (wenn nötig) gescrollt werden */
let TY = 0;
ovl.addEventListener(
  'touchstart',
  e => {
    TY = e.touches[0].clientY;
  },
  { passive: true }
);
ovl.addEventListener(
  'touchmove',
  e => {
    const sh = e.target.closest('.sheet');
    if (!sh) {
      e.preventDefault();
      return;
    }
    const dy = e.touches[0].clientY - TY,
      top = sh.scrollTop <= 0,
      end = sh.scrollTop + sh.clientHeight >= sh.scrollHeight - 1;
    if (sh.scrollHeight <= sh.clientHeight + 1 || (top && dy > 0) || (end && dy < 0)) e.preventDefault();
  },
  { passive: false }
);
const topBar = document.querySelector('.top');
let TOPS = false;
function topScrolled() {
  const s = window.scrollY > 4;
  if (s !== TOPS) {
    TOPS = s;
    topBar.classList.toggle('scrolled', s);
  }
}
window.addEventListener('scroll', topScrolled, { passive: true });
function fieldHTML(f, v) {
  const id = 'fx-' + f.k,
    val = v ?? '';
  let inp;
  if (f.t === 'select')
    inp = `<select id="${id}" name="${f.k}">${(f.opt || [])
      .map(o => {
        const [a, b] = Array.isArray(o) ? o : [o, o];
        return `<option value="${esc(a)}" ${String(val) === String(a) ? 'selected' : ''}>${esc(b)}</option>`;
      })
      .join('')}</select>`;
  else if (f.t === 'member')
    inp = `<select id="${id}" name="${f.k}">${f.auto ? `<option value="auto" ${val === 'auto' ? 'selected' : ''}>Fair verteilen</option>` : ''}<option value="">${f.auto ? 'Noch niemand' : '—'}</option>${S.members.map(m => `<option value="${esc(m.id)}" ${val === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>`;
  else if (f.t === 'members')
    return `<div class="fld">${f.l}<div class="mchk">${active()
      .map(
        m =>
          `<label><input type="checkbox" name="${f.k}" value="${esc(m.id)}" ${(val || []).includes(m.id) ? 'checked' : ''}>${esc(m.name)}</label>`
      )
      .join('')}</div></div>`;
  else if (f.t === 'check')
    return `<label class="fld chkf"><input type="checkbox" id="${id}" name="${f.k}" ${val ? 'checked' : ''}>${f.l}</label>`;
  else if (f.t === 'note') inp = `<textarea id="${id}" name="${f.k}">${esc(val)}</textarea>`;
  else if (f.t === 'file')
    inp = `<input type="file" id="${id}" name="${f.k}" accept="image/*">${val ? '<span class="note">Bild vorhanden – neues wählen, um es zu ersetzen.</span>' : ''}`;
  else
    inp = `<input id="${id}" name="${f.k}" type="${f.t === 'money' || f.t === 'number' ? 'number' : f.t === 'text' ? 'text' : f.t}" ${f.t === 'money' ? 'step="0.01" min="0" inputmode="decimal"' : ''}${f.t === 'number' ? 'step="1" min="0" inputmode="numeric"' : ''} value="${esc(val)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''} ${f.req ? 'required' : ''}>`;
  return `<label class="fld ${f.half ? 'half' : ''}" for="${id}">${f.l}${f.req ? ' *' : ''}${inp}</label>`;
}
const H = f => Object.assign(f, { half: 1 });
function formSheet(title, fields, vals, onSave, del) {
  ONSAVE = { fields, onSave };
  openSheet(
    title,
    `<form data-form="sheet" novalidate>${fields.map(f => fieldHTML(f, vals[f.k])).join('')}<p class="err" id="sh-err"></p><div class="acts"><button type="button" class="btn sec2" data-act="close">Abbrechen</button><button type="submit" class="btn">Speichern</button></div>${del && !isKid() ? `<button type="button" class="btn del" data-act="${del}">${ic('trash')}Löschen</button>` : ''}</form>`
  );
}
function readForm(form, fields) {
  const o = {};
  for (const f of fields) {
    if (f.t === 'members') {
      o[f.k] = [...form.querySelectorAll(`input[name="${f.k}"]:checked`)].map(i => i.value);
      continue;
    }
    const el = form.elements[f.k];
    if (!el) continue;
    if (f.t === 'check') o[f.k] = el.checked;
    else if (f.t === 'file') o[f.k] = (el.files && el.files[0]) || null;
    else if (f.t === 'money' || f.t === 'number') o[f.k] = el.value === '' ? '' : +el.value;
    else o[f.k] = el.value.trim();
  }
  return o;
}

const TF = [
  Object.assign(F('title', 'Aufgabe', 'text', 1), { ph: 'z. B. Bad putzen' }),
  H(Object.assign(F('who', 'Wer?', 'member'), { auto: 1 })),
  H(F('due', 'Fällig am', 'date')),
  H(F('prio', 'Priorität', 'select', 0, PRIO)),
  H(F('repeat', 'Wiederholen', 'select', 0, REP_T)),
  F('rotate', 'Bei Wiederholung reihum verteilen', 'check'),
  F('remind', 'Erinnern', 'check')
];
const HOLOPT = [
  ['keep', 'Findet normal statt'],
  ['shift', 'Einen Werktag später'],
  ['skip', 'Fällt aus']
];
const EF = [
  Object.assign(F('title', 'Termin', 'text', 1), { ph: 'z. B. Elternabend' }),
  H(F('date', 'Datum', 'date', 1)),
  H(F('time', 'Uhrzeit', 'time')),
  H(
    F(
      'type',
      'Art',
      'select',
      0,
      Object.entries(ET)
        .filter(([k]) => k !== 'feiertag')
        .map(([k, v]) => [k, v[0]])
    )
  ),
  H(F('repeat', 'Wiederholen', 'select', 0, REP_E)),
  F('hol', 'An Feiertagen (bei Wiederholung)', 'select', 0, HOLOPT),
  F('members', 'Wer ist dabei?', 'members'),
  F('remind', 'Erinnern', 'check'),
  F('note', 'Notiz', 'note')
];
const MF = [
  F('name', 'Name', 'text', 1),
  H(F('role', 'Rolle', 'select', 0, ROLES)),
  H(
    F(
      'color',
      'Farbe',
      'select',
      0,
      COLORS.map((c, i) => [c, ['Grün', 'Orange', 'Blau', 'Lila', 'Gelb', 'Pink', 'Türkis', 'Grau'][i]])
    )
  ),
  H(F('birthday', 'Geburtstag', 'date')),
  H(F('phone', 'Handynummer', 'tel')),
  H(F('awayFrom', 'Abwesend von', 'date')),
  H(F('awayTo', 'Abwesend bis', 'date'))
];
const SF = [F('title', 'Artikel', 'text', 1), F('qty', 'Menge'), F('cat', 'Kategorie', 'select', 0, CATS)];

function taskSheet(t) {
  const isNew = !t;
  t = t || {
    title: '',
    who: 'auto',
    due: TODAY(),
    prio: 'normal',
    repeat: 'none',
    rotate: false,
    remind: true
  };
  formSheet(
    isNew ? 'Neue Aufgabe' : 'Aufgabe bearbeiten',
    TF,
    t,
    v => {
      // Eltern warnen, wenn ein Kind für die Aufgabe zu jung ist. Zweites „Speichern“ teilt trotzdem zu.
      if (v.who && v.who !== 'auto') {
        const w = ageWarn(member(v.who), v.title),
          key = v.who + '|' + v.title;
        if (w && ONSAVE.warned !== key) {
          ONSAVE.warned = key;
          throw new Error('⚠︎ ' + w + ' Trotzdem zuteilen? Dann noch einmal „Speichern“ tippen.');
        }
      }
      if (isNew) {
        const due = v.due || '';
        const nt = {
          id: uid(),
          title: v.title,
          who: v.who === 'auto' ? pickFair(due, undefined, v.title) : v.who || null,
          due,
          prio: v.prio,
          repeat: v.repeat,
          rotate: v.rotate,
          remind: v.remind,
          ...(v.area ? { area: v.area } : {}), // Bereich nur speichern, wenn selbst gewählt (29-aufgaben-plus.js)
          done: false,
          doneAt: '',
          doneBy: ''
        };
        S.tasks.push(nt);
        log(
          `${mName(S.me) || 'Jemand'} hat „${v.title}“ ${nt.who ? 'an ' + mName(nt.who) + ' ' : ''}verteilt`
        );
        toast('Aufgabe angelegt');
      } else {
        const who = v.who === 'auto' ? pickFair(v.due, undefined, v.title) : v.who || null;
        if (who !== t.who) delete t.origWho;
        Object.assign(t, v, { who });
        toast('Gespeichert');
      }
    },
    isNew ? null : 'del-task'
  );
  sheet.dataset.id = t.id || '';
  if (!isNew && !t.done) {
    const rep = t.repeat && t.repeat !== 'none';
    sheet
      .querySelector('form')
      .insertAdjacentHTML(
        'afterbegin',
        `<div class="quick3" role="group" aria-label="Schnell"><button type="button" class="btn small sec2" data-act="task-done">${ic('tick')}Erledigt</button><button type="button" class="btn small sec2" data-act="task-move" data-n="1">Morgen</button>${rep ? '<button type="button" class="btn small sec2" data-act="task-skip">Diesmal auslassen</button>' : '<button type="button" class="btn small sec2" data-act="task-move" data-n="7">Nächste Woche</button>'}</div>`
      );
  }
}
function eventSheet(e, date, preset) {
  const isNew = !e;
  e = e || {
    title: '',
    date: date || TODAY(),
    time: '',
    type: 'familie',
    members: [],
    repeat: 'none',
    hol: 'keep',
    remind: true,
    note: '',
    ...(preset || {})
  };
  formSheet(
    isNew ? 'Neuer Termin' : 'Termin bearbeiten',
    EF,
    e,
    v => {
      if (isNew) {
        S.events.push({ id: uid(), ...v });
        log(`${mName(S.me) || 'Jemand'} hat den Termin „${v.title}“ eingetragen`);
        toast('Termin gespeichert');
      } else {
        Object.assign(e, v);
        toast('Gespeichert');
      }
      CAL = CAL && { ...CAL, sel: v.date, y: +v.date.slice(0, 4), m: +v.date.slice(5, 7) - 1 };
    },
    isNew ? null : 'del-event'
  );
  sheet.dataset.id = e.id || '';
}
function memberSheet(m) {
  const isNew = !m;
  m = m || {
    name: '',
    role: 'Kind',
    birthday: '',
    color: COLORS[S.members.length % COLORS.length],
    awayFrom: '',
    awayTo: ''
  };
  formSheet(
    isNew ? 'Person hinzufügen' : 'Profil bearbeiten',
    MF,
    m,
    v => {
      if (v.phone) {
        const p = normPhone(v.phone);
        if (!p) throw new Error('Diese Handynummer sieht nicht richtig aus. Beispiel: 0151 23456789');
        v.phone = p;
      }
      if (v.awayTo && !v.awayFrom) v.awayFrom = TODAY();
      if (v.awayFrom && v.awayTo && v.awayTo < v.awayFrom)
        throw new Error('„Abwesend bis“ liegt vor „Abwesend von“.');
      if (isNew) {
        const nm = addMember(S, v.name, v.role, v.birthday, {
          color: v.color,
          awayFrom: v.awayFrom,
          awayTo: v.awayTo,
          phone: v.phone || ''
        });
        if (!S.me) S.me = nm.id;
        toast(`${v.name} hinzugefügt`);
      } else {
        Object.assign(m, v);
        const back = returnFromAbsence(),
          n = fixAbsent();
        toast(
          n
            ? `Gespeichert · ${n} Aufgaben werden vertreten`
            : back
              ? `Gespeichert · ${back} Aufgaben zurück bei ${m.name}`
              : 'Gespeichert'
        );
      }
    },
    isNew || S.members.length < 2 ? null : 'del-member'
  );
  sheet.dataset.id = m.id || '';
}
/* Handynummer in internationales Format bringen (Standard: Deutschland). Liefert '' wenn ungültig. */
function normPhone(raw) {
  let s = String(raw).replace(/[\s\-\/().]/g, '');
  if (s.startsWith('00')) s = '+' + s.slice(2);
  else if (s.startsWith('0')) s = '+49' + s.slice(1);
  else if (!s.startsWith('+')) s = '+49' + s;
  return /^\+[1-9]\d{7,14}$/.test(s) ? s : '';
}
const fmtPhone = p => (p ? p.replace(/^(\+\d{2})(\d{3,4})(\d+)$/, '$1 $2 $3') : '');
function inviteText(m) {
  if (cloudOn() && S.cloud.code) return `Hallo ${m.name}! ${joinText()}`;
  return `Hallo ${m.name}, komm in unser WirHaus „${S.name}“! 🏠 Dort teilen wir Aufgaben, Termine und die Einkaufsliste. Dein Einladungscode: ${m.code}`;
}
function inviteSentSheet(m) {
  const txt = inviteText(m),
    enc = encodeURIComponent(txt),
    num = m.phone || '';
  const send = num
    ? `<a class="btn wa" href="https://wa.me/${num.slice(1)}?text=${enc}" target="_blank" rel="noopener">${ic('mail')}Per WhatsApp senden</a><a class="btn" href="sms:${num}?&body=${enc}" target="_blank" rel="noopener">${ic('mail')}Per SMS senden</a>`
    : `<a class="btn wa" href="https://wa.me/?text=${enc}" target="_blank" rel="noopener">${ic('mail')}WhatsApp öffnen</a>`;
  openSheet(
    'Einladung an ' + m.name,
    `<p>${num ? `Handynummer: <b>${esc(fmtPhone(num))}</b>` : 'Keine Handynummer hinterlegt – in WhatsApp wählst du den Kontakt selbst aus.'}</p><div class="card" style="font-weight:600">${esc(txt)}</div><div class="acts stack">${send}<button class="btn sec2" data-act="copy-invite" data-txt="${esc(txt)}">${ic('mail')}${navigator.share ? 'Anders teilen …' : 'Text kopieren'}</button></div>${m.invited ? `<div class="acts"><button class="btn sec2" data-act="accept-invite" data-id="${esc(m.id)}">Als beigetreten markieren</button><button class="btn sec2" data-act="edit-invited" data-id="${esc(m.id)}">Bearbeiten</button></div>` : ''}`
  );
}
function entrySheet(k, e) {
  const c = COLL[k],
    isNew = !e;
  e = e || {};
  formSheet(
    isNew ? c.title + ': neuer Eintrag' : 'Eintrag bearbeiten',
    c.fields,
    e,
    v => {
      const file = c.fields.find(f => f.t === 'file');
      const apply = () => {
        if (isNew) {
          S.coll[k].push({ id: uid(), ...v });
        } else Object.assign(e, v);
      };
      if (file && v[file.k]) {
        const fl = v[file.k];
        if (fl.size > 400 * 1024)
          throw new Error('Das Bild ist größer als 400 KB. Bitte ein kleineres wählen.');
        return new Promise((res, rej) => {
          const fr = new FileReader();
          fr.onload = () => {
            v[file.k] = fr.result;
            apply();
            res();
          };
          fr.onerror = () => rej(new Error('Bild konnte nicht gelesen werden.'));
          fr.readAsDataURL(fl);
        });
      }
      if (file && !v[file.k]) v[file.k] = e[file.k] || '';
      apply();
      toast('Gespeichert');
    },
    isNew ? null : 'del-entry'
  );
  sheet.dataset.id = e.id || '';
  sheet.dataset.k = k;
}

let TOASTT;
function toast(text, undo) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(text)}</span>${undo ? '<button data-act="undo">Rückgängig</button>' : ''}`;
  tr(t);
  t.hidden = false;
  clearTimeout(TOASTT);
  TOASTT = setTimeout(() => (t.hidden = true), toastMs(text, undo));
}
// Anzeigedauer nach Lesezeit: kurze Bestätigungen 2,5 s, längere Hinweise bis 7 s, mit „Rückgängig“ 6 s
const toastMs = (text, undo) =>
  undo ? 6000 : Math.min(7000, Math.max(2500, 1000 + String(text || '').length * 50));
// Antippen schließt den Hinweis sofort (außer man tippt auf „Rückgängig“)
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('#toast');
  if (t && !e.target.closest('button')) {
    clearTimeout(TOASTT);
    t.hidden = true;
  }
});
function removeWithUndo(list, item, label) {
  const i = list.indexOf(item);
  if (i < 0) return;
  list.splice(i, 1);
  UNDO = { list, item, i };
  toast(label + ' gelöscht', true);
}
