// Sichert Zahlen und Zusagen, die beim Kunden landen: Ein Design-Umbau darf sie
// nicht still verändern. Werte nur nach Rücksprache mit Waldemar Brauer anpassen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const startseite = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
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

// Kürzungen dürfen Bedingungen, Bezugspunkte und Vorbehalte nicht entfernen: ganze Zeilen festhalten.
const ispSeite = readFileSync(new URL('../src/pages/industriestrompreis/index.astro', import.meta.url), 'utf8');
const ispSkript = readFileSync(new URL('../public/isp.js', import.meta.url), 'utf8');
const glatt = (text) => text.replace(/\s+/g, ' ');
const pruefeZeilen = (text, zeilen) => {
  const quelle = glatt(text);
  for (const zeile of zeilen) assert.ok(quelle.includes(zeile), `"${zeile}" fehlt`);
};

test('Honorarzeilen nennen jede Bedingung und Ausnahme', () => {
  pruefeZeilen(startseite, [
    "price: 'ab 4.800 €'",
    'Ein Standort bis 5 GWh: 4.800 €. Von 5 bis 20 GWh: 5.800 €. Darüber und bei mehreren Standorten individuell. Zzgl. USt. und Reisekosten.',
    "price: '8.500 €'",
    'Zzgl. USt. und Reisekosten. Ob eine Förderung den Eigenanteil senkt, prüfen wir vor der Beauftragung.',
    "price: 'auf Anfrage'",
    'Zzgl. USt. und Reisekosten. In Baden-Württemberg über EnergizeBW förderfähig, bei der Antragstellung unterstützen wir kostenlos.',
  ]);
});

test('Kontingente, Fristen und Zielgrößen der Angebote bleiben begrenzt', () => {
  pruefeZeilen(startseite, [
    'Mindestens 90 Prozent des Gesamtverbrauchs untersucht',
    'Rückfragen zum Bericht bis drei Monate nach der Abschlussbesprechung inklusive',
    'Bis zu vier Stunden Beratung je Quartal, ein Vor-Ort-Termin im Jahr',
    'Bis zu zwei Förderanträge',
    'Mindestens 20.000 € Einsparpotenzial pro Jahr als Zielgröße',
  ]);
});

test('Garantietext nennt Schwelle, Rechenweg und Vorbehalt', () => {
  pruefeZeilen(startseite, [
    'Bei Energiekosten ab 200.000 € pro Jahr garantieren wir, dass der Quickcheck nicht- oder geringinvestive Maßnahmen mit einem rechnerischen Einsparpotenzial von mindestens 20.000 € pro Jahr und einer Amortisation unter einem Jahr ausweist. Andernfalls verzichten wir auf das Honorar.',
    '<p class="garantie-bedingung"> Das Einsparpotenzial wird auf Basis der bei der Begehung erfassten Betriebszeiten und der aktuellen Energiepreise berechnet. Was davon tatsächlich eingespart wird, hängt von der Umsetzung ab.',
  ]);
});

test('Multi-Site: die Einschränkung steht sichtbar vor dem Aufklapper', () => {
  const quelle = glatt(startseite);
  const vorbehalt = quelle.indexOf('Bei Produktionsstätten und Krankenhäusern fehlt meist die Vergleichbarkeit');
  const aufklapper = quelle.indexOf('<summary>So rechnet das Multi-Site-Verfahren</summary>');
  assert.ok(vorbehalt > -1, 'Vorbehalt fehlt');
  assert.ok(aufklapper > -1, 'Aufklapper fehlt');
  assert.ok(vorbehalt < aufklapper, 'Vorbehalt steht nur im zugeklappten Teil');
});

test('Industriestrompreis: Kennwerte, Fristen und Vorbehalte mit Bezugspunkt', () => {
  pruefeZeilen(ispSeite, [
    'rund 1,87 ct/kWh auf Ihren gesamten anrechenbaren Stromverbrauch',
    "['Antragsfrist für 2026', '31.03.2027', 'Mit Antrag auf Strompreiskompensation bis 15.07.2027.']",
    'an der Abnahmestelle selbst verbrauchter Strom aus Fremdbezug und Eigenerzeugung',
    'binnen 48 Monaten nach Gewährung, bei technischen Gründen bis 72 Monate',
    'Auszahlung nach positivem Abschluss der Antragsprüfung',
    'Bis dahin nachreichbar, Pflicht ab 10 GWh',
    'Auf die Beihilfe besteht kein Rechtsanspruch',
    '<b>Kein Rechtsanspruch.</b> Haushaltsvorbehalt.',
    'ohne Gewähr. Maßgeblich ist der Bescheid des BAFA. Kein Rechtsanspruch, anteilige Kürzung möglich.',
  ]);
});

test('Industriestrompreis: 4,1 ct des Ministeriums nur mit Bezug auf die halbe Menge', () => {
  for (const stelle of glatt(ispSeite).matchAll(/4,1 ct\/kWh(.{0,60})/g)) {
    assert.match(stelle[1], /halbe Menge/, `ohne Bezug: "4,1 ct/kWh${stelle[1]}"`);
  }
});

test('Rechner: jedes vom Skript erwartete Element steht im Template', () => {
  const ids = new Set([...ispSkript.matchAll(/\b(?:el|setze|zeige)\('([a-z0-9-]+)'/g)].map((m) => m[1]));
  assert.ok(ids.size > 20, `nur ${ids.size} IDs im Skript gefunden`);
  for (const id of ids) assert.ok(ispSeite.includes(`id="${id}"`), `Element #${id} fehlt im Template`);
});

test('keine Inline-Handler in den Seiten (CSP erlaubt nur eigene Skriptdateien)', () => {
  for (const seite of [startseite, ispSeite]) {
    assert.doesNotMatch(seite, /<[a-z][^>]*\son[a-z]+\s*=/i);
  }
});
