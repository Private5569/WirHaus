// WirHaus · Bausteine
// Wiederkehrende Teile der Oberfläche: Zeilen, Avatare, Seitenkopf, Schnell-Eingabe.

function taskRow(t) {
  const m = member(t.who),
    overdue = !t.done && t.due && t.due < TODAY(),
    away = m && !t.done && isAway(m, effDate(t.due));
  return `<div class="row ${t.done ? 'done' : ''}"${swa('task', t.id)}>
  <button class="chk" data-act="toggle-task" data-id="${esc(t.id)}" aria-pressed="${t.done}" aria-label="${t.done ? 'Nicht erledigt' : 'Erledigt'}: ${esc(t.title)}"><span>${ic('tick')}</span></button>
  <button class="tmain" data-act="edit-task" data-id="${esc(t.id)}"><span class="t">${esc(t.title)}</span>
   <span class="m">${m ? esc(m.name) : 'Noch niemand'}${t.due ? ' · ' + (overdue ? '<b style="color:var(--red)">' + dayLabel(t.due) + '</b>' : dayLabel(t.due)) : ''}${t.repeat && t.repeat !== 'none' ? ` · <span title="${esc(REPL[t.repeat])}" aria-label="${esc(REPL[t.repeat])}">↻</span>` : ''}${t.done && t.doneBy ? ' · erledigt von ' + esc(mName(t.doneBy)) : ''}${away ? ' · <b style="color:var(--amber)">abwesend</b>' : ''}${!t.done && m && !canDo(m, t.title) ? ` · <b style="color:var(--amber)">⚠︎ eher ab ${minAge(t.title)}</b>` : ''}</span></button>
  ${t.prio === 'hoch' && !t.done ? '<span class="pill p-hoch">Hoch</span>' : m ? av(m, 's') : ''}${rdel('task', t.id)}</div>`;
}
const evColor = e => (ET[e.type] || ET.familie)[1];
function evRow(o) {
  const e = o.ev;
  return `<button class="ev" ${e.auto ? 'data-act="noop"' : `data-act="edit-event" data-id="${esc(e.id)}"`}${!e.auto && (!e.repeat || e.repeat === 'none') ? swa('event', e.id) : ''}><span class="eb" style="background:${evColor(e)}"><small>${dayLabel(o.date)}</small><b>${esc(e.time || 'ganztags')}</b></span><span class="tmain"><span class="t">${esc(e.title)}</span><span class="m">${esc((ET[e.type] || ET.familie)[0])}${e.members && e.members.length ? ' · ' + e.members.map(mName).filter(Boolean).map(esc).join(', ') : ''}${e.repeat && e.repeat !== 'none' ? ' · ↻ ' + REPL[e.repeat] : ''}${o.moved ? ` · <b style="color:var(--amber)">verschoben wegen ${esc(holName(o.moved))}</b>` : ''}</span></span></button>`;
}
function shopRow(x) {
  const fav = S.favs.some(f => f.title.toLowerCase() === x.title.toLowerCase()),
    by = x.by && x.by !== S.me ? mName(x.by) : '';
  return `<div class="row ${x.done ? 'done' : ''}"${swa('shop', x.id)}>
 <button class="chk" data-act="toggle-shop" data-id="${esc(x.id)}" aria-pressed="${x.done}" aria-label="Abhaken: ${esc(x.title)}"><span>${ic('tick')}</span></button>
 <button class="tmain" data-act="edit-shop" data-id="${esc(x.id)}"><span class="t">${esc(x.title)}${x.qty ? ` <span style="font-weight:600;color:var(--muted)">· ${esc(x.qty)}</span>` : ''}${fav ? ` <span class="favs" aria-label="Favorit">★</span>` : ''}</span>${by || x.auto ? `<span class="m">${by ? 'von ' + esc(by) : 'kommt regelmäßig'}</span>` : ''}</button>${rdel('shop', x.id)}</div>`;
}
/* Wischen zum Löschen (nur Erwachsene); am Computer erscheint beim Drüberfahren ein Papierkorb */
const swa = (k, id) => (isKid() ? '' : ` data-swipe="${k}:${esc(id)}"`);
const rdel = (k, id) =>
  isKid()
    ? ''
    : `<button class="rdel" data-act="row-del" data-key="${k}:${esc(id)}" aria-label="Löschen" tabindex="-1">${ic('trash')}</button>`;
/* Seitenkopf mit ⋯-Menü und Schnell-Eingabe */
const head = (title, sub, more) =>
  `<div class="ph"><div class="pht"><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${more ? `<button class="ib" data-act="${more}" aria-label="Mehr Funktionen">${ic('more')}</button>` : ''}</div>`;
const SPEECH = window.SpeechRecognition || window.webkitSpeechRecognition || null;
const micBtn = id =>
  SPEECH
    ? `<button type="button" class="mic" data-act="mic" data-for="${id}" aria-label="Sprechen statt tippen">${ic('mic')}</button>`
    : '';
const addBar = (form, id, ph, err, label) =>
  `<form class="addbar" data-form="${form}" autocomplete="off"><input id="${id}" placeholder="${esc(ph)}" aria-label="${esc(label || ph)}" enterkeyhint="done" autocomplete="off">${micBtn(id)}<button type="submit" class="addgo" aria-label="Hinzufügen">${ic('plus')}</button></form><p class="err" id="${err}" role="alert"></p>`;
const menu = items =>
  `<div class="menu">${items
    .filter(Boolean)
    .map(
      ([act, icon, t, m, extra]) =>
        `<button class="mi" data-act="${act}" ${extra || ''}><span class="ti">${ic(icon)}</span><span class="tmain"><span class="t">${t}</span>${m ? `<span class="m">${m}</span>` : ''}</span>${ic('right')}</button>`
    )
    .join('')}</div>`;
const empty = t => `<p class="empty">${t}</p>`;
