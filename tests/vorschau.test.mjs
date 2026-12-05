// Vorschau-Schalter: Solange PUBLIC_INDEXABLE nicht "true" ist, dürfen robots.txt, sitemap.xml
// und llms.txt nichts freigeben. Dieser Test prüft nur, dass die drei Endpunkte am Schalter
// hängen; die Ausgabe in beiden Stellungen ist von Hand geprüft (offener Punkt im Plan).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const quelle = (datei) => readFileSync(new URL(`../src/pages/${datei}`, import.meta.url), 'utf8');

test('robots.txt, sitemap.xml und llms.txt hängen am Vorschau-Schalter', () => {
  for (const datei of ['robots.txt.ts', 'sitemap.xml.ts', 'llms.txt.ts']) {
    assert.match(quelle(datei), /import \{[^}]*\bINDEXIERBAR\b[^}]*\} from '\.\.\/lib\/site'/, datei);
    assert.match(quelle(datei), /INDEXIERBAR\s*\?|!INDEXIERBAR/, datei);
  }
});

test('nur exakt "true" schaltet die Indexierung frei', () => {
  const site = readFileSync(new URL('../src/lib/site.ts', import.meta.url), 'utf8');
  assert.match(site, /INDEXIERBAR = import\.meta\.env\.PUBLIC_INDEXABLE === 'true'/);
});
