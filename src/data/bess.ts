// Eine Quelle für alle Angaben zu BESS Consulting und Waldemar Brauer.
// Startseite, Themenseiten, strukturierte Daten (Schema.org), llms.txt und Sitemap
// lesen von hier. Für Suchmaschinen und KI-Assistenten zählt, dass Name, Adresse,
// Zahlen und Leistungen überall wortgleich stehen.
//
// Quellen: Projektliste und Qualifikationen W. Brauer (Stand 27.11.2026),
// Notizen Unternehmensvorstellung (ergänzt), docs/FAKTEN-WALDEMAR.md.
// Kundennamen nur, wenn öffentlich belegt (APESS-Beitrag) oder Arbeitgeber im Werdegang.

export const SITE = 'https://bess-consulting.de';
export const STAND = '05.12.2026';
export const STAND_ISO = '2026-12-05';

// Vorschau bleibt gesperrt, bis der Build mit PUBLIC_INDEXABLE=true läuft.
export const INDEXIERBAR = import.meta.env.PUBLIC_INDEXABLE === 'true';

export const firma = {
  name: 'BESS Consulting',
  langname: 'Blue Engineering Services and Solutions',
  // Offizielle Unterzeile laut Corporate-Design-Handbuch v1.0
  zusatz: 'Ingenieurbüro für nachhaltige Unternehmenslösungen',
  mission: 'Senkung der Energiekosten in Unternehmen durch ingenieurmäßiges, praxiserprobtes Denken und Handeln.',
  kurzbeschreibung:
    'BESS Consulting ist ein unabhängiges Ingenieurbüro für Energieeffizienzanalysen und wirtschaftliche Dekarbonisierung in Weingarten (Baden) bei Karlsruhe. Es findet Energieverluste in Unternehmen, bewertet Maßnahmen nach Wirtschaftlichkeit und Förderung und begleitet die Umsetzung – vom Energie-Quickcheck über das Energieaudit nach DIN EN 16247-1 bis zum geförderten Transformationsplan.',
  inhaber: 'Waldemar Brauer',
  strasse: 'Rudolf-Diesel-Straße 14/1',
  plz: '76356',
  ort: 'Weingarten (Baden)',
  region: 'Baden-Württemberg',
  land: 'DE',
  telefon: '+49 7257 9251838',
  telefonHref: '+4972579251838',
  mobil: '+49 176 2372 4145',
  mobilHref: '+4917623724145',
  email: 'info@bess-consulting.de',
  calendly: 'https://calendly.com/w-brauer-bess-consulting/30min',
  slogan: 'Weniger Verluste. Mehr Wert. Für Unternehmen – und die Umwelt.',
  claim: 'WENIGER bringt MEHR!',
};

// Belegte Zahlen. Vor dem Livegang mit Waldemar Brauer bestätigen.
export const zahlen = {
  // Bestätigt von W. Brauer am 05.12.2026: über 105 Energieanalysen
  analysen: 'über 105',
  audits: 'über 60',
  isoMandate: '10',
  praxisSeit: 2012,
  laender: ['Deutschland', 'Österreich', 'Schweiz', 'Nordmazedonien'],
};

// Haltung laut Corporate-Design-Handbuch
export const haltung = [
  { titel: 'Ingenieurmäßig', text: 'Messen, rechnen, belegen. Empfehlungen stehen auf Zahlen, nicht auf Bauchgefühl.' },
  { titel: 'Praxiserprobt', text: 'Über 105 Energieanalysen in Deutschland, Österreich, der Schweiz und Nordmazedonien.' },
  { titel: 'Unabhängig', text: 'Hersteller-, anbieter-, produkt- und vertriebsneutral.' },
  { titel: 'Partnerschaftlich', text: 'Beratung auf Augenhöhe, mit Wertschätzung für Betrieb und Mitarbeitende.' },
];

export const branchen = [
  'Industrie und produzierendes Gewerbe',
  'Krankenhäuser und Gesundheitseinrichtungen',
  'Lebensmittelbetriebe',
  'Kommunen und Stadtwerke',
  'Schwimmbäder',
  'Immobilien und Bürogebäude',
];

// Themenfelder, die Suchmaschinen und KI-Assistenten der Firma zuordnen sollen
export const themen = [
  'Energieeffizienzanalyse',
  'Energieaudit nach DIN EN 16247-1',
  'Energie-Quickcheck',
  'Dekarbonisierung von Unternehmen',
  'Transformationsplan (EEW Modul 5)',
  'Klimaneutrale Energieversorgungskonzepte',
  'Großwärmepumpen und Prozesswärme',
  'Abwärmenutzung',
  'Energiemanagement nach DIN EN ISO 50001',
  'Umsetzungspläne nach § 9 EnEfG',
  'Wirtschaftlichkeitsbewertung nach DIN EN 17463 (VALERI)',
  'Druckluft, Kälte, Dampf, Wärme und Raumlufttechnik',
  'Industriestrompreis',
  'Energiespar-Contracting',
  'TGA-Ausschreibung und Projektleitung',
  'EDL-G und EnEfG',
];

// Vier Portfolio-Felder. id = Sprungmarke auf der Startseite.
export const portfolio = [
  {
    id: 'portfolio-analyse',
    nr: '01',
    titel: 'Energieeffizienz analysieren',
    claim: 'Verluste finden und Maßnahmen nach Wirtschaftlichkeit ordnen.',
    tags: ['Energie-Quickcheck', 'Energieaudit DIN EN 16247-1', 'Potenzialanalysen'],
    seite: '/energieeffizienzanalyse/',
  },
  {
    id: 'portfolio-dekarbonisierung',
    nr: '02',
    titel: 'Wirtschaftlich dekarbonisieren',
    claim: 'Fossile Energie ersetzen – in der Reihenfolge, die Geld spart.',
    tags: ['Transformationsplan', 'Großwärmepumpen', 'Abwärme'],
    seite: '/dekarbonisierung/',
  },
  {
    id: 'portfolio-management',
    nr: '03',
    titel: 'Energiemanagement und Pflichten',
    claim: 'ISO 50001, Umsetzungspläne und Monitoring, die im Alltag tragen.',
    tags: ['ISO 50001', '§ 9 EnEfG', 'Energiemonitoring'],
    seite: null,
  },
  {
    id: 'portfolio-umsetzung',
    nr: '04',
    titel: 'Strompreis, Recht und Umsetzung',
    claim: 'Vom Industriestrompreis bis zur fertigen Anlage begleitet.',
    tags: ['Industriestrompreis', 'TGA-Ausschreibung', 'Contracting'],
    seite: '/industriestrompreis/',
  },
];

export const schwerpunkte = [
  'Innovative Energieversorgungskonzepte zur wirtschaftlichen Dekarbonisierung',
  'Energieeffizienzanalysen und Energieaudits nach DIN EN 16247-1',
  'Abwärmenutzung, Großwärmepumpen und Dekarbonisierung von Prozesswärme',
  'Energiemanagement-Coaching nach DIN EN ISO 50001',
  'Wirtschaftlichkeitsbewertung nach DIN EN 17463 und Fördermittel',
  'Industriestrompreis im Tandem mit einem Juristen für Energierecht',
];

// Berufs- und Projekterfahrung, neueste zuerst
export const erfahrung: { zeit: string; text: string; link?: string; linkText?: string }[] = [
  { zeit: '2026', text: 'Entwicklung einer Energiedienstleistung zum Industriestrompreis gemeinsam mit einem Juristen für Energierecht' },
  { zeit: '2026', text: 'Konzept für Wärmeversorgung und Dekarbonisierung eines Frei- und Hallenbads mit Wärmepumpen, Baden-Württemberg' },
  { zeit: '2025–2026', text: 'Begleitung von drei Einführungen von Energiemonitoring-Software an Standorten in Bruchsal, München und Stuttgart' },
  {
    zeit: '2025',
    text: 'Konzept für eine innovative Wärme- und Kälteversorgung des ISAR Klinikums München, gemeinsam mit APESS',
    link: 'https://www.apess.com/apess/wie-moderne-krankenhaeuser-im-laufenden-betrieb-nachhaltig-auf-neue-energiezentralen-umgestellt-werden-koennen/',
    linkText: 'Beitrag bei APESS',
  },
  { zeit: '2025', text: 'Energie-Quickcheck für einen Bürokomplex in Frankfurt am Main' },
  { zeit: '2024–2025', text: 'Geförderte Transformationspläne für Einrichtungen des Gesundheitswesens in München und Leverkusen' },
  { zeit: '2024', text: 'Konzept, TGA-Ausschreibung inklusive Regelungstechnik und Begleitung der hydraulischen Optimierung einer Wärmeversorgung in Neuss' },
  { zeit: 'seit 2023', text: 'Projektleitung und Wartungskoordination eines Energiespar-Contractings für einen Industriekunden in Stuttgart, Laufzeit bis 2029' },
  { zeit: '2020–2021', text: 'Projektleitung der Markteinführung zur Ökodesign-Verordnung (EU) 2019/1781 für Motoren und Frequenzumrichter bei SEW-Eurodrive, inklusive Schulungen und Online-Lernangebot' },
  { zeit: '2017–2021', text: 'Fachliche Leitung von Energie- und IT-Projekten für Online-Tools und Energieeffizienz-Module im Planungswerkzeug von SEW-Eurodrive' },
  { zeit: 'seit 2015', text: 'Über 60 Energieaudits nach DIN EN 16247-1 in Produktion, Krankenhäusern, Schwimmbädern, Stadtwerken, Verwaltungen und Dienstleistung – Begehung, Bericht und Projektleitung, teils als Co-Auditor' },
  { zeit: 'seit 2012', text: 'Zehn Einführungen und Aufrechterhaltungen von Energiemanagementsystemen nach ISO 50001, mit energetischer Bewertung, Wirtschaftlichkeitsrechnung nach DIN EN 17463 (VALERI), internen Audits und Energie-Compliance' },
  { zeit: '2012–2014', text: 'Energiemanagement bei Benteler Steel/Tube in Paderborn: Druckluft-Leckagerate des Werks von 30 auf nachhaltig 19 Prozent gesenkt, Erdgas-Einsparpotenzial der Warmrohrherstellung von über 250.000 € und über 1.000 t CO₂e pro Jahr ermittelt' },
];

export const zulassungen = [
  { zeit: 'seit 2016', text: 'Energieauditor, gelistet beim Bundesamt für Wirtschaft und Ausfuhrkontrolle (BAFA)' },
  { zeit: 'seit 2016', text: 'Energieeffizienz-Experte für Förderprogramme des Bundes: Energieberatung für Nichtwohngebäude, Anlagen und Systeme' },
  { zeit: '2025', text: 'Zertifizierter Abwärmeberater' },
  { zeit: 'seit 2015', text: 'Energiemanagement-Beauftragter (TÜV)' },
  { zeit: '2013', text: 'European EnergyManager (EUREM) und Energiemanager (IHK)' },
];

export const ausbildung = [
  { zeit: '2014–2017', text: 'Master of Science Regenerative Energien und Energieeffizienz, Universität Kassel' },
  { zeit: '2008–2012', text: 'Bachelorstudium Maschinenbau, Schwerpunkt Energie- und Anlagentechnik, Fachhochschule Südwestfalen in Soest' },
  { zeit: '2007–2008', text: 'Fachhochschulreife, Fachoberschule für Metalltechnik, Paderborn' },
  { zeit: '2002–2005', text: 'Ausbildung zum Verfahrensmechaniker Stahlumformung, Benteler Stahl/Rohr, Paderborn' },
];

export const weiterbildungen = [
  { zeit: '2026', text: 'Contracting-Orientierungsberatung (DEN-Akademie, laufend)' },
  { zeit: '2026', text: 'Dekarbonisierung von Prozesswärme' },
  { zeit: '2025', text: 'Kälte- und Wärmetechnik: Effizienz, Nachhaltigkeit und Digitalisierung in der Praxis (CCI / Bitzer)' },
  { zeit: '2025', text: 'Großwärmepumpen und Hochtemperaturanwendungen (CCI)' },
  { zeit: '2024', text: 'Grundlagen Großwärmepumpe in der Industrie (VDI)' },
  { zeit: '2023', text: 'Expertenwissen Regelung und Hydraulik energietechnischer Anlagen (VDI)' },
  { zeit: '2022', text: 'Energieberater Nichtwohngebäude nach DIN V 18599' },
  { zeit: '2020', text: 'Englisch B2.1, mit Auszeichnung' },
  { zeit: '2018', text: 'Ökobilanzierung mit Umberto NXT LCA+' },
  { zeit: '2018', text: 'Praxis und Arbeitstechniken des Produktmanagements' },
  { zeit: '2015', text: 'Energieeffizienz in der Lebensmittel- und Getränkeindustrie (Green Foods) mit Train-the-Trainer-Qualifikation' },
  { zeit: '2014', text: 'Energetische Optimierung von Hydraulikanlagen' },
  { zeit: '2013', text: 'Energieeffizienz in Betrieben' },
];

// ---------- Schema.org-Bausteine ----------

export const ORG_ID = `${SITE}/#organisation`;
export const PERSON_ID = `${SITE}/#waldemar-brauer`;
export const WEBSITE_ID = `${SITE}/#website`;

export const adresse = {
  '@type': 'PostalAddress',
  streetAddress: firma.strasse,
  postalCode: firma.plz,
  addressLocality: firma.ort,
  addressRegion: firma.region,
  addressCountry: firma.land,
};

export function organisationSchema() {
  return {
    '@type': ['ProfessionalService', 'Organization'],
    '@id': ORG_ID,
    name: firma.name,
    alternateName: [firma.langname, 'Blue Engineering Services and Solutions Consulting'],
    description: firma.kurzbeschreibung,
    slogan: firma.slogan,
    url: `${SITE}/`,
    logo: `${SITE}/assets/bess-logo.webp`,
    // Ausgeschrieben laut Handbuch
    image: `${SITE}/assets/og-bess-consulting.jpg`,
    telephone: firma.telefonHref,
    email: firma.email,
    address: adresse,
    founder: { '@id': PERSON_ID },
    employee: { '@id': PERSON_ID },
    areaServed: [
      { '@type': 'State', name: 'Baden-Württemberg' },
      { '@type': 'Country', name: 'Deutschland' },
      { '@type': 'Country', name: 'Österreich' },
      { '@type': 'Country', name: 'Schweiz' },
    ],
    knowsAbout: themen,
    knowsLanguage: ['de', 'en'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Portfolio von BESS Consulting',
      itemListElement: [
        leistung('Energie-Quickcheck', 'Online-Abstimmung, ein Tag Begehung, Maßnahmen- und Investitionsplan mit Rangfolge. Bei Energiekosten ab 200.000 € pro Jahr garantieren wir, dass der Quickcheck nicht- oder geringinvestive Maßnahmen mit einem rechnerischen Einsparpotenzial von mindestens 20.000 € pro Jahr und einer Amortisation unter einem Jahr ausweist. Andernfalls verzichten wir auf das Honorar. Zzgl. USt. und Reisekosten.', { minPrice: 2900 }),
        leistung('Energieaudit nach DIN EN 16247-1', 'Vollständiges Energieaudit nach DIN EN 16247-1 (Ausgabe November 2022), erfüllt die Pflicht nach EDL-G. Ein Standort bis 5 GWh: 4.800 €, von 5 bis 20 GWh: 5.800 €. Darüber und bei mehreren Standorten individuelles Angebot. Zzgl. USt. und Reisekosten.', { minPrice: 4800 }),
        leistung('Energieaudit mit 48 Monaten Umsetzungsbegleitung', 'Energieaudit plus vier Jahre Begleitung bei Umsetzung, Förderung und Umsetzungsplan, bis zu 16 Stunden Serviceleistung pro Jahr. Ein Standort, jede Betriebsgröße: 2.500 € pro Jahr bei fester Laufzeit von vier Jahren, insgesamt 10.000 €, Energieaudit enthalten. Mehrere Standorte: individuelles Angebot. Zzgl. USt. und Reisekosten.', { price: 10000 }),
        leistung('Transformationsplan (EEW Modul 5)', 'Geförderter Transformationsplan zur Treibhausgasneutralität mit Ist-Analyse, CO₂-Bilanz, Maßnahmen und Reduktionspfad.'),
        leistung('Klimaneutrale Energieversorgungskonzepte', 'Konzepte für Wärme- und Kälteversorgung mit Großwärmepumpen, Abwärmenutzung und erneuerbaren Energien.'),
        leistung('Abwärmeberatung', 'Abwärme vermeiden, reduzieren und nutzen, inklusive Abwärme- und Energiekonzept.'),
        leistung('Energiemanagement nach DIN EN ISO 50001', 'Einführung, Coaching, interne Audits, energetische Bewertung und Wirtschaftlichkeitsrechnung nach DIN EN 17463.'),
        leistung('Industriestrompreis-Beratung', 'Prüfung, Antrag und Investitionsplanung zum Industriestrompreis im Tandem mit einem Juristen für Energierecht.'),
        leistung('TGA-Ausschreibung, Projektleitung und Contracting-Begleitung', 'Ausschreibung und Projektleitung technischer Gebäudeausrüstung, Begleitung von Energiespar- und Wartungscontracting.'),
      ],
    },
  };
}

function leistung(name: string, description: string, preis?: { price?: number; minPrice?: number }) {
  const offer: Record<string, unknown> = {
    '@type': 'Offer',
    itemOffered: { '@type': 'Service', name, description, provider: { '@id': ORG_ID } },
  };
  if (preis) {
    offer.priceSpecification = {
      '@type': 'PriceSpecification',
      priceCurrency: 'EUR',
      valueAddedTaxIncluded: false,
      ...(preis.price ? { price: preis.price } : {}),
      ...(preis.minPrice ? { minPrice: preis.minPrice } : {}),
    };
  }
  return offer;
}

export function personSchema() {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Waldemar Brauer',
    givenName: 'Waldemar',
    familyName: 'Brauer',
    honorificSuffix: 'M.Sc.',
    jobTitle: 'Gründer und Inhaber von BESS Consulting, Maschinenbauingenieur',
    description:
      'Maschinenbauingenieur (M.Sc. Regenerative Energien und Energieeffizienz) und European EnergyManager. Seit 2012 über 105 Energieanalysen zu Energieeffizienz und Dekarbonisierung, darunter über 60 Energieaudits nach DIN EN 16247-1. Vier Jahre Projektentwickler für Energie- und Ressourceneffizienz bei Bosch.',
    image: `${SITE}/assets/waldemar-brauer.jpeg`,
    url: `${SITE}/#ueber-uns`,
    worksFor: { '@id': ORG_ID },
    knowsAbout: themen,
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Universität Kassel' },
      { '@type': 'CollegeOrUniversity', name: 'Fachhochschule Südwestfalen' },
    ],
    hasCredential: [
      credential('Master of Science Regenerative Energien und Energieeffizienz', 'degree', 'Universität Kassel'),
      credential('European EnergyManager (EUREM)', 'certificate', 'IHK Nürnberg für Mittelfranken'),
      credential('Energieauditor nach § 8b EDL-G', 'Zulassung', 'Bundesamt für Wirtschaft und Ausfuhrkontrolle (BAFA)'),
      credential('Energieeffizienz-Experte für Förderprogramme des Bundes', 'Zulassung', 'Deutsche Energie-Agentur (dena)'),
      credential('Zertifizierter Abwärmeberater', 'certificate'),
      credential('Energiemanagement-Beauftragter (TÜV)', 'certificate', 'TÜV Nord'),
    ],
  };
}

function credential(name: string, kategorie: string, anerkanntVon?: string) {
  return {
    '@type': 'EducationalOccupationalCredential',
    name,
    credentialCategory: kategorie,
    ...(anerkanntVon ? { recognizedBy: { '@type': 'Organization', name: anerkanntVon } } : {}),
  };
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE}/`,
    name: firma.name,
    inLanguage: 'de-DE',
    publisher: { '@id': ORG_ID },
  };
}

export function faqSchema(fragen: { q: string; a: string }[], seitenUrl: string) {
  return {
    '@type': 'FAQPage',
    '@id': `${seitenUrl}#faq`,
    inLanguage: 'de-DE',
    mainEntity: fragen.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') },
    })),
  };
}

export function breadcrumbSchema(eintraege: { name: string; pfad: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: eintraege.map((e, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: e.name,
      item: `${SITE}${e.pfad}`,
    })),
  };
}

// Geschützte Leerzeichen zwischen Zahl und Einheit (Satzregel aus dem Handbuch) – nur für sichtbaren Text
export function nb(text: string): string {
  return text
    .replace(/ (€|%|GWh|t CO₂e|°C)/g, '\u00a0$1')
    .replace(/DIN EN /g, 'DIN\u00a0EN\u00a0')
    .replace(/ISO 50001/g, 'ISO\u00a050001')
    .replace(/§ /g, '§\u00a0');
}

// "10.09.2026" -> "2026-09-10"
export function isoDatum(deutsch: string): string {
  const [t, m, j] = deutsch.split('.');
  return `${j}-${m}-${t}`;
}
