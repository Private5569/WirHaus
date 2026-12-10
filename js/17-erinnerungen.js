// WirHaus · Erinnerungen aufs Handy
// Plan für die Mitteilungen um 7 und 19 Uhr, Ein- und Ausschalten.

// Die App berechnet, woran erinnert werden soll (inkl. Feiertagsverschiebung), und legt es als pushPlan in den
// gemeinsamen Haushalt. Der Server verschickt um 7 Uhr (Aufgaben pro Person) und 19 Uhr (was morgen ansteht).
const VAPID_PUB = 'BC25Lz1Inf-PfxuqXjYu75jfE8iQj5B2giXXQqawpQgM_fdeY2vOOCD-_iFcp4Be9bOr_1zDwHovFzd1E8GjpiM';
const PUSHK = 'wirhaus-push' + (NS ? '-' + NS : '');
// Datenschutz: Server-Funktion immer in Frankfurt ausführen (sonst wählt Supabase die Region, die dem Aufrufer am
// nächsten ist – z. B. London). Als Adress-Parameter, weil eine eigene Kopfzeile im Browser an CORS scheitert.
const FUNCTION_REGION = 'eu-central-1';
function buildPushPlan() {
  const t = TODAY(),
    st = S.settings,
    out = [],
    N = 21,
    mem = active();
  if (st.remTasks)
    for (let i = 0; i <= N; i++) {
      const d = addDays(t, i);
      for (const m of mem) {
        if (isAway(m, d)) continue;
        const ts = S.tasks.filter(
          x => !x.done && x.who === m.id && x.remind !== false && x.due && x.due <= d
        );
        if (!ts.length) continue;
        const td = ts.filter(x => x.due === d),
          od = ts.length - td.length;
        out.push({
          d,
          s: 'm',
          m: m.id,
          x:
            (td.length
              ? `Heute für ${m.name}: ` +
                td
                  .slice(0, 4)
                  .map(x => x.title)
                  .join(', ') +
                (td.length > 4 ? ' …' : '')
              : `${m.name}: `) +
            (od
              ? (td.length ? ' · ' : '') + od + (od > 1 ? ' Aufgaben sind' : ' Aufgabe ist') + ' noch offen'
              : '')
        });
      }
    }
  for (const o of occurrences(addDays(t, 1), addDays(t, N + 1))) {
    const e = o.ev,
      d = addDays(o.date, -1);
    if (e.type === 'feiertag') continue;
    if (e.auto) {
      if (e.type === 'geburtstag' && st.remBirthdays) {
        const bm = member((e.members || [])[0]),
          age = (e.title.match(/\((\d+)\)/) || [])[1];
        if (bm)
          out.push({
            d,
            s: 'e',
            n: bm.id,
            x: `Morgen hat ${bm.name} Geburtstag 🎂${age ? ' – wird ' + age : ''}`
          });
      }
      continue;
    }
    if (!st.remEvents || e.remind === false) continue;
    const x =
      e.type === 'muell'
        ? 'Morgen kommt die Müllabfuhr' +
          (/^m[üu]llabfuhr$/i.test(e.title.trim()) ? '' : ': ' + e.title) +
          (o.moved ? ' (wegen Feiertag verschoben)' : '') +
          ' – heute Abend rausstellen'
        : 'Morgen: ' + e.title + (e.time ? ' um ' + e.time : '');
    const ms = (e.members || []).filter(id => member(id));
    if (ms.length && e.type !== 'muell') for (const id of ms) out.push({ d, s: 'e', m: id, x });
    else out.push({ d, s: 'e', x });
  }
  return out.slice(0, 400);
}
const pushInfo = () => {
  try {
    return JSON.parse(localStorage.getItem(PUSHK) || 'null');
  } catch (e) {
    return null;
  }
};
const pushCan = () =>
  IS_ONLINE_SITE && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const b64u = s => {
  const b = atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, c => c.charCodeAt(0));
};
async function pushOn() {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error(perm === 'denied' ? 'blockiert' : 'nicht erlaubt');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub)
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) });
  const j = sub.toJSON(),
    ok = await rpc('wh_push_sub', {
      p_id: S.cloud.id,
      p_secret: S.cloud.secret,
      p_endpoint: j.endpoint,
      p_p256dh: j.keys.p256dh,
      p_auth: j.keys.auth,
      p_member: S.me || ''
    });
  if (!ok) throw new Error('kein Zugriff');
  localStorage.setItem(PUSHK, J({ ep: j.endpoint, k: j.keys, m: S.me || '', h: S.cloud.id }));
  scheduleSync(0);
}
async function pushOff() {
  const p = pushInfo();
  if (!p) return;
  try {
    const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, r) => setTimeout(r, 2500))
      ]),
      sub = await reg.pushManager.getSubscription();
    if (sub) await sub.unsubscribe();
  } catch (e) {
    // Handy ohne Push oder Service Worker antwortet nicht: trotzdem beim Server abmelden
  }
  try {
    await rpc('wh_push_unsub', { p_endpoint: p.ep });
  } catch (e) {
    softError('Erinnerungen abmelden: ' + e.message, true); // z. B. offline; der Eintrag bleibt dann auf dem Server stehen
  }
  lsDel(PUSHK);
}
async function pushRefresh() {
  const p = pushInfo();
  if (!p || !cloudOn() || (p.m === (S.me || '') && p.h === S.cloud.id)) return;
  try {
    if (
      await rpc('wh_push_sub', {
        p_id: S.cloud.id,
        p_secret: S.cloud.secret,
        p_endpoint: p.ep,
        p_p256dh: p.k.p256dh,
        p_auth: p.k.auth,
        p_member: S.me || ''
      })
    ) {
      p.m = S.me || '';
      p.h = S.cloud.id;
      lsSet(PUSHK, J(p));
    }
  } catch (e) {
    softError('Erinnerungen aktualisieren: ' + e.message, true); // nächster Versuch beim nächsten Abgleich
  }
}
async function pushTest() {
  const p = pushInfo();
  const r = await fetch(SB_URL + '/functions/v1/send-reminders?forceFunctionRegion=' + FUNCTION_REGION, {
    method: 'POST',
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
    body: J({ mode: 'test', id: S.cloud.id, secret: S.cloud.secret, endpoint: p.ep })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.result !== 'ok') throw new Error(j.error || j.result || 'Fehler ' + r.status);
}
function pushBlock() {
  const p = pushInfo(),
    note = t => `<p class="note" style="margin:0">${t}</p>`;
  let inner;
  if (SB_STAGING)
    inner = note('Im Testmodus gibt es keine Mitteilungen aufs Handy (der Testserver verschickt keine).');
  else if (!IS_ONLINE_SITE)
    inner = note('Mitteilungen aufs Handy gibt es in der Online-App: private5569.github.io/WirHaus');
  else if (!pushCan())
    inner = note(
      isIOS() && !IS_STANDALONE()
        ? 'Auf dem iPhone: WirHaus zuerst über Teilen → „Zum Home-Bildschirm“ holen, dann von dort öffnen und hier einschalten.'
        : 'Dieser Browser kann leider keine Mitteilungen anzeigen.'
    );
  else if (!cloudOn())
    inner = note('Zuerst oben den Haushalt teilen – dann können Erinnerungen aufs Handy kommen.');
  else if (Notification.permission === 'denied')
    inner = note(
      'Mitteilungen sind für WirHaus blockiert. Bitte in den Einstellungen des Handys bzw. Browsers erlauben.'
    );
  else if (p && Notification.permission === 'granted')
    inner = `<p style="margin:0 0 10px;font-weight:600">✓ Eingeschaltet: morgens um 7 Uhr ${S.me ? 'deine' : 'eure'} Aufgaben, abends um 19 Uhr, was morgen ansteht – zum Beispiel die Müllabfuhr.</p><div class="acts"><button class="btn small sec2" data-act="push-test">Test senden</button><button class="btn small sec2" data-act="push-off">Ausschalten</button></div>`;
  else
    inner = `<p class="note" style="margin:0 0 10px">Morgens um 7 Uhr ${S.me ? 'deine' : 'eure'} Aufgaben, abends um 19 Uhr, was morgen ansteht – auch wenn WirHaus geschlossen ist.</p><button class="btn" data-act="push-on" style="width:100%">${ic('bell')}Erinnerungen aufs Handy</button>`;
  return `<div id="push-block" style="margin:8px 0 6px;padding-bottom:14px;border-bottom:1px solid var(--border)">${inner}</div>`;
}
Object.assign(A, {
  'push-on': el => {
    el.disabled = true;
    el.textContent = 'Wird eingeschaltet …';
    pushOn().then(
      () => {
        toast('Erinnerungen sind eingeschaltet ✓');
        render();
      },
      e => {
        toast(
          e.message === 'blockiert'
            ? 'Mitteilungen sind blockiert – bitte in den Einstellungen erlauben'
            : e.message === 'nicht erlaubt'
              ? 'Ohne Erlaubnis geht es leider nicht'
              : 'Hat nicht geklappt: ' + e.message
        );
        render();
      }
    );
  },
  'push-off': el => {
    el.disabled = true;
    pushOff().then(() => {
      toast('Erinnerungen ausgeschaltet');
      render();
    });
  },
  'push-test': el => {
    el.disabled = true;
    el.textContent = 'Wird gesendet …';
    pushTest().then(
      () => {
        toast('Test gesendet – gleich kommt eine Mitteilung');
        render();
      },
      e => {
        toast(
          /no subscription|gone/.test(e.message)
            ? 'Bitte Erinnerungen aus- und wieder einschalten'
            : 'Test hat nicht geklappt: ' + e.message
        );
        render();
      }
    );
  }
});
