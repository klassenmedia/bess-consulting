import type { APIRoute } from 'astro';
import artikel from '../content/articles.json';
import { INDEXIERBAR, isoDatum } from '../lib/site';
import { url } from '../lib/url';

// Stand der handgepflegten Seiten; bei inhaltlichen Änderungen mitziehen.
const SEITEN: [string, string][] = [
  ['/', '2026-12-04'],
  ['/industriestrompreis/', '2026-12-04'],
  ['/blog/', '2026-12-04'],
];

export const GET: APIRoute = ({ site }) => {
  // Vorschau: leere Sitemap, damit keine unfreigegebene Seite gemeldet wird.
  const eintraege = INDEXIERBAR
    ? [...SEITEN, ...artikel.map((a): [string, string] => [`/blog/${a.slug}/`, isoDatum(a.stand)])]
    : [];
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    eintraege
      .map(([pfad, stand]) => `  <url><loc>${new URL(url(pfad), site).href}</loc><lastmod>${stand}</lastmod></url>`)
      .join('\n') +
    '\n</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
