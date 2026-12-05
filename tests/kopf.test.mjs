// Seitentitel und Beschreibungen: Suchmaschinen schneiden nach rund 60 bzw. 155 Zeichen ab.
// Was dahinter steht, sieht kein Suchender.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const TITEL_MAX = 60;
const BESCHREIBUNG_MAX = 155;
const MARKE = ' | BESS Consulting';

const quelle = (pfad) => readFileSync(new URL(`../src/${pfad}`, import.meta.url), 'utf8');
const artikel = JSON.parse(quelle('content/articles.json'));

const SEITEN = [
  'pages/index.astro',
  'pages/energieeffizienzanalyse/index.astro',
  'pages/dekarbonisierung/index.astro',
  'pages/industriestrompreis/index.astro',
  'pages/blog/index.astro',
];

// Liest title="…" bzw. description="…" aus dem Aufruf des Gerüsts oder eine Konstante dieses Namens.
function kopfwert(text, attribut, konstante) {
  const direkt = new RegExp(`<(?:Base|Knowledge)[^>]*?\\s${attribut}="([^"]+)"`, 's').exec(text);
  if (direkt) return direkt[1];
  const benannt = new RegExp(`const ${konstante}\\s*=\\s*['\`]([^'\`]+)['\`]`).exec(text);
  return benannt ? benannt[1] : null;
}

test('Seitentitel höchstens 60 Zeichen', () => {
  for (const seite of SEITEN) {
    const text = quelle(seite);
    let titel = kopfwert(text, 'title', 'titel');
    assert.ok(titel, `${seite}: kein Titel gefunden`);
    if (text.includes('<Knowledge')) titel += MARKE;
    assert.ok(titel.length <= TITEL_MAX, `${seite}: Titel hat ${titel.length} Zeichen: ${titel}`);
  }
});

test('Beschreibungen zwischen 70 und 155 Zeichen', () => {
  for (const seite of SEITEN) {
    const beschreibung = kopfwert(quelle(seite), 'description', 'beschreibung');
    assert.ok(beschreibung, `${seite}: keine Beschreibung gefunden`);
    assert.ok(
      beschreibung.length >= 70 && beschreibung.length <= BESCHREIBUNG_MAX,
      `${seite}: Beschreibung hat ${beschreibung.length} Zeichen`,
    );
  }
});

test('Fachbeiträge: kurzer Titel für die Suche und Beschreibung in der Länge', () => {
  for (const beitrag of artikel) {
    assert.ok(beitrag.seoTitel, `${beitrag.slug}: seoTitel fehlt`);
    assert.ok(beitrag.seoTitel.length <= TITEL_MAX, `${beitrag.slug}: seoTitel hat ${beitrag.seoTitel.length} Zeichen`);
    assert.ok(
      beitrag.description.length >= 70 && beitrag.description.length <= BESCHREIBUNG_MAX,
      `${beitrag.slug}: Beschreibung hat ${beitrag.description.length} Zeichen`,
    );
  }
});

test('Jede Seite hat genau einen Titel im Gerüst, Rechtsseiten eine Beschreibung', () => {
  assert.equal((quelle('layouts/Base.astro').match(/<title>/g) ?? []).length, 1);
  assert.match(quelle('layouts/Legal.astro'), /<meta name="description"/);
});
