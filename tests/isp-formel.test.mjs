// Rechenkern des Industriestrompreis-Rechners. Die Sollwerte stammen aus dem
// BAFA-Merkblatt Industriestrompreis, Version 1.1 (Stand 25.11.2026), Kapitel 5.2 und 8.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REFERENZPREIS_2026, differenzpreis, berechne, zahlAusEingabe, aufMwh } from '../public/isp-formel.js';

const cent = (betrag) => Math.round(betrag * 100) / 100;

test('Differenzpreis: Hälfte des Referenzpreises, begrenzt durch den Zielpreis von 5 ct/kWh', () => {
  assert.equal(cent(differenzpreis(REFERENZPREIS_2026) * 1000) / 1000, 3.744);
  assert.equal(differenzpreis(10), 5);
  assert.equal(differenzpreis(20), 10);
  assert.equal(differenzpreis(6), 1);
  assert.equal(differenzpreis(5), 0);
  assert.equal(differenzpreis(3), 0);
});

test('Merkblatt Beispiel 3: 20.525.000 kWh anrechenbar ergeben 384.228,00 EUR Basis-Beihilfe', () => {
  const e = berechne({ verbrauchKwh: 44_525_000, spkKwh: 24_000_000, referenzpreis: REFERENZPREIS_2026 });
  assert.equal(e.anrechenbarKwh, 20_525_000);
  assert.equal(cent(e.basis), 384_228);
  assert.equal(cent(e.investGesamt), 192_114);
  assert.equal(e.bonus, 0);
});

test('Merkblatt Flexibilitäts-Bonus: 100.000 EUR Basis, 10.000 EUR Bonus, 57.500 EUR Investition, davon 40.000 EUR Flexibilität', () => {
  const kwhFuer100000 = 100_000 / (0.5 * 0.03744);
  const e = berechne({ verbrauchKwh: kwhFuer100000, referenzpreis: REFERENZPREIS_2026, flexBonus: true });
  assert.equal(cent(e.basis), 100_000);
  assert.equal(cent(e.bonus), 10_000);
  assert.equal(cent(e.investGesamt), 57_500);
  assert.equal(cent(e.investFlex), 40_000);
});

test('BAFA-Themenseite: 100 GWh ergeben 1.872.000 EUR Basis-Beihilfe und 2.059.200 EUR mit Bonus', () => {
  const e = berechne({ verbrauchKwh: 100_000_000, referenzpreis: REFERENZPREIS_2026, flexBonus: true });
  assert.equal(cent(e.basis), 1_872_000);
  assert.equal(cent(e.bonus), 187_200);
  assert.equal(cent(e.gesamt), 2_059_200);
});

test('Merkblatt Kapitel 8: Sonderregel 2026 mit Strompreiskompensation', () => {
  const e = berechne({
    verbrauchKwh: 44_525_000,
    spkKwh: 24_000_000,
    referenzpreis: REFERENZPREIS_2026,
    flexBonus: true,
    sonderregel2026: true,
  });
  assert.equal(e.zusatzKwh, 12_000_000);
  assert.equal(cent(e.zusatzBasis), 187_200);
  assert.equal(cent(e.basis + e.zusatzBasis), 571_428);
  assert.equal(cent(e.bonus), 57_142.8);
  assert.equal(cent(e.gesamt), 628_570.8);
  assert.equal(cent(e.investBasis), 192_114);
  assert.equal(cent(e.investFlex), 153_691.2);
  assert.equal(cent(e.investBonus), 42_857.1);
  assert.equal(cent(e.investGesamt), 234_971.1);
});

test('Ohne Sonderregel bleibt der Bonus bei 10 Prozent der regulären Basis-Beihilfe', () => {
  const e = berechne({ verbrauchKwh: 44_525_000, spkKwh: 24_000_000, referenzpreis: REFERENZPREIS_2026, flexBonus: true });
  assert.equal(cent(e.bonus), 38_422.8);
  assert.equal(cent(e.gesamt), 422_650.8);
  assert.equal(cent(e.investGesamt), 220_931.1);
});

test('Prüfungsvermerk ab 10 GWh beantragtem anrechenbarem Stromverbrauch', () => {
  const ref = REFERENZPREIS_2026;
  assert.equal(berechne({ verbrauchKwh: 9_999_999, referenzpreis: ref }).pruefungsvermerk, false);
  assert.equal(berechne({ verbrauchKwh: 10_000_000, referenzpreis: ref }).pruefungsvermerk, true);
  assert.equal(berechne({ verbrauchKwh: 30_000_000, spkKwh: 25_000_000, referenzpreis: ref }).pruefungsvermerk, false);
});

test('Unsinnige Eingaben ergeben null statt falscher Beträge', () => {
  for (const eingabe of [NaN, Infinity, -5, 'abc', undefined, null]) {
    const e = berechne({ verbrauchKwh: eingabe, referenzpreis: eingabe, spkKwh: eingabe });
    assert.equal(e.gesamt, 0);
    assert.equal(e.investGesamt, 0);
    assert.ok(Number.isFinite(e.jeKwhCent));
  }
});

test('SPK-Menge wird auf den Verbrauch begrenzt', () => {
  const e = berechne({ verbrauchKwh: 1_000_000, spkKwh: 5_000_000, referenzpreis: REFERENZPREIS_2026 });
  assert.equal(e.anrechenbarKwh, 0);
  assert.equal(e.basis, 0);
});

test('zahlAusEingabe liest deutsche Schreibweise und begrenzt auf den Bereich', () => {
  assert.equal(zahlAusEingabe('12,5', 0, 100, 1), 12.5);
  assert.equal(zahlAusEingabe('1.200', 0, 2000, 1), 1200);
  assert.equal(zahlAusEingabe('999999', 0, 2000, 1), 2000);
  assert.equal(zahlAusEingabe('-3', 0, 2000, 7), 0);
  assert.equal(zahlAusEingabe('<img src=x>', 0, 2000, 7), 7);
  assert.equal(zahlAusEingabe('', 0, 2000, 7), 7);
});

test('zahlAusEingabe: Punkt nach führender Null ist ein Dezimalpunkt', () => {
  assert.equal(zahlAusEingabe('0.125', 0, 2000, 7), 0.125);
  assert.equal(zahlAusEingabe('0.500', 0, 2000, 7), 0.5);
  assert.equal(zahlAusEingabe('0.040', 0, 2000, 7), 0.04);
  assert.equal(zahlAusEingabe('0,125', 0, 2000, 7), 0.125);
});

test('zahlAusEingabe: ein einzelner Punkt zählt nur als Tausenderpunkt, wenn das Ergebnis im Bereich liegt', () => {
  assert.equal(zahlAusEingabe('1.250', 0, 2000, 7), 1250);
  assert.equal(zahlAusEingabe('44.525', 0, 2000, 7), 44.525);
  assert.equal(zahlAusEingabe('12.5', 0, 2000, 7), 12.5);
  assert.equal(zahlAusEingabe('1.250,5', 0, 2000, 7), 1250.5);
  assert.equal(zahlAusEingabe('1.234.567', 0, 2000, 7), 2000);
  assert.equal(zahlAusEingabe(' 1 250 ', 0, 2000, 7), 1250);
  assert.equal(zahlAusEingabe(null, 0, 2000, 7), 7);
  assert.equal(zahlAusEingabe('1.2.3', 0, 2000, 7), 7);
  assert.equal(zahlAusEingabe('1.25', 0, 2000, 7), 1.25);
  assert.equal(zahlAusEingabe('2.000', 0, 2000, 7), 2000);
  assert.equal(zahlAusEingabe('2.001', 0, 2000, 7), 2.001);
});

test('aufMwh rundet auf drei Nachkommastellen, damit Anzeige und Rechnung übereinstimmen', () => {
  assert.equal(aufMwh(44.525), 44.525);
  assert.equal(aufMwh(44.52549), 44.525);
  assert.equal(aufMwh(0.1256), 0.126);
  assert.equal(aufMwh(40), 40);
});

test('Ausgaben frei, jeKwhCent und Differenzpreis am Beispiel 100 GWh mit Bonus', () => {
  const e = berechne({ verbrauchKwh: 100_000_000, referenzpreis: REFERENZPREIS_2026, flexBonus: true });
  assert.equal(cent(e.differenzCent * 1000) / 1000, 3.744);
  assert.equal(cent(e.investGesamt), 1_076_400);
  assert.equal(cent(e.frei), 982_800);
  assert.equal(Math.round(e.jeKwhCent * 10000) / 10000, 2.0592);
  assert.equal(berechne({ verbrauchKwh: 100_000_000, referenzpreis: REFERENZPREIS_2026 }).investFlex, 0);
});

test('Ein negativer Einzelwert macht die übrigen Angaben nicht ungültig', () => {
  const e = berechne({ verbrauchKwh: 100_000_000, spkKwh: -5, referenzpreis: REFERENZPREIS_2026 });
  assert.equal(e.anrechenbarKwh, 100_000_000);
  assert.equal(cent(e.basis), 1_872_000);
});
