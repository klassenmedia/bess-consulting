// Sitemap ohne Zusatzpaket: alle indexierbaren Seiten mit Änderungsdatum.
// Rechtstexte stehen dauerhaft auf noindex und fehlen deshalb bewusst.
import type { APIRoute } from 'astro';
import artikel from '../content/articles.json';
import { SITE, STAND_ISO, INDEXIERBAR, isoDatum } from '../data/bess';

// Vorschau: leere Sitemap, damit keine unfreigegebene Seite gemeldet wird.
const seiten = !INDEXIERBAR ? [] : [
  { pfad: '/', lastmod: STAND_ISO, prioritaet: '1.0' },
  { pfad: '/energieeffizienzanalyse/', lastmod: STAND_ISO, prioritaet: '0.9' },
  { pfad: '/dekarbonisierung/', lastmod: STAND_ISO, prioritaet: '0.9' },
  // Stand der Quellen auf der Industriestrompreis-Seite
  { pfad: '/industriestrompreis/', lastmod: '2026-12-04', prioritaet: '0.9' },
  { pfad: '/blog/', lastmod: STAND_ISO, prioritaet: '0.6' },
  ...artikel.map((a) => ({ pfad: `/blog/${a.slug}/`, lastmod: isoDatum(a.stand), prioritaet: '0.6' })),
];

export const GET: APIRoute = () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${seiten
  .map(
    (s) => `  <url>
    <loc>${SITE}${s.pfad}</loc>
    <lastmod>${s.lastmod}</lastmod>
    <priority>${s.prioritaet}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
