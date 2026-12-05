// robots.txt wird im Build erzeugt und folgt PUBLIC_INDEXABLE:
// Entwurf/Vorschau → alle Crawler gesperrt (wie bisher).
// Livegang → Suchmaschinen und KI-Assistenten ausdrücklich zugelassen, Sitemap verlinkt.
import type { APIRoute } from 'astro';
import { SITE } from '../data/bess';

const indexable = import.meta.env.PUBLIC_INDEXABLE === 'true';

// Crawler der großen Such- und KI-Dienste. Sie fallen auch unter "User-agent: *",
// werden hier aber namentlich zugelassen, damit die Absicht eindeutig ist.
const kiCrawler = [
  'Googlebot',
  'Google-Extended',
  'Bingbot',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Applebot',
  'Applebot-Extended',
  'DuckDuckBot',
  'CCBot',
];

const live = `# BESS Consulting – Suchmaschinen und KI-Assistenten sind willkommen.
# Kurzprofil für KI-Systeme: ${SITE}/llms.txt

User-agent: *
Allow: /

${kiCrawler.map((bot) => `User-agent: ${bot}`).join('\n')}
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;

const entwurf = `# Konzeptentwurf mit unfertigen Rechtstexten: bis zur Freigabe keine Indexierung.
# Zum Livegang mit PUBLIC_INDEXABLE=true bauen und den X-Robots-Tag in .htaccess entfernen.
User-agent: *
Disallow: /
`;

export const GET: APIRoute = () =>
  new Response(indexable ? live : entwurf, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
