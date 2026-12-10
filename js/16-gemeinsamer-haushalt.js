// WirHaus · Gemeinsamer Haushalt
// Abgleich zwischen allen Handys über den Server in Frankfurt, Beitreten per Code.

// Jeder Haushalt = 1 JSON-Dokument + geheimer Schlüssel. Zugriff nur über geprüfte Datenbank-Funktionen.
// Offline zuerst: lokal speichern, dann abgleichen. Konflikte: Drei-Wege-Zusammenführung pro Eintrag (id).
// Testserver für Benutzertests (Phase 8, docs/forschung/TESTPLAN.md §2): Wer die App mit ?ns=beta… öffnet, hat einen
// eigenen Speicherbereich UND spricht mit dem getrennten Supabase-Projekt „wirhaus-test“. So können sich Test- und
// echte Daten nie vermischen. Beide Schlüssel sind öffentliche „publishable“ Schlüssel (kein Geheimnis).
const SB_STAGING = /^beta/.test(NS);
const SB_URL = SB_STAGING
    ? 'https://uhcsahcnfpdwesisgrfa.supabase.co'
    : 'https://olkuoeowlojhlctvjfdk.supabase.co',
  SB_KEY = SB_STAGING
    ? 'sb_publishable_VMUJQPjCLpJgfN_YkgN6Ig_2m6ythC1'
    : 'sb_publishable_C3TyBh8Cqqt0mqQD8DKMng_LElQBq6n';
// Server-Bremse gegen Code-Raten (Phase 9, wh_join): nach zu vielen Fehlversuchen weltweit 10 Minuten Pause
const JOIN_GEBREMST =
  'Gerade gibt es sehr viele Beitrittsversuche. Bitte in 10 Minuten noch einmal versuchen.';
// Server-Fehler beim Beitreten → verständlicher Satz (Code falsch / Bremse aktiv / Netz)
const joinFehlerText = msg =>
  /unbekannt/i.test(msg || '')
    ? 'Diesen Code gibt es nicht. Bitte noch einmal prüfen.'
    : /Beitrittsversuche/.test(msg || '')
      ? JOIN_GEBREMST
      : 'Verbindung hat nicht geklappt. Bitte gleich noch einmal versuchen.';
const LOCALK = ['me', 'welcome', 'cloud', 'demo'];
const J = JSON.stringify,
  jeq = (a, b) => J(a) === J(b),
  jclone = x => (x === undefined ? undefined : JSON.parse(J(x))),
  isObjX = x => !!x && typeof x === 'object' && !Array.isArray(x);
function shareable(h) {
  const o = {};
  for (const k in h) if (!LOCALK.includes(k)) o[k] = h[k];
  return jclone(o);
}
function arrKey(a) {
  if (!a.length) return null;
  if (a.every(x => isObjX(x) && x.id != null)) return 'id';
  if (a.every(x => isObjX(x) && typeof x.title === 'string')) return 'title';
  return null;
}
// Echte Konflikte sichtbar machen: Haben zwei Geräte gleichzeitig DASSELBE Feld desselben Eintrags geändert,
// gilt die Änderung dieses Geräts. Damit die andere nicht unbemerkt verloren geht, wird sie hier gesammelt
// und landet im Verlauf („Gleichzeitig geändert …“) – alle sehen, was überschrieben wurde.
// Das Zusammenführen selbst ändert sich dadurch nicht.
let MERGE_LOG = null,
  MERGE_CTX = '';
const MERGE_FIELDS = {
  title: 'Titel',
  name: 'Name',
  due: 'Datum',
  date: 'Datum',
  time: 'Uhrzeit',
  qty: 'Menge',
  inhalt: 'Inhalt',
  notiz: 'Notiz',
  note: 'Notiz',
  prio: 'Wichtigkeit'
};
function merge3(b, l, r, path) {
  if (jeq(l, r)) return jclone(l);
  if (jeq(l, b)) return jclone(r);
  if (jeq(r, b)) return jclone(l);
  if (Array.isArray(l) && Array.isArray(r)) {
    const bb = Array.isArray(b) ? b : [],
      key = arrKey(l.concat(r, bb));
    if (key) return mergeArr(bb, l, r, key, path);
  }
  if (isObjX(l) && isObjX(r)) {
    const bb = isObjX(b) ? b : {},
      o = {};
    for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) {
      const inL = k in l,
        inR = k in r;
      if (inL && inR) o[k] = merge3(bb[k], l[k], r[k], k);
      else if (inL) {
        if (!(k in bb) || !jeq(bb[k], l[k])) o[k] = jclone(l[k]);
      } else if (!(k in bb) || !jeq(bb[k], r[k])) o[k] = jclone(r[k]);
    }
    return o;
  }
  // Beide Seiten haben denselben Wert verschieden geändert: dieses Gerät gewinnt – aber nicht unbemerkt
  if (MERGE_LOG && MERGE_CTX && MERGE_FIELDS[path] && b !== undefined && !isObjX(r) && !Array.isArray(r))
    MERGE_LOG.push({ ctx: MERGE_CTX, field: MERGE_FIELDS[path], kept: l, lost: r });
  return jclone(l);
}
const nowLabel = () =>
  new Date().toLocaleString('de-DE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const shortVal = v => {
  const s = v == null || v === '' ? '(leer)' : String(v);
  return s.length > 40 ? s.slice(0, 39) + '…' : s;
};
// Gesammelte Konflikte merken (höchstens 3 Sätze) und einmal Bescheid geben
function conflictNote(list) {
  if (!list || !list.length) return;
  SY.conflicts = list
    .slice(0, 3)
    .map(
      c =>
        `Gleichzeitig auf zwei Geräten geändert: „${shortVal(c.ctx)}“ – ${c.field}: „${shortVal(c.kept)}“ gilt, „${shortVal(c.lost)}“ wurde überschrieben`
    );
  if (!TEST)
    toast(
      'Gleichzeitig geändert – unter der Glocke („Was im Haushalt passiert ist“) steht, was überschrieben wurde'
    );
}
function mergeArr(b, l, r, key, path) {
  const K = x => String(x[key]).toLowerCase(),
    bm = new Map(b.map(x => [K(x), x])),
    rm = new Map(r.map(x => [K(x), x])),
    lm = new Map(l.map(x => [K(x), x])),
    out = [],
    add = [];
  for (const x of l) {
    const k = K(x);
    if (rm.has(k)) {
      const prev = MERGE_CTX;
      MERGE_CTX = String((bm.get(k) || x).title || (bm.get(k) || x).name || '');
      out.push(merge3(bm.get(k), x, rm.get(k)));
      MERGE_CTX = prev;
    } else if (!bm.has(k) || !jeq(bm.get(k), x)) out.push(jclone(x));
  }
  for (const x of r) {
    const k = K(x);
    if (lm.has(k)) continue;
    if (!bm.has(k) || !jeq(bm.get(k), x)) add.push(jclone(x));
  }
  return path === 'shop' || path === 'notes' ? add.concat(out) : out.concat(add);
}

const SY = {
  st: 'ok',
  busy: false,
  again: false,
  defer: false,
  timer: null,
  ws: null,
  wsOk: false,
  hb: null,
  ref: 1,
  ch: '',
  tick: 0
};
const cloudOn = () => !TEST && STORE && STORE.current === 'own' && !!(S && S.cloud && S.cloud.id);
const baseKey = id => 'wirhaus-base-' + id + (NS ? '-' + NS : '');
const getBase = () => {
  try {
    return JSON.parse(localStorage.getItem(baseKey(S.cloud.id)) || 'null');
  } catch (e) {
    return null;
  }
};
// Stand beim letzten Abgleich (Basis für die Drei-Wege-Zusammenführung). Geht das Merken schief,
// wird beim nächsten Abgleich ohne Basis zusammengeführt: Es geht nichts verloren, nur Gelöschtes kann wieder auftauchen.
const setBase = (d, id) => lsSet(baseKey(id || S.cloud.id), J(d));
// Bei schwachem Netz (Zug, Aufzug) nicht ewig hängen: nach 20 Sekunden abbrechen, später neu versuchen
const RPC_TIMEOUT = 20000;
async function rpc(fn, args) {
  const ac = window.AbortController ? new AbortController() : null,
    to = ac ? setTimeout(() => ac.abort(), RPC_TIMEOUT) : 0;
  let r, t;
  try {
    r = await fetch(SB_URL + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: J(args),
      cache: 'no-store',
      keepalive: fn === 'wh_save' && J(args).length < 60000,
      signal: ac ? ac.signal : undefined
    });
    t = await r.text();
  } catch (e) {
    if (e && e.name === 'AbortError') throw new Error('Zeitüberschreitung – schwaches Netz');
    throw e;
  } finally {
    clearTimeout(to);
  }
  let j = null;
  try {
    j = t ? JSON.parse(t) : null;
  } catch (e) {
    // Antwort ohne JSON (z. B. Fehlerseite): Fehler wird direkt darunter über den HTTP-Status gemeldet
  }
  if (!r.ok) {
    const e = new Error((j && j.message) || 'Fehler ' + r.status);
    e.http = r.status;
    throw e;
  }
  return j;
}
const SYNCTXT = {
  ok: ['✓', 'Gespeichert'],
  busy: ['↻', 'Speichert …'],
  offline: ['⚠', 'Offline – wird später gespeichert'],
  error: ['⚠', 'Nicht gespeichert – neuer Versuch läuft']
};
function syncBadge() {
  const el = $('#sync-st'),
    on = cloudOn(),
    m = SYNCTXT[SY.st] || SYNCTXT.busy;
  if (el) {
    el.hidden = !on;
    el.textContent = m[0];
    el.title = m[1];
    el.setAttribute('aria-label', 'Gemeinsamer Haushalt: ' + m[1]);
    el.dataset.st = SY.st;
  }
  const p = $('#sync-pill');
  if (p) {
    p.textContent = m[1];
    p.className = 'pill ' + (SY.st === 'ok' ? 'ok' : SY.st === 'busy' ? '' : 'warn');
  }
}
function setSync(st) {
  SY.st = st;
  syncBadge();
}
function scheduleSync(ms) {
  if (!cloudOn()) return;
  clearTimeout(SY.timer);
  SY.timer = setTimeout(
    () => {
      SY.timer = null;
      syncNow();
    },
    ms == null ? 800 : ms
  );
}
function applyRemote(m) {
  if (TEST) return;
  const keep = {};
  for (const k of LOCALK) if (S[k] !== undefined) keep[k] = S[k];
  const n = Object.assign(m, keep);
  migrate(n);
  if (n.notes.length > 40) n.notes.length = 40;
  STORE.households.own = n;
  if (STORE.current === 'own') S = n;
  if (S.me && !member(S.me)) S.me = null;
  save(true);
  render();
}
const uiBusy = () => !ovl.hidden || !$('#ob').hidden;
async function syncNow() {
  if (!cloudOn()) return;
  if (SY.busy) {
    SY.again = true;
    return;
  }
  if (!navigator.onLine) {
    setSync('offline');
    return;
  }
  SY.busy = true;
  if (SY.st !== 'ok') setSync('busy');
  const c = S.cloud;
  let changed = false;
  try {
    const pp = buildPushPlan();
    if (!jeq(pp, S.pushPlan)) S.pushPlan = pp;
  } catch (e) {
    // Abgleich trotzdem fortsetzen; der alte Erinnerungsplan bleibt gültig
    softError('Erinnerungsplan: ' + e.message, true);
  }
  try {
    for (let i = 0; i < 6; i++) {
      const local = shareable(S),
        base = getBase();
      if (base && jeq(local, base)) {
        const rev = await rpc('wh_rev', { p_id: c.id, p_secret: c.secret });
        if (rev === -2) throw Object.assign(new Error('gone'), { gone: 1 });
        if (rev === c.rev) break;
      } else {
        setSync('busy');
        const r = await rpc('wh_save', { p_id: c.id, p_secret: c.secret, p_rev: c.rev, p_data: local });
        if (r === -2) throw Object.assign(new Error('gone'), { gone: 1 });
        if (r > 0) {
          c.rev = r;
          setBase(local);
          save(true);
          wsSend(r);
          break;
        }
      }
      if (uiBusy()) {
        SY.again = true;
        SY.defer = true;
        break;
      }
      const g = await rpc('wh_get', { p_id: c.id, p_secret: c.secret });
      const mine = shareable(S);
      MERGE_LOG = base ? [] : null; // ohne gemeinsamen Stand lässt sich kein echter Konflikt erkennen
      let merged;
      try {
        merged = merge3(base || {}, mine, g.data, '');
      } finally {
        conflictNote(MERGE_LOG);
        MERGE_LOG = null;
      }
      c.rev = g.rev;
      c.code = g.code;
      setBase(g.data);
      if (SY.conflicts) {
        // Konflikte in den Verlauf: der zusammengeführte Stand weicht dann sicher von beiden ab und wird hochgeladen
        for (const t of SY.conflicts)
          merged.notes = [{ id: uid(), text: t, at: nowLabel(), read: false }, ...(merged.notes || [])];
        SY.conflicts = null;
      }
      if (!jeq(merged, mine)) {
        applyRemote(merged);
        changed = true;
      } else save(true);
      if (jeq(merged, g.data)) break;
    }
    setSync('ok');
    pushRefresh();
  } catch (e) {
    if (e.gone) {
      wsClose();
      delete S.cloud;
      save(true);
      render();
      toast('Der gemeinsame Haushalt wurde nicht gefunden. Die Daten bleiben auf diesem Gerät.');
    } else {
      setSync(navigator.onLine ? 'error' : 'offline');
      SY.again = false;
      clearTimeout(SY.retry);
      SY.retry = setTimeout(() => scheduleSync(0), 15000);
    }
  } finally {
    SY.busy = false;
    if (SY.again) {
      const d = SY.defer;
      SY.again = SY.defer = false;
      scheduleSync(d ? 2500 : 300);
    }
  }
}
// Echtzeit: Supabase Realtime (Broadcast) meldet nur „es gibt Neues“ – Daten kommen immer über die geprüften Funktionen.
async function chanName() {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(S.cloud.secret + ':wirhaus'));
  return (
    'wh-' +
    [...new Uint8Array(h)]
      .slice(0, 12)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  );
}
function wsClose() {
  const ws = SY.ws;
  SY.ws = null;
  SY.wsOk = false;
  clearInterval(SY.hb);
  if (ws) {
    ws.onclose = null;
    try {
      ws.close();
    } catch (e) {
      // Live-Verbindung schon zu: der regelmäßige Abgleich übernimmt
    }
  }
}
async function wsOpen() {
  wsClose();
  if (!cloudOn() || !window.WebSocket || !window.crypto || !crypto.subtle) return;
  let ch;
  try {
    ch = await chanName();
  } catch (e) {
    return;
  }
  SY.ch = ch;
  let ws;
  try {
    ws = new WebSocket(
      SB_URL.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + SB_KEY + '&vsn=1.0.0'
    );
  } catch (e) {
    return;
  }
  SY.ws = ws;
  const send = o => {
    try {
      ws.send(J(Object.assign(o, { ref: String(SY.ref++) })));
    } catch (e) {
      // Live-Verbindung schon zu: der regelmäßige Abgleich übernimmt
    }
  };
  ws.onopen = () => {
    send({
      topic: 'realtime:' + ch,
      event: 'phx_join',
      payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } }
    });
    SY.hb = setInterval(() => send({ topic: 'phoenix', event: 'heartbeat', payload: {} }), 25000);
  };
  ws.onmessage = e => {
    let m;
    try {
      m = JSON.parse(e.data);
    } catch (x) {
      return;
    }
    if (m.event === 'phx_reply' && m.topic === 'realtime:' + ch && m.payload && m.payload.status === 'ok') {
      if (!SY.wsOk) {
        SY.wsOk = true;
        scheduleSync(0);
      }
    } else if (m.event === 'broadcast' && m.payload && m.payload.event === 'rev') {
      const r = +(m.payload.payload || {}).rev;
      if (cloudOn() && r > S.cloud.rev) scheduleSync(50);
    }
  };
  ws.onclose = () => {
    if (SY.ws !== ws) return;
    SY.ws = null;
    SY.wsOk = false;
    clearInterval(SY.hb);
    setTimeout(() => {
      if (cloudOn() && !SY.ws) wsOpen();
    }, 5000);
  };
  ws.onerror = () => {};
}
function wsSend(rev) {
  const ws = SY.ws;
  if (ws && SY.wsOk)
    try {
      ws.send(
        J({
          topic: 'realtime:' + SY.ch,
          event: 'broadcast',
          payload: { type: 'broadcast', event: 'rev', payload: { rev } },
          ref: String(SY.ref++)
        })
      );
    } catch (e) {
      // Live-Verbindung schon zu: der regelmäßige Abgleich übernimmt
    }
}
function cloudStart() {
  syncBadge();
  if (!cloudOn()) return;
  wsOpen();
  syncNow();
}
setInterval(() => {
  if (!cloudOn() || document.visibilityState !== 'visible') return;
  SY.tick++;
  if (!SY.wsOk || SY.tick % 6 === 0) syncNow();
}, 10000);
document.addEventListener('visibilitychange', () => {
  if (!cloudOn()) return;
  if (document.visibilityState === 'visible') {
    if (!SY.ws) wsOpen();
    syncNow();
  } else if (SY.timer) {
    // App wird geschlossen oder gewechselt: wartende Änderung sofort hochladen
    clearTimeout(SY.timer);
    SY.timer = null;
    syncNow();
  }
});
window.addEventListener('online', () => {
  if (cloudOn()) {
    if (!SY.ws) wsOpen();
    syncNow();
  }
});
window.addEventListener('offline', () => {
  if (cloudOn()) setSync('offline');
});

async function shareHousehold() {
  if (cloudOn()) return S.cloud;
  if (STORE.current !== 'own') throw new Error('Nur euer eigener Haushalt kann geteilt werden.');
  const data = shareable(S),
    r = await rpc('wh_create', { p_data: data });
  S.cloud = { id: r.id, secret: r.secret, code: r.code, rev: r.rev };
  setBase(data, r.id);
  log(`${mName(S.me) || 'Jemand'} hat den Haushalt geteilt`);
  save(true);
  cloudStart();
  return S.cloud;
}
async function joinHousehold(code) {
  const r = await rpc('wh_join', { p_code: code });
  wsClose();
  const h = jclone(r.data);
  migrate(h);
  h.cloud = { id: r.id, secret: r.secret, code: r.code, rev: r.rev };
  h.me = null;
  h.welcome = false;
  h.demo = false;
  setBase(r.data, r.id);
  STORE.households.own = h;
  STORE.current = 'own';
  S = h;
  obDone();
  save(true);
  cloudStart();
  return h;
}
const fmtCode = c => (c ? c.slice(0, 4) + '-' + c.slice(4) : '');
// Testmodus gut sichtbar kennzeichnen (Band oben, siehe css „Testmodus“)
if (SB_STAGING) document.documentElement.classList.add('staging');
// Im Testmodus führt auch die Einladung in den Testmodus (sonst landete die eingeladene Person auf dem echten Server)
const joinLink = () =>
  `https://private5569.github.io/WirHaus/?${SB_STAGING ? 'ns=' + NS + '&' : ''}code=${S.cloud.code}`;
const joinText = () =>
  `Komm in unser WirHaus „${S.name}“! 🏠 Dort teilen wir Aufgaben, Termine und die Einkaufsliste. Einfach antippen: ${joinLink()} – oder in WirHaus den Code ${fmtCode(S.cloud.code)} eingeben.`;
function withCloud(fn) {
  if (TEST || cloudOn() || STORE.current !== 'own') {
    fn();
    return;
  }
  toast('Haushalt wird geteilt …');
  shareHousehold().then(fn, () => {
    toast('Gerade keine Verbindung – Einladung erst mal ohne gemeinsamen Haushalt');
    fn();
  });
}
function joinSheet(code) {
  openSheet(
    'Einladungscode eingeben',
    `<form data-form="join" style="display:grid;gap:10px"><p style="margin:0">Den Code hast du per WhatsApp oder SMS bekommen.</p><label class="fld" for="join-in">Code<input id="join-in" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="z. B. 4U96-C25X" maxlength="12" value="${esc(
      code
        ? fmtCode(
            String(code)
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, '')
          )
        : ''
    )}"></label>${S.demo ? '' : `<p class="note" style="margin:0">Der bisherige Haushalt „${esc(S.name)}“ auf diesem Gerät wird durch den gemeinsamen ersetzt.</p>`}<p class="err" id="join-err"></p><div class="acts"><button type="button" class="btn sec2" data-act="close">Abbrechen</button><button class="btn" type="submit" id="join-btn">Beitreten</button></div></form>`
  );
}
function whoAmISheet() {
  openSheet(
    'Wer bist du?',
    `<p style="margin-top:0">Willkommen in „${esc(S.name)}“! Tippe auf deinen Namen.</p><div class="rows">${S.members.map(m => `<button class="row" style="width:100%;text-align:left" data-act="join-me" data-id="${esc(m.id)}">${av(m)}<span class="tmain" style="min-height:0"><span class="t">${esc(m.name)}</span><span class="m">${esc(m.role)}${m.invited ? ' · eingeladen' : ''}</span></span></button>`).join('')}</div><button class="btn sec2" data-act="join-new" style="width:100%;margin-top:12px">${ic('plus')}Ich stehe noch nicht drin</button>`
  );
}
function syncCard() {
  if (STORE.current !== 'own') return '';
  if (!cloudOn())
    return `<section class="card" id="sync-card"><h2>Gemeinsamer Haushalt</h2><p class="note" style="margin:4px 0 12px">Damit alle dasselbe sehen: Haushalt teilen und den Code an Partner und Kinder schicken. Ohne Konto, ohne E-Mail. Gespeichert wird in Frankfurt (EU).</p><div class="acts stack"><button class="btn" data-act="cloud-share">${ic('users')}Haushalt teilen</button><button class="btn sec2" data-act="join-code">Ich habe einen Code</button></div><p class="note" style="margin:10px 0 0;text-align:center"><a href="datenschutz.html" target="_blank" rel="noopener" style="display:inline-block;padding:12px 16px">Datenschutz</a></p></section>`;
  const m = SYNCTXT[SY.st] || SYNCTXT.busy;
  return `<section class="card" id="sync-card"><div class="sec"><h2>Gemeinsamer Haushalt</h2><span class="pill ${SY.st === 'ok' ? 'ok' : 'warn'}" id="sync-pill">${m[1]}</span></div><p class="note" style="margin:4px 0 10px">Alle Geräte mit diesem Code sehen dasselbe – Änderungen kommen in Sekunden an.</p>
  <div class="code-big" aria-label="Einladungscode">${esc(fmtCode(S.cloud.code))}</div>
  <div class="acts stack" style="margin-top:12px"><a class="btn wa" href="https://wa.me/?text=${encodeURIComponent(joinText())}" target="_blank" rel="noopener">${ic('mail')}Code per WhatsApp schicken</a><button class="btn sec2" data-act="copy-invite" data-txt="${esc(joinText())}">${ic('mail')}${navigator.share ? 'Anders teilen (SMS, Mail …)' : 'Einladung kopieren'}</button></div>
  <div class="acts" style="margin-top:8px"><button class="btn small sec2" data-act="cloud-sync">${ic('repeat')}Jetzt abgleichen</button><button class="btn small sec2" data-act="cloud-rotate">${ic('repeat')}Neuen Code erzeugen</button></div>
  <div class="danger-zone"><p class="grp">Vorsicht</p>
   <button class="btn small sec2" data-act="cloud-leave">Dieses Gerät trennen</button>
   <button class="btn del" data-act="cloud-delete">${ic('trash')}Online-Daten löschen</button></div>
  <p class="note" style="margin:6px 0 0;text-align:center"><a href="datenschutz.html" target="_blank" rel="noopener" style="display:inline-block;padding:12px 16px">Datenschutz</a></p></section>`;
}
KIDBLOCK.add('cloud-leave');
KIDBLOCK.add('cloud-delete');
Object.assign(A, {
  'cloud-share': el => {
    el.disabled = true;
    el.textContent = 'Wird geteilt …';
    shareHousehold().then(
      () => {
        toast('Euer Haushalt ist jetzt geteilt');
        render();
      },
      e => {
        el.disabled = false;
        toast(navigator.onLine ? 'Teilen hat nicht geklappt: ' + e.message : 'Keine Internetverbindung');
        render();
      }
    );
  },
  'join-code': () => joinSheet(''),
  'cloud-sync': () => {
    if (!navigator.onLine) {
      toast('Keine Internetverbindung');
      return;
    }
    SY.again = false;
    syncNow().then(() => toast(SY.st === 'ok' ? 'Alles abgeglichen ✓' : 'Abgleich hat nicht geklappt'));
  },
  'cloud-leave': () =>
    openSheet(
      'Dieses Gerät trennen?',
      `<p style="margin-top:0">Dieses Gerät bekommt dann keine Änderungen mehr. Die anderen behalten den gemeinsamen Haushalt. Mit dem Code ${esc(fmtCode(S.cloud.code))} kannst du jederzeit wieder beitreten.</p><div class="acts"><button class="btn sec2" data-act="close">Abbrechen</button><button class="btn danger" data-act="cloud-leave-yes">Trennen</button></div>`
    ),
  'cloud-delete': () =>
    openSheet(
      'Online-Daten löschen?',
      `<p style="margin-top:0">Der gemeinsame Haushalt „${esc(S.name)}“ wird <b>für alle</b> sofort vom Server gelöscht – auch Erinnerungen aufs Handy. Auf diesem Gerät bleiben die Daten erhalten. Die anderen Geräte behalten ihre letzte Kopie, bekommen aber keine Änderungen mehr.</p><div class="acts"><button class="btn sec2" data-act="close">Abbrechen</button><button class="btn danger" data-act="cloud-delete-yes">Löschen</button></div>`
    ),
  'cloud-delete-yes': el => {
    el.disabled = true;
    const c = S.cloud;
    pushOff().finally(() =>
      rpc('wh_delete', { p_id: c.id, p_secret: c.secret }).then(
        () => {
          wsClose();
          delete S.cloud;
          lsDel(baseKey(c.id));
          closeSheet();
          save(true);
          toast('Online-Daten gelöscht');
          render();
        },
        () => {
          el.disabled = false;
          toast('Löschen hat nicht geklappt – bitte Internet prüfen');
        }
      )
    );
  },
  'cloud-leave-yes': () => {
    wsClose();
    delete S.cloud;
    closeSheet();
    save(true);
    toast('Gerät getrennt');
    render();
  },
  'join-me': el => {
    const m = member(el.dataset.id);
    if (!m) return;
    S.me = m.id;
    if (m.invited) {
      m.invited = false;
      log(`${m.name} ist dem Haushalt beigetreten`);
    }
    closeSheet();
    toast(`Hallo ${m.name}! Ihr seid jetzt verbunden.`);
    go('start');
    save();
  },
  'join-new': () => {
    closeSheet();
    memberSheet(null);
  }
});
XFORM.join = () => {
  const v = $('#join-in').value.trim(),
    err = $('#join-err'),
    b = $('#join-btn');
  if (v.replace(/[^A-Za-z0-9]/g, '').length !== 8) {
    err.textContent = 'Der Code hat 8 Zeichen, z. B. 4U96-C25X.';
    return;
  }
  if (!navigator.onLine) {
    err.textContent = 'Keine Internetverbindung.';
    return;
  }
  b.disabled = true;
  b.textContent = 'Verbinde …';
  joinHousehold(v).then(
    () => {
      closeSheet();
      render();
      whoAmISheet();
    },
    e => {
      b.disabled = false;
      b.textContent = 'Beitreten';
      err.textContent = joinFehlerText(e && e.message);
    }
  );
};
const JOIN = (() => {
  try {
    return (new URLSearchParams(location.search).get('code') || '').trim();
  } catch (e) {
    return '';
  }
})();
