// WirHaus · Mehrere Einkaufslisten
// Neben der normalen Einkaufsliste kann man weitere Listen anlegen, z. B. „Drogerie“, „Baumarkt“ oder „Party“.
// Oben auf der Einkauf-Seite wählt man die Liste. Was man dort einträgt, landet auf dieser Liste.
//
// So ist es gespeichert (alte Daten bleiben gültig):
//   • S.shopLists = [{ id, name }]  – nur die zusätzlichen Listen; gibt es erst, wenn man eine anlegt
//   • Artikel haben optional „list“ (id der Liste). Ohne „list“ = normale Einkaufsliste.
//   • Wird eine Liste gelöscht, wandern ihre Artikel auf die normale Liste – es geht nichts verloren.
// Zutaten aus dem Essensplan landen immer auf der normalen Liste.
//
// Inhalt dieser Datei
//   1. Listen lesen
//   2. Gewählte Liste
//   3. Neue Artikel auf die gewählte Liste
//   4. Listen-Leiste über der Einkaufsliste
//   5. Liste anlegen, umbenennen, löschen
//   6. Feld „Liste“ im Fenster „Artikel bearbeiten“
//   7. Aktionen
//   8. Übersetzungen

// ============================================================
// 1. Listen lesen
// ============================================================
const SHOP_MAIN_NAME = 'Einkauf';
const SHOP_LISTS_MAX = 12;

// Nur gültige Einträge (falls Daten von Hand oder alt sind)
const shopLists = () =>
  Array.isArray(S.shopLists)
    ? S.shopLists.filter(l => l && typeof l.id === 'string' && typeof l.name === 'string')
    : [];
// Zu welcher Liste gehört ein Artikel? ('' = normale Liste, auch wenn seine Liste gelöscht wurde)
const listOf = x => (x.list && shopLists().some(l => l.id === x.list) ? x.list : '');
const listName = id =>
  id ? (shopLists().find(l => l.id === id) || {}).name || SHOP_MAIN_NAME : SHOP_MAIN_NAME;

// ============================================================
// 2. Gewählte Liste (pro Gerät gemerkt)
// ============================================================
const SHOPLIST_KEY = 'wirhaus-einkaufsliste' + (NS ? '-' + NS : '');
let SHOPLIST = lsGet(SHOPLIST_KEY) || '';
// Falls die gemerkte Liste inzwischen gelöscht ist: zurück zur normalen Liste
const shopListCur = () => (SHOPLIST && shopLists().some(l => l.id === SHOPLIST) ? SHOPLIST : '');
function shopListSet(id) {
  SHOPLIST = id || '';
  if (!TEST) lsSet(SHOPLIST_KEY, SHOPLIST);
}
// Artikel der gewählten Liste
const inCurList = x => listOf(x) === shopListCur();

// ============================================================
// 3. Neue Artikel auf die gewählte Liste
// ============================================================
// addShop (04-logik.js) wird umhüllt: Wer gerade auf der Einkaufsliste ist, trägt in die gewählte Liste ein.
const shopTarget = () => (ROUTE === 'einkauf' && SHOPTAB === 'liste' ? shopListCur() : '');
const addShopBase = addShop;
addShop = function (title, qty, cat) {
  const it = addShopBase(title, qty, cat),
    target = shopTarget();
  if (target) it.list = target;
  return it;
};

// ============================================================
// 4. Listen-Leiste
// ============================================================
// Zeigt alle Listen mit Anzahl offener Artikel. Ohne zusätzliche Listen nur ein kleiner „+ Liste“-Knopf.
function shopListBar() {
  const cur = shopListCur(),
    count = id => S.shop.filter(x => !x.done && listOf(x) === id).length;
  const chip = (id, name) =>
    `<button class="chip lchip" data-act="shoplist-pick" data-id="${esc(id)}" aria-pressed="${cur === id}">${esc(name)}<small>${count(id)}</small></button>`;
  const lists = shopLists();
  return `<div class="chips sx shoplists" aria-label="Einkaufslisten">${lists.length ? chip('', SHOP_MAIN_NAME) + lists.map(l => chip(l.id, l.name)).join('') : ''}${!isKid() ? `<button class="chip ladd" data-act="shoplist-new">${ic('plus')}${lists.length ? 'Liste' : 'Weitere Liste'}</button>` : ''}${cur && !isKid() ? `<button class="chip ladd" data-act="shoplist-edit" aria-label="Liste „${esc(listName(cur))}“ bearbeiten">${ic('more')}</button>` : ''}</div>`;
}

// ============================================================
// 5. Liste anlegen, umbenennen, löschen
// ============================================================
function shopListForm(l) {
  openSheet(
    l ? 'Liste bearbeiten' : 'Neue Einkaufsliste',
    `<form data-form="shoplist" data-id="${esc(l ? l.id : '')}" style="display:grid;gap:10px"><label class="fld" for="sl-name">Name der Liste<input id="sl-name" maxlength="30" required value="${esc(l ? l.name : '')}" placeholder="z. B. Drogerie, Baumarkt, Party"></label><p class="err" id="sl-err" role="alert"></p><div class="acts"><button type="button" class="btn sec2" data-act="close">Abbrechen</button><button class="btn" type="submit">Speichern</button></div>${l ? `<button type="button" class="btn del" data-act="shoplist-del">${ic('trash')}Liste löschen</button><p class="note">Beim Löschen wandern die Artikel auf die Liste „${SHOP_MAIN_NAME}“.</p>` : ''}</form>`
  );
}
// Speichern (Formular „shoplist“)
XFORM.shoplist = f => {
  const name = $('#sl-name').value.trim().slice(0, 30),
    id = f.dataset.id,
    lists = shopLists(),
    err = $('#sl-err');
  if (!name) return (err.textContent = 'Bitte einen Namen eingeben.');
  const clash = [SHOP_MAIN_NAME, ...lists.filter(l => l.id !== id).map(l => l.name)].some(
    n => n.toLowerCase() === name.toLowerCase()
  );
  if (clash) return (err.textContent = 'Diese Liste gibt es schon.');
  if (id) {
    const l = lists.find(x => x.id === id);
    if (l) l.name = name;
    toast('Gespeichert');
  } else {
    if (lists.length >= SHOP_LISTS_MAX)
      return (err.textContent = `Mehr als ${SHOP_LISTS_MAX} Listen gehen nicht.`);
    const l = { id: uid(), name };
    S.shopLists = [...lists, l];
    shopListSet(l.id);
    log(`${mName(S.me) || 'Jemand'} hat die Einkaufsliste „${name}“ angelegt`);
    toast(`Liste „${name}“ angelegt`);
  }
  closeSheet();
  commit();
};
// Löschen: Artikel bleiben erhalten und kommen auf die normale Liste
function shopListDelete(id) {
  const l = shopLists().find(x => x.id === id);
  if (!l) return;
  let moved = 0;
  for (const x of S.shop)
    if (x.list === id) {
      delete x.list;
      moved++;
    }
  S.shopLists = shopLists().filter(x => x.id !== id);
  shopListSet('');
  toast(moved ? `Liste gelöscht · ${moved} Artikel jetzt auf „${SHOP_MAIN_NAME}“` : 'Liste gelöscht');
}

// ============================================================
// 6. Feld „Liste“ im Fenster „Artikel bearbeiten“
// ============================================================
// SF (08-anzeige-dialoge.js) bekommt das Feld nur, wenn es zusätzliche Listen gibt.
const SF_BASE = SF.length;
const editShopBase = A['edit-shop'];
A['edit-shop'] = el => {
  SF.length = SF_BASE;
  const lists = shopLists();
  if (lists.length)
    SF.push(F('list', 'Liste', 'select', 0, [['', SHOP_MAIN_NAME], ...lists.map(l => [l.id, l.name])]));
  editShopBase(el);
  qtyStepper();
};

// ------------------------------------------------------------
// 6b. Menge mit − / + ändern (statt umtippen)
// ------------------------------------------------------------
// „2“ → „3“, „2 × 1 l“ → „3 × 1 l“, „500 g“ → „600 g“ (g und ml in 100er-Schritten), leer → „2“.
function qtyStep(q, dir) {
  q = String(q || '').trim();
  const m = q.match(/^(\d+(?:[.,]\d+)?)(.*)$/);
  if (!m) return dir > 0 ? (q ? '2 × ' + q : '2') : q;
  const n = parseFloat(m[1].replace(',', '.')),
    rest = m[2],
    big = /^\s*(g|ml)\b/i.test(rest) && n >= 100,
    step = big ? 100 : 1,
    next = Math.max(big ? 100 : 1, Math.round((n + dir * step) * 100) / 100);
  return String(next).replace('.', ',') + rest;
}
function qtyStepper() {
  const inp = sheet.querySelector('form [name="qty"]');
  if (!inp || inp.parentNode.querySelector('.qty-step')) return;
  inp.insertAdjacentHTML(
    'afterend',
    `<span class="qty-step"><button type="button" class="ib" data-act="qty-step" data-n="-1" aria-label="Weniger">−</button><button type="button" class="ib" data-act="qty-step" data-n="1" aria-label="Mehr">+</button></span>`
  );
  inp.parentNode.classList.add('has-step');
}
A['qty-step'] = el => {
  const inp = sheet.querySelector('form [name="qty"]');
  if (!inp) return;
  inp.value = qtyStep(inp.value, +el.dataset.n);
  if (typeof tick === 'function') tick();
};

// ============================================================
// 7. Aktionen
// ============================================================
Object.assign(A, {
  'shoplist-pick': el => {
    shopListSet(el.dataset.id);
    render();
  },
  'shoplist-new': () => shopListForm(null),
  'shoplist-edit': () => {
    const l = shopLists().find(x => x.id === shopListCur());
    if (l) shopListForm(l);
  },
  'shoplist-del': () => {
    shopListDelete($('form[data-form="shoplist"]').dataset.id);
    closeSheet();
    commit();
  },
  // „Aus der Liste entfernen“ (Im Wagen) – nur die gewählte Liste
  'clear-shop': () => {
    closeSheet();
    const d = S.shop.filter(x => x.done && inCurList(x));
    if (!d.length) {
      toast('Nichts im Wagen');
      return;
    }
    S.shop = S.shop.filter(x => !d.includes(x));
    UNDO = { restoreShop: d };
    toast(`${d.length} Artikel entfernt`, true);
    commit();
  }
});
KIDBLOCK.add('shoplist-new');
KIDBLOCK.add('shoplist-edit');
KIDBLOCK.add('shoplist-del');

// ============================================================
// 8. Übersetzungen
// ============================================================
[
  ['Weitere Liste', 'Another list', 'Başka liste'],
  ['Liste', 'List', 'Liste'],
  ['Neue Einkaufsliste', 'New shopping list', 'Yeni alışveriş listesi'],
  ['Liste bearbeiten', 'Edit list', 'Listeyi düzenle'],
  ['Name der Liste', 'List name', 'Liste adı'],
  ['Liste löschen', 'Delete list', 'Listeyi sil'],
  ['Liste gelöscht', 'List deleted', 'Liste silindi'],
  ['Diese Liste gibt es schon.', 'This list already exists.', 'Bu liste zaten var.'],
  ['Bitte einen Namen eingeben.', 'Please enter a name.', 'Lütfen bir ad girin.']
].forEach(([de, en, trk]) => {
  I18N.en[de] = en;
  I18N.tr[de] = trk;
});
I18P.en.push(
  [/^Liste „(.+)“ angelegt$/, 'List “$1” created'],
  [
    /^Beim Löschen wandern die Artikel auf die Liste „(.+)“\.$/,
    'When deleted, the items move to the list “$1”.'
  ]
);

// Übersetzungen der Prüfungs-Runde (Phase 4/5)
[
  ['Weniger', 'Less', 'Daha az'],
  ['Mehr', 'More', 'Daha fazla']
].forEach(([de, en, trk]) => {
  I18N.en[de] = en;
  I18N.tr[de] = trk;
});
I18P.en.push(
  [/^Ältere zeigen \((\d+) von (\d+)\)$/, 'Show older ($1 of $2)'],
  [/^Seit (.+?) (?:haben|hat) (.+) (\d+) (Aufgaben?) erledigt(.*)\.$/, 'Since $1, $2 completed $3 tasks$5.']
);
