// Sichert Zahlen und Zusagen, die beim Kunden landen: Ein Design-Umbau darf sie
// nicht still verändern. Werte nur nach Rücksprache mit Waldemar Brauer anpassen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';

// Geschützte Leerzeichen (Satzregel CD) für den Textvergleich normalisieren
const startseite = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8').replace(/\u00a0/g, ' ');
const artikelText = readFileSync(new URL('../src/content/articles.json', import.meta.url), 'utf8');

test('Preise der drei Angebote', () => {
  for (const preis of ['ab 2.900 €', 'ab 4.800 €', '2.500 € pro Jahr']) {
    assert.ok(startseite.includes(preis), `Preis "${preis}" fehlt`);
  }
});

test('Garantie bleibt an Quickcheck, Schwelle und Berechnung gebunden', () => {
  for (const zeile of [
    'Quickcheck · bei Energiekosten ab 200.000 € pro Jahr',
    'rechnerisches Einsparpotenzial pro Jahr, mindestens',
    'berechnete Amortisation der Maßnahmen',
    'Honorar, wenn der Quickcheck das nicht ausweist',
  ]) {
    assert.ok(startseite.includes(zeile), `Garantiezeile "${zeile}" fehlt`);
  }
});

test('Novelle wird nicht als beschlossen dargestellt', () => {
  assert.ok(startseite.includes('Novelle im Verfahren'));
  for (const text of [startseite, artikelText]) {
    assert.doesNotMatch(text, /Novelle[^.]{0,80}beschlossen|beschlossene Novelle/i);
  }
});

// Review W. Brauer, Umsetzung 12/2026
const basis = readFileSync(new URL('../src/layouts/Base.astro', import.meta.url), 'utf8');
const fluss = readFileSync(new URL('../src/components/Energiefluss.astro', import.meta.url), 'utf8');
const daten = readFileSync(new URL('../src/data/bess.ts', import.meta.url), 'utf8');

test('Navigation: Portfolio, Ablauf, Über uns, Wissen – keine „Standorte“', () => {
  for (const punkt of ["label: 'Portfolio'", "label: 'Ablauf'", "label: 'Über uns'", "label: 'Wissen'"]) {
    assert.ok(basis.includes(punkt), `Navigationspunkt ${punkt} fehlt`);
  }
  assert.doesNotMatch(basis, /label: 'Standorte'/);
  for (const anker of ['id="portfolio"', 'id="ablauf"', 'id="ueber-uns"']) {
    assert.ok(startseite.includes(anker), `Sprungziel ${anker} fehlt`);
  }
});

test('Energieflussbild: Wärme am Erdgas, Beleuchtung und Netzverluste vorhanden', () => {
  assert.ok(fluss.includes("name: 'Beleuchtung'"));
  assert.ok(fluss.includes("name: 'Netzverluste'"));
  // Erdgas-Block 120–320: der Wärmestrom muss vollständig darin liegen
  assert.match(fluss, /name: 'Erdgas', von: 120, bis: 320/);
  assert.match(fluss, /name: 'Raum- & Prozesswärme', quelle: \[155, 320\]/);
  // Druckluft und Kälte hängen allein am Strom (Block 320–620)
  assert.match(fluss, /name: 'Druckluft', quelle: \[4\d\d, 4\d\d\]/);
  assert.match(fluss, /name: 'Kälte', quelle: \[4\d\d, 5\d\d\]/);
});

test('Über uns: Vision, Schwerpunkt und aufklappbare Rubriken', () => {
  assert.ok(startseite.includes('Weniger Verluste. Mehr Wert.'));
  assert.ok(startseite.includes('Für Unternehmen – und die Umwelt.'));
  assert.ok(daten.includes('Innovative Energieversorgungskonzepte zur wirtschaftlichen Dekarbonisierung'));
  for (const rubrik of ['Berufs- und Projekterfahrungen', 'Qualifikationen', 'Schwerpunkte']) {
    assert.ok(startseite.includes(`<summary>${rubrik}</summary>`), `Rubrik ${rubrik} fehlt`);
  }
});

test('Keine öffentliche Erwähnung der App (Wunsch W. Brauer)', () => {
  for (const text of [startseite, daten]) {
    assert.doesNotMatch(text, /iOS|EffiFox/i);
  }
});

// Gestaltung: auf Wunsch von W. Brauer (05.12.2026) grafisch beim klassenmedia-Entwurf
const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');

test('Gestaltung wie im klassenmedia-Entwurf: Barlow, dunkles Petrol, Farbverlauf-Wörter', () => {
  assert.ok(css.includes("'Barlow'") && css.includes("'Barlow Semi Condensed'"));
  assert.ok(basis.includes('@fontsource/barlow/') && basis.includes('@fontsource/barlow-semi-condensed/'));
  assert.ok(css.includes('--deep: #0e2a33;'));
  assert.ok(css.includes('.hl {'));
  assert.doesNotMatch(basis + startseite, /Libre Franklin|Didact Gothic|class="bh/);
});

test('Claim in Originalschreibweise, Adresse Weingarten, 105 Energieanalysen', () => {
  assert.ok(startseite.includes('„WENIGER bringt MEHR!“'));
  assert.doesNotMatch(startseite, /Weniger bringt mehr/);
  assert.ok(daten.includes("strasse: 'Rudolf-Diesel-Straße 14/1'") && daten.includes("ort: 'Weingarten (Baden)'"));
  assert.ok(daten.includes("analysen: 'über 105'"));
  assert.doesNotMatch(startseite + daten, /Bruchsaler Str/);
});

// Ganze Zeilen statt Teilbegriffe: Beim Kürzen fallen sonst Bedingungen still weg
// (Lehre aus V8, z. B. „bei mehreren Standorten“ in der Honorarzeile).
const ohneNbsp = (pfad) => readFileSync(new URL(pfad, import.meta.url), 'utf8').replace(/\u00a0/g, ' ');
const analyseSeite = ohneNbsp('../src/pages/energieeffizienzanalyse/index.astro');
const datenText = daten.replace(/\u00a0/g, ' ');

test('Honorarzeilen der Startseite vollständig', () => {
  for (const zeile of [
    "priceNote: 'zzgl. USt. und Reisekosten · Ein Standort bis 5 GWh: 4.800 €, von 5 bis 20 GWh: 5.800 €. Darüber und bei mehreren Standorten erstellen wir ein individuelles Angebot.'",
    "'Rückfragen zum Bericht bis drei Monate nach der Abschlussbesprechung inklusive'",
    "'Bis zu 16 Stunden Serviceleistung pro Jahr'",
    "'Einsetzbar für Umsetzung, Förderanträge und die jährliche Fortschreibung Ihres Umsetzungsplans (nach dem Regierungsentwurf künftig Pflicht)'",
    "price: 'ab 2.900 €'",
    "priceNote: 'zzgl. USt. und Reisekosten · Den genauen Preis stimmen wir nach Größe und Aufbau Ihres Betriebs im Vorgespräch ab.'",
    'Ein Energieaudit nach DIN EN 16247-1 kostet bei BESS Consulting für einen Standort bis 5 GWh Jahresverbrauch 4.800 €, von 5 bis 20 GWh 5.800 €, jeweils zuzüglich Umsatzsteuer und Reisekosten. Für größere Verbräuche und mehrere Standorte erstellen wir ein individuelles Angebot. Das Audit mit 48 Monaten Umsetzungsbegleitung kostet für einen Standort, unabhängig vom Verbrauch, 2.500 € pro Jahr bei fester Laufzeit von vier Jahren, insgesamt 10.000 €, das Audit eingeschlossen. Bei mehreren Standorten erstellen wir ein individuelles Angebot.',
    "priceNote: 'zzgl. USt. und Reisekosten · Ein Standort, jede Betriebsgröße: feste Laufzeit vier Jahre, insgesamt 10.000 €, Energieaudit enthalten. Mehrere Standorte: individuelles Angebot. Pflichtaudits fördert das BAFA nur in Ausnahmefällen. Ob für Sie eine Förderung infrage kommt, prüfen wir vor der Beauftragung.'",
  ]) {
    assert.ok(startseite.includes(zeile), `Zeile fehlt oder wurde verändert: ${zeile.slice(0, 90)}`);
  }
});

test('Garantietext mit allen Bedingungen', () => {
  const garantie = startseite.replace(/\s+/g, ' ');
  for (const satz of [
    'Bei Energiekosten ab 200.000 € pro Jahr garantieren wir, dass der Quickcheck nicht- oder geringinvestive Maßnahmen mit einem rechnerischen Einsparpotenzial von mindestens 20.000 € pro Jahr und einer Amortisation unter einem Jahr ausweist. Andernfalls verzichten wir auf das Honorar.',
    'Für den Energie-Quickcheck ja: Bei Energiekosten ab 200.000 Euro pro Jahr garantieren wir mindestens 20.000 Euro rechnerisches Einsparpotenzial aus nicht- oder geringinvestiven Maßnahmen mit einer Amortisation unter einem Jahr. Andernfalls verzichten wir auf das Honorar.',
  ]) {
    assert.ok(garantie.includes(satz), `Garantiesatz fehlt oder wurde verändert: ${satz.slice(0, 90)}`);
  }
});

test('Preise auf der Seite Energieeffizienzanalyse vollständig', () => {
  for (const zeile of [
    '<td data-label="Energieaudit DIN EN 16247-1"><strong>Ab 4.800 €</strong> (ein Standort bis 5 GWh), 5.800 € bis 20 GWh; mit 48 Monaten Begleitung 2.500 € pro Jahr (ein Standort jeder Größe, feste Laufzeit vier Jahre, insgesamt 10.000 €, Audit enthalten)</td>',
    '<td data-label="Energie-Quickcheck"><strong>Ab 2.900 €</strong>, individuell nach Betrieb; Einsparpotenzialgarantie ab 200.000 € Energiekosten pro Jahr (Bedingungen unten)</td>',
    '<p class="stand-hinweis">Preise zuzüglich Umsatzsteuer und Reisekosten. Größere Verbräuche und mehrere Standorte: individuelles Angebot.</p>',
  ]) {
    assert.ok(analyseSeite.includes(zeile), `Zeile fehlt oder wurde verändert: ${zeile.slice(0, 90)}`);
  }
});

test('Strukturierte Daten nennen dieselben Preise wie die Seite', () => {
  assert.match(datenText, /minPrice: 4800\b/);
  assert.match(datenText, /\{ price: 10000 \}/);
  assert.match(datenText, /\{ minPrice: 2900 \}/);
  assert.doesNotMatch(datenText, /price: (?!2900|4800|5800|10000)\d{3,}/i, 'unbekannter Preis in den strukturierten Daten');
});

// Faktencheck 05.12.2026: Förderdeckel, Beauftragung erst nach Bewilligung, Auflage beim Industriestrompreis
const dekarbSeite = ohneNbsp('../src/pages/dekarbonisierung/index.astro');

test('Förderaussagen mit Deckel und Zeitpunkt der Beauftragung', () => {
  const alle = startseite + analyseSeite + dekarbSeite + artikelText.replace(/\u00a0/g, ' ');
  assert.ok(analyseSeite.includes('Ein freiwilliges Energieaudit nach DIN EN 16247-1 fördert das BAFA bei KMU mit 50 Prozent, höchstens 3.000 Euro (bei Energiekosten bis 10.000 Euro netto höchstens 600 Euro).'));
  assert.ok(dekarbSeite.includes('<td data-label="Förderung"><strong>50 Prozent</strong>; beim Energieaudit höchstens 3.000 € (bei Energiekosten bis 10.000 € netto höchstens 600 €), beim Sanierungskonzept je nach Gebäudefläche höchstens 4.000 €</td>'));
  assert.ok(dekarbSeite.includes('beauftragt werden darf erst, wenn der Zuwendungsbescheid vorliegt'));
  assert.ok(startseite.includes('beauftragt werden darf erst, wenn der Zuwendungsbescheid vorliegt'));
  assert.doesNotMatch(alle, /Energieberatungsförderung mit 50 Prozent|vor Beginn des Vorhabens|Vorhabensbeginn|Quickcheck EnergizeBW|über EnergizeBW förderfähig/);
  assert.doesNotMatch(alle, /Eine Förderung kann den Eigenanteil senken/);
});

test('Auflage beim Industriestrompreis: Basis-Beihilfe, 48 Monate, keine Doppelförderung', () => {
  assert.ok(dekarbSeite.includes('binnen 48 Monaten nach Gewährung mindestens die Hälfte der Basis-Beihilfe in Dekarbonisierungsmaßnahmen investieren'));
  assert.ok(dekarbSeite.includes('Dieselbe Maßnahme darf keine weitere Beihilfe erhalten.'));
  assert.doesNotMatch(startseite + dekarbSeite, /Hälfte der Beihilfe in (neue|Anlagen)|Stromsystemkosten senken/);
  assert.ok(startseite.includes('Berechtigt sind Abnahmestellen aus 91 festgelegten Wirtschaftszweigen, der Antrag läuft über das BAFA, und einen Rechtsanspruch gibt es nicht.'));
});

test('Entwurf zu § 9 EnEfG mit Spanne, Frist und Ausnahme; dena-Werte ohne unbelegte Balken', () => {
  assert.match(startseite, /<td>2,77 bis 23,6 GWh, binnen drei Monaten nach dem Audit, jährlich fortschreiben<\/td>/);
  assert.ok(startseite.includes('nach dem Entwurf entfällt mit einem solchen System auch die Pflicht zum Umsetzungsplan'));
  assert.doesNotMatch(analyseSeite, /Wärmeversorgung', wert|Datenbasis: dena/);
  assert.doesNotMatch(startseite, /Im BAFA-Beispiel reduziert/);
});

// Security-Review V9: Honorare, Garantie und Förderdeckel überall in voller Länge,
// auch dort, wo KI-Dienste und Suchmaschinen lesen (llms.txt, strukturierte Daten).
const llmsText = ohneNbsp('../src/pages/llms.txt.ts');
const HONORAR = 'Ein Standort bis 5 GWh: 4.800 €, von 5 bis 20 GWh: 5.800 €. Darüber und bei mehreren Standorten individuelles Angebot. Mit 48 Monaten Umsetzungsbegleitung (bis zu 16 Stunden Serviceleistung pro Jahr) für einen Standort jeder Größe 2.500 € pro Jahr bei fester Laufzeit von vier Jahren, insgesamt 10.000 €, Energieaudit enthalten; bei mehreren Standorten individuelles Angebot. Alle Preise zzgl. USt. und Reisekosten.';
const GARANTIE = 'Bei Energiekosten ab 200.000 € pro Jahr garantieren wir, dass der Quickcheck nicht- oder geringinvestive Maßnahmen mit einem rechnerischen Einsparpotenzial von mindestens 20.000 € pro Jahr und einer Amortisation unter einem Jahr ausweist. Andernfalls verzichten wir auf das Honorar.';

test('llms.txt: Honorare und Garantie mit allen Bedingungen', () => {
  assert.ok(llmsText.includes(HONORAR), 'Honorarsatz in llms.txt fehlt oder ist verändert');
  assert.ok(llmsText.includes(GARANTIE), 'Garantiesatz in llms.txt fehlt oder ist verändert');
});

test('Strukturierte Daten: Leistungsbeschreibungen mit Bedingungen', () => {
  assert.ok(datenText.includes(GARANTIE), 'Garantiesatz im Quickcheck-Angebot fehlt');
  assert.ok(datenText.includes('Ein Standort bis 5 GWh: 4.800 €, von 5 bis 20 GWh: 5.800 €. Darüber und bei mehreren Standorten individuelles Angebot. Zzgl. USt. und Reisekosten.'));
  assert.ok(datenText.includes('Energieaudit plus vier Jahre Begleitung bei Umsetzung, Förderung und Umsetzungsplan, bis zu 16 Stunden Serviceleistung pro Jahr. Ein Standort, jede Betriebsgröße: 2.500 € pro Jahr bei fester Laufzeit von vier Jahren, insgesamt 10.000 €, Energieaudit enthalten. Mehrere Standorte: individuelles Angebot. Zzgl. USt. und Reisekosten.'));
});

test('Förderdeckel überall mit der 600-Euro-Grenze', () => {
  const satz = 'höchstens 3.000 Euro (bei Energiekosten bis 10.000 Euro netto höchstens 600 Euro)';
  assert.ok(startseite.includes(satz), 'Startseite');
  assert.ok(analyseSeite.includes(satz), 'Energieeffizienzanalyse');
  assert.ok(dekarbSeite.includes('beim Energieaudit höchstens 3.000 € (bei Energiekosten bis 10.000 € netto höchstens 600 €)'), 'Dekarbonisierung');
  for (const [name, text] of [['Startseite', startseite], ['Analyse', analyseSeite], ['Dekarbonisierung', dekarbSeite]]) {
    assert.doesNotMatch(text, /höchstens 3\.000 (€|Euro)(?! \(bei Energiekosten)/, `${name}: Deckel ohne 600-Euro-Grenze`);
  }
});

test('Analyseseite: Garantie mit allen Bedingungen; FAQ nennt Abnahmestellen', () => {
  assert.ok(analyseSeite.replace(/\s+/g, ' ').includes('Ab 200.000 Euro Energiekosten pro Jahr garantieren wir, dass der Quickcheck nicht- oder geringinvestive Maßnahmen mit einem rechnerischen Einsparpotenzial von mindestens 20.000 Euro pro Jahr und einer Amortisation unter einem Jahr ausweist; andernfalls verzichten wir auf das Honorar.'));
  assert.ok(startseite.includes('Berechtigt sind Abnahmestellen aus 91 festgelegten Wirtschaftszweigen'));
});

// Antworten W. Brauer vom 05.12.2026 (im Gespräch mit A. Klassen)
const impressum = ohneNbsp('../src/pages/impressum/index.astro');
const datenschutz = ohneNbsp('../src/pages/datenschutzerklaerung/index.astro');
const ispSeite = ohneNbsp('../src/pages/industriestrompreis/index.astro');
const BOSCH = 'Projektentwickler für Energie- und Ressourceneffizienz bei BOSCH';

test('Quickcheck ab 2.900 €, ohne Förderzusage und ohne „auf Anfrage“', () => {
  assert.ok(llmsText.includes('Energie-Quickcheck (ein Tag Begehung, Maßnahmen- und Investitionsplan, Honorar ab 2.900 €, individuell nach Betrieb)'));
  for (const [name, text] of [['Startseite', startseite], ['Analyse', analyseSeite], ['llms.txt', llmsText]]) {
    assert.doesNotMatch(text, /auf Anfrage/i, `${name}: Quickcheck noch „auf Anfrage“`);
  }
  assert.doesNotMatch(startseite, /unterstützen beim Antrag kostenlos/);
});

test('Begleitung: 16 Stunden pro Jahr statt einzelner Kontingente', () => {
  for (const [name, text] of [['Startseite', startseite], ['Daten', datenText], ['llms.txt', llmsText]]) {
    assert.doesNotMatch(text, /vier Stunden Beratung je Quartal|Vor-Ort-Termin im Jahr|zwei Förderanträge/i, `${name}: alte Kontingente`);
  }
});

test('Einsparpotenziale mit Kälte/Kühlwasser und bestätigter Quelle', () => {
  assert.ok(analyseSeite.includes("{ name: 'Kälte, Kühlwasser', wert: 30 }"));
  assert.ok(analyseSeite.includes('Werte aus dena-Publikationen und eigenen Erfahrungen'));
  assert.doesNotMatch(analyseSeite, /Quelle: dena, Energieeffizienz in KMU \(2013\)|Quelle: dena, 2013/);
});

test('EnergizeBW: Energiefahrplan, Stichtage mehrmals im Jahr, kein Enddatum', () => {
  assert.ok(dekarbSeite.includes('<td data-label="Förderung">50 Prozent für KMU, 30 Prozent für größere Unternehmen, höchstens 50.000 €; Anträge zu mehreren Stichtagen im Jahr</td>'));
  assert.doesNotMatch(dekarbSeite, /15\.12\.2026/);
});

test('Impressum ohne USt-IdNr.-Platzhalter', () => {
  assert.doesNotMatch(impressum, /Umsatzsteuer-Identifikationsnummer/);
  assert.ok(impressum.includes('Wirtschafts-Identifikationsnummer'), 'Hinweis auf spätere W-IdNr. fehlt');
});

test('Datenschutz: ALL-INKL, Calendly-AVV, kein DSB, keine Animationsbibliothek', () => {
  assert.ok(datenschutz.includes('ALL-INKL.COM – Neue Medien Münnich'));
  assert.ok(datenschutz.includes('Vertrag zur Auftragsverarbeitung'));
  assert.ok(datenschutz.includes('Ein Datenschutzbeauftragter ist nicht benannt.'));
  assert.doesNotMatch(datenschutz, /Animationsbibliothek|Prüfen, ob ein Datenschutzbeauftragter/);
});

test('Werdegang: ehemaliger BOSCH-Ingenieur überall gleich benannt', () => {
  assert.ok(startseite.includes('ehemaliger BOSCH-Ingenieur'), 'Startseite Hero');
  assert.ok(startseite.replace(/\s+/g, ' ').includes(BOSCH), 'Startseite Über uns');
  assert.ok(datenText.includes(BOSCH), 'Personen-Schema');
  assert.ok(llmsText.includes(BOSCH), 'llms.txt');
  assert.ok(ispSeite.replace(/\s+/g, ' ').includes('Ehemaliger BOSCH-Ingenieur'), 'Industriestrompreis');
});

// Security-Review V10: AVV erst behaupten, wenn er abgeschlossen ist; Förderzusagen beim
// Quickcheck in jeder Formulierung ausschließen; Fachbeiträge mitprüfen.
test('Datenschutz behauptet keine noch nicht geschlossenen Verträge', () => {
  assert.doesNotMatch(datenschutz, /(\bAVV\b|Auftragsverarbeitung)[^.]{0,80}(besteht|liegt vor|abgeschlossen|geschlossen|unterzeichnet)|(besteht|liegt vor|abgeschlossen|geschlossen)[^.]{0,80}(\bAVV\b|Auftragsverarbeitung)/i);
  assert.doesNotMatch(datenschutz, /Mit Calendly besteht ein Vertrag|ALL-INKL verarbeitet die genannten Verbindungsdaten in unserem Auftrag/);
  assert.ok(datenschutz.includes('Mit Calendly schließen wir vor der Veröffentlichung einen Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.'));
});

test('Keine Förderzusage beim Quickcheck, auch nicht in Fachbeiträgen', () => {
  assert.ok(analyseSeite.includes('Quickcheck und Potenzialanalysen fallen nicht unter dieses Programm.'));
  assert.ok(dekarbSeite.includes('<td data-label="Wofür">Energiefahrpläne für Standorte in Baden-Württemberg</td>'));
  const artikel = artikelText.replace(/ /g, ' ');
  for (const [name, text] of [['Startseite', startseite], ['Analyse', analyseSeite], ['Dekarbonisierung', dekarbSeite], ['llms.txt', llmsText], ['Artikel', artikel]]) {
    assert.doesNotMatch(text, /Quick-?check[^.]{0,120}(\bgefördert\b|förderfähig|Förderung über|zuschuss|bezuschuss)/i, `${name}: Förderzusage beim Quickcheck`);
    assert.doesNotMatch(text, /Energiefahrpläne und Energie-Quickcheck|Quickcheck auf Anfrage|vier Stunden Beratung je Quartal/i, `${name}: Altlast`);
  }
});

test('Quickcheck im JSON-LD mit Reisekosten', () => {
  assert.ok(datenText.includes("Andernfalls verzichten wir auf das Honorar. Zzgl. USt. und Reisekosten.', { minPrice: 2900 }),"));
});

// Antworten W. Brauer vom 05.12.2026, zweite Runde: Audit in der Begleitung enthalten,
// info@ öffentlich, vier Jahre Bosch. Quickcheck-Karte als ganzer Block (Review V10, MITTEL).
const QUICKCHECK_KARTE = `  {
    name: 'Energie-Quickcheck',
    price: 'ab 2.900 €',
    priceNote: 'zzgl. USt. und Reisekosten · Den genauen Preis stimmen wir nach Größe und Aufbau Ihres Betriebs im Vorgespräch ab.',
    lead: 'Online-Abstimmung, ein Tag Begehung, danach ein Maßnahmen- und Investitionsplan mit Rangfolge. Für Betriebe, die Kosten senken wollen – nicht für die Pflicht.',
    points: [
      'Mindestens 20.000 € Einsparpotenzial pro Jahr als Zielgröße',
      'Quick-Wins zuerst: nicht- und geringinvestive Maßnahmen',
      'Investitionsbedarf, Amortisation und Renditekennzahlen je Maßnahme',
    ],
    cta: 'Quickcheck besprechen',
    featured: false,
  },`;

test('Quickcheck-Karte unverändert als ganzer Block', () => {
  assert.ok(startseite.includes(QUICKCHECK_KARTE), 'Quickcheck-Karte verändert: Punkte oder Preis prüfen');
});

test('48 Monate: 2.500 € pro Jahr, Audit enthalten, kein alter Festpreis', () => {
  assert.ok(startseite.includes("price: '2.500 € pro Jahr',"));
  for (const [name, text] of [['Startseite', startseite], ['Analyse', analyseSeite], ['Daten', datenText], ['llms.txt', llmsText], ['Artikel', artikelText.replace(/\u00a0/g, ' ')]]) {
    assert.doesNotMatch(text, /8\.500|8500/, `${name}: alter Preis 8.500 €`);
  }
});

test('Öffentliche E-Mail ist info@, nirgends w.brauer@', () => {
  assert.ok(datenText.includes("email: 'info@bess-consulting.de',"));
  for (const [name, text] of [['Daten', datenText], ['Impressum', impressum], ['Datenschutz', datenschutz], ['Startseite', startseite], ['llms.txt', llmsText]]) {
    assert.doesNotMatch(text, /w\.brauer@/, `${name}: alte Adresse`);
  }
});

test('Bosch mit vier Jahren an allen Stellen', () => {
  const satz = 'vier Jahre Projektentwickler für Energie- und Ressourceneffizienz bei BOSCH';
  assert.ok(startseite.replace(/\s+/g, ' ').includes(satz), 'Startseite');
  assert.ok(datenText.includes('Vier Jahre Projektentwickler für Energie- und Ressourceneffizienz bei BOSCH.'), 'Personen-Schema');
  assert.ok(llmsText.includes(satz), 'llms.txt');
  assert.ok(ispSeite.replace(/\s+/g, ' ').includes('Ehemaliger BOSCH-Ingenieur: vier Jahre in der Projektentwicklung für Energie- und Ressourceneffizienz.'), 'Industriestrompreis');
});

// Review V11 (N1, N2): alte Preise und Adressen in allen Quelldateien verbieten,
// widersprüchliche Preisaussagen zur Begleitung ausschließen.
const TEXTENDUNGEN = /\.(astro|ts|mjs|js|json|css|txt|html|md|xml|htaccess)$|\.htaccess$/;
function alleTexte(ordner) {
  const wurzel = new URL(ordner, import.meta.url);
  return readdirSync(wurzel, { recursive: true })
    .map((name) => String(name))
    .filter((name) => TEXTENDUNGEN.test(name) && statSync(new URL(name, wurzel)).isFile())
    .map((name) => [ordner + name, readFileSync(new URL(name, wurzel), 'utf8').replace(/\u00a0/g, ' ')]);
}
const QUELLEN = [...alleTexte('../src/'), ...alleTexte('../public/')];

test('Keine alten Preise oder Adressen in irgendeiner Quelldatei', () => {
  assert.ok(QUELLEN.length > 20, 'Quelldateien nicht gefunden');
  for (const [name, text] of QUELLEN) {
    assert.doesNotMatch(text, /8\.500 €|8500\b|w\.brauer@/, `${name}: alter Preis oder alte Adresse`);
    assert.doesNotMatch(text, /(Festpreis|einmalig)[^.]{0,80}10\.000|10\.000[^.]{0,80}(Festpreis|einmalig)/i, `${name}: widersprüchlicher Begleitungspreis`);
  }
});

test('Begleitung: feste Laufzeit vier Jahre überall genannt', () => {
  for (const [name, text] of [['Startseite', startseite], ['Analyse', analyseSeite], ['Daten', datenText], ['llms.txt', llmsText]]) {
    assert.match(text, /feste[rn]? Laufzeit/, `${name}: Laufzeit fehlt`);
  }
});

// Energieflussbild: Die Beschriftung muss in derselben Ebene wie die Bänder liegen.
// Ein Tiefenversatz (translateZ) verschiebt sie im gekippten Bild in die Lücken (Hinweis A. Klassen, 05.12.2026).
test('Energiefluss: Beschriftung ohne Tiefenversatz', () => {
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  const regeln = [...css.matchAll(/\.fluss-texte\s*\{([^}]*)\}/g)].map((m) => m[1]);
  assert.ok(regeln.length > 0, 'Regel .fluss-texte fehlt');
  for (const regel of regeln) assert.doesNotMatch(regel, /translateZ/, 'Beschriftung schwebt vor den Bändern');
});

// Logo als Vektor (Datei von W. Brauer, 05.12.2026): sauber für das Web, ohne Editor-Reste.
test('Logo: bereinigte SVG, überall eingebunden', () => {
  const svg = readFileSync(new URL('../public/assets/bess-logo.svg', import.meta.url), 'utf8');
  assert.match(svg, /^<svg[^>]*viewBox="[\d. ]+"/);
  // Nur erlaubte Elemente; alles andere (script, use, style, set, image …) fällt auf
  const ERLAUBT = new Set(['svg', 'defs', 'g', 'path', 'linearGradient', 'radialGradient', 'stop']);
  const elemente = new Set([...svg.matchAll(/<([a-zA-Z][\w:-]*)/g)].map((m) => m[1]));
  for (const name of elemente) assert.ok(ERLAUBT.has(name), `unerlaubtes Element <${name}>`);
  assert.doesNotMatch(svg, /<!|<\?|\son\w*\s*=|href\s*=\s*["'](?!#)|url\(\s*["']?(?!#)|@import|javascript:/i);
  assert.doesNotMatch(svg, /inkscape|sodipodi|Bilderprojekte/i);
  assert.ok(svg.length < 20000, 'Logo zu groß');
  const ERWARTET = { '../src/layouts/Base.astro': 2, '../src/layouts/Legal.astro': 1, '../src/pages/404.astro': 1 };
  for (const [pfad, anzahl] of Object.entries(ERWARTET)) {
    const quelle = readFileSync(new URL(pfad, import.meta.url), 'utf8');
    const logos = [...quelle.matchAll(/<img[^>]*class="original-logo"[^>]*>/g)].map((m) => m[0]);
    assert.equal(logos.length, anzahl, `${pfad}: Anzahl Logos`);
    for (const tag of logos) assert.match(tag, /src=\{url\('\/assets\/bess-logo\.svg'\)\}/, `${pfad}: Logo nicht als SVG`);
  }
});

// Korrekturen W. Brauer vom 05.12.2026: Werdegang genauer, BOSCH in Großbuchstaben,
// Zertifikate nach Jahr sortiert, keine laufende Weiterbildung.
test('Werdegang auf der Startseite mit Benteler, Produktmanagement und BOSCH', () => {
  assert.ok(startseite.replace(/\s+/g, ' ').includes(
    'Er kommt aus der Praxis – Ausbildung im Stahlrohrwerk, Werks-Energiemanager bei Benteler, internationales Produktmanagement für effiziente Antriebstechnik, vier Jahre Projektentwickler für Energie- und Ressourceneffizienz bei BOSCH – und bewertet jede Maßnahme so, wie sie im Betrieb funktionieren muss.'));
  for (const [name, text] of QUELLEN) assert.doesNotMatch(text, /\bBosch\b/, `${name}: Bosch nicht in Großbuchstaben`);
});

test('Zertifikate neueste zuerst, Weiterbildung ohne „laufend“', () => {
  const block = datenText.slice(datenText.indexOf('export const zulassungen'), datenText.indexOf('export const ausbildung'));
  const jahre = [...block.matchAll(/zeit: '(?:seit )?(\d{4})'/g)].map((m) => Number(m[1]));
  assert.ok(jahre.length >= 5, 'Zertifikate nicht gefunden');
  assert.deepEqual(jahre, [...jahre].sort((a, b) => b - a), `Reihenfolge ${jahre.join(', ')}`);
  assert.ok(datenText.includes("{ zeit: '2026', text: 'Contracting-Orientierungsberatung (DEN-Akademie)' },"));
  assert.doesNotMatch(datenText, /laufend\)/);
});

// Tabellen dürfen nicht aus dem Rahmen laufen (Hinweis A. Klassen, 05.12.2026)
test('Tabellen brechen um und stapeln sich am Handy', () => {
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  const tabellenRegeln = [...css.matchAll(/([^{}]*pflicht-tabelle[^{}]*)\{([^}]*)\}/g)].map((m) => m[2]).join(' ');
  assert.doesNotMatch(tabellenRegeln, /nowrap/, 'Pflichttabelle: Zellen ohne Umbruch');
  assert.match(css, /@media \(max-width: 720px\)\s*\{[^@]*\.vergleich td::before\s*\{[^}]*content: attr\(data-label\)/, 'Vergleichstabellen stapeln sich nicht');
  assert.doesNotMatch(css, /\.vergleich\s*\{[^}]*min-width/, 'Vergleichstabelle mit fester Mindestbreite');
  assert.doesNotMatch(css, /\.vergleich\s+thead\s*\{[^}]*display:\s*none/, 'Spaltenköpfe auch für Screenreader weg');
  // Review V15 (M1): jede Zeile vollständig und jede Zelle unter dem richtigen Produkt
  for (const [name, seite, spalten] of [
    ['Analyse', analyseSeite, ['Energie-Quickcheck', 'Energieaudit DIN EN 16247-1', 'Potenzialanalyse']],
    ['Dekarbonisierung', dekarbSeite, ['Wofür', 'Förderung']],
  ]) {
    const tabelle = seite.slice(seite.indexOf('<table class="vergleich"'), seite.indexOf('</table>'));
    const kopf = [...tabelle.slice(0, tabelle.indexOf('</thead>')).matchAll(/<th scope="col">([^<]*)<\/th>/g)].map((m) => m[1]);
    assert.deepEqual(kopf.slice(-spalten.length), spalten, `${name}: Spaltenköpfe geändert`);
    const zeilen = [...tabelle.slice(tabelle.indexOf('<tbody')).matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => m[1]);
    assert.ok(zeilen.length >= 4, `${name}: Zeilen fehlen`);
    for (const zeile of zeilen) {
      const labels = [...zeile.matchAll(/<td\b[^>]*>/g)].map((m) => (m[0].match(/data-label="([^"]+)"/) || [])[1]);
      assert.deepEqual(labels, spalten, `${name}: Zeile unvollständig oder falsch beschriftet`);
    }
  }
});

// Wunsch A. Klassen 05.12.2026: keine Dachzeilen über Überschriften („Über uns“, „Portfolio · …“),
// keine kleinen Versal-Labels. Das wirkt wie generiert.
test('Keine Dachzeilen und Versal-Labels', () => {
  assert.ok(QUELLEN.some(([name]) => name.endsWith('.css')), 'CSS nicht unter den Quellen');
  for (const [name, text] of QUELLEN) {
    assert.doesNotMatch(text, /text-transform:\s*uppercase/i, `${name}: Versal-Label`);
    assert.doesNotMatch(text, /\.(kicker|vision-label|eyebrow|duty-head)\b/, `${name}: Dachzeilen-Stil`);
    assert.doesNotMatch(text, /class="(?:[^"]*\s)?(kicker|vision-label|label|eyebrow|duty-head)(?:\s[^"]*)?"/, `${name}: Dachzeile`);
    assert.doesNotMatch(text, />\s*(Über uns|Meine Vision|Direkt erreichen|Kurz erklärt|Ihr Anlass)\s*[:.]?\s*</, `${name}: Dachzeile`);
    // Kein kurzer Absatz direkt vor einer Seiten- oder Abschnittsüberschrift
    assert.doesNotMatch(text, /<(p|span)\b[^>]*>[^<]{1,80}<\/\1>\s*<h[12]\b/, `${name}: Zeile über der Überschrift`);
  }
});

// Review V16 (M3, M6): jede Landmarke behält ihren Namen
test('aria-labelledby zeigt auf vorhandene ids, Kurz-erklärt-Boxen benannt', () => {
  for (const [name, text] of QUELLEN.filter(([n]) => n.endsWith('.astro'))) {
    for (const [, ziel] of text.matchAll(/aria-labelledby="([^"{]+)"/g)) {
      for (const id of ziel.split(/\s+/)) assert.ok(text.includes(`id="${id}"`), `${name}: aria-labelledby="${id}" ohne Ziel`);
    }
  }
  assert.ok(startseite.includes('<h2 class="duty-title" id="finder-title">'), 'Finder-Überschrift fehlt');
  for (const seite of [analyseSeite, dekarbSeite]) assert.ok(seite.includes('<aside class="kurz-erklaert" aria-label="Kurz erklärt">'));
});

// Wunsch A. Klassen 05.12.2026: keine nummerierten Kästchen in der Finder-Karte.
test('Finder-Karte ohne Nummern-Kästchen', () => {
  for (const [name, text] of QUELLEN) assert.doesNotMatch(text, /duty-step/, `${name}: Nummern-Kästchen`);
  const start = startseite.indexOf('<ul class="finder-liste">');
  assert.ok(start >= 0, 'Finder-Liste fehlt oder ist wieder nummeriert');
  const liste = startseite.slice(start, startseite.indexOf('</ul>', start));
  for (const titel of ['Energiekosten senken', 'senken, fossile Energie ersetzen', 'Pflichten sicher erfüllen', 'Strompreis und Umsetzung absichern']) {
    assert.ok(liste.includes(titel), `Finder-Eintrag fehlt: ${titel}`);
  }
  const ziele = [...liste.matchAll(/href="#(portfolio-[a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ziele, ['portfolio-analyse', 'portfolio-dekarbonisierung', 'portfolio-management', 'portfolio-umsetzung']);
  for (const ziel of ziele) assert.ok(datenText.includes(`'${ziel}'`), `Sprungziel ${ziel} fehlt`);
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(css, /\.finder-liste a \{[^}]*grid-template-columns: minmax\(0, 1fr\) 18px;/, 'Finder-Raster nicht zweispaltig');
});
