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

// Küchen aus aller Welt: [Kürzel, Name]. Das Kürzel steht bei jedem Gericht in den Merkmalen.
const KUECHEN = [
  ['de', 'Deutsch'],
  ['it', 'Italienisch'],
  ['tr', 'Türkisch'],
  ['gr', 'Griechisch'],
  ['bg', 'Bulgarisch'],
  ['ge', 'Georgisch'],
  ['in', 'Indisch'],
  ['or', 'Orientalisch'],
  ['as', 'Asiatisch'],
  ['mx', 'Mexikanisch'],
  ['es', 'Spanisch'],
  ['oe', 'Osteuropäisch']
];

// Gerichte für 4 Personen: [Name, Merkmale, Zutaten (mit | getrennt)]
// Merkmale: m Fleisch · f Fisch · v vegetarisch · vg vegan · p eiweißreich · g gesund · s schnell · k Kinder · c günstig
//           tm Thermomix · lf laktosefrei · gf glutenfrei · n enthält Nüsse · dazu genau eine Küche aus KUECHEN (de, it, tr …)
const RECIPES = [
  // Deutsch
  ['Pfannkuchen mit Apfelmus', 'v k c s tm de', '250 g Mehl|500 ml Milch|4 Eier|1 Glas Apfelmus'],
  [
    'Ofenkartoffeln mit Kräuterquark',
    'v k c g p gf de',
    '1,5 kg Kartoffeln|500 g Magerquark|1 Bund Schnittlauch'
  ],
  [
    'Gemüsesuppe',
    'vg v g c tm lf gf de',
    '4 Karotten|1 Lauch|500 g Kartoffeln|1 Knollensellerie|Gemüsebrühe'
  ],
  [
    'Kartoffelsuppe mit Würstchen',
    'm k c tm gf de',
    '1 kg Kartoffeln|2 Karotten|1 Lauch|4 Wiener Würstchen|Gemüsebrühe'
  ],
  [
    'Fischstäbchen mit Kartoffelpüree',
    'f k s de',
    '1 Packung Fischstäbchen|1 kg Kartoffeln|200 ml Milch|300 g Erbsen'
  ],
  ['Rührei mit Vollkornbrot', 'v p s c k de', '8 Eier|1 Vollkornbrot|1 Bund Schnittlauch|3 Tomaten'],
  [
    'Putengeschnetzeltes mit Reis',
    'm p g tm de',
    '600 g Putenbrust|250 g Champignons|200 ml Kochsahne|250 g Reis'
  ],
  ['Kaiserschmarrn', 'v k c tm de', '250 g Mehl|400 ml Milch|5 Eier|1 Glas Apfelmus'],
  ['Milchreis mit Kirschen', 'v k c tm gf de', '250 g Milchreis|1 l Milch|1 Glas Kirschen'],
  ['Hühnersuppe', 'm g tm lf de', '1 Suppenhuhn|3 Karotten|1 Knollensellerie|1 Lauch|200 g Suppennudeln'],
  ['Seelachs mit Kartoffeln und Spinat', 'f p g gf de', '600 g Seelachs|1 kg Kartoffeln|450 g Rahmspinat'],
  [
    'Süßkartoffeln mit Hüttenkäse',
    'v p g gf de',
    '4 Süßkartoffeln|400 g Hüttenkäse|1 Bund Frühlingszwiebeln'
  ],
  [
    'Protein-Porridge mit Beeren',
    'v p g s tm de',
    '300 g Haferflocken|1 l Milch|500 g Skyr|300 g Beeren (TK)'
  ],
  [
    'Rinderhack-Gemüse-Pfanne',
    'm p g s lf gf de',
    '500 g Rinderhack|2 Zucchini|2 Paprika|1 Zwiebel|250 g Reis'
  ],
  [
    'Ofen-Hähnchenschenkel mit Kartoffeln',
    'm p k c lf gf de',
    '8 Hähnchenschenkel|1 kg Kartoffeln|Paprikapulver|Rosmarin'
  ],
  [
    'Kartoffel-Brokkoli-Auflauf',
    'v k tm gf de',
    '1 kg Kartoffeln|1 Brokkoli|200 ml Sahne|200 g geriebener Käse'
  ],
  ['Gemüse-Omelett', 'v p g s c lf gf de', '8 Eier|2 Paprika|1 Zucchini|1 Bund Frühlingszwiebeln'],
  [
    'Bohnen-Eintopf',
    'vg v g p c tm lf gf de',
    '2 Dosen weiße Bohnen|4 Karotten|500 g Kartoffeln|1 Lauch|Gemüsebrühe'
  ],
  ['Hirse-Gemüse-Pfanne', 'vg v g c lf gf de', '250 g Hirse|2 Zucchini|2 Karotten|1 Paprika|Gemüsebrühe'],
  ['Hähnchen mit Reis und Brokkoli', 'm p g lf gf de', '600 g Hähnchenbrust|250 g Reis|1 Brokkoli|1 Zitrone'],
  ['Lachs mit Ofengemüse', 'f p g lf gf de', '4 Lachsfilets|800 g Kartoffeln|2 Zucchini|1 Paprika|Olivenöl'],
  [
    'Käsespätzle mit Röstzwiebeln',
    'v k de',
    '800 g Spätzle (Kühlregal)|300 g Bergkäse|3 Zwiebeln|1 Bund Schnittlauch'
  ],
  [
    'Linseneintopf',
    'vg v g p c tm lf de',
    '300 g Tellerlinsen|500 g Kartoffeln|2 Karotten|1 Lauch|2 EL Essig|Gemüsebrühe'
  ],
  // Italienisch
  [
    'Spaghetti Bolognese',
    'm k c tm it',
    '500 g Spaghetti|500 g Rinderhack|1 Zwiebel|1 Dose gehackte Tomaten|2 EL Tomatenmark|Parmesan'
  ],
  [
    'Linsen-Bolognese',
    'vg v g p c tm lf it',
    '500 g Vollkornspaghetti|200 g rote Linsen|1 Zwiebel|2 Karotten|1 Dose gehackte Tomaten|2 EL Tomatenmark'
  ],
  ['Pilzrisotto', 'v tm gf it', '300 g Risottoreis|400 g Champignons|1 Zwiebel|Parmesan|Gemüsebrühe'],
  ['Thunfisch-Nudeln', 'f p s c k it', '500 g Nudeln|2 Dosen Thunfisch|1 Dose gehackte Tomaten|1 Zwiebel'],
  [
    'Gemüse-Lasagne',
    'v k tm it',
    '1 Packung Lasagneplatten|2 Zucchini|1 Aubergine|500 ml passierte Tomaten|2 Mozzarella'
  ],
  [
    'Lasagne',
    'm k it',
    '1 Packung Lasagneplatten|500 g Rinderhack|500 ml passierte Tomaten|500 ml Milch|200 g geriebener Käse'
  ],
  [
    'Pizza selbst belegt',
    'v k it',
    '2 Pizzateige|500 ml passierte Tomaten|2 Mozzarella|1 Paprika|1 Dose Mais'
  ],
  [
    'Tomatensuppe mit Baguette',
    'vg v c s tm lf it',
    '2 Dosen gehackte Tomaten|1 Zwiebel|Gemüsebrühe|1 Baguette'
  ],
  ['Spinat-Lachs-Nudeln', 'f p s tm it', '500 g Nudeln|300 g Lachsfilet|450 g Spinat (TK)|200 ml Kochsahne'],
  [
    'Minestrone',
    'vg v g c tm lf it',
    '2 Karotten|2 Zucchini|1 Dose weiße Bohnen|1 Dose gehackte Tomaten|150 g kleine Nudeln|Gemüsebrühe'
  ],
  [
    'Penne Arrabbiata',
    'vg v s c tm lf it',
    '500 g Penne|1 Dose gehackte Tomaten|2 Knoblauchzehen|1 Chilischote|Olivenöl'
  ],
  // Türkisch
  [
    'Mercimek Çorbası – rote Linsensuppe',
    'vg v g c tm lf gf tr',
    '300 g rote Linsen|1 Zwiebel|1 Karotte|1 Kartoffel|2 EL Tomatenmark|1 TL Kreuzkümmel|1 Zitrone|Gemüsebrühe'
  ],
  [
    'Ezogelin Çorbası – Linsen-Bulgur-Suppe',
    'vg v g c tm lf tr',
    '200 g rote Linsen|50 g Bulgur|50 g Reis|1 Zwiebel|2 EL Tomatenmark|1 EL getrocknete Minze|Gemüsebrühe'
  ],
  [
    'Kuru Fasulye – weiße Bohnen mit Reis',
    'vg v g p c tm lf gf tr',
    '2 Dosen weiße Bohnen|1 Zwiebel|2 EL Tomatenmark|1 EL Paprikamark|2 Tomaten|250 g Reis'
  ],
  [
    'Karnıyarık – gefüllte Auberginen',
    'm p lf gf tr',
    '4 Auberginen|400 g Rinderhack|1 Zwiebel|2 Tomaten|2 Spitzpaprika|2 EL Tomatenmark|250 g Reis'
  ],
  [
    'İmam Bayıldı – geschmorte Auberginen',
    'vg v g lf gf tr',
    '4 Auberginen|2 Zwiebeln|4 Tomaten|3 Knoblauchzehen|1 Bund Petersilie|Olivenöl'
  ],
  ['Menemen – türkisches Rührei', 'v p s c lf tr', '8 Eier|4 Tomaten|3 Spitzpaprika|1 Zwiebel|1 Fladenbrot'],
  [
    'Köfte mit Bulgur-Pilav',
    'm p k tr',
    '500 g Rinderhack|1 Zwiebel|1 Ei|250 g Bulgur|2 EL Tomatenmark|1 Bund Petersilie|1 Becher Joghurt'
  ],
  [
    'Tavuk Sote – Hähnchen-Paprika-Pfanne',
    'm p g s lf gf tr',
    '600 g Hähnchenbrust|2 Paprika|2 Tomaten|1 Zwiebel|1 EL Paprikamark|250 g Reis'
  ],
  [
    'Sigara Böreği – Käseröllchen',
    'v k tr',
    '1 Packung Yufka-Teigblätter|200 g Schafskäse|1 Bund Petersilie|1 Ei|1 Gurke'
  ],
  // Griechisch
  ['Griechischer Salat mit Feta', 'v g s gf gr', '1 Gurke|4 Tomaten|200 g Feta|1 Glas Oliven|1 rote Zwiebel'],
  [
    'Moussaka',
    'm k gr',
    '2 Auberginen|500 g Kartoffeln|500 g Rinderhack|1 Dose gehackte Tomaten|500 ml Milch|50 g Butter|3 EL Mehl'
  ],
  [
    'Gyros-Pfanne mit Tzatziki und Reis',
    'm p s gf gr',
    '600 g Schweinegeschnetzeltes|2 Zwiebeln|2 EL Gyrosgewürz|500 g griechischer Joghurt|1 Gurke|250 g Reis'
  ],
  [
    'Gemista – gefüllte Tomaten und Paprika',
    'vg v g lf gf gr',
    '4 große Tomaten|4 Paprika|200 g Reis|1 Zwiebel|1 Bund Petersilie|Olivenöl'
  ],
  [
    'Fasolada – griechische Bohnensuppe',
    'vg v g p c tm lf gf gr',
    '2 Dosen weiße Bohnen|3 Karotten|2 Stangen Sellerie|1 Zwiebel|2 EL Tomatenmark|Olivenöl'
  ],
  [
    'Spanakopita – Spinat-Feta-Kuchen',
    'v gr',
    '1 Packung Filoteig|900 g Spinat (TK)|300 g Feta|2 Eier|1 Bund Frühlingszwiebeln'
  ],
  [
    'Souvlaki mit Pita',
    'm p k gr',
    '600 g Schweinenacken|1 Zitrone|8 Pita-Brote|500 g griechischer Joghurt|1 Gurke|3 Tomaten'
  ],
  [
    'Giouvetsi – Rind mit Kritharaki',
    'm k tm gr',
    '500 g Rindergulasch|400 g Kritharaki|1 Dose gehackte Tomaten|1 Zwiebel|Parmesan'
  ],
  // Bulgarisch
  ['Schopska-Salat', 'v g s gf bg', '4 Tomaten|1 Gurke|2 Paprika|1 Zwiebel|200 g Sirene oder Feta'],
  [
    'Tarator – kalte Gurken-Joghurt-Suppe',
    'v g s gf n tm bg',
    '1 kg Joghurt|2 Gurken|50 g Walnüsse|2 Knoblauchzehen|1 Bund Dill'
  ],
  [
    'Bob Chorba – bulgarische Bohnensuppe',
    'vg v g p c tm lf gf bg',
    '2 Dosen weiße Bohnen|1 Zwiebel|2 Karotten|1 Paprika|1 EL Paprikapulver|1 Bund Minze'
  ],
  [
    'Kavarma – Schmortopf mit Fleisch und Pilzen',
    'm p lf gf bg',
    '600 g Schweinefleisch|2 Zwiebeln|200 g Champignons|2 Paprika|2 Tomaten|1 EL Paprikapulver'
  ],
  ['Banitsa – Käse-Strudel', 'v k bg', '1 Packung Filoteig|400 g Sirene oder Feta|4 Eier|1 Becher Joghurt'],
  [
    'Gjuvetsch – Gemüse aus dem Ofen',
    'vg v g c lf gf bg',
    '4 Kartoffeln|2 Paprika|1 Aubergine|1 Zucchini|200 g grüne Bohnen|3 Tomaten'
  ],
  // Georgisch
  [
    'Lobio – georgischer Bohneneintopf',
    'vg v g p c tm lf gf n ge',
    '2 Dosen Kidneybohnen|1 Zwiebel|3 Knoblauchzehen|1 Bund Koriander|50 g Walnüsse|1 TL Chmeli-Suneli'
  ],
  [
    'Chatschapuri – Käsebrot',
    'v k ge',
    '500 g Mehl|1 Würfel Hefe|300 ml Milch|400 g Mozzarella|200 g Feta|4 Eier'
  ],
  [
    'Tschachochbili – Hähnchen-Tomaten-Eintopf',
    'm p g lf gf tm ge',
    '1 kg Hähnchenschenkel|4 Tomaten|2 Zwiebeln|3 Knoblauchzehen|1 Bund Koriander|1 TL Chmeli-Suneli'
  ],
  [
    'Adschapsandali – georgisches Gemüse-Ragout',
    'vg v g c lf gf tm ge',
    '2 Auberginen|2 Paprika|4 Tomaten|2 Kartoffeln|1 Zwiebel|1 Bund Koriander'
  ],
  [
    'Badridschani – Auberginen mit Walnuss',
    'vg v g lf gf n ge',
    '3 Auberginen|150 g Walnüsse|3 Knoblauchzehen|1 Bund Koriander|1 Granatapfel'
  ],
  [
    'Chartscho – Rindfleischsuppe mit Reis',
    'm p lf gf n tm ge',
    '600 g Rindfleisch|100 g Reis|2 Zwiebeln|4 Tomaten|50 g Walnüsse|1 Bund Koriander'
  ],
  // Indisch
  [
    'Linsen-Dal mit Reis',
    'vg v g p c tm lf gf in',
    '250 g rote Linsen|400 ml Kokosmilch|1 Dose gehackte Tomaten|1 Zwiebel|250 g Reis'
  ],
  [
    'Kichererbsen-Curry mit Reis',
    'vg v g s tm lf gf in',
    '2 Dosen Kichererbsen|400 ml Kokosmilch|1 Brokkoli|2 Paprika|2 EL Currypaste|250 g Reis'
  ],
  [
    'Chana Masala mit Basmatireis',
    'vg v g p c tm lf gf in',
    '2 Dosen Kichererbsen|1 Dose gehackte Tomaten|1 Zwiebel|1 Stück Ingwer|2 TL Garam Masala|250 g Basmatireis'
  ],
  [
    'Butter Chicken mit Naan',
    'm p k tm in',
    '600 g Hähnchenbrust|1 Becher Joghurt|400 ml passierte Tomaten|200 ml Sahne|2 EL Butter|2 TL Garam Masala|4 Naan-Brote'
  ],
  [
    'Palak Paneer – Spinat mit Käse',
    'v p g gf tm in',
    '450 g Spinat (TK)|400 g Paneer|1 Zwiebel|1 Stück Ingwer|100 ml Sahne|250 g Basmatireis'
  ],
  [
    'Aloo Gobi – Kartoffel-Blumenkohl-Curry',
    'vg v g c lf gf in',
    '800 g Kartoffeln|1 Blumenkohl|1 Zwiebel|2 Tomaten|1 TL Kurkuma|1 TL Kreuzkümmel'
  ],
  [
    'Gemüse-Biryani',
    'vg v g lf gf in',
    '300 g Basmatireis|2 Karotten|200 g Erbsen (TK)|1 Blumenkohl|1 Zwiebel|2 TL Biryani-Gewürz'
  ],
  // Orientalisch
  [
    'Shakshuka – Eier in Tomatensoße',
    'v p g s tm lf gf or',
    '8 Eier|2 Dosen gehackte Tomaten|2 Paprika|1 Zwiebel'
  ],
  [
    'Falafel-Wraps mit Hummus',
    'vg v s k lf or',
    '8 Wraps|1 Packung Falafel|1 Becher Hummus|1 Salat|1 Gurke|3 Tomaten'
  ],
  ['Couscous-Salat', 'vg v g s c lf or', '250 g Couscous|1 Gurke|4 Tomaten|1 Bund Petersilie|1 Zitrone'],
  [
    'Kichererbsen-Spinat-Pfanne mit Ei',
    'v p g s lf gf or',
    '2 Dosen Kichererbsen|450 g Spinat (TK)|4 Eier|2 Knoblauchzehen'
  ],
  ['Gefüllte Paprika mit Feta', 'v g tm gf or', '4 Paprika|150 g Reis|200 g Feta|500 ml passierte Tomaten'],
  [
    'Bunte Buddha-Bowl',
    'vg v g p lf gf or',
    '200 g Quinoa|1 Dose Kichererbsen|1 Avocado|2 Karotten|200 g Rotkohl|Tahin'
  ],
  [
    'Mujaddara – Linsen mit Reis und Röstzwiebeln',
    'vg v g p c lf gf or',
    '250 g braune Linsen|250 g Reis|3 Zwiebeln|1 TL Kreuzkümmel|Olivenöl'
  ],
  [
    'Hähnchen-Tajine mit Couscous',
    'm p g lf or',
    '8 Hähnchenschenkel|2 Zwiebeln|1 Zitrone|1 Glas grüne Oliven|1 TL Ras el-Hanout|250 g Couscous'
  ],
  [
    'Gemüse-Couscous mit Kichererbsen',
    'vg v g c lf tm or',
    '250 g Couscous|1 Dose Kichererbsen|2 Zucchini|2 Karotten|1 Zwiebel|1 TL Ras el-Hanout'
  ],
  // Asiatisch
  ['Tofu-Gemüse-Pfanne mit Reis', 'vg v p g s lf as', '400 g Tofu|1 Brokkoli|2 Paprika|Sojasoße|250 g Reis'],
  [
    'Erdnuss-Nudeln mit Gemüse',
    'vg v s k lf n as',
    '400 g Mie-Nudeln|4 EL Erdnussbutter|Sojasoße|3 Karotten|2 Paprika'
  ],
  [
    'Gebratener Reis mit Ei und Gemüse',
    'v s c k lf as',
    '300 g Reis|4 Eier|300 g Erbsen und Möhren (TK)|Sojasoße|1 Bund Frühlingszwiebeln'
  ],
  [
    'Thai-Curry mit Hähnchen',
    'm p g lf gf tm as',
    '600 g Hähnchenbrust|400 ml Kokosmilch|2 EL rote Currypaste|1 Paprika|200 g Zuckerschoten|250 g Jasminreis'
  ],
  ['Teriyaki-Lachs mit Reis', 'f p s lf as', '4 Lachsfilets|Teriyakisoße|1 Brokkoli|250 g Reis'],
  [
    'Pho – vietnamesische Nudelsuppe',
    'm p g lf gf as',
    '400 g Rindfleisch (dünn geschnitten)|300 g Reisbandnudeln|1,5 l Rinderbrühe|1 Stück Ingwer|2 Sternanis|Sojasprossen|1 Bund Koriander'
  ],
  // Mexikanisch
  [
    'Chili sin Carne',
    'vg v g p c tm lf gf mx',
    '1 Dose Kidneybohnen|1 Dose schwarze Bohnen|1 Dose Mais|1 Dose gehackte Tomaten|2 Paprika|1 Zwiebel|250 g Reis'
  ],
  [
    'Chili con Carne',
    'm p tm lf gf mx',
    '500 g Rinderhack|1 Dose Kidneybohnen|1 Dose Mais|1 Dose gehackte Tomaten|1 Zwiebel|250 g Reis'
  ],
  ['Hähnchen-Wraps', 'm p k s mx', '8 Wraps|400 g Hähnchenbrust|1 Salat|3 Tomaten|1 Becher Joghurt'],
  [
    'Quinoa-Bowl mit Hähnchen',
    'm p g s lf gf mx',
    '200 g Quinoa|400 g Hähnchenbrust|1 Avocado|250 g Cherrytomaten|1 Gurke'
  ],
  [
    'Burritos mit Bohnen und Reis',
    'vg v k c lf mx',
    '8 Tortillas|1 Dose schwarze Bohnen|1 Dose Mais|150 g Reis|1 Avocado|1 Glas Salsa'
  ],
  [
    'Hähnchen-Fajitas',
    'm p s k lf mx',
    '8 Tortillas|600 g Hähnchenbrust|3 Paprika|1 Zwiebel|1 Avocado|1 Glas Salsa'
  ],
  // Spanisch
  [
    'Paella mit Hähnchen und Gemüse',
    'm p lf gf es',
    '300 g Paella-Reis|400 g Hähnchenbrust|1 Paprika|200 g Erbsen (TK)|1 Zwiebel|1 Döschen Safran|Hühnerbrühe'
  ],
  [
    'Tortilla de patatas – Kartoffel-Omelett',
    'v p k c lf gf es',
    '1 kg Kartoffeln|8 Eier|2 Zwiebeln|Olivenöl'
  ],
  [
    'Gazpacho – kalte Tomatensuppe',
    'vg v g s tm lf es',
    '1 kg Tomaten|1 Gurke|1 Paprika|1 Knoblauchzehe|1 Scheibe Weißbrot|Olivenöl'
  ],
  // Osteuropäisch
  [
    'Borschtsch – Rote-Bete-Suppe',
    'vg v g c tm lf gf oe',
    '4 Rote Bete|1/4 Weißkohl|2 Kartoffeln|2 Karotten|1 Zwiebel|Gemüsebrühe'
  ],
  ['Pierogi mit Röstzwiebeln', 'v k s oe', '1 kg Pierogi (Kühlregal)|2 Zwiebeln|1 Becher Schmand|1 Gurke'],
  [
    'Gulasch mit Kartoffeln',
    'm p lf gf tm oe',
    '800 g Rindergulasch|3 Zwiebeln|2 Paprika|2 EL Paprikapulver|2 EL Tomatenmark|1 kg Kartoffeln'
  ]
].map(([t, tags, z]) => {
  const T = new Set(tags.split(' '));
  return { t, tags: T, z: z.split('|'), ku: (KUECHEN.find(([k]) => T.has(k)) || ['de'])[0] };
});
const kuName = k => (KUECHEN.find(x => x[0] === k) || ['', ''])[1];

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
  if ((d.kueche || []).includes(r.ku)) s += 3; // Lieblingsküchen zuerst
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
        ...KUECHEN.filter(z => (d.kueche || []).includes(z[0])).map(z => z[1]),
        d.tm ? 'Thermomix' : ''
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

const recipeTm = () => !!(dietOf() && dietOf().tm);
const recipeUrl = q =>
  recipeTm()
    ? 'https://cookidoo.de/search/de-DE?query=' + encodeURIComponent(q)
    : 'https://www.chefkoch.de/rs/s0/' + encodeURIComponent(q) + '/Rezepte.html';

function dietCard() {
  const d = dietOf();
  return `<button class="hint" data-act="diet">${ic('food')}<span>${d ? `<b>Eure Küche:</b> ${esc(dietSummary(d))}` : '<b>Wie esst ihr?</b> Vegetarisch, vegan, eiweißreich, türkisch, indisch, mit Thermomix … – dann passen die Ideen zu euch'}</span>${ic('right')}</button>`;
}

function dietSheet() {
  const d = dietOf() || { art: 'alles', ziele: [], ohne: [], kueche: [], tm: false };
  const chip = (g, k, l, on) =>
    `<button type="button" class="chip" data-act="diet-set" data-g="${g}" data-v="${k}" aria-pressed="${on}">${esc(l)}</button>`;
  openSheet(
    'Wie esst ihr?',
    `<p style="margin-top:0">Danach richten sich die Ideen im Essensplan. Gilt für den ganzen Haushalt.</p>
  <p class="grp">So esst ihr</p><div class="chips">${DIET_ART.map(([k, l]) => chip('art', k, l, d.art === k)).join('')}</div>
  <p class="grp">Das ist euch wichtig</p><div class="chips">${DIET_ZIELE.map(([k, l]) => chip('ziele', k, l, (d.ziele || []).includes(k))).join('')}</div>
  <p class="grp">Unverträglichkeiten</p><div class="chips">${DIET_OHNE.map(([k, l]) => chip('ohne', k, l, (d.ohne || []).includes(k))).join('')}</div>
  <p class="grp">Lieblingsküchen <span style="font-weight:500">(davon kommen mehr Ideen)</span></p><div class="chips">${KUECHEN.map(([k, l]) => chip('kueche', k, l, (d.kueche || []).includes(k))).join('')}</div>
  <p class="grp">In der Küche</p><div class="chips">${chip('tm', 'tm', '🥣 Wir haben einen Thermomix', !!d.tm)}</div>
  <p class="note">${RECIPES.filter(r => dietFits(r, dietOf())).length} von ${RECIPES.length} Gerichten aus ${KUECHEN.length} Küchen passen zu euch. Eigene Gerichte merkt sich WirHaus automatisch, sobald ihr sie eintragt.</p>
  <div class="acts"><button class="btn" data-act="close">Fertig</button></div>`
  );
}

Object.assign(A, {
  diet: () => dietSheet(),
  'diet-set': el => {
    const d = Object.assign({ art: 'alles', ziele: [], ohne: [], kueche: [], tm: false }, dietOf() || {}),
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
  // Zubereitung suchen: mit Thermomix auf Cookidoo, sonst auf Chefkoch (neues Fenster)
  'meal-recipe': () => {
    const q = ($('#meal-title').value || '').trim().replace(/\s+–\s+.*$/, '');
    if (!q) {
      toast('Erst eintragen, was es gibt');
      return;
    }
    const url = recipeUrl(q);
    if (!TEST) window.open(url, '_blank', 'noopener');
    return url;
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
    const ideas = dietIdeas(
      days.length,
      S.meals.filter(m => m.date >= s).map(m => m.title)
    );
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
          `<button type="button" class="chip" data-act="meal-idea" data-t="${esc(r.t)}" title="${esc(kuName(r.ku))}">${d && d.tm && r.tags.has('tm') ? '🥣 ' : ''}${esc(r.t)}</button>`
      )
      .join('') +
    `<button type="button" class="chip" data-act="meal-more-ideas">${ic('repeat')}Andere</button>`
  );
};
