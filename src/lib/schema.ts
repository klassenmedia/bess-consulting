// Strukturierte Daten als ein zusammenhängender Graph: Suchmaschinen und
// KI-Assistenten erkennen Büro, Person, Seite und Leistung als dieselben Dinge.
import { SITE } from './site';

type Absolut = (pfad: string) => string;
type Knoten = Record<string, unknown>;

export const ID = {
  buero: (abs: Absolut) => abs('/') + '#buero',
  person: (abs: Absolut) => abs('/') + '#waldemar-brauer',
  website: (abs: Absolut) => abs('/') + '#website',
};

export function buero(abs: Absolut): Knoten {
  return {
    '@type': 'ProfessionalService',
    '@id': ID.buero(abs),
    name: SITE.name,
    legalName: SITE.langname,
    description:
      'Ingenieurbüro für Energieaudits nach DIN EN 16247-1, Energie-Quickchecks, Umsetzungsbegleitung und Beratung zum Industriestrompreis.',
    url: abs('/'),
    logo: abs('/assets/bess-logo.webp'),
    image: abs('/assets/og-start.png'),
    email: SITE.email,
    telephone: SITE.telefon,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.strasse,
      postalCode: SITE.plz,
      addressLocality: SITE.ort,
      addressRegion: 'Baden-Württemberg',
      addressCountry: 'DE',
    },
    areaServed: [
      { '@type': 'Country', name: 'Deutschland' },
      { '@type': 'Country', name: 'Österreich' },
      { '@type': 'Country', name: 'Schweiz' },
    ],
    founder: { '@id': ID.person(abs) },
    knowsAbout: [
      'Energieaudit nach DIN EN 16247-1',
      'Energiedienstleistungsgesetz (EDL-G)',
      'Energieeffizienzgesetz (EnEfG)',
      'Energiemanagement nach DIN EN ISO 50001',
      'Industriestrompreis',
      'Abwärmenutzung',
      'Wirtschaftlichkeitsbewertung nach DIN EN 17463',
    ],
  };
}

export function person(abs: Absolut): Knoten {
  return {
    '@type': 'Person',
    '@id': ID.person(abs),
    name: SITE.inhaber,
    honorificSuffix: 'M.Sc.',
    jobTitle: 'Energieauditor und Inhaber von BESS Consulting',
    worksFor: { '@id': ID.buero(abs) },
    image: abs('/assets/waldemar-brauer.jpeg'),
    email: SITE.email,
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', name: 'M.Sc. Regenerative Energien und Energieeffizienz' },
      { '@type': 'EducationalOccupationalCredential', name: 'European EnergyManager (EUREM)' },
      { '@type': 'EducationalOccupationalCredential', name: 'Energieeffizienz-Experte für Förderprogramme des Bundes' },
    ],
    knowsAbout: ['Energieaudit', 'Energieeffizienz', 'Energiemanagement', 'Abwärmenutzung', 'Industriestrompreis'],
  };
}

export function website(abs: Absolut): Knoten {
  return {
    '@type': 'WebSite',
    '@id': ID.website(abs),
    url: abs('/'),
    name: SITE.name,
    inLanguage: 'de-DE',
    publisher: { '@id': ID.buero(abs) },
  };
}

export function seite(
  abs: Absolut,
  angaben: { pfad: string; titel: string; beschreibung: string; geaendert?: string; pfadkette?: [string, string][] },
): Knoten[] {
  const id = abs(angaben.pfad);
  const knoten: Knoten[] = [
    {
      '@type': 'WebPage',
      '@id': id + '#seite',
      url: id,
      name: angaben.titel,
      description: angaben.beschreibung,
      inLanguage: 'de-DE',
      isPartOf: { '@id': ID.website(abs) },
      about: { '@id': ID.buero(abs) },
      ...(angaben.geaendert ? { dateModified: angaben.geaendert } : {}),
      ...(angaben.pfadkette ? { breadcrumb: { '@id': id + '#pfad' } } : {}),
    },
  ];
  if (angaben.pfadkette) {
    knoten.push({
      '@type': 'BreadcrumbList',
      '@id': id + '#pfad',
      itemListElement: angaben.pfadkette.map(([name, pfad], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: abs(pfad),
      })),
    });
  }
  return knoten;
}

export function fragen(abs: Absolut, pfad: string, eintraege: { q: string; a: string }[]): Knoten {
  return {
    '@type': 'FAQPage',
    '@id': abs(pfad) + '#fragen',
    isPartOf: { '@id': abs(pfad) + '#seite' },
    mainEntity: eintraege.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: ohneMarkup(f.a) },
    })),
  };
}

export function leistung(
  abs: Absolut,
  angaben: { pfad: string; anker: string; name: string; beschreibung: string; art: string; preis?: { ab?: boolean; betrag: number } },
): Knoten {
  return {
    '@type': 'Service',
    '@id': abs(angaben.pfad) + '#' + angaben.anker,
    name: angaben.name,
    serviceType: angaben.art,
    description: angaben.beschreibung,
    provider: { '@id': ID.buero(abs) },
    areaServed: { '@type': 'Country', name: 'Deutschland' },
    ...(angaben.preis
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'EUR',
            priceSpecification: {
              '@type': 'PriceSpecification',
              priceCurrency: 'EUR',
              ...(angaben.preis.ab ? { minPrice: angaben.preis.betrag } : { price: angaben.preis.betrag }),
              valueAddedTaxIncluded: false,
            },
          },
        }
      : {}),
  };
}

export function artikel(
  abs: Absolut,
  angaben: { pfad: string; titel: string; beschreibung: string; geaendert: string },
): Knoten {
  return {
    '@type': 'Article',
    '@id': abs(angaben.pfad) + '#artikel',
    headline: angaben.titel,
    description: angaben.beschreibung,
    dateModified: angaben.geaendert,
    inLanguage: 'de-DE',
    author: { '@id': ID.person(abs) },
    publisher: { '@id': ID.buero(abs) },
    mainEntityOfPage: { '@id': abs(angaben.pfad) + '#seite' },
  };
}

export function ohneMarkup(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

// "<" maskieren: Kein Inhalt darf den Skriptblock vorzeitig schließen.
export function alsJsonLd(knoten: Knoten[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': knoten }).replace(/</g, '\\u003c');
}
