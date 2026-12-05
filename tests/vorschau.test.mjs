// Vorschau-Schalter: Solange PUBLIC_INDEXABLE nicht "true" ist, dürfen robots.txt, sitemap.xml
// und llms.txt nichts freigeben, und der Entwurfs-Hinweis steht nur in der Vorschau.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const quelle = (pfad) => readFileSync(new URL(`../src/${pfad}`, import.meta.url), 'utf8');

test('robots.txt, sitemap.xml und llms.txt hängen am zentralen Vorschau-Schalter', () => {
  for (const datei of ['pages/robots.txt.ts', 'pages/sitemap.xml.ts', 'pages/llms.txt.ts']) {
    const text = quelle(datei);
    assert.match(text, /import \{[^}]*\bINDEXIERBAR\b[^}]*\} from '\.\.\/data\/bess'/, datei);
    assert.match(text, /INDEXIERBAR\s*\?|!INDEXIERBAR/, datei);
    assert.doesNotMatch(text, /import\.meta\.env\.PUBLIC_INDEXABLE/, `${datei} liest den Schalter selbst`);
  }
});

test('nur exakt "true" schaltet die Indexierung frei', () => {
  assert.match(quelle('data/bess.ts'), /INDEXIERBAR = import\.meta\.env\.PUBLIC_INDEXABLE === 'true'/);
});

test('Gerüst: Indexierung, kanonische Adresse und Entwurfs-Hinweis folgen dem Schalter', () => {
  const basis = quelle('layouts/Base.astro');
  assert.match(basis, /const indexable = INDEXIERBAR;/);
  assert.match(basis, /indexable \? 'index,follow[^']*' : 'noindex,follow'/);
  assert.match(basis, /\{indexable && <link rel="canonical"/);
  assert.match(basis, /!indexable && \(\s*<p class="preview-badge">/);
});

test('Rechtsseiten bleiben unabhängig vom Schalter gesperrt', () => {
  assert.match(quelle('layouts/Legal.astro'), /<meta name="robots" content="noindex,follow"\s*\/>/);
  assert.doesNotMatch(quelle('pages/sitemap.xml.ts'), /impressum|datenschutz/);
});
