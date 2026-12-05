// Sektorsuche des Industriestrompreis-Rechners: Eine falsche Negativauskunft wäre eine
// falsche Aussage zur Förderfähigkeit. Die Liste führt vierstellige Klassen der WZ 2008.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bereiteSektoren, sucheSektoren } from '../public/isp-suche.js';

const liste = JSON.parse(readFileSync(new URL('../src/content/isp-sektoren.json', import.meta.url), 'utf8'));
const sektoren = bereiteSektoren(liste);
const codes = (anfrage) => sucheSektoren(anfrage, sektoren).treffer.map((s) => s.code);

test('vierstelliger Code in üblichen Schreibweisen trifft genau einen Zweig', () => {
  for (const anfrage of ['24.42', '2442', '24,42', ' 24.42 ']) {
    const ergebnis = sucheSektoren(anfrage, sektoren);
    assert.deepEqual(ergebnis.treffer.map((s) => s.code), ['24.42'], anfrage);
    assert.equal(ergebnis.eindeutig, true, anfrage);
  }
});

test('fünfstellige Unterklasse der WZ 2008 führt zur gelisteten Klasse', () => {
  assert.deepEqual(codes('24.42.0'), ['24.42']);
  assert.deepEqual(codes('24420'), ['24.42']);
  assert.deepEqual(codes('23.51.0'), ['23.51']);
  assert.deepEqual(codes('20.110'), ['20.11']);
  assert.equal(sucheSektoren('24.42.0', sektoren).eindeutig, true);
});

test('Vorsätze "WZ", "WZ 2008" und der Abschnittsbuchstabe stören nicht', () => {
  for (const anfrage of ['C 24.42', 'C24.42', 'c-24.42', 'WZ 24.42', 'wz2442', 'WZ 2008 24.42', 'WZ 2008: C 24.42.0']) {
    assert.deepEqual(codes(anfrage), ['24.42'], anfrage);
  }
});

test('einstellige Abteilung ohne führende Null wird gefunden', () => {
  assert.deepEqual(codes('5.10'), ['05.10']);
  assert.ok(codes('5.1').includes('05.10'));
  assert.ok(codes('510').includes('05.10'));
  assert.ok(codes('05.10').includes('05.10'));
});

test('ergänzte führende Null wählt nie selbstständig aus', () => {
  assert.equal(sucheSektoren('510', sektoren).eindeutig, false);
});

test('Stichwort: ß und ss, Umlaut und Umschrift sind gleichwertig', () => {
  assert.ok(codes('gießerei').includes('24.51'));
  assert.deepEqual(codes('giesserei'), codes('gießerei'));
  assert.deepEqual(codes('ALUMINIUM'), codes('aluminium'));
  assert.ok(codes('aluminium').includes('24.42'));
});

test('Stichwort und Code lassen sich kombinieren', () => {
  assert.deepEqual(codes('24.42.0 aluminium'), ['24.42']);
});

test('nicht gelistete Zweige und Unsinn ergeben keinen Treffer', () => {
  assert.deepEqual(codes('10.71'), []);
  assert.deepEqual(codes('bäckerei'), []);
  assert.deepEqual(codes('<img src=x onerror=alert(1)>'), []);
  assert.deepEqual(codes('99999'), []);
});

test('zu kurze oder leere Anfragen suchen nicht', () => {
  for (const anfrage of ['', ' ', '2', 'c', 'wz', 'WZ 2008', null, undefined]) {
    const ergebnis = sucheSektoren(anfrage, sektoren);
    assert.equal(ergebnis.gesucht, false, String(anfrage));
    assert.deepEqual(ergebnis.treffer, []);
  }
});

test('jeder Eintrag der Liste ist über seinen eigenen Code eindeutig auffindbar', () => {
  for (const s of liste) {
    const ergebnis = sucheSektoren(s.code, sektoren);
    assert.deepEqual(ergebnis.treffer.map((t) => t.code), [s.code]);
    assert.equal(ergebnis.eindeutig, true);
    assert.deepEqual(codes(`${s.code}.0`), [s.code]);
  }
});

test('jeder Eintrag ist über seinen vollen Namen auffindbar, auch mit Zahl im Namen', () => {
  for (const s of liste) {
    const ergebnis = sucheSektoren(s.name.slice(0, 60), sektoren);
    assert.equal(ergebnis.gesucht, true, s.name);
    assert.ok(ergebnis.treffer.some((t) => t.code === s.code), s.name);
  }
  assert.deepEqual(codes('Kaltband 600 mm'), ['24.32']);
});

test('selbstständig gewählt wird nur ein einzelner vollständiger Code', () => {
  assert.equal(sucheSektoren('aluminium', sektoren).eindeutig, false);
  assert.equal(sucheSektoren('24.42.0 aluminium', sektoren).eindeutig, false);
  const abteilung = sucheSektoren('06', sektoren);
  assert.ok(abteilung.treffer.some((s) => s.code === '06.20'));
  assert.equal(abteilung.eindeutig, false);
  assert.equal(sucheSektoren('24.4', sektoren).eindeutig, false);
  const zweiCodes = sucheSektoren('24.42, 10.71', sektoren);
  assert.deepEqual(zweiCodes.treffer.map((s) => s.code), ['24.42']);
  assert.equal(zweiCodes.eindeutig, false);
});

test('alle Wörter müssen zum selben Zweig passen', () => {
  assert.deepEqual(codes('aluminium 23.51'), []);
  assert.deepEqual(codes('aluminium zement'), []);
});

test('weitere Schreibweisen: Leerzeichen im Code, Komma, zerlegte Umlaute', () => {
  assert.deepEqual(codes('24 42'), ['24.42']);
  assert.deepEqual(codes('5.10.0'), ['05.10']);
  assert.deepEqual(codes('5,10'), ['05.10']);
  assert.ok(codes('Düngemittel').includes('08.91'));
  assert.deepEqual(codes('Duengemittel'), codes('Düngemittel'));
  assert.deepEqual(codes('Du\u0308ngemittel'), codes('Düngemittel'));
});
