// Vorschau gesperrt, Livebetrieb offen. Die KI-Crawler stehen ausdrücklich drin,
// damit die Absicht dokumentiert ist: Die Seite soll in KI-Antworten zitierbar sein.
import type { APIRoute } from 'astro';
import { INDEXIERBAR } from '../lib/site';
import { url } from '../lib/url';

const KI_CRAWLER = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Amazonbot', 'CCBot', 'meta-externalagent',
];

export const GET: APIRoute = ({ site }) => {
  const zeilen = INDEXIERBAR
    ? [
        'User-agent: *',
        'Allow: /',
        '',
        ...KI_CRAWLER.flatMap((name) => [`User-agent: ${name}`, 'Allow: /', '']),
        `Sitemap: ${new URL(url('/sitemap.xml'), site).href}`,
      ]
    : [
        '# Vorschau: bis zur Freigabe keine Indexierung. Livegang über PUBLIC_INDEXABLE=true.',
        'User-agent: *',
        'Disallow: /',
      ];
  return new Response(zeilen.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
