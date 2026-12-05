// Sichert Zahlen und Zusagen, die beim Kunden landen: Ein Design-Umbau darf sie
// nicht still verändern. Werte nur nach Rücksprache mit Waldemar Brauer anpassen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Geschützte Leerzeichen (Satzregel CD) für den Textvergleich normalisieren
const startseite = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8').replace(/\u00a0/g, ' ');
const artikelText = readFileSync(new URL('../src/content/articles.json', import.meta.url), 'utf8');

test('Preise der drei Angebote', () => {
  for (const preis of ['auf Anfrage', 'ab 4.800 €', '8.500 €']) {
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
