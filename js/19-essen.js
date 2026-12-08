// WirHaus · Essen nach eurer Art
// Jede Familie isst anders: vegetarisch, vegan, eiweißreich für Sportler, gesund, schnell, mit Thermomix …
// Das Profil steht in S.settings.diet = { art, ziele: [], ohne: [], tm }. Danach richten sich die Ideen im Essensplan.

const DIET_ART = [
  ['alles', 'Wir essen alles'],
  ['flexi', 'Wenig Fleisch'],
  ['pesc', 'Fisch, aber kein Fleisch'],
  ['veg', 'Vegetarisch'],
  ['vegan', 'Vegan']
];
const DIET_ZIELE = [
  ['gesund', 'Gesund & leicht', 'g'],
  ['eiweiss', 'Eiweißreich (Sport)', 'p'],
  ['schnell', 'Schnell, bis 30 Min.', 's'],
  ['kinder', 'Kinder essen mit', 'k'],
  ['guenstig', 'Günstig', 'c']
];
const DIET_OHNE = [
  ['laktose', 'Ohne Laktose', 'lf'],
  ['gluten', 'Ohne Gluten', 'gf'],
  ['nuss', 'Ohne Nüsse', 'n']
];

// Gerichte für 4 Personen: [Name, Merkmale, Zutaten (mit | getrennt)]
// Merkmale: m Fleisch · f Fisch · v vegetarisch · vg vegan · p eiweißreich · g gesund · s schnell · k Kinder · c günstig
//           tm Thermomix · lf laktosefrei · gf glutenfrei · n enthält Nüsse
const RECIPES = [
  ['Spaghetti Bolognese', 'm k c tm', '500 g Spaghetti|500 g Rinderhack|1 Zwiebel|1 Dose gehackte Tomaten|2 EL Tomatenmark|Parmesan'],
  ['Linsen-Bolognese', 'vg v g p c tm lf', '500 g Vollkornspaghetti|200 g rote Linsen|1 Zwiebel|2 Karotten|1 Dose gehackte Tomaten|2 EL Tomatenmark'],
  ['Kichererbsen-Curry mit Reis', 'vg v g s tm lf gf', '2 Dosen Kichererbsen|400 ml Kokosmilch|1 Brokkoli|2 Paprika|2 EL Currypaste|250 g Reis'],
  ['Hähnchen mit Reis und Brokkoli', 'm p g lf gf', '600 g Hähnchenbrust|250 g Reis|1 Brokkoli|1 Zitrone'],
  ['Lachs mit Ofengemüse', 'f p g lf gf', '4 Lachsfilets|800 g Kartoffeln|2 Zucchini|1 Paprika|Olivenöl'],
  ['Pfannkuchen mit Apfelmus', 'v k c s tm', '250 g Mehl|500 ml Milch|4 Eier|1 Glas Apfelmus'],
  ['Ofenkartoffeln mit Kräuterquark', 'v k c g p gf', '1,5 kg Kartoffeln|500 g Magerquark|1 Bund Schnittlauch'],
  ['Chili sin Carne', 'vg v g p c tm lf gf', '1 Dose Kidneybohnen|1 Dose schwarze Bohnen|1 Dose Mais|1 Dose gehackte Tomaten|2 Paprika|1 Zwiebel|250 g Reis'],
  ['Chili con Carne', 'm p tm lf gf', '500 g Rinderhack|1 Dose Kidneybohnen|1 Dose Mais|1 Dose gehackte Tomaten|1 Zwiebel|250 g Reis'],
  ['Gemüsesuppe', 'vg v g c tm lf gf', '4 Karotten|1 Lauch|500 g Kartoffeln|1 Knollensellerie|Gemüsebrühe'],
  ['Kartoffelsuppe mit Würstchen', 'm k c tm gf', '1 kg Kartoffeln|2 Karotten|1 Lauch|4 Wiener Würstchen|Gemüsebrühe'],
  ['Pilzrisotto', 'v tm gf', '300 g Risottoreis|400 g Champignons|1 Zwiebel|Parmesan|Gemüsebrühe'],
  ['Tofu-Gemüse-Pfanne mit Reis', 'vg v p g s lf', '400 g Tofu|1 Brokkoli|2 Paprika|Sojasoße|250 g Reis'],
  ['Quinoa-Bowl mit Hähnchen', 'm p g s lf gf', '200 g Quinoa|400 g Hähnchenbrust|1 Avocado|250 g Cherrytomaten|1 Gurke'],
  ['Thunfisch-Nudeln', 'f p s c k', '500 g Nudeln|2 Dosen Thunfisch|1 Dose gehackte Tomaten|1 Zwiebel'],
  ['Fischstäbchen mit Kartoffelpüree', 'f k s', '1 Packung Fischstäbchen|1 kg Kartoffeln|200 ml Milch|300 g Erbsen'],
  ['Gemüse-Lasagne', 'v k tm', '1 Packung Lasagneplatten|2 Zucchini|1 Aubergine|500 ml passierte Tomaten|2 Mozzarella'],
  ['Lasagne', 'm k', '1 Packung Lasagneplatten|500 g Rinderhack|500 ml passierte Tomaten|500 ml Milch|200 g geriebener Käse'],
  ['Shakshuka – Eier in Tomatensoße', 'v p g s tm lf gf', '8 Eier|2 Dosen gehackte Tomaten|2 Paprika|1 Zwiebel'],
  ['Griechischer Salat mit Feta', 'v g s gf', '1 Gurke|4 Tomaten|200 g Feta|1 Glas Oliven|1 rote Zwiebel'],
  ['Hähnchen-Wraps', 'm p k s', '8 Wraps|400 g Hähnchenbrust|1 Salat|3 Tomaten|1 Becher Joghurt'],
  ['Falafel-Wraps mit Hummus', 'vg v s k lf', '8 Wraps|1 Packung Falafel|1 Becher Hummus|1 Salat|1 Gurke|3 Tomaten'],
  ['Rührei mit Vollkornbrot', 'v p s c k', '8 Eier|1 Vollkornbrot|1 Bund Schnittlauch|3 Tomaten'],
  ['Putengeschnetzeltes mit Reis', 'm p g tm', '600 g Putenbrust|250 g Champignons|200 ml Kochsahne|250 g Reis'],
  ['Kichererbsen-Spinat-Pfanne mit Ei', 'v p g s lf gf', '2 Dosen Kichererbsen|450 g Spinat (TK)|4 Eier|2 Knoblauchzehen'],
  ['Gefüllte Paprika mit Feta', 'v g tm gf', '4 Paprika|150 g Reis|200 g Feta|500 ml passierte Tomaten'],
  ['Kaiserschmarrn', 'v k c tm', '250 g Mehl|400 ml Milch|5 Eier|1 Glas Apfelmus'],
  ['Milchreis mit Kirschen', 'v k c tm gf', '250 g Milchreis|1 l Milch|1 Glas Kirschen'],
  ['Linsen-Dal mit Reis', 'vg v g p c tm lf gf', '250 g rote Linsen|400 ml Kokosmilch|1 Dose gehackte Tomaten|1 Zwiebel|250 g Reis'],
  ['Pizza selbst belegt', 'v k', '2 Pizzateige|500 ml passierte Tomaten|2 Mozzarella|1 Paprika|1 Dose Mais'],
  ['Hühnersuppe', 'm g tm lf', '1 Suppenhuhn|3 Karotten|1 Knollensellerie|1 Lauch|200 g Suppennudeln'],
  ['Seelachs mit Kartoffeln und Spinat', 'f p g gf', '600 g Seelachs|1 kg Kartoffeln|450 g Rahmspinat'],
  ['Tomatensuppe mit Baguette', 'vg v c s tm lf', '2 Dosen gehackte Tomaten|1 Zwiebel|Gemüsebrühe|1 Baguette'],
  ['Couscous-Salat', 'vg v g s c lf', '250 g Couscous|1 Gurke|4 Tomaten|1 Bund Petersilie|1 Zitrone'],
  ['Süßkartoffeln mit Hüttenkäse', 'v p g gf', '4 Süßkartoffeln|400 g Hüttenkäse|1 Bund Frühlingszwiebeln'],
  ['Erdnuss-Nudeln mit Gemüse', 'vg v s k lf n', '400 g Mie-Nudeln|4 EL Erdnussbutter|Sojasoße|3 Karotten|2 Paprika'],
  ['Protein-Porridge mit Beeren', 'v p g s tm', '300 g Haferflocken|1 l Milch|500 g Skyr|300 g Beeren (TK)'],
  ['Rinderhack-Gemüse-Pfanne', 'm p g s lf gf', '500 g Rinderhack|2 Zucchini|2 Paprika|1 Zwiebel|250 g Reis'],
  ['Ofen-Hähnchenschenkel mit Kartoffeln', 'm p k c lf gf', '8 Hähnchenschenkel|1 kg Kartoffeln|Paprikapulver|Rosmarin'],
  ['Kartoffel-Brokkoli-Auflauf', 'v k tm gf', '1 kg Kartoffeln|1 Brokkoli|200 ml Sahne|200 g geriebener Käse'],
  ['Bunte Buddha-Bowl', 'vg v g p lf gf', '200 g Quinoa|1 Dose Kichererbsen|1 Avocado|2 Karotten|200 g Rotkohl|Tahin'],
  ['Spinat-Lachs-Nudeln', 'f p s tm', '500 g Nudeln|300 g Lachsfilet|450 g Spinat (TK)|200 ml Kochsahne'],
  ['Gemüse-Omelett', 'v p g s c lf gf', '8 Eier|2 Paprika|1 Zucchini|1 Bund Frühlingszwiebeln'],
  ['Bohnen-Eintopf', 'vg v g p c tm lf gf', '2 Dosen weiße Bohnen|4 Karotten|500 g Kartoffeln|1 Lauch|Gemüsebrühe'],
  ['Hirse-Gemüse-Pfanne', 'vg v g c lf gf', '250 g Hirse|2 Zucchini|2 Karotten|1 Paprika|Gemüsebrühe']
].map(([t, tags, z]) => ({ t, tags: new Set(tags.split(' ')), z: z.split('|') }));

const dietOf = () => S.settings.diet || null;
// Passt das Gericht zu eurer Art zu essen? (harte Regeln: Fleisch/Fisch, Unverträglichkeiten)
function dietFits(r, d) {
  if (!d) return true;
  const T = r.tags,
    veg = T.has('v') || T.has('vg');
  if (d.art === 'vegan' && !T.has('vg')) return false;
  if (d.art === 'veg' && !veg) return false;
  if (d.art === 'pesc' && !veg && !T.has('f')) return false;
  for (const [k, , tag] of DIET_OHNE) {
    if (!(d.ohne || []).includes(k)) continue;
    if (tag === 'n' ? T.has('n') : !T.has(tag)) return false;
  }
  return true;
}
// Wie gut passt es zu euren Wünschen? (weiche Regeln)
function dietScore(r, d) {
  if (!d) return 0;
  let s = 0;
  for (const [k, , tag] of DIET_ZIELE) if ((d.ziele || []).includes(k) && r.tags.has(tag)) s += 2;
  if (d.tm && r.tags.has('tm')) s += 2;
  if (d.art === 'flexi' && r.tags.has('m')) s -= 2;
  return s;
}
let IDEAOFF = 0;
// Ideen für euch: passend, am besten bewertet zuerst, jede Woche etwas anders gemischt.
function dietIdeas(n, skip) {
  const d = dietOf(),
    wk = Math.floor(Date.now() / 6048e5),
    mix = r => {
      let h = wk * 31 + IDEAOFF * 7;
      for (const c of r.t) h = (h * 33 + c.charCodeAt(0)) % 1000003;
      return h % 97;
    };
  const skipSet = new Set((skip || []).map(x => x.toLowerCase()));
  const L = RECIPES.filter(r => dietFits(r, d) && !skipSet.has(r.t.toLowerCase())).sort(
    (a, b) => dietScore(b, d) - dietScore(a, d) || mix(a) - mix(b)
  );
  if (!L.length) return [];
  const off = (IDEAOFF * n) % L.length;
  return L.slice(off).concat(L.slice(0, off)).slice(0, n);
}
const recipe = t => RECIPES.find(r => r.t === t);
const dietSummary = d =>
  d
    ? [
        (DIET_ART.find(a => a[0] === d.art) || DIET_ART[0])[1],
        ...DIET_ZIELE.filter(z => (d.ziele || []).includes(z[0])).map(z => z[1]),
        ...DIET_OHNE.filter(z => (d.ohne || []).includes(z[0])).map(z => z[1]),
        d.tm ? 'Thermomix' : ''
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

function dietCard() {
  const d = dietOf();
  return `<button class="hint" data-act="diet">${ic('food')}<span>${d ? `<b>Eure Küche:</b> ${esc(dietSummary(d))}` : '<b>Wie esst ihr?</b> Vegetarisch, vegan, eiweißreich, mit Thermomix … – dann passen die Ideen zu euch'}</span>${ic('right')}</button>`;
}

function dietSheet() {
  const d = dietOf() || { art: 'alles', ziele: [], ohne: [], tm: false };
  const chip = (g, k, l, on) =>
    `<button type="button" class="chip" data-act="diet-set" data-g="${g}" data-v="${k}" aria-pressed="${on}">${esc(l)}</button>`;
  openSheet(
    'Wie esst ihr?',
    `<p style="margin-top:0">Danach richten sich die Ideen im Essensplan. Gilt für den ganzen Haushalt.</p>
  <p class="grp">So esst ihr</p><div class="chips">${DIET_ART.map(([k, l]) => chip('art', k, l, d.art === k)).join('')}</div>
  <p class="grp">Das ist euch wichtig</p><div class="chips">${DIET_ZIELE.map(([k, l]) => chip('ziele', k, l, (d.ziele || []).includes(k))).join('')}</div>
  <p class="grp">Unverträglichkeiten</p><div class="chips">${DIET_OHNE.map(([k, l]) => chip('ohne', k, l, (d.ohne || []).includes(k))).join('')}</div>
  <p class="grp">In der Küche</p><div class="chips">${chip('tm', 'tm', '🥣 Wir haben einen Thermomix', !!d.tm)}</div>
  <p class="note">${RECIPES.filter(r => dietFits(r, dietOf())).length} Gerichte passen zu euch. Eigene Gerichte merkt sich WirHaus automatisch, sobald ihr sie eintragt.</p>
  <div class="acts"><button class="btn" data-act="close">Fertig</button></div>`
  );
}

Object.assign(A, {
  diet: () => dietSheet(),
  'diet-set': el => {
    const d = Object.assign({ art: 'alles', ziele: [], ohne: [], tm: false }, dietOf() || {}),
      g = el.dataset.g,
      v = el.dataset.v;
    if (g === 'art') d.art = v;
    else if (g === 'tm') d.tm = !d.tm;
    else {
      const s = new Set(d[g] || []);
      s.has(v) ? s.delete(v) : s.add(v);
      d[g] = [...s];
    }
    S.settings.diet = d;
    IDEAOFF = 0;
    save();
    render();
    const top = sheet.scrollTop;
    dietSheet();
    sheet.scrollTop = top;
  },
  // Idee im Gericht-Fenster übernehmen: Name + Zutaten
  'meal-idea': el => {
    const r = recipe(el.dataset.t);
    if (!r) return;
    $('#meal-title').value = r.t;
    $('#meal-ingr').value = r.z.join('\n');
  },
  'meal-more-ideas': () => {
    IDEAOFF++;
    const box = $('#meal-ideas');
    if (box) box.innerHTML = ideaChips();
  },
  // Leere Tage der angezeigten Woche mit passenden Ideen füllen (nicht auf die Einkaufsliste)
  'meal-fill': () => {
    const s = addDays(TODAY(), MEALW * 7),
      days = [...Array(7)].map((_, i) => addDays(s, i)).filter(d => !mealOn(d));
    const ideas = dietIdeas(days.length, S.meals.filter(m => m.date >= s).map(m => m.title));
    days.forEach((d, i) => {
      const r = ideas[i];
      if (r) S.meals.push({ id: uid(), date: d, title: r.t, ingr: r.z.slice() });
    });
    commit();
    toast(
      ideas.length
        ? `${Math.min(ideas.length, days.length)} Ideen eingetragen – antippen zum Ändern`
        : 'Keine passenden Ideen gefunden'
    );
  }
});

const ideaChips = () => {
  const d = dietOf();
  return (
    dietIdeas(6)
      .map(
        r =>
          `<button type="button" class="chip" data-act="meal-idea" data-t="${esc(r.t)}">${d && d.tm && r.tags.has('tm') ? '🥣 ' : ''}${esc(r.t)}</button>`
      )
      .join('') +
    `<button type="button" class="chip" data-act="meal-more-ideas">${ic('repeat')}Andere</button>`
  );
};
