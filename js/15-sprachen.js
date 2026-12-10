// WirHaus · Sprachen
// Englisch und Türkisch: Übersetzung der fertigen Seiten.

// --- Sprachen: Englisch und Türkisch (Hauptbildschirme) ---
let LANG = (() => {
  try {
    const l = localStorage.getItem('wirhaus-lang');
    return ['de', 'en', 'tr'].includes(l) ? l : 'de';
  } catch (e) {
    return 'de';
  }
})();
const LANGS = [
  ['de', 'Deutsch'],
  ['en', 'English'],
  ['tr', 'Türkçe']
];
const I18N = {
  en: {
    Start: 'Home',
    Aufgaben: 'Tasks',
    Kalender: 'Calendar',
    Einkauf: 'Shopping',
    Zuhause: 'Home base',
    'Mein Zuhause': 'My home',
    Einstellungen: 'Settings',
    'Guten Morgen': 'Good morning',
    Hallo: 'Hello',
    'Guten Abend': 'Good evening',
    Heute: 'Today',
    Morgen: 'Tomorrow',
    Gestern: 'Yesterday',
    Übermorgen: 'Day after tomorrow',
    'Alle Aufgaben': 'All tasks',
    'Wir heute': 'Us today',
    '+ Einladen': '+ Invite',
    Einkaufsliste: 'Shopping list',
    Aufgabe: 'Task',
    Termin: 'Event',
    'Alles erledigt. Schön!': 'All done. Nice!',
    'Alles da – nichts fehlt.': 'All stocked – nothing missing.',
    'heute alles erledigt': 'all done today',
    'Heute frei': 'Free today',
    Unterwegs: 'Away',
    Alle: 'All',
    Meine: 'Mine',
    Demnächst: 'Coming up',
    'Ohne Datum': 'No date',
    'Keine offenen Aufgaben. Stark!': 'No open tasks. Great!',
    'Neue Aufgabe': 'New task',
    'Ausführlich anlegen': 'Add with details',
    'Mit Person, Datum und Wiederholung': 'With person, date and repeat',
    'Gerecht aufteilen': 'Share fairly',
    'Wer weniger zu tun hat, bekommt mehr': 'Whoever has less gets more',
    'Abwesende vertreten': 'Cover for absent people',
    'Andere übernehmen, solange jemand weg ist': 'Others take over while someone is away',
    Belohnungen: 'Rewards',
    'Sterne gegen Wünsche eintauschen': 'Trade stars for wishes',
    Monatsrückblick: 'Monthly review',
    'Wer hat wie viel geschafft?': 'Who got how much done?',
    'Diese Woche geschafft': 'Done this week',
    'Gemeinsam schafft ihr mehr, als man denkt. Danke an alle!':
      'Together you get more done than you think. Thanks, everyone!',
    'Tag antippen, Termin eintippen – fertig.': 'Tap a day, type the event – done.',
    'Nichts geplant.': 'Nothing planned.',
    Danach: 'After that',
    'Termin ausführlich': 'Event with details',
    'Uhrzeit, Wiederholung, wer dabei ist': 'Time, repeat, who is coming',
    'Müllabfuhr eintragen': 'Add bin collection',
    'Wiederkehrend, Feiertage werden beachtet': 'Recurring, respects holidays',
    'Handy-Kalender & Import': 'Phone calendar & import',
    'Termine aufs Handy, Müllkalender laden': 'Events to your phone, load bin calendar',
    'Nur diese anzeigen': 'Show only',
    Liste: 'List',
    Essensplan: 'Meal plan',
    'Im Laden': 'In the store',
    'Alles eingekauft!': 'Everything bought!',
    'Alles da!': 'All stocked!',
    'Die Liste ist leer': 'The list is empty',
    'Noch nichts auf der Liste. Schreibt oben, was fehlt – z. B. „2 l Milch“.':
      'Nothing on the list yet. Type above what you need – e.g. “2 l milk”.',
    'heute keine Aufgaben': 'no tasks today',
    'Rezept oder Liste einfügen': 'Paste recipe or list',
    'Jede Zeile wird ein Artikel': 'Each line becomes an item',
    'Regelmäßig kaufen': 'Buy regularly',
    'Erledigte entfernen': 'Remove checked items',
    'Reihenfolge im Laden': 'Store order',
    'So sortiert „Im Laden“ die Liste': 'How "In the store" sorts the list',
    'Aus der Liste entfernen': 'Remove from list',
    Fertig: 'Done',
    'Alles im Wagen!': 'Everything in the cart!',
    'Liste leeren & fertig': 'Clear list & finish',
    ' Reihenfolge der Gänge anpassen': ' Adjust aisle order',
    'Die nächsten 7 Tage': 'The next 7 days',
    'Was gibt’s?': 'What’s for dinner?',
    'Alle Zutaten dieser Tage auf die Liste': 'Add all ingredients to the list',
    'Schon mal gekocht': 'Cooked before',
    'Speichern & Zutaten auf die Liste': 'Save & add ingredients to list',
    'Aus dem Plan nehmen': 'Remove from plan',
    'Obst & Gemüse': 'Fruit & veg',
    'Brot & Backwaren': 'Bread & bakery',
    Kühlregal: 'Chilled',
    'Fleisch & Fisch': 'Meat & fish',
    Lebensmittel: 'Groceries',
    Vorrat: 'Pantry',
    Tiefkühl: 'Frozen',
    Getränke: 'Drinks',
    'Süßes & Snacks': 'Sweets & snacks',
    Drogerie: 'Toiletries',
    Haushalt: 'Household',
    Sonstiges: 'Other',
    'Alles rund ums Haus an einem Ort.': 'Everything about your home in one place.',
    Einladen: 'Invite',
    '+ Person': '+ Person',
    'Mehr Bereiche': 'More areas',
    'Budget, Haustiere, Putzplan …': 'Budget, pets, cleaning …',
    'Noch leer': 'Still empty',
    'ohne Datum': 'no date',
    Pinnwand: 'Notice board',
    'Geräte & Inventar': 'Appliances',
    Versicherungen: 'Insurance',
    'Wichtige Dokumente': 'Important documents',
    'Wartung & Reparaturen': 'Maintenance',
    'Ansprechpartner & Handwerker': 'Contacts & tradespeople',
    Abbrechen: 'Cancel',
    Speichern: 'Save',
    Löschen: 'Delete',
    Hinzufügen: 'Add',
    Schließen: 'Close',
    Erledigt: 'Done',
    'Diesmal auslassen': 'Skip this time',
    'Nächste Woche': 'Next week',
    Rückgängig: 'Undo',
    'Mehr Funktionen': 'More',
    'Sprechen statt tippen': 'Speak instead of typing',
    'Aufgabe bearbeiten': 'Edit task',
    'Wer?': 'Who?',
    'Fällig am': 'Due',
    Priorität: 'Priority',
    Wiederholen: 'Repeat',
    Erinnern: 'Remind',
    'Bei Wiederholung reihum verteilen': 'Rotate when repeating',
    'Automatisch gerecht verteilen': 'Share fairly automatically',
    'Noch niemand': 'Nobody yet',
    'Neuer Termin': 'New event',
    'Termin bearbeiten': 'Edit event',
    Datum: 'Date',
    Uhrzeit: 'Time',
    Art: 'Type',
    'Wer ist dabei?': 'Who is coming?',
    Notiz: 'Note',
    Artikel: 'Item',
    Menge: 'Quantity',
    Kategorie: 'Category',
    'Artikel bearbeiten': 'Edit item',
    'Als Favorit merken': 'Save as favourite',
    'Auf die Einkaufsliste': 'Add to shopping list',
    Darstellung: 'Appearance',
    Automatisch: 'Automatic',
    Hell: 'Light',
    Dunkel: 'Dark',
    Sprache: 'Language',
    'Gilt für dieses Gerät.': 'Applies to this device.',
    Erinnerungen: 'Reminders',
    'Gemeinsamer Haushalt': 'Shared household',
    'Euer Haushalt': 'Your household',
    'Unsere Leute': 'Our people',
    'Extras einschalten': 'Turn on extras',
    'Daten sichern': 'Back up data',
    'Sicherung herunterladen': 'Download backup',
    'Sicherung wiederherstellen': 'Restore backup',
    'App & Updates': 'App & updates',
    'WirHaus kennenlernen': 'Get to know WirHaus',
    'Kinder & Eltern': 'Kids & parents',
    'Neuen Code erzeugen': 'New invite code',
    Benachrichtigungen: 'Notifications',
    'Wer bist du?': 'Who are you?',
    Wünsche: 'Wishes',
    'Zuletzt eingelöst': 'Recently redeemed',
    Einlösen: 'Redeem',
    'Am häufigsten erledigt': 'Done most often',
    'Heute gibt’s': 'Today we’re having',
    'Im Laden – Liste groß anzeigen': 'In the store – show big list',
    'Jemanden einladen': 'Invite someone',
    'Noch nichts geplant – antippen': 'Nothing planned yet – tap',
    'Große Liste, Bildschirm bleibt an': 'Big list, screen stays on',
    '⭐ Belohnungen': '⭐ Rewards',
    'Was essen wir diese Woche?': 'What are we eating this week?',
    Mama: 'Mum',
    Papa: 'Dad',
    Kind: 'Child',
    'Partner/in': 'Partner'
  },
  tr: {
    Start: 'Ana sayfa',
    Aufgaben: 'Görevler',
    Kalender: 'Takvim',
    Einkauf: 'Alışveriş',
    Zuhause: 'Evimiz',
    'Mein Zuhause': 'Evim',
    Einstellungen: 'Ayarlar',
    'Guten Morgen': 'Günaydın',
    Hallo: 'Merhaba',
    'Guten Abend': 'İyi akşamlar',
    Heute: 'Bugün',
    Morgen: 'Yarın',
    Gestern: 'Dün',
    Übermorgen: 'Öbür gün',
    'Alle Aufgaben': 'Tüm görevler',
    'Wir heute': 'Bugün biz',
    '+ Einladen': '+ Davet et',
    Einkaufsliste: 'Alışveriş listesi',
    Aufgabe: 'Görev',
    Termin: 'Randevu',
    'Alles erledigt. Schön!': 'Hepsi bitti. Harika!',
    'Alles da – nichts fehlt.': 'Her şey var – eksik yok.',
    'heute alles erledigt': 'bugün her şey bitti',
    'Heute frei': 'Bugün boş',
    Unterwegs: 'Dışarıda',
    Alle: 'Hepsi',
    Meine: 'Benimkiler',
    Demnächst: 'Yakında',
    'Ohne Datum': 'Tarihsiz',
    'Keine offenen Aufgaben. Stark!': 'Açık görev yok. Süper!',
    'Neue Aufgabe': 'Yeni görev',
    'Ausführlich anlegen': 'Ayrıntılı ekle',
    'Mit Person, Datum und Wiederholung': 'Kişi, tarih ve tekrar ile',
    'Gerecht aufteilen': 'Adil paylaştır',
    'Wer weniger zu tun hat, bekommt mehr': 'İşi az olana daha çok',
    'Abwesende vertreten': 'Olmayanların yerine bak',
    'Andere übernehmen, solange jemand weg ist': 'Biri yokken diğerleri üstlenir',
    Belohnungen: 'Ödüller',
    'Sterne gegen Wünsche eintauschen': 'Yıldızları dileklerle değiştir',
    Monatsrückblick: 'Aylık özet',
    'Wer hat wie viel geschafft?': 'Kim ne kadar yaptı?',
    'Diese Woche geschafft': 'Bu hafta yapılanlar',
    'Gemeinsam schafft ihr mehr, als man denkt. Danke an alle!':
      'Birlikte düşündüğünüzden fazlasını yapıyorsunuz. Herkese teşekkürler!',
    'Tag antippen, Termin eintippen – fertig.': 'Güne dokun, randevuyu yaz – bitti.',
    'Nichts geplant.': 'Plan yok.',
    Danach: 'Sonra',
    'Termin ausführlich': 'Ayrıntılı randevu',
    'Uhrzeit, Wiederholung, wer dabei ist': 'Saat, tekrar, kimler katılıyor',
    'Müllabfuhr eintragen': 'Çöp gününü ekle',
    'Wiederkehrend, Feiertage werden beachtet': 'Tekrarlı, tatiller dikkate alınır',
    'Handy-Kalender & Import': 'Telefon takvimi & içe aktar',
    'Termine aufs Handy, Müllkalender laden': 'Randevular telefona, çöp takvimini yükle',
    'Nur diese anzeigen': 'Sadece bunları göster',
    Liste: 'Liste',
    Essensplan: 'Yemek planı',
    'Im Laden': 'Markette',
    'Alles eingekauft!': 'Her şey alındı!',
    'Alles da!': 'Her şey var!',
    'Die Liste ist leer': 'Liste boş',
    'Noch nichts auf der Liste. Schreibt oben, was fehlt – z. B. „2 l Milch“.':
      'Listede henüz bir şey yok. Eksik olanı yukarıya yazın – örn. “2 l süt”.',
    'heute keine Aufgaben': 'bugün görev yok',
    'Rezept oder Liste einfügen': 'Tarif veya liste yapıştır',
    'Jede Zeile wird ein Artikel': 'Her satır bir ürün olur',
    'Regelmäßig kaufen': 'Düzenli al',
    'Erledigte entfernen': 'Alınanları kaldır',
    'Reihenfolge im Laden': 'Market sırası',
    'So sortiert „Im Laden“ die Liste': '„Markette“ listeyi böyle sıralar',
    'Aus der Liste entfernen': 'Listeden kaldır',
    Fertig: 'Bitti',
    'Alles im Wagen!': 'Her şey sepette!',
    'Liste leeren & fertig': 'Listeyi temizle & bitir',
    ' Reihenfolge der Gänge anpassen': ' Reyon sırasını ayarla',
    'Die nächsten 7 Tage': 'Önümüzdeki 7 gün',
    'Was gibt’s?': 'Ne pişiyor?',
    'Alle Zutaten dieser Tage auf die Liste': 'Tüm malzemeleri listeye ekle',
    'Schon mal gekocht': 'Daha önce pişenler',
    'Speichern & Zutaten auf die Liste': 'Kaydet & malzemeleri listeye ekle',
    'Aus dem Plan nehmen': 'Plandan çıkar',
    'Obst & Gemüse': 'Meyve & sebze',
    'Brot & Backwaren': 'Ekmek & unlu mamul',
    Kühlregal: 'Soğuk reyon',
    'Fleisch & Fisch': 'Et & balık',
    Lebensmittel: 'Gıda',
    Vorrat: 'Kiler',
    Tiefkühl: 'Dondurulmuş',
    Getränke: 'İçecekler',
    'Süßes & Snacks': 'Tatlı & atıştırmalık',
    Drogerie: 'Kişisel bakım',
    Haushalt: 'Ev',
    Sonstiges: 'Diğer',
    'Alles rund ums Haus an einem Ort.': 'Evle ilgili her şey tek yerde.',
    Einladen: 'Davet et',
    '+ Person': '+ Kişi',
    'Mehr Bereiche': 'Daha fazla alan',
    'Budget, Haustiere, Putzplan …': 'Bütçe, evcil hayvan, temizlik …',
    'Noch leer': 'Henüz boş',
    'ohne Datum': 'tarihsiz',
    Pinnwand: 'Pano',
    'Geräte & Inventar': 'Cihazlar',
    Versicherungen: 'Sigortalar',
    'Wichtige Dokumente': 'Önemli belgeler',
    'Wartung & Reparaturen': 'Bakım & onarım',
    'Ansprechpartner & Handwerker': 'Kişiler & ustalar',
    Abbrechen: 'İptal',
    Speichern: 'Kaydet',
    Löschen: 'Sil',
    Hinzufügen: 'Ekle',
    Schließen: 'Kapat',
    Erledigt: 'Bitti',
    'Diesmal auslassen': 'Bu sefer atla',
    'Nächste Woche': 'Gelecek hafta',
    Rückgängig: 'Geri al',
    'Mehr Funktionen': 'Daha fazla',
    'Sprechen statt tippen': 'Yazmak yerine konuş',
    'Aufgabe bearbeiten': 'Görevi düzenle',
    'Wer?': 'Kim?',
    'Fällig am': 'Son tarih',
    Priorität: 'Öncelik',
    Wiederholen: 'Tekrarla',
    Erinnern: 'Hatırlat',
    'Bei Wiederholung reihum verteilen': 'Tekrarda sırayla dağıt',
    'Automatisch gerecht verteilen': 'Otomatik adil dağıt',
    'Noch niemand': 'Henüz kimse',
    'Neuer Termin': 'Yeni randevu',
    'Termin bearbeiten': 'Randevuyu düzenle',
    Datum: 'Tarih',
    Uhrzeit: 'Saat',
    Art: 'Tür',
    'Wer ist dabei?': 'Kimler katılıyor?',
    Notiz: 'Not',
    Artikel: 'Ürün',
    Menge: 'Miktar',
    Kategorie: 'Kategori',
    'Artikel bearbeiten': 'Ürünü düzenle',
    'Als Favorit merken': 'Favorilere ekle',
    'Auf die Einkaufsliste': 'Alışveriş listesine',
    Darstellung: 'Görünüm',
    Automatisch: 'Otomatik',
    Hell: 'Açık',
    Dunkel: 'Koyu',
    Sprache: 'Dil',
    'Gilt für dieses Gerät.': 'Bu cihaz için geçerli.',
    Erinnerungen: 'Hatırlatıcılar',
    'Gemeinsamer Haushalt': 'Ortak hane',
    'Euer Haushalt': 'Haneniz',
    'Unsere Leute': 'Bizimkiler',
    'Extras einschalten': 'Ekstraları aç',
    'Daten sichern': 'Verileri yedekle',
    'Sicherung herunterladen': 'Yedeği indir',
    'Sicherung wiederherstellen': 'Yedeği geri yükle',
    'App & Updates': 'Uygulama & güncellemeler',
    'WirHaus kennenlernen': 'WirHaus’u tanı',
    'Kinder & Eltern': 'Çocuklar & ebeveynler',
    'Neuen Code erzeugen': 'Yeni davet kodu',
    Benachrichtigungen: 'Bildirimler',
    'Wer bist du?': 'Sen kimsin?',
    Wünsche: 'Dilekler',
    'Zuletzt eingelöst': 'Son kullanılanlar',
    Einlösen: 'Kullan',
    'Am häufigsten erledigt': 'En sık yapılanlar',
    'Heute gibt’s': 'Bugün yemekte',
    'Im Laden – Liste groß anzeigen': 'Markette – listeyi büyük göster',
    'Jemanden einladen': 'Birini davet et',
    'Noch nichts geplant – antippen': 'Henüz plan yok – dokun',
    'Große Liste, Bildschirm bleibt an': 'Büyük liste, ekran açık kalır',
    '⭐ Belohnungen': '⭐ Ödüller',
    'Was essen wir diese Woche?': 'Bu hafta ne yiyoruz?',
    Mama: 'Anne',
    Papa: 'Baba',
    Kind: 'Çocuk',
    'Partner/in': 'Eş'
  }
};
const I18P = {
  en: [
    [/^(\d+) offen$/, '$1 open'],
    [/^(\d+) offen · Kreis antippen = erledigt$/, '$1 open · tap the circle = done'],
    [/^(\d+) offen für (.+) · Kreis antippen = erledigt$/, '$1 open for $2 · tap the circle = done'],
    [/^heute (\d+) Aufgaben?$/, '$1 tasks today'],
    [/^Erledigt \((\d+)\)$/, 'Done ($1)'],
    [/^Im Wagen \((\d+)\)$/, 'In the cart ($1)'],
    [/^(\d+) Sachen? fehl(en|t) · antippen = im Wagen$/, '$1 missing · tap = in the cart'],
    [/^(\d+) von (\d+) im Wagen · antippen = drin$/, '$1 of $2 in the cart · tap = in'],
    [/^(\d+) Einträge?$/, '$1 entries'],
    [/^(\d+) Hinweise?$/, '$1 notices'],
    [/^(\d+) Zutaten$/, '$1 ingredients'],
    [/^z\. B\. Bad putzen Samstag$/, 'e.g. clean bathroom Saturday'],
    [/^Was fehlt\? z\. B\. Milch, Brot$/, 'What’s missing? e.g. milk, bread'],
    [/^(.+): z\. B\. Arzt 15 Uhr$/, '$1: e.g. doctor 15:00'],
    [/^(\d+) Dinge? brauch(en|t) eure Aufmerksamkeit$/, '$1 things need your attention'],
    [/^Neue Aufgabe für (.+) …$/, 'New task for $1 …'],
    [/^von (.+)$/, 'from $1'],
    [/^(\d+) Sterne?$/, '$1 stars'],
    [/^z\. B\. Bad putzen Samstag$/, 'e.g. clean bathroom Saturday']
  ],
  tr: [
    [/^(\d+) offen$/, '$1 açık'],
    [/^(\d+) offen · Kreis antippen = erledigt$/, '$1 açık · daireye dokun = bitti'],
    [/^(\d+) offen für (.+) · Kreis antippen = erledigt$/, '$2 için $1 açık · daireye dokun = bitti'],
    [/^heute (\d+) Aufgaben?$/, 'bugün $1 görev'],
    [/^Erledigt \((\d+)\)$/, 'Bitenler ($1)'],
    [/^Im Wagen \((\d+)\)$/, 'Sepette ($1)'],
    [/^(\d+) Sachen? fehl(en|t) · antippen = im Wagen$/, '$1 eksik · dokun = sepette'],
    [/^(\d+) von (\d+) im Wagen · antippen = drin$/, '$2 üründen $1 sepette · dokun = alındı'],
    [/^(\d+) Einträge?$/, '$1 kayıt'],
    [/^(\d+) Hinweise?$/, '$1 uyarı'],
    [/^(\d+) Zutaten$/, '$1 malzeme'],
    [/^z\. B\. Bad putzen Samstag$/, 'örn. banyo temizliği'],
    [/^Was fehlt\? z\. B\. Milch, Brot$/, 'Ne eksik? örn. süt, ekmek'],
    [/^(.+): z\. B\. Arzt 15 Uhr$/, '$1: örn. doktor 15:00'],
    [/^(\d+) Dinge? brauch(en|t) eure Aufmerksamkeit$/, '$1 şey ilginizi bekliyor'],
    [/^Neue Aufgabe für (.+) …$/, '$1 için yeni görev …'],
    [/^von (.+)$/, 'ekleyen: $1'],
    [/^(\d+) Sterne?$/, '$1 yıldız']
  ]
};
const I18W = {
  en: {
    Montag: 'Monday',
    Dienstag: 'Tuesday',
    Mittwoch: 'Wednesday',
    Donnerstag: 'Thursday',
    Freitag: 'Friday',
    Samstag: 'Saturday',
    Sonntag: 'Sunday',
    Mo: 'Mo',
    Di: 'Tu',
    Mi: 'We',
    Do: 'Th',
    Fr: 'Fr',
    Sa: 'Sa',
    So: 'Su',
    'Jan.': 'Jan',
    'Feb.': 'Feb',
    März: 'Mar',
    'Apr.': 'Apr',
    Mai: 'May',
    Juni: 'Jun',
    Juli: 'Jul',
    'Aug.': 'Aug',
    'Sept.': 'Sep',
    'Okt.': 'Oct',
    'Nov.': 'Nov',
    'Dez.': 'Dec',
    Heute: 'Today',
    Morgen: 'Tomorrow',
    Gestern: 'Yesterday',
    ganztags: 'all day',
    von: 'from',
    Wöchentlich: 'Weekly',
    Täglich: 'Daily',
    Hoch: 'High'
  },
  tr: {
    Montag: 'Pazartesi',
    Dienstag: 'Salı',
    Mittwoch: 'Çarşamba',
    Donnerstag: 'Perşembe',
    Freitag: 'Cuma',
    Samstag: 'Cumartesi',
    Sonntag: 'Pazar',
    Mo: 'Pt',
    Di: 'Sa',
    Mi: 'Ça',
    Do: 'Pe',
    Fr: 'Cu',
    Sa: 'Ct',
    So: 'Pz',
    'Jan.': 'Oca',
    'Feb.': 'Şub',
    März: 'Mar',
    'Apr.': 'Nis',
    Mai: 'May',
    Juni: 'Haz',
    Juli: 'Tem',
    'Aug.': 'Ağu',
    'Sept.': 'Eyl',
    'Okt.': 'Eki',
    'Nov.': 'Kas',
    'Dez.': 'Ara',
    Heute: 'Bugün',
    Morgen: 'Yarın',
    Gestern: 'Dün',
    ganztags: 'tüm gün',
    von: 'ekleyen:',
    Wöchentlich: 'Haftalık',
    Täglich: 'Günlük',
    Hoch: 'Yüksek'
  }
};
// --- Ergänzungen 0.9.2: Einstellungen, Benachrichtigungen, Essen, Mein Zuhause ---
// [Deutsch, Englisch, Türkisch]
[
  ['Das ist eine Beispielfamilie.', 'This is a sample family.', 'Bu bir örnek aile.'],
  ['Euren eigenen Haushalt einrichten', 'Set up your own household', 'Kendi hanenizi kurun'],
  ['– dauert 2 Minuten.', '– takes 2 minutes.', '– 2 dakika sürer.'],
  ['Zu viele Aufgaben? Im', 'Too many tasks? In the', 'Çok fazla görev mi var?'],
  ['Familienrat', 'family council', 'Aile meclisi'],
  [
    'entscheidet ihr gemeinsam, was ihr wirklich braucht',
    'you decide together what you really need',
    'neye gerçekten ihtiyacınız olduğuna birlikte karar verin'
  ],
  ['Wie esst ihr?', 'How do you eat?', 'Nasıl besleniyorsunuz?'],
  [
    'Vegetarisch, vegan, eiweißreich, türkisch, indisch, mit Thermomix … – dann passen die Ideen zu euch',
    'Vegetarian, vegan, high-protein, Turkish, Indian, with Thermomix … – so the ideas suit you',
    'Vejetaryen, vegan, proteinli, Türk, Hint, Thermomix ile … – fikirler size uysun'
  ],
  ['Eure Küche:', 'Your kitchen:', 'Mutfağınız:'],
  ['Freien Tag mit Ideen füllen', 'Fill the free day with ideas', 'Boş günü fikirlerle doldur'],
  [
    'Tipp: Beim Gericht die Zutaten eintragen – dann landen sie mit einem Tipp auf der Einkaufsliste.',
    'Tip: add the ingredients to a dish – then one tap puts them on the shopping list.',
    'İpucu: yemeğe malzemeleri ekleyin – tek dokunuşla alışveriş listesine eklenir.'
  ],
  ['Ideen für euch', 'Ideas for you', 'Size özel fikirler'],
  ['Schon mal gekocht', 'Cooked before', 'Daha önce pişirildi'],
  ['Rezept dazu suchen', 'Find a recipe', 'Tarif ara'],
  [
    'Thermomix-Rezept dazu suchen (Cookidoo)',
    'Find a Thermomix recipe (Cookidoo)',
    'Thermomix tarifi ara (Cookidoo)'
  ],
  ['Andere', 'Others', 'Başka'],
  ['So esst ihr', 'How you eat', 'Nasıl besleniyorsunuz'],
  ['Das ist euch wichtig', 'What matters to you', 'Sizin için önemli olan'],
  ['Unverträglichkeiten', 'Intolerances', 'Hassasiyetler'],
  ['Lieblingsküchen', 'Favourite cuisines', 'Sevdiğiniz mutfaklar'],
  ['(davon kommen mehr Ideen)', '(more ideas from these)', '(bunlardan daha çok fikir gelir)'],
  ['In der Küche', 'In the kitchen', 'Mutfakta'],
  ['Wir essen alles', 'We eat everything', 'Her şeyi yeriz'],
  ['Wenig Fleisch', 'Little meat', 'Az et'],
  ['Fisch, aber kein Fleisch', 'Fish but no meat', 'Balık var, et yok'],
  ['Vegetarisch', 'Vegetarian', 'Vejetaryen'],
  ['Vegan', 'Vegan', 'Vegan'],
  ['Gesund & leicht', 'Healthy & light', 'Sağlıklı ve hafif'],
  ['Eiweißreich (Sport)', 'High-protein (sport)', 'Proteinli (spor)'],
  ['Schnell, bis 30 Min.', 'Quick, up to 30 min.', 'Hızlı, 30 dk.ya kadar'],
  ['Kinder essen mit', 'Kids eat too', 'Çocuklar da yiyor'],
  ['Günstig', 'Budget', 'Ekonomik'],
  ['Ohne Laktose', 'Lactose-free', 'Laktozsuz'],
  ['Ohne Gluten', 'Gluten-free', 'Glutensiz'],
  ['Ohne Nüsse', 'Nut-free', 'Kuruyemişsiz'],
  ['Deutsch', 'German', 'Alman'],
  ['Italienisch', 'Italian', 'İtalyan'],
  ['Türkisch', 'Turkish', 'Türk'],
  ['Griechisch', 'Greek', 'Yunan'],
  ['Bulgarisch', 'Bulgarian', 'Bulgar'],
  ['Georgisch', 'Georgian', 'Gürcü'],
  ['Indisch', 'Indian', 'Hint'],
  ['Orientalisch', 'Middle Eastern', 'Ortadoğu'],
  ['Asiatisch', 'Asian', 'Asya'],
  ['Mexikanisch', 'Mexican', 'Meksika'],
  ['Spanisch', 'Spanish', 'İspanyol'],
  ['Osteuropäisch', 'Eastern European', 'Doğu Avrupa'],
  [
    'Euer Haushalt, eure Leute und was WirHaus für euch macht.',
    'Your household, your people and what WirHaus does for you.',
    'Haneniz, insanlarınız ve WirHaus’un sizin için yaptıkları.'
  ],
  ['Test-Version', 'Test version', 'Test sürümü'],
  [
    'WirHaus ist noch in der Testphase und noch nicht offiziell veröffentlicht – auch nicht im App Store oder bei Google Play. Das kommt noch, dafür brauchen wir aber etwas Zeit. Der Name, das Aussehen und vieles mehr werden sich bis dahin noch ändern.',
    'WirHaus is still being tested and is not officially released yet – not in the App Store or on Google Play either. That is coming, but we need some time. The name, the look and much more will still change until then.',
    'WirHaus hâlâ test aşamasında ve henüz resmi olarak yayınlanmadı – App Store veya Google Play’de de yok. Bu da gelecek, ama biraz zamana ihtiyacımız var. İsim, görünüm ve daha birçok şey o zamana kadar değişecek.'
  ],
  ['Feedback geben', 'Give feedback', 'Geri bildirim ver'],
  [
    'Was gefällt euch? Was nervt? Was fehlt? Jede Rückmeldung hilft, WirHaus besser zu machen – dauert nur 2 Minuten.',
    'What do you like? What annoys you? What is missing? Every reply helps make WirHaus better – it only takes 2 minutes.',
    'Neyi seviyorsunuz? Ne rahatsız ediyor? Ne eksik? Her geri bildirim WirHaus’u daha iyi yapar – sadece 2 dakika sürer.'
  ],
  ['Haushalt', 'Household', 'Hane'],
  ['Gemeinsam', 'Together', 'Birlikte'],
  ['Gemeinsam nutzen', 'Use together', 'Birlikte kullan'],
  ['Benachrichtigungen', 'Notifications', 'Bildirimler'],
  ['Familie', 'Family', 'Aile'],
  ['Familie & Kinder', 'Family & kids', 'Aile ve çocuklar'],
  ['Aussehen', 'Look', 'Görünüm'],
  ['Aussehen & Sprache', 'Look & language', 'Görünüm ve dil'],
  ['App & Daten', 'App & data', 'Uygulama ve veriler'],
  ['Hilfe & Feedback', 'Help & feedback', 'Yardım ve geri bildirim'],
  ['Wer benutzt gerade WirHaus?', 'Who is using WirHaus right now?', 'WirHaus’u şu anda kim kullanıyor?'],
  ['Alle Handys sehen dasselbe', 'All phones see the same', 'Tüm telefonlar aynı şeyi görür'],
  [
    'Damit alle dasselbe sehen: Haushalt teilen und den Code an Partner und Kinder schicken. Ohne Konto, ohne E-Mail. Gespeichert wird in Frankfurt (EU).',
    'So everyone sees the same: share the household and send the code to your partner and kids. No account, no email. Stored in Frankfurt (EU).',
    'Herkes aynı şeyi görsün: haneyi paylaşın ve kodu partnerinize ve çocuklarınıza gönderin. Hesap yok, e-posta yok. Veriler Frankfurt’ta (AB) saklanır.'
  ],
  [
    'Jede Person bekommt nur, was sie betrifft',
    'Everyone only gets what concerns them',
    'Herkes yalnızca kendisini ilgilendireni alır'
  ],
  ['Erinnerungen', 'Reminders', 'Hatırlatmalar'],
  [
    'Mitteilungen aufs Handy gibt es in der Online-App: private5569.github.io/WirHaus',
    'Phone notifications are available in the online app: private5569.github.io/WirHaus',
    'Telefon bildirimleri çevrimiçi uygulamada: private5569.github.io/WirHaus'
  ],
  [
    'Überfällige und heute fällige – nur an die Person, die dran ist',
    'Overdue and due today – only to the person whose turn it is',
    'Gecikmiş ve bugünkü görevler – yalnızca sırası gelen kişiye'
  ],
  ['Termine', 'Events', 'Etkinlikler'],
  [
    'Die nächsten 2 Tage – an alle, die dabei sind',
    'The next 2 days – to everyone taking part',
    'Önümüzdeki 2 gün – katılan herkese'
  ],
  ['Geburtstage', 'Birthdays', 'Doğum günleri'],
  ['2 Wochen vorher', '2 weeks ahead', '2 hafta önce'],
  ['Rund ums Haus', 'Around the house', 'Ev ile ilgili'],
  [
    'Garantie, Fristen, Wartung – an die zuständige Person',
    'Warranty, deadlines, maintenance – to the person in charge',
    'Garanti, süreler, bakım – sorumlu kişiye'
  ],
  ['Wer kümmert sich um was?', 'Who takes care of what?', 'Kim neyle ilgileniyor?'],
  [
    'Erinnerungen rund ums Haus bekommt nur, wer zuständig ist – z. B. Versicherungen Mama, Auto und Geräte Papa.',
    'Home reminders only go to the person in charge – e.g. insurance to Mum, car and appliances to Dad.',
    'Ev hatırlatmalarını yalnızca sorumlu kişi alır – örn. sigortalar anneye, araba ve cihazlar babaya.'
  ],
  ['Zuständigkeiten festlegen', 'Set who is in charge', 'Sorumlulukları belirle'],
  [
    'Wer bekommt Garantie, Verträge, Wartung …?',
    'Who gets warranty, contracts, maintenance …?',
    'Garanti, sözleşme, bakım … kime gitsin?'
  ],
  ['Was im Haushalt passiert ist', 'What happened in the household', 'Hanede neler oldu'],
  ['Für mich', 'For me', 'Benim için'],
  ['Zu tun', 'To do', 'Yapılacaklar'],
  [
    'Für dich gibt es gerade nichts. Schön!',
    'Nothing for you right now. Nice!',
    'Şu an senin için bir şey yok. Güzel!'
  ],
  ['Keine Erinnerungen.', 'No reminders.', 'Hatırlatma yok.'],
  ['Kinder & Eltern', 'Kids & parents', 'Çocuklar ve ebeveynler'],
  [
    'Kinder dürfen abhaken und eintragen. Löschen und Einstellungen ändern dürfen nur Erwachsene.',
    'Kids can tick off and add things. Only adults can delete and change settings.',
    'Çocuklar işaretleyip ekleyebilir. Silmek ve ayarları değiştirmek yalnızca yetişkinlere açık.'
  ],
  ['Sterne für Kinder', 'Stars for kids', 'Çocuklar için yıldızlar'],
  [
    'Jede erledigte Aufgabe bringt einen Stern',
    'Every finished task earns a star',
    'Biten her görev bir yıldız kazandırır'
  ],
  ['Kinder zählen halb', 'Kids count half', 'Çocuklar yarım sayılır'],
  [
    'Bei der fairen Verteilung bekommen Kinder weniger Aufgaben',
    'Kids get fewer tasks when sharing fairly',
    'Adil dağıtımda çocuklar daha az görev alır'
  ],
  ['Aufgaben nach Alter', 'Tasks by age', 'Yaşa göre görevler'],
  [
    'Bügeln, Kochen, Rasenmähen … bekommen nur Kinder, die alt genug sind. Dafür beim Kind den Geburtstag eintragen.',
    'Ironing, cooking, mowing … only go to kids who are old enough. Add the child’s birthday for this.',
    'Ütü, yemek, çim biçme … yalnızca yeterince büyük çocuklara verilir. Bunun için çocuğun doğum gününü girin.'
  ],
  ['Eltern-PIN', 'Parent PIN', 'Ebeveyn PIN’i'],
  ['Ist eingerichtet', 'Is set up', 'Ayarlandı'],
  [
    'Optional: Kinder können dann nicht ins Elternprofil wechseln',
    'Optional: kids then can’t switch to a parent profile',
    'İsteğe bağlı: çocuklar ebeveyn profiline geçemez'
  ],
  ['Festlegen', 'Set', 'Belirle'],
  ['Ändern', 'Change', 'Değiştir'],
  ['Extras', 'Extras', 'Ekstralar'],
  ['Nur was ihr braucht', 'Only what you need', 'Yalnızca ihtiyacınız olan'],
  ['Extras einschalten', 'Turn on extras', 'Ekstraları aç'],
  [
    'Eingeschaltetes erscheint unter „Mein Zuhause“.',
    'Extras you turn on appear under “My home”.',
    'Açtıklarınız “Evim” altında görünür.'
  ],
  ['Verträge & Abos', 'Contracts & subscriptions', 'Sözleşmeler ve abonelikler'],
  [
    'Kündigungsfristen nicht vergessen.',
    'Never miss a cancellation deadline.',
    'Fesih sürelerini unutmayın.'
  ],
  [
    'Fotos und Scans wichtiger Unterlagen an einem Ort.',
    'Photos and scans of important papers in one place.',
    'Önemli belgelerin fotoğraf ve taramaları tek yerde.'
  ],
  [
    'Ideen sammeln und rechtzeitig besorgen.',
    'Collect ideas and buy them in time.',
    'Fikir toplayın ve zamanında alın.'
  ],
  [
    'Schule, Kita und Hobbys der Kinder.',
    'School, daycare and the kids’ hobbies.',
    'Okul, kreş ve çocukların hobileri.'
  ],
  ['Fütterung, Tierarzt und Medikamente.', 'Feeding, vet and medicine.', 'Beslenme, veteriner ve ilaçlar.'],
  ['Räume und Reinigungsintervalle.', 'Rooms and cleaning intervals.', 'Odalar ve temizlik aralıkları.'],
  [
    'Wichtige Nummern und Infos für den Ernstfall.',
    'Important numbers and info for emergencies.',
    'Acil durumlar için önemli numaralar ve bilgiler.'
  ],
  [
    'Packlisten und Reisevorbereitung.',
    'Packing lists and trip planning.',
    'Bavul listeleri ve seyahat hazırlığı.'
  ],
  [
    'Geräte mit Kaufdatum, Garantie und Bedienungsanleitung.',
    'Appliances with purchase date, warranty and manual.',
    'Satın alma tarihi, garanti ve kılavuzuyla cihazlar.'
  ],
  [
    'Policen, Beiträge und Fälligkeiten.',
    'Policies, premiums and due dates.',
    'Poliçeler, primler ve vadeler.'
  ],
  ['Eintrag hinzufügen', 'Add entry', 'Kayıt ekle'],
  ['Gilt für dieses Gerät', 'Applies to this device', 'Bu cihaz için geçerli'],
  ['Darstellung', 'Appearance', 'Görünüm'],
  ['Feiertage im Kalender', 'Holidays in the calendar', 'Takvimde tatiller'],
  ['App & Updates', 'App & updates', 'Uygulama ve güncellemeler'],
  [
    'In dieser Vorschau geht das noch nicht. Sobald WirHaus eine eigene Internetadresse hat, steht hier der Knopf zum Installieren mit QR-Code.',
    'This does not work in the preview yet. Once WirHaus has its own web address, the install button with QR code will be here.',
    'Önizlemede bu henüz çalışmıyor. WirHaus’un kendi adresi olunca kurulum düğmesi ve QR kodu burada olacak.'
  ],
  [
    'In der Vorschau kannst du dir den Hinweis ansehen.',
    'In the preview you can look at the notice.',
    'Önizlemede bildirimi görebilirsin.'
  ],
  [
    'Neue Versionen werden automatisch gemeldet.',
    'New versions are announced automatically.',
    'Yeni sürümler otomatik bildirilir.'
  ],
  ['Nach Updates suchen', 'Check for updates', 'Güncellemeleri ara'],
  ['Update-Hinweis zeigen', 'Show update notice', 'Güncelleme bildirimini göster'],
  ['WirHaus kennenlernen', 'Get to know WirHaus', 'WirHaus’u tanı'],
  [
    'Tour, Tipps und Erklärungen – jederzeit wieder.',
    'Tour, tips and explanations – any time.',
    'Tur, ipuçları ve açıklamalar – istediğin zaman.'
  ],
  ['Tipps & Erklärungen', 'Tips & explanations', 'İpuçları ve açıklamalar'],
  ['Haushalt neu einrichten', 'Set up the household again', 'Haneyi yeniden kur'],
  ['Jemanden einladen', 'Invite someone', 'Birini davet et'],
  [
    'Für Tester: Testhaushalte und Selbsttest',
    'For testers: test households and self-test',
    'Test edenler için: test haneleri ve öz test'
  ],
  [
    '30 erfundene Testhaushalte: 24 Familien mit Kindern, 6 Paare ohne Kinder. Euer eigener Haushalt bleibt erhalten.',
    '30 made-up test households: 24 families with kids, 6 couples without. Your own household is kept.',
    '30 hayali test hanesi: çocuklu 24 aile, çocuksuz 6 çift. Kendi haneniz korunur.'
  ],
  ['Haushalt anzeigen', 'Show household', 'Haneyi göster'],
  ['Selbsttest starten', 'Start self-test', 'Öz testi başlat'],
  ['Eigenen Haushalt zurücksetzen', 'Reset own household', 'Kendi haneni sıfırla'],
  // Termin-Arten
  ['Arzttermin', 'Doctor', 'Doktor randevusu'],
  ['Geburtstag', 'Birthday', 'Doğum günü'],
  ['Schule & Kita', 'School & daycare', 'Okul ve kreş'],
  ['Freizeit', 'Leisure', 'Boş zaman'],
  ['Müllabfuhr', 'Bin collection', 'Çöp toplama'],
  ['Feiertag', 'Public holiday', 'Resmî tatil'],
  // 0.9.5: Schriftgröße, Teilen
  ['Schriftgröße', 'Text size', 'Yazı boyutu'],
  ['Normal', 'Normal', 'Normal'],
  ['Groß', 'Large', 'Büyük'],
  ['Sehr groß', 'Extra large', 'Çok büyük'],
  ['Liste teilen', 'Share list', 'Listeyi paylaş'],
  [
    'Per WhatsApp, SMS oder Mail – z. B. an Oma',
    'Via WhatsApp, text or email – e.g. to grandma',
    'WhatsApp, SMS veya e-posta ile – örneğin büyükanneye'
  ],
  ['Geteilt mit WirHaus', 'Shared with WirHaus', 'WirHaus ile paylaşıldı'],
  ['Was soll daraus werden?', 'What should this become?', 'Bu ne olsun?'],
  ['Auf die Einkaufsliste', 'Add to shopping list', 'Alışveriş listesine'],
  ['Als Artikel eintragen', 'Add as an item', 'Ürün olarak ekle'],
  ['Als Aufgabe', 'As a task', 'Görev olarak'],
  ['Wird fair verteilt', 'Shared out fairly', 'Adilce dağıtılır'],
  ['Als Termin', 'As an appointment', 'Randevu olarak'],
  [
    'Datum und Uhrzeit wählst du gleich',
    'You pick the date and time next',
    'Tarih ve saati birazdan seçersin'
  ],
  ['An die Pinnwand', 'Pin to the board', 'Panoya as'],
  [
    'Für alle sichtbar, z. B. Rezept oder Info',
    'Visible to everyone, e.g. a recipe or info',
    'Herkes görür, örn. tarif veya bilgi'
  ],
  ['Anders teilen (SMS, Mail …)', 'Share another way (text, email …)', 'Başka yolla paylaş (SMS, e-posta …)'],
  ['Anders teilen …', 'Share another way …', 'Başka yolla paylaş …'],
  ['Auf die Pinnwand gelegt', 'Pinned to the board', 'Panoya asıldı'],
  ['Die Liste ist leer', 'The list is empty', 'Liste boş'],
  // Startseite gestalten
  ['Startseite', 'Home screen', 'Ana ekran'],
  ['Startseite gestalten', 'Customise home screen', 'Ana ekranı düzenle'],
  ['Startseite anpassen', 'Customise home screen', 'Ana ekranı düzenle'],
  ['Ziehen zum Verschieben', 'Drag to move', 'Taşımak için sürükle'],
  ['Kachel', 'Tile', 'Kutucuk'],
  ['Fertig', 'Done', 'Bitti'],
  ['Wie am Anfang', 'Reset', 'Başlangıçtaki gibi'],
  ['Schnell eintragen', 'Quick add', 'Hızlı ekle'],
  [
    'Knöpfe für Aufgabe, Termin und Einkauf',
    'Buttons for task, appointment and shopping',
    'Görev, randevu ve alışveriş düğmeleri'
  ],
  ['Nächster Termin', 'Next appointment', 'Sonraki randevu'],
  ['Mit Countdown bis zum Beginn', 'With a countdown to the start', 'Başlangıca geri sayımla'],
  ['Wichtige Hinweise', 'Important notices', 'Önemli uyarılar'],
  [
    'Was gerade eure Aufmerksamkeit braucht',
    'What needs your attention right now',
    'Şu an dikkatinizi gerektirenler'
  ],
  [
    'Aufgaben, Termine und Essen von heute',
    'Today’s tasks, appointments and meals',
    'Bugünün görevleri, randevuları ve yemeği'
  ],
  ['Wer hat was offen, wer ist unterwegs', 'Who has what open, who is away', 'Kimin neyi açık, kim dışarıda'],
  ['Was gerade fehlt', 'What is missing right now', 'Şu an eksik olanlar'],
  ['Demnächst', 'Coming up', 'Yakında'],
  [
    'Die nächsten Termine der kommenden 14 Tage',
    'Appointments in the next 14 days',
    'Önümüzdeki 14 günün randevuları'
  ],
  [
    'Keine Termine in den nächsten 14 Tagen.',
    'No appointments in the next 14 days.',
    'Önümüzdeki 14 günde randevu yok.'
  ],
  ['Essen der nächsten Tage', 'Meals for the next days', 'Önümüzdeki günlerin yemekleri'],
  [
    'Was es heute, morgen und übermorgen gibt',
    'What’s on today, tomorrow and the day after',
    'Bugün, yarın ve öbür gün ne var'
  ],
  ['Noch offen – antippen', 'Not planned yet – tap', 'Henüz yok – dokun'],
  ['Die neuesten Zettel für alle', 'The latest notes for everyone', 'Herkes için en yeni notlar'],
  ['Noch nichts angepinnt.', 'Nothing pinned yet.', 'Henüz bir şey asılmadı.'],
  ['gerade nichts zu zeigen', 'nothing to show right now', 'şu an gösterilecek bir şey yok'],
  ['Startseite wie am Anfang', 'Home screen reset', 'Ana ekran sıfırlandı'],
  [
    'Tipp: Auf der Startseite eine Kachel gedrückt halten, dann könnt ihr sie mit dem Finger verschieben – wie beim iPhone.',
    'Tip: press and hold a tile on the home screen, then drag it with your finger – just like on an iPhone.',
    'İpucu: Ana ekranda bir kutucuğa basılı tutun, sonra parmağınızla taşıyın – iPhone’daki gibi.'
  ],
  [
    'Ziehen zum Verschieben · „–“ blendet aus',
    'Drag to move · “–” hides a tile',
    'Taşımak için sürükle · „–“ gizler'
  ],
  // Suche
  ['Suchen', 'Search', 'Ara'],
  ['Was sucht ihr?', 'What are you looking for?', 'Ne arıyorsunuz?'],
  ['Suchbegriff', 'Search term', 'Arama terimi'],
  ['Zuletzt gesucht', 'Recent searches', 'Son aramalar'],
  ['Treffer', 'results', 'sonuç'],
  ['Erledigt', 'Done', 'Tamamlandı'],
  ['Schon gekauft', 'Already bought', 'Zaten alındı'],
  ['Essensplan', 'Meal plan', 'Yemek planı'],
  ['Personen', 'People', 'Kişiler'],
  [
    'Sucht in Aufgaben, Terminen, Einkauf, Essensplan, Personen und allem unter „Mein Zuhause“ – z. B. „Zahnarzt“, „Milch“ oder „WLAN“.',
    'Searches tasks, appointments, shopping, meal plan, people and everything under “My home” – e.g. “dentist”, “milk” or “Wi-Fi”.',
    'Görevlerde, randevularda, alışverişte, yemek planında, kişilerde ve „Evim“ altındaki her şeyde arar – örn. „diş hekimi“, „süt“ veya „WLAN“.'
  ],
  // Zeitmaschine
  ['Zeitmaschine', 'Time machine', 'Zaman makinesi'],
  ['Zurückspringen', 'Go back', 'Geri dön'],
  ['Zurückspringen?', 'Go back?', 'Geri dönülsün mü?'],
  [
    'Ab morgen liegt hier die erste Sicherung.',
    'The first backup will be here from tomorrow.',
    'İlk yedek yarından itibaren burada olacak.'
  ],
  ['Diese Sicherung gibt es nicht mehr', 'This backup no longer exists', 'Bu yedek artık yok'],
  [
    'Zurückgesprungen – der vorherige Stand liegt in der Zeitmaschine',
    'Restored – the previous state is in the time machine',
    'Geri dönüldü – önceki durum zaman makinesinde'
  ],
  // Unser Jahr
  ['Unser Jahr', 'Our year', 'Yılımız'],
  [
    'Euer Jahresrückblick mit allen Zahlen',
    'Your year in review with all the numbers',
    'Tüm rakamlarla yıl özetiniz'
  ],
  [
    'Was ihr dieses Jahr gemeinsam geschafft habt',
    'What you achieved together this year',
    'Bu yıl birlikte başardıklarınız'
  ],
  ['Aufgaben gemeinsam erledigt', 'tasks done together', 'birlikte tamamlanan görev'],
  ['Aufgabe gemeinsam erledigt', 'task done together', 'birlikte tamamlanan görev'],
  ['Termine im Kalender', 'appointments in the calendar', 'takvimdeki randevu'],
  ['Termin im Kalender', 'appointment in the calendar', 'takvimdeki randevu'],
  ['Übers Jahr', 'Over the year', 'Yıl boyunca'],
  ['Wer hat wie viel geschafft?', 'Who did how much?', 'Kim ne kadar yaptı?'],
  ['Fleißigster Monat', 'Busiest month', 'En yoğun ay'],
  ['Fleißigster Tag', 'Busiest day', 'En yoğun gün'],
  ['Lieblingsessen', 'Favourite meal', 'En sevilen yemek'],
  ['Am häufigsten erledigt', 'Done most often', 'En sık yapılanlar'],
  // Speicherschutz
  ['Speicher', 'Storage', 'Depolama'],
  ['⚠️ Speicher voll', '⚠️ Storage full', '⚠️ Depolama dolu'],
  [
    'Neue Änderungen werden gerade nicht gespeichert.',
    'New changes are currently not being saved.',
    'Yeni değişiklikler şu an kaydedilmiyor.'
  ],
  ['Was tun?', 'What to do?', 'Ne yapmalı?'],
  ['Speicher voll – was tun?', 'Storage full – what to do?', 'Depolama dolu – ne yapmalı?'],
  ['Zeitmaschine leeren', 'Empty time machine', 'Zaman makinesini boşalt'],
  ['Zeitmaschine leeren?', 'Empty the time machine?', 'Zaman makinesi boşaltılsın mı?'],
  ['Leeren', 'Empty', 'Boşalt'],
  ['Zeitmaschine geleert', 'Time machine emptied', 'Zaman makinesi boşaltıldı'],
  ['Wieder gespeichert ✓', 'Saved again ✓', 'Tekrar kaydedildi ✓'],
  ['Eure Daten konnten nicht gelesen werden', 'Your data could not be read', 'Verileriniz okunamadı'],
  ['Stand aus der Zeitmaschine holen', 'Restore from the time machine', 'Zaman makinesinden geri yükle'],
  ['Beschädigte Daten herunterladen', 'Download damaged data', 'Bozuk verileri indir'],
  ['Neu anfangen', 'Start over', 'Yeniden başla'],
  [
    'Tipp: Als App installieren, dann löscht das Handy nichts von selbst.',
    'Tip: install as an app so the phone never deletes anything by itself.',
    'İpucu: Uygulama olarak yükleyin, telefon hiçbir şeyi kendiliğinden silmez.'
  ],
  // Wochenplan
  ['Wochenplan drucken', 'Print weekly plan', 'Haftalık planı yazdır'],
  [
    'Für den Kühlschrank – mit Kästchen zum Abhaken',
    'For the fridge – with boxes to tick',
    'Buzdolabı için – işaretleme kutularıyla'
  ],
  ['Wochenplan', 'Weekly plan', 'Haftalık plan'],
  ['Diese Woche', 'This week', 'Bu hafta'],
  ['Nächste Woche', 'Next week', 'Gelecek hafta'],
  ['Einkaufsliste mitdrucken', 'Include shopping list', 'Alışveriş listesini de yazdır'],
  ['Drucken', 'Print', 'Yazdır'],
  ['Tag', 'Day', 'Gün'],
  ['Essen', 'Meals', 'Yemek'],
  ['Noch offen', 'Still open', 'Hâlâ açık'],
  [
    'Tipp: Im Druckmenü des Handys geht auch „Als PDF speichern“ – z. B. zum Weiterschicken.',
    'Tip: the phone’s print menu can also “Save as PDF” – e.g. to send it on.',
    'İpucu: Telefonun yazdırma menüsünde „PDF olarak kaydet“ de var – örn. göndermek için.'
  ]
].forEach(([de, en, trk]) => {
  I18N.en[de] = en;
  I18N.tr[de] = trk;
});
// Einstellungen als Übersicht (1.4.8): Kopfzeilen der Bereiche und ihr Stand
[
  [
    'Tippt auf einen Bereich, um ihn zu öffnen.',
    'Tap a section to open it.',
    'Açmak için bir bölüme dokunun.'
  ],
  [
    'Name, Aussehen und vieles mehr ändern sich noch.',
    'Name, look and much more will still change.',
    'Ad, görünüm ve daha fazlası hâlâ değişecek.'
  ],
  ['Nur auf diesem Gerät', 'Only on this device', 'Yalnızca bu cihazda'],
  ['Geteilt', 'Shared', 'Paylaşılıyor'],
  ['Sterne an', 'Stars on', 'Yıldızlar açık'],
  ['Sterne aus', 'Stars off', 'Yıldızlar kapalı'],
  ['Eltern-PIN gesetzt', 'Parent PIN set', 'Ebeveyn PIN’i ayarlı'],
  ['ohne Eltern-PIN', 'no parent PIN', 'Ebeveyn PIN’i yok'],
  ['Sicherung', 'Backup', 'Yedek'],
  ['Feedback, Problem melden', 'Feedback, report a problem', 'Geri bildirim, sorun bildir'],
  ['z. B. Bad putzen', 'e.g. clean the bathroom', 'örn. banyoyu temizle'],
  ['Mein Profil', 'My profile', 'Profilim'],
  ['Haushalt & Mitglieder', 'Household & members', 'Hane ve üyeler'],
  ['Datenschutz & Daten', 'Privacy & data', 'Gizlilik ve veriler'],
  ['Über WirHaus', 'About WirHaus', 'WirHaus hakkında'],
  ['Einstellung suchen …', 'Search settings …', 'Ayar ara …'],
  ['Einstellung suchen', 'Search settings', 'Ayar ara'],
  [
    'Nichts gefunden. Probiert ein anderes Wort, z. B. „Sprache“ oder „Sicherung“.',
    'Nothing found. Try another word, e.g. “language” or “backup”.',
    'Bir şey bulunamadı. Başka bir kelime deneyin, örn. “dil” veya “yedek”.'
  ],
  ['Profil bearbeiten', 'Edit profile', 'Profili düzenle'],
  ['Noch nicht gewählt', 'Not chosen yet', 'Henüz seçilmedi'],
  ['Kopie in Frankfurt (EU)', 'Copy in Frankfurt (EU)', 'Kopyası Frankfurt’ta (AB)'],
  ['Alles auf diesem Gerät', 'Everything on this device', 'Her şey bu cihazda'],
  ['installiert', 'installed', 'yüklü'],
  ['Updates', 'Updates', 'Güncellemeler'],
  [
    'Der gemeinsame Kalender, die Aufgaben und die Einkaufsliste für euer Zuhause. Ohne Werbung, ohne Tracking.',
    'The shared calendar, tasks and shopping list for your home. No ads, no tracking.',
    'Eviniz için ortak takvim, görevler ve alışveriş listesi. Reklamsız, takipsiz.'
  ],
  ['Infoseite', 'Info page', 'Bilgi sayfası'],
  ['Datenschutzerklärung', 'Privacy policy', 'Gizlilik politikası'],
  ['Impressum', 'Legal notice', 'Künye'],
  [
    'Jemanden ausschließen, der schon beigetreten ist, geht im Moment nur so: „Online-Daten löschen“ und den Haushalt danach neu teilen.',
    'To remove someone who has already joined, for now you have to “Delete online data” and share the household again.',
    'Zaten katılmış birini çıkarmak şimdilik yalnızca şöyle mümkün: “Çevrimiçi verileri sil” ve ardından haneyi yeniden paylaş.'
  ],
  [
    'Der jetzige Stand wird vorher in der Zeitmaschine gesichert (Einstellungen → Datenschutz & Daten).',
    'Your current data is saved in the time machine first (Settings → Privacy & data).',
    'Mevcut durum önce zaman makinesine kaydedilir (Ayarlar → Gizlilik ve veriler).'
  ],
  ['Vorsicht', 'Careful', 'Dikkat'],
  [
    'Geändert – aber dieses Gerät erlaubt kein Speichern. Nach dem Schließen gilt wieder die alte Einstellung.',
    'Changed – but this device does not allow saving. After closing, the old setting applies again.',
    'Değiştirildi – ancak bu cihaz kaydetmeye izin vermiyor. Kapattıktan sonra eski ayar geçerli olur.'
  ],
  ['Dieses Gerät trennen', 'Disconnect this device', 'Bu cihazın bağlantısını kes'],
  ['z. B. Elternabend', 'e.g. parents’ evening', 'örn. veli toplantısı'],
  ['Alle Handys sehen dasselbe.', 'All phones see the same.', 'Tüm telefonlar aynı şeyi görür.'],
  [
    'Jede Person bekommt nur, was sie betrifft.',
    'Everyone only gets what concerns them.',
    'Herkes yalnızca kendisini ilgilendireni alır.'
  ],
  ['Gilt nur für dieses Gerät.', 'Applies to this device only.', 'Yalnızca bu cihaz için geçerli.'],
  [
    'Nur was ihr braucht. Eingeschaltetes erscheint unter „Mein Zuhause“.',
    'Only what you need. What you switch on appears under “My home”.',
    'Yalnızca ihtiyacınız olan. Açtıklarınız „Evim“ altında görünür.'
  ],
  ['1 Person', '1 person', '1 kişi'],
  ['Noch keine Einträge.', 'No entries yet.', 'Henüz kayıt yok.'],
  [
    'Noch keine Einträge. Lege den ersten an.',
    'No entries yet. Add the first one.',
    'Henüz kayıt yok. İlkini ekle.'
  ],
  ['Zum Beispiel:', 'For example:', 'Örneğin:'],
  [
    'WLAN-Passwort, Müllabfuhr, Abholzeiten der Kita',
    'Wi-Fi password, bin collection, daycare pick-up times',
    'Wi-Fi şifresi, çöp toplama, kreş alma saatleri'
  ],
  [
    'Waschmaschine, Kühlschrank, Fernseher',
    'Washing machine, fridge, TV',
    'Çamaşır makinesi, buzdolabı, televizyon'
  ],
  ['Wohnzimmer, Kinderzimmer, Bad', 'Living room, kids’ room, bathroom', 'Oturma odası, çocuk odası, banyo'],
  [
    'Haftpflicht, Hausrat, Autoversicherung',
    'Liability, home contents, car insurance',
    'Sorumluluk, ev eşyası, araç sigortası'
  ],
  [
    'Reisepässe, Impfpässe, Ersatzschlüssel',
    'Passports, vaccination cards, spare keys',
    'Pasaportlar, aşı kartları, yedek anahtarlar'
  ],
  [
    'Heizung warten, Rauchmelder testen, Filter wechseln',
    'Service the heating, test smoke alarms, change filters',
    'Kombi bakımı, duman dedektörü testi, filtre değişimi'
  ],
  [
    'Hausmeister, Elektriker, Kinderarzt',
    'Caretaker, electrician, paediatrician',
    'Kapıcı, elektrikçi, çocuk doktoru'
  ],
  ['Lebensmittel, Tanken, Kita-Beitrag', 'Groceries, fuel, daycare fees', 'Market, yakıt, kreş ücreti'],
  [
    'Handyvertrag, Strom, Streaming-Abo',
    'Phone contract, electricity, streaming',
    'Telefon sözleşmesi, elektrik, dijital yayın aboneliği'
  ],
  [
    'Mietvertrag, Zeugnisse, Kaufbelege',
    'Rental contract, certificates, receipts',
    'Kira sözleşmesi, karneler, faturalar'
  ],
  [
    'Omas Geburtstag, Weihnachten, Hochzeitstag',
    'Grandma’s birthday, Christmas, anniversary',
    'Büyükannenin doğum günü, yılbaşı, evlilik yıl dönümü'
  ],
  [
    'Schwimmkurs, Elternabend, Fußballtraining',
    'Swimming lessons, parents’ evening, football practice',
    'Yüzme kursu, veli toplantısı, futbol antrenmanı'
  ],
  ['Impfung, Futter, Wurmkur', 'Vaccination, food, deworming', 'Aşı, mama, parazit ilacı'],
  [
    'Bad putzen, Staubsaugen, Fenster putzen',
    'Clean the bathroom, vacuum, clean windows',
    'Banyo temizliği, süpürge, cam silme'
  ],
  [
    'Hausarzt, Giftnotruf, Nachbarn mit Ersatzschlüssel',
    'GP, poison control, neighbours with a spare key',
    'Aile hekimi, zehir danışma hattı, yedek anahtarı olan komşular'
  ],
  [
    'Packliste, Reisepässe prüfen, Blumen gießen lassen',
    'Packing list, check passports, arrange plant watering',
    'Bavul listesi, pasaport kontrolü, çiçekleri sulatmak'
  ]
].forEach(([de, en, trk]) => {
  I18N.en[de] = en;
  I18N.tr[de] = trk;
});
I18P.en.push(
  [/^(.+): an$/, '$1: on'],
  [/^(.+): aus$/, '$1: off'],
  [/^(\d+) Personen$/, '$1 people'],
  [/^(\d+) von (\d+) an$/, '$1 of $2 on'],
  [/^(\d+) von (\d+) eingeschaltet$/, '$1 of $2 switched on']
);
I18P.tr.push(
  [/^(.+): an$/, '$1: açık'],
  [/^(.+): aus$/, '$1: kapalı'],
  [/^(\d+) Personen$/, '$1 kişi'],
  [/^(\d+) von (\d+) an$/, '$1 / $2 açık'],
  [/^(\d+) von (\d+) eingeschaltet$/, '$1 / $2 açık']
);
// Wiederholungen, auch mit ↻ davor (z. B. „Freizeit · Tom · ↻ Wöchentlich“)
[
  ['Einmalig', 'Once', 'Bir kez'],
  ['Täglich', 'Daily', 'Günlük'],
  ['Wöchentlich', 'Weekly', 'Haftalık'],
  ['Alle 2 Wochen', 'Every 2 weeks', '2 haftada bir'],
  ['Monatlich', 'Monthly', 'Aylık'],
  ['Jährlich', 'Yearly', 'Yıllık']
].forEach(([de, en, trk]) => {
  I18N.en[de] = I18N.en['↻ ' + de] = en;
  I18N.tr[de] = trk;
  I18N.tr['↻ ' + de] = '↻ ' + trk;
  I18N.en['↻ ' + de] = '↻ ' + en;
});
I18P.en.push(
  [/^(.+) und (\d+) weitere$/, '$1 and $2 more'],
  [/^(\d+) freie Tage mit Ideen füllen$/, 'Fill $1 free days with ideas'],
  [/^gekauft (.+)$/, 'bought $1'],
  [/^Garantie bis (.+)$/, 'warranty until $1'],
  [/^Anleitung: (.+)$/, 'manual: $1'],
  [/^fällig (.+)$/, 'due $1'],
  [/^alle (\d+) Tage$/, 'every $1 days'],
  [/^alle (\d+) Monate$/, 'every $1 months'],
  [/^nächstes Mal: (.+)$/, 'next: $1'],
  [/^Zusammen (.+) pro Monat$/, '$1 per month in total'],
  [/^(.+)\/Monat$/, '$1/month'],
  [/^(.+): fällig in (\d+) Tagen$/, '$1: due in $2 days'],
  [/^Putzplan: (.+) ist dran$/, 'Cleaning: $1 is due'],
  [/^Version ([\d.]+)$/, 'Version $1'],
  [
    /^Alles von „(.+)“ als Datei aufs Handy oder in die Cloud legen – falls mal etwas schiefgeht\.$/,
    'Save everything from “$1” as a file on your phone or in the cloud – in case something goes wrong.'
  ],
  [
    /^(\d+) von (\d+) Gerichten aus (\d+) Küchen passen zu euch\. (.+)$/,
    '$1 of $2 dishes from $3 cuisines suit you.'
  ]
);
I18P.tr.push(
  [/^(.+) und (\d+) weitere$/, '$1 ve $2 tane daha'],
  [/^(\d+) freie Tage mit Ideen füllen$/, '$1 boş günü fikirlerle doldur'],
  [/^gekauft (.+)$/, 'alındı: $1'],
  [/^Garantie bis (.+)$/, 'garanti bitişi: $1'],
  [/^Anleitung: (.+)$/, 'kılavuz: $1'],
  [/^fällig (.+)$/, 'vade: $1'],
  [/^alle (\d+) Tage$/, 'her $1 günde bir'],
  [/^alle (\d+) Monate$/, 'her $1 ayda bir'],
  [/^nächstes Mal: (.+)$/, 'sonraki: $1'],
  [/^Zusammen (.+) pro Monat$/, 'toplam aylık $1'],
  [/^(.+)\/Monat$/, '$1/ay'],
  [/^(.+): fällig in (\d+) Tagen$/, '$1: $2 gün içinde vadesi doluyor'],
  [/^Putzplan: (.+) ist dran$/, 'Temizlik: $1 sırası geldi'],
  [/^Version ([\d.]+)$/, 'Sürüm $1'],
  [
    /^Alles von „(.+)“ als Datei aufs Handy oder in die Cloud legen – falls mal etwas schiefgeht\.$/,
    '“$1” içindeki her şeyi dosya olarak telefona veya buluta kaydet – bir şey ters giderse diye.'
  ],
  [
    /^(\d+) von (\d+) Gerichten aus (\d+) Küchen passen zu euch\. (.+)$/,
    '$3 mutfaktan $2 yemeğin $1 tanesi size uyuyor.'
  ]
);

function trText(s) {
  const D = I18N[LANG],
    k = s.trim();
  if (!k) return null;
  if (D[k] != null) return s.replace(k, D[k]);
  for (const [re, to] of I18P[LANG]) if (re.test(k)) return s.replace(k, k.replace(re, to));
  const g = k.match(/^([^,]+), (.+)$/);
  // „Heute, 8. Dez.“ – nur mit Zahl dahinter, sonst würden Sätze halb übersetzt
  if (g && D[g[1]] != null && /\d/.test(g[2])) return s.replace(k, D[g[1]] + ', ' + g[2]);
  const W = I18W[LANG];
  let ch = false;
  const out = k
    .split(/(\s*·\s*)/)
    .map(p => {
      if (D[p] != null) {
        ch = true;
        return D[p];
      }
      if (W[p] != null) {
        ch = true;
        return W[p];
      }
      for (const [re, to] of I18P[LANG])
        if (re.test(p)) {
          ch = true;
          // Datum im Rest mit übersetzen („nächstes Mal: Heute“, „bis 8. Dez. 2026“)
          return p
            .replace(re, to)
            .replace(/\b(Heute|Morgen|Gestern|Übermorgen)\b|[A-Za-zÄÖÜäöüß]+\.(?= \d)/g, w =>
              W[w] != null ? W[w] : D[w] != null ? D[w] : w
            );
        }
      if (/\d/.test(p) && p.length < 40) {
        const q = p.replace(/[A-Za-zÄÖÜäöüß]+\.?/g, w => (W[w] != null ? ((ch = true), W[w]) : w));
        return q;
      }
      return p;
    })
    .join('');
  return ch ? s.replace(k, out) : null;
}
function tr(root) {
  if (LANG === 'de' || TEST || !root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  const list = [];
  while ((n = w.nextNode())) list.push(n);
  for (const t of list) {
    const p = t.parentNode;
    if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName) || p.closest('[data-notr]')) continue;
    const r = trText(t.nodeValue);
    if (r != null) t.nodeValue = r;
  }
  root.querySelectorAll('[placeholder],[aria-label]').forEach(el => {
    for (const a of ['placeholder', 'aria-label']) {
      const v = el.getAttribute(a);
      if (v) {
        const r = trText(v);
        if (r != null) el.setAttribute(a, r);
      }
    }
  });
}
function trAll() {
  if (LANG === 'de' || TEST) return;
  tr(view);
  tr(document.querySelector('nav'));
  tr(document.querySelector('.top'));
}
document.documentElement.lang = LANG;
