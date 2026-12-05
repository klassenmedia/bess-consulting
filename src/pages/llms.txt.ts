// llms.txt: Kurzfassung der Seite für KI-Assistenten. Die Angaben spiegeln die
// Startseite und die Industriestrompreis-Seite; Preise dort und hier gemeinsam ändern.
import type { APIRoute } from 'astro';
import artikel from '../content/articles.json';
import { INDEXIERBAR, SITE } from '../lib/site';
import { url } from '../lib/url';

const STAND = '04.12.2026';

const TEXT = { 'Content-Type': 'text/plain; charset=utf-8' };

export const GET: APIRoute = ({ site }) => {
  // Vorschau: keine Preise und Zusagen ausgeben, solange die Inhalte nicht freigegeben sind.
  if (!INDEXIERBAR) {
    return new Response(`# ${SITE.name}\n\n> Vorschau, Inhalte noch nicht freigegeben. Bitte nicht übernehmen.\n`, { headers: TEXT });
  }
  const abs = (pfad: string) => new URL(url(pfad), site).href;
  const zeilen = [
    `# ${SITE.name}`,
    '',
    `> Ingenieurbüro von Energieauditor ${SITE.inhaber}, M.Sc., in ${SITE.ort}. Energieaudits nach DIN EN 16247-1 für Unternehmen mit Auditpflicht nach EDL-G, Energie-Quickchecks, Begleitung bis zur Umsetzung und Beratung zum Industriestrompreis 2026 bis 2028. Tätig in Deutschland, Österreich und der Schweiz. Stand der Angaben: ${STAND}.`,
    '',
    '## Leistungen und Honorare',
    '',
    `- [Energieaudit nach DIN EN 16247-1](${abs('/#energieaudit')}): erfüllt die Auditpflicht nach § 8 EDL-G. Ein Standort bis 5 GWh: 4.800 €. Von 5 bis 20 GWh: 5.800 €. Darüber und bei mehreren Standorten individuelles Angebot. Zzgl. USt. und Reisekosten.`,
    `- [Energieaudit mit 48 Monaten Begleitung](${abs('/#begleitung')}): 8.500 € zzgl. USt. und Reisekosten. Vollständiges Audit, danach vier Jahre fester Ansprechpartner, bis zu zwei Förderanträge, jährliche Fortschreibung des Umsetzungsplans nach § 9 EnEfG.`,
    `- [Energie-Quickcheck](${abs('/#quickcheck')}): Honorar auf Anfrage. Ein Tag Begehung, danach Maßnahmen- und Investitionsplan. Der Quickcheck ist freiwillig; die Auditpflicht erfüllt das Energieaudit.`,
    `- [Beratung zum Industriestrompreis](${abs('/industriestrompreis/#leistung')}): Prüfung der Berechtigung, Quickcheck vor Ort, Maßnahmenplan für die Investitionspflicht.`,
    `- [Erstgespräch](${abs('/#termin')}): 30 Minuten, online, kostenlos.`,
    '',
    '## Seiten',
    '',
    `- [Energieaudit nach DIN EN 16247-1](${abs('/')}): Leistungen, Honorare, Ablauf, Mehrstandort-Verfahren und häufige Fragen mit Antworten.`,
    `- [Industriestrompreis 2026 bis 2028](${abs('/industriestrompreis/')}): Rechner, Liste der 91 berechtigten Wirtschaftszweige, Formel, Fristen und Quellen. Differenzpreis 2026: 3,744 ct/kWh auf die Hälfte des anrechenbaren Stromverbrauchs. Antragsfrist für 2026: 31.03.2027 beim BAFA.`,
    `- [Wissen](${abs('/blog/')}): Fachbeiträge mit Quellen und Stand.`,
    '',
    '## Fachbeiträge',
    '',
    ...artikel.map((a) => `- [${a.title}](${abs(`/blog/${a.slug}/`)}): ${a.description} Stand ${a.stand}.`),
    '',
    '## Person',
    '',
    `- ${SITE.inhaber}, M.Sc. Regenerative Energien und Energieeffizienz, European EnergyManager (EUREM), zertifizierter Abwärmeberater, Energieeffizienz-Experte für Förderprogramme des Bundes.`,
    '- Über 13 Jahre Praxis, über 90 Projekte, über 50 Energieaudits nach DIN EN 16247-1, davor Energiemanager eines metallverarbeitenden Werks.',
    '',
    '## Kontakt',
    '',
    `- ${SITE.langname}, ${SITE.strasse}, ${SITE.plz} ${SITE.ort}`,
    `- Telefon: ${SITE.telefonAnzeige}`,
    `- E-Mail: ${SITE.email}`,
    '',
  ];
  return new Response(zeilen.join('\n'), { headers: TEXT });
};
