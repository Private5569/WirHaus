// WirHaus · Familienrat
// Die Familie entscheidet gemeinsam, welche Aufgaben es gibt: abstimmen (👍/👎), Neues vorschlagen,
// Abgewähltes entfernen. Stimmen stehen an der Aufgabe (t.votes = { personId: 1 | -1 }),
// Vorschläge in S.proposals = [{ id, title, repeat, by, at, votes }].

// Offene Aufgaben nach Titel gruppiert (eine wiederkehrende Aufgabe zählt einmal).
function ratGroups() {
  const g = new Map();
  for (const t of S.tasks.filter(x => !x.done)) {
    const k = t.title.trim().toLowerCase();
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(t);
  }
  return [...g.values()]
    .map(ts => {
      const v = Object.assign({}, ...ts.map(t => t.votes || {}));
      const up = Object.values(v).filter(x => x > 0).length,
        down = Object.values(v).filter(x => x < 0).length;
      return { ts, t: ts[0], v, up, down, out: down > up };
    })
    .sort(
      (a, b) =>
        (b.t.repeat !== 'none') - (a.t.repeat !== 'none') || a.t.title.localeCompare(b.t.title, 'de')
    );
}
const ratTally = v => [Object.values(v || {}).filter(x => x > 0).length, Object.values(v || {}).filter(x => x < 0).length];

function voteRow(title, meta, v, kind, id, extra) {
  const mine = S.me ? (v || {})[S.me] || 0 : 0,
    [up, down] = ratTally(v),
    faces = n =>
      active()
        .filter(m => (v || {})[m.id] === n)
        .map(m => av(m, 's'))
        .join('');
  return `<div class="row rat ${down > up ? 'out' : ''}"><span class="tmain" style="min-height:0"><span class="t">${esc(title)}</span><span class="m">${meta}</span>${up || down ? `<span class="vav">${faces(1)}${down ? `<i>👎</i>${faces(-1)}` : ''}</span>` : ''}${extra || ''}</span>
  <button class="vote" data-act="vote" data-k="${kind}" data-id="${esc(id)}" data-v="1" aria-pressed="${mine > 0}" aria-label="Brauchen wir: ${esc(title)}">👍<b>${up || ''}</b></button><button class="vote no" data-act="vote" data-k="${kind}" data-id="${esc(id)}" data-v="-1" aria-pressed="${mine < 0}" aria-label="Brauchen wir nicht: ${esc(title)}">👎<b>${down || ''}</b></button></div>`;
}

function ratSheet() {
  const again = !ovl.hidden && sheet.querySelector('.ratsheet'),
    top = again ? sheet.scrollTop : 0;
  const G = ratGroups(),
    out = G.filter(x => x.out),
    kid = isKid();
  const props = S.proposals
    .map(p => {
      const by = mName(p.by);
      return voteRow(
        p.title,
        `${esc(REPL[p.repeat] || 'Einmal')}${by ? ' · Vorschlag von ' + esc(by) : ''}`,
        p.votes,
        'p',
        p.id,
        kid
          ? ''
          : `<span class="acts" style="margin-top:8px"><button class="btn small" data-act="prop-accept" data-id="${esc(p.id)}">Aufnehmen</button><button class="btn small sec2" data-act="prop-reject" data-id="${esc(p.id)}">Ablehnen</button></span>`
      );
    })
    .join('');
  openSheet(
    'Familienrat',
    `<div class="ratsheet">
  <p style="margin-top:0">Ihr entscheidet gemeinsam, was bei euch gemacht wird. Jeder stimmt ab: <b>👍 brauchen wir</b> oder <b>👎 brauchen wir nicht</b>. ${kid ? 'Die Eltern entscheiden am Ende.' : 'Was mehr 👎 als 👍 hat, könnt ihr unten mit einem Tipp entfernen.'}</p>
  ${S.me ? '' : '<p class="err">Bitte zuerst in den Einstellungen wählen, wer du bist – dann kannst du abstimmen.</p>'}
  <p class="grp">Etwas vorschlagen</p>
  <form data-form="propose" class="qline"><input id="prop-in" placeholder="z. B. Fenster putzen" aria-label="Vorschlag" autocomplete="off" enterkeyhint="done"><select id="prop-rep" aria-label="Wie oft?" style="flex:0 0 auto;max-width:40%">${REP_T.map(([k, l]) => `<option value="${k}" ${k === 'weekly' ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><button type="submit" class="addgo" aria-label="Vorschlagen">${ic('plus')}</button></form>
  <p class="err" id="prop-err" role="alert"></p>
  ${props ? `<div class="rows">${props}</div>` : ''}
  <p class="grp">Unsere Aufgaben (${G.length})</p>
  <div class="rows">${G.map(x => voteRow(x.t.title, `${x.t.repeat && x.t.repeat !== 'none' ? '↻ ' + esc(REPL[x.t.repeat]) : 'Einmal'}${x.t.who ? ' · ' + esc(mName(x.t.who)) : ''}`, x.v, 't', x.t.id)).join('') || empty('Noch keine Aufgaben. Schlagt oben vor, was ihr braucht.')}</div>
  ${!kid && out.length ? `<button class="btn danger" data-act="rat-remove" style="width:100%;margin-top:14px">${ic('trash')}${out.length} abgewählte ${out.length > 1 ? 'Aufgaben' : 'Aufgabe'} entfernen</button>` : ''}
  </div>`
  );
  if (again) sheet.scrollTop = top;
}

const toggleVote = (v, n) => {
  v = v || {};
  if (v[S.me] === n) delete v[S.me];
  else v[S.me] = n;
  return v;
};

XFORM.propose = () => {
  const inp = $('#prop-in'),
    title = cap(inp.value.trim()),
    rep = $('#prop-rep').value;
  if (!title) {
    $('#prop-err').textContent = 'Bitte schreib, was ihr machen solltet.';
    return;
  }
  if (S.proposals.some(p => p.title.toLowerCase() === title.toLowerCase())) {
    $('#prop-err').textContent = `„${title}“ ist schon vorgeschlagen.`;
    return;
  }
  const votes = S.me ? { [S.me]: 1 } : {};
  S.proposals.push({ id: uid(), title, repeat: rep, by: S.me || '', at: TODAY(), votes });
  log(`${mName(S.me) || 'Jemand'} schlägt „${title}“ vor`);
  save();
  ratSheet();
  toast('Vorschlag gespeichert – jetzt können alle abstimmen');
};

KIDBLOCK.add('rat-remove');
KIDBLOCK.add('prop-accept');
KIDBLOCK.add('prop-reject');
Object.assign(A, {
  'familienrat': () => ratSheet(),
  vote: el => {
    if (!S.me) {
      toast('Bitte zuerst in den Einstellungen wählen, wer du bist');
      return;
    }
    const n = +el.dataset.v;
    if (el.dataset.k === 'p') {
      const p = S.proposals.find(x => x.id === el.dataset.id);
      if (p) p.votes = toggleVote(p.votes, n);
    } else {
      const g = ratGroups().find(x => x.t.id === el.dataset.id);
      if (!g) return;
      const was = g.v[S.me];
      for (const t of g.ts) {
        t.votes = t.votes || {};
        if (was === n) delete t.votes[S.me];
        else t.votes[S.me] = n;
      }
    }
    save();
    render();
    ratSheet();
  },
  'prop-accept': el => {
    const p = S.proposals.find(x => x.id === el.dataset.id);
    if (!p) return;
    const due = TODAY(),
      who = pickFair(due, undefined, p.title);
    S.tasks.push({
      id: uid(),
      title: p.title,
      who,
      due,
      prio: 'normal',
      repeat: p.repeat || 'none',
      rotate: (p.repeat || 'none') !== 'none',
      remind: true,
      done: false,
      doneAt: '',
      doneBy: '',
      votes: p.votes || {}
    });
    S.proposals = S.proposals.filter(x => x !== p);
    log(`${mName(S.me) || 'Jemand'} hat „${p.title}“ aufgenommen`);
    commit();
    ratSheet();
    toast(`„${p.title}“ aufgenommen → ${mName(who) || 'noch niemand'}`);
  },
  'prop-reject': el => {
    const p = S.proposals.find(x => x.id === el.dataset.id);
    if (!p) return;
    S.proposals = S.proposals.filter(x => x !== p);
    commit();
    ratSheet();
    toast(`Vorschlag „${p.title}“ abgelehnt`);
  },
  'rat-remove': () => {
    const out = ratGroups().filter(x => x.out),
      rm = out.flatMap(x => x.ts);
    if (!rm.length) return;
    S.tasks = S.tasks.filter(t => !rm.includes(t));
    UNDO = { restoreTasks: rm };
    log(`${mName(S.me) || 'Jemand'} hat ${out.length} abgewählte Aufgaben entfernt`);
    commit();
    ratSheet();
    toast(`${out.length} ${out.length > 1 ? 'Aufgaben' : 'Aufgabe'} entfernt`, true);
  }
});

// Hinweis auf der Aufgaben-Seite: bei vielen Aufgaben oder offenen Vorschlägen
function ratHint() {
  const n = ratGroups().length,
    p = S.proposals.length;
  if (n < 8 && !p) return '';
  return `<button class="hint" data-act="familienrat">${ic('users')}<span>${p ? `<b>${p} ${p > 1 ? 'Vorschläge' : 'Vorschlag'}</b> im Familienrat – jetzt abstimmen` : `Zu viele Aufgaben? Im <b>Familienrat</b> entscheidet ihr gemeinsam, was ihr wirklich braucht`}</span>${ic('right')}</button>`;
}
