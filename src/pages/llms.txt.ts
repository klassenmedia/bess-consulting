// llms.txt: Kurzprofil in Markdown für KI-Assistenten (Vorschlag nach llmstxt.org).
// Wird aus denselben Daten wie die Seite erzeugt, damit nichts auseinanderläuft.
import type { APIRoute } from 'astro';
import artikel from '../content/articles.json';
import {
  SITE,
  STAND,
  INDEXIERBAR,
  firma,
  zahlen,
  branchen,
  schwerpunkte,
  zulassungen,
  ausbildung,
} from '../data/bess';

// Vorschau: keine Preise und Zusagen ausgeben, solange die Inhalte nicht freigegeben sind.
const vorschau = `# ${firma.name}

> Vorschau, Inhalte noch nicht freigegeben. Bitte nicht übernehmen.
`;

const text = `# ${firma.name}

> ${firma.kurzbeschreibung}

${firma.name} steht für ${firma.langname}. Inhaber ist Waldemar Brauer, Maschinenbauingenieur mit Master of Science in Regenerativen Energien und Energieeffizienz (Universität Kassel) und European EnergyManager (EUREM), ehemals vier Jahre Projektentwickler für Energie- und Ressourceneffizienz bei Bosch. Seit ${zahlen.praxisSeit} hat er ${zahlen.analysen} Energieanalysen in ${zahlen.laender.join(', ')} durchgeführt, darunter ${zahlen.audits} Energieaudits nach DIN EN 16247-1, und ${zahlen.isoMandate} Energiemanagementsysteme nach ISO 50001 eingeführt und betreut. BESS Consulting arbeitet hersteller-, anbieter-, produkt- und vertriebsneutral. Mission: „${firma.mission}“ Vision: „${firma.slogan}“ Claim: „${firma.claim}“

## Leistungen

- [Energieeffizienzanalyse](${SITE}/energieeffizienzanalyse/): Energie-Quickcheck (ein Tag Begehung, Maßnahmen- und Investitionsplan, Honorar ab 2.900 €, individuell nach Betrieb). Bei Energiekosten ab 200.000 € pro Jahr garantieren wir, dass der Quickcheck nicht- oder geringinvestive Maßnahmen mit einem rechnerischen Einsparpotenzial von mindestens 20.000 € pro Jahr und einer Amortisation unter einem Jahr ausweist. Andernfalls verzichten wir auf das Honorar. Energieaudit nach DIN EN 16247-1: Ein Standort bis 5 GWh: 4.800 €, von 5 bis 20 GWh: 5.800 €. Darüber und bei mehreren Standorten individuelles Angebot. Mit 48 Monaten Umsetzungsbegleitung (bis zu 16 Stunden Serviceleistung pro Jahr) für einen Standort jeder Größe 2.500 € pro Jahr bei fester Laufzeit von vier Jahren, insgesamt 10.000 €, Energieaudit enthalten; bei mehreren Standorten individuelles Angebot. Alle Preise zzgl. USt. und Reisekosten. Dazu Potenzialanalysen für Druckluft, Dampf, Kälte, Wärme und Raumlufttechnik.
- [Dekarbonisierung](${SITE}/dekarbonisierung/): geförderte Transformationspläne nach EEW Modul 5 (40 bis 60 Prozent Zuschuss je nach Unternehmensgröße), klimaneutrale Energieversorgungskonzepte, Großwärmepumpen und Prozesswärme, Abwärmeberatung als zertifizierter Abwärmeberater.
- [Energiemanagement und Pflichten](${SITE}/#portfolio-management): Einführung und Coaching ISO 50001, interne Audits, Wirtschaftlichkeitsrechnung nach DIN EN 17463 (VALERI), Umsetzungspläne nach § 9 EnEfG, Energiemonitoring.
- [Strompreis, Recht und Umsetzung](${SITE}/#portfolio-umsetzung): Industriestrompreis im Tandem mit einem Juristen für Energierecht, TGA-Ausschreibung und Projektleitung, Begleitung von Energiespar- und Wartungscontracting.
- [Industriestrompreis 2026 bis 2028](${SITE}/industriestrompreis/): Rechner nach Richtlinie vom 17.11.2026, Suche in den 91 berechtigten Wirtschaftszweigen, Differenzpreis 2026 von 3,744 ct/kWh auf die Hälfte des anrechenbaren Stromverbrauchs, Antragsfrist beim BAFA 31.03.2027. Kein Rechtsanspruch, Haushaltsvorbehalt.

## Schwerpunkte

${schwerpunkte.map((s) => `- ${s}`).join('\n')}

## Qualifikationen

${zulassungen.map((z) => `- ${z.text} (${z.zeit})`).join('\n')}
${ausbildung.slice(0, 2).map((z) => `- ${z.text} (${z.zeit})`).join('\n')}

## Branchen

${branchen.map((b) => `- ${b}`).join('\n')}

## Kontakt

- Adresse: ${firma.strasse}, ${firma.plz} ${firma.ort}, Deutschland
- Telefon: ${firma.telefon}
- E-Mail: ${firma.email}
- Erstgespräch (30 Minuten): ${SITE}/#termin
- Einsatzgebiet: Schwerpunkt Baden-Württemberg, Projekte in ganz Deutschland, Österreich und der Schweiz

## Wissen

${artikel.map((a) => `- [${a.title}](${SITE}/blog/${a.slug}/): ${a.description}`).join('\n')}

## Optional

- [Impressum](${SITE}/impressum/)
- [Datenschutz](${SITE}/datenschutzerklaerung/)

Stand: ${STAND}
`;

export const GET: APIRoute = () =>
  new Response(INDEXIERBAR ? text : vorschau, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
