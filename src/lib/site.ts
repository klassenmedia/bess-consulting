// Stammdaten an einer Stelle: Kopf, Fuß, strukturierte Daten und llms.txt lesen von hier.
// Quelle der Angaben: docs/FAKTEN-WALDEMAR.md.
export const SITE = {
  name: 'BESS Consulting',
  langname: 'BESS Consulting – Blue Engineering Services and Solutions',
  zusatz: 'Ingenieurbüro für nachhaltige Unternehmenslösungen',
  inhaber: 'Waldemar Brauer',
  email: 'w.brauer@bess-consulting.de',
  telefon: '+4972579251838',
  telefonAnzeige: '+49 7257 9251838',
  mobil: '+4917623724145',
  mobilAnzeige: '+49 176 2372 4145',
  strasse: 'Rudolf-Diesel-Straße 14/1',
  plz: '76356',
  ort: 'Weingarten (Baden)',
  kalender: 'https://calendly.com/w-brauer-bess-consulting/30min',
} as const;

// Vorschau bleibt gesperrt, bis PUBLIC_INDEXABLE=true gesetzt wird.
export const INDEXIERBAR = import.meta.env.PUBLIC_INDEXABLE === 'true';

// "10.09.2026" → "2026-09-10" für maschinenlesbare Datumsangaben
export function isoDatum(deutsch: string): string {
  const treffer = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(deutsch.trim());
  if (!treffer) throw new Error(`Datum nicht im Format TT.MM.JJJJ: ${deutsch}`);
  return `${treffer[3]}-${treffer[2]}-${treffer[1]}`;
}
