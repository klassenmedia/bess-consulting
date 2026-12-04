// Rechenkern des Industriestrompreis-Rechners: reine Funktionen ohne DOM.
// Grundlage: Richtlinie des BMWE vom 17.11.2026 (BAnz AT 25.11.2026 B1), Nummern 4, 5 und 7,
// und BAFA-Merkblatt Industriestrompreis, Version 1.1. Tests: tests/isp-formel.test.mjs.

export const ZIELPREIS = 5; // ct/kWh, Nummer 5.1 Buchstabe l
export const REFERENZPREIS_2026 = 8.744; // ct/kWh, vom BAFA veröffentlicht
export const BEIHILFEINTENSITAET = 0.5; // Nummer 5.1 Buchstabe f
export const BONUS_ANTEIL = 0.1; // Nummer 5.1 Buchstabe g
export const INVEST_ANTEIL = 0.5; // Nummer 4.1
export const FLEX_ANTEIL = 0.8; // Nummer 5.3
export const BONUS_INVEST_ANTEIL = 0.75; // Nummer 5.3
export const SPK_ANTEIL_2026 = 0.5; // Nummer 7.1
export const SPK_KUERZUNG_2026 = 5 / 6; // Nummer 7.4
export const PRUEFUNGSVERMERK_AB_KWH = 10_000_000; // Nummer 6.3.1

const nichtNegativ = (wert) => (typeof wert === 'number' && Number.isFinite(wert) && wert > 0 ? wert : 0);

// Differenzpreis in ct/kWh: 50 Prozent des Referenzpreises, begrenzt durch den Zielpreis.
export function differenzpreis(referenzpreis) {
  const ref = nichtNegativ(referenzpreis);
  return Math.max(0, Math.min(BEIHILFEINTENSITAET * ref, ref - ZIELPREIS));
}

// verbrauchKwh: selbst verbrauchter Strom der berechtigten Abnahmestellen, einschließlich
// der Mengen, für die Strompreiskompensation (SPK) beantragt wird.
export function berechne({ verbrauchKwh, spkKwh = 0, referenzpreis, flexBonus = false, sonderregel2026 = false }) {
  const verbrauch = nichtNegativ(verbrauchKwh);
  const spk = Math.min(nichtNegativ(spkKwh), verbrauch);
  const differenzCent = differenzpreis(referenzpreis);
  const euroJeKwh = differenzCent / 100;

  const anrechenbarKwh = verbrauch - spk;
  const basis = BEIHILFEINTENSITAET * anrechenbarKwh * euroJeKwh;

  // Nur 2026: Die Hälfte der SPK-Mengen zählt zusätzlich, der Betrag wird um ein Sechstel gekürzt.
  const zusatzKwh = sonderregel2026 ? SPK_ANTEIL_2026 * spk : 0;
  const zusatzBasis = BEIHILFEINTENSITAET * SPK_KUERZUNG_2026 * zusatzKwh * euroJeKwh;

  const bonus = flexBonus ? BONUS_ANTEIL * (basis + zusatzBasis) : 0;
  const gesamt = basis + zusatzBasis + bonus;

  // Die Investitionspflicht entsteht nur aus der regulären Basis-Beihilfe und aus dem Bonus.
  const investBasis = INVEST_ANTEIL * basis;
  const investFlex = flexBonus ? FLEX_ANTEIL * investBasis : 0;
  const investBonus = BONUS_INVEST_ANTEIL * bonus;
  const investGesamt = investBasis + investBonus;

  return {
    differenzCent,
    anrechenbarKwh,
    zusatzKwh,
    basis,
    zusatzBasis,
    bonus,
    gesamt,
    investBasis,
    investFlex,
    investBonus,
    investGesamt,
    frei: gesamt - investGesamt,
    jeKwhCent: verbrauch > 0 ? (gesamt / verbrauch) * 100 : 0,
    pruefungsvermerk: anrechenbarKwh + zusatzKwh >= PRUEFUNGSVERMERK_AB_KWH,
  };
}

// Liest eine Zahl in deutscher oder englischer Schreibweise und begrenzt sie auf den Bereich.
// Alles, was keine Zahl ist, ergibt den Ersatzwert.
export function zahlAusEingabe(text, minimum, maximum, ersatz) {
  const roh = String(text ?? '').trim().replace(/\s/g, '');
  let zahl = NaN;
  if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(roh)) {
    const mitTausenderpunkt = Number(roh.replace(/\./g, '').replace(',', '.'));
    // "44.525" ist mehrdeutig: Liegt die Tausender-Lesart über dem Bereich, war es ein Dezimalpunkt.
    const eindeutig = roh.includes(',') || roh.indexOf('.') !== roh.lastIndexOf('.');
    zahl = eindeutig || mitTausenderpunkt <= maximum ? mitTausenderpunkt : Number(roh);
  } else if (/^-?\d+([.,]\d+)?$/.test(roh)) zahl = Number(roh.replace(',', '.'));
  if (!Number.isFinite(zahl)) return ersatz;
  return Math.min(maximum, Math.max(minimum, zahl));
}

// Rundet GWh auf drei Nachkommastellen (volle MWh): Anzeige, E-Mail und Rechnung nutzen denselben Wert.
export const aufMwh = (gwh) => Math.round(gwh * 1000) / 1000;
