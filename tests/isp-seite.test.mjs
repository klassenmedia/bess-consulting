// Sichert die Industriestrompreis-Seite: Der Rechner findet jedes Element, das sein Skript
// anspricht, und Zahlen, Fristen und Vorbehalte stehen als ganze Aussagen im Template.
// Werte nur nach Prüfung gegen Richtlinie und BAFA-Merkblatt anpassen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REFERENZPREIS_2026, ZIELPREIS, berechne, differenzpreis } from '../public/isp-formel.js';

const lies = (pfad) => readFileSync(new URL(pfad, import.meta.url), 'utf8');
const glatt = (text) => text.replace(/ /g, ' ').replace(/\s+/g, ' ');

const seite = glatt(lies('../src/pages/industriestrompreis/index.astro'));
const skript = lies('../public/isp.js');
const stile = lies('../src/styles/isp.css');
const sektoren = JSON.parse(lies('../src/content/isp-sektoren.json'));

const pruefeZeilen = (zeilen) => {
  for (const zeile of zeilen) assert.ok(seite.includes(zeile), `"${zeile}" fehlt`);
};
const anzahl = (text, muster) => text.split(muster).length - 1;
const deutsch = (wert, stellen) =>
  wert.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

// ---------- Vertrag zwischen Template und public/isp.js ----------

test('Rechner: jede ID aus isp.js steht genau einmal im Template', () => {
  // \s* nach der Klammer: Aufrufe über mehrere Zeilen zählen mit (setze(\n 'weg-invest', …)).
  const ids = new Set([...skript.matchAll(/\b(?:el|setze|zeige)\(\s*'([a-z0-9-]+)'/g)].map((m) => m[1]));
  assert.ok(ids.size > 30, `nur ${ids.size} IDs im Skript gefunden`);
  assert.ok(ids.has('weg-invest'), 'mehrzeiliger Aufruf wird nicht erkannt');
  for (const id of ids) {
    assert.equal(anzahl(seite, `id="${id}"`), 1, `Element #${id} fehlt oder steht mehrfach im Template`);
  }
});

test('Rechner: übrige Selektoren aus isp.js treffen das Template', () => {
  // '#sektor-liste tbody tr', gelesen werden cells[0] (Code) und cells[1] (Name)
  assert.match(skript, /querySelectorAll\('#sektor-liste tbody tr'\)/);
  assert.match(seite, /<table class="[^"]*" id="sektor-liste">/);
  assert.match(seite, /<tbody> \{ sektoren\.map\(\(s\) => \( <tr> <td>\{s\.code\}<\/td> <td>\{s\.name\}<\/td> <\/tr> \)\) \} <\/tbody>/);

  // 'input[name="isp-jahr"]', Wert "szenario" schaltet den Referenzpreis frei
  assert.match(skript, /querySelectorAll\('input\[name="isp-jahr"\]'\)/);
  assert.match(seite, /<input type="radio" name="isp-jahr" value="2026" checked \/>/);
  assert.match(seite, /<input type="radio" name="isp-jahr" value="szenario" \/>/);
  assert.equal(anzahl(seite, 'name="isp-jahr"'), 2);

  // '.vorgaben button[data-gwh]' mit aria-pressed
  assert.match(skript, /querySelectorAll\('\.vorgaben button\[data-gwh\]'\)/);
  assert.match(seite, /<div class="vorgaben">.*?<button type="button" data-gwh=\{v\.gwh\} aria-pressed="false">/);

  // Das Skript setzt die Klassen des Befunds selbst.
  assert.match(seite, /<p class="befund" id="sektor-befund" role="status"><\/p>/);
  for (const klasse of ['.vorgaben', '.befund', '.befund.ist-treffer', '.befund.ist-leer']) {
    assert.ok(stile.includes(`${klasse} `) || stile.includes(`${klasse},`), `Stil für ${klasse} fehlt`);
  }

  // Der E-Mail-Link wird am ersten "?" getrennt und neu zusammengesetzt.
  assert.match(seite, /id="isp-mail" href=\{`mailto:\$\{firma\.email\}\?subject=/);
  assert.match(seite, /<div class="rechner" data-isp>/);
});

test('Rechner: Startwerte im Template passen zu isp.js', () => {
  assert.match(skript, /let verbrauchGwh = 40;/);
  assert.match(seite, /const START_GWH = 40;/);
  assert.match(seite, /id="isp-verbrauch" type="text" inputmode="decimal" autocomplete="off" maxlength="9" value=\{START_GWH\}/);
  // 100 × log10(40) = 160,2: Stellung des Reglers für 40 GWh
  assert.equal(Math.round(100 * Math.log10(40)), 160);
  assert.match(seite, /id="isp-verbrauch-regler" type="range" min="0" max="300" step="1" value="160"/);
  assert.match(seite, /id="isp-spk" type="text" inputmode="decimal" autocomplete="off" maxlength="9" value="0"/);
  assert.match(seite, /id="isp-referenz" type="range" min="5" max="20" step="0.25" value="8.75" disabled/);
  assert.match(seite, /<input type="checkbox" id="isp-bonus" \/>/);
});

test('Startwerte: 40 GWh ergeben 748.800 € Basis-Beihilfe bei 3,744 ct/kWh', () => {
  const start = berechne({ verbrauchKwh: 40 * 1e6, referenzpreis: REFERENZPREIS_2026, sonderregel2026: true });
  assert.equal(deutsch(REFERENZPREIS_2026, 3), '8,744');
  assert.equal(deutsch(ZIELPREIS, 3), '5,000');
  assert.equal(deutsch(differenzpreis(REFERENZPREIS_2026), 3), '3,744');
  assert.equal(Math.round(start.basis), 748800);
  assert.equal(Math.round(start.gesamt), 748800);
  assert.equal(Math.round(start.investGesamt), 374400);
  assert.equal(Math.round(start.frei), 374400);
  assert.equal(deutsch(start.jeKwhCent, 2), '1,87');
  assert.equal(start.pruefungsvermerk, true);

  // Die Anzeige rechnet mit derselben Formel, der fest geschriebene Rechenweg nennt dieselben Zahlen.
  assert.match(seite, /const start = berechne\(\{ verbrauchKwh: START_GWH \* 1e6, referenzpreis: REFERENZPREIS_2026, sonderregel2026: true \}\);/);
  pruefeZeilen([
    '<output id="aus-gesamt" for="isp-verbrauch isp-spk isp-referenz isp-bonus">{euro(start.gesamt)}</output>',
    '<small id="aus-jekwh">entspricht {ct(start.jeKwhCent, 2)} ct/kWh auf Ihren gesamten Stromverbrauch</small>',
    '<output id="weg-differenz">min(50 % × 8,744; 8,744 − 5,000) = 3,744 ct/kWh</output>',
    '<output id="weg-basis">0,5 × 40.000.000 kWh × 3,744 ct/kWh = {euro(start.basis)}</output>',
    '<output id="weg-invest">0,5 × {euro(start.basis)} = {euro(start.investGesamt)}</output>',
    '<p class="vermerk" id="aus-vermerk" hidden={!start.pruefungsvermerk}>',
  ]);
});

test('Tagezähler: Frist im Template, das Skript hält die Zahl aktuell', () => {
  assert.match(seite, /const FRIST = '2027-03-31';/);
  assert.equal(anzahl(seite, '<span data-frist={FRIST}>{tageBisFrist}</span>'), 2);
  assert.match(skript, /querySelectorAll\('\[data-frist\]'\)/);
});

test('keine Inline-Handler und kein Inline-Skript (CSP erlaubt nur eigene Skriptdateien)', () => {
  assert.doesNotMatch(seite, /<[a-z][^>]*\son[a-z]+\s*=/i);
  assert.doesNotMatch(seite, /<script\b/i);
  assert.match(seite, /skripte=\{\['\/isp\.js'\]\}/);
});

test('Inline-style nur für die berechneten Positionen der Kurve', () => {
  const ohneKurve = seite.replace(/<figure class="kurve">.*?<\/figure>/, '');
  assert.notEqual(ohneKurve, seite, 'Kurve fehlt');
  assert.doesNotMatch(ohneKurve, /\sstyle=/);
});

test('Barrierefreiheit des Rechners bleibt erhalten', () => {
  for (const id of ['sektor-suche', 'isp-verbrauch', 'isp-spk', 'isp-referenz']) {
    assert.equal(anzahl(seite, `<label for="${id}">`), 1, `Beschriftung für #${id} fehlt`);
  }
  assert.equal(anzahl(seite, '<fieldset>'), 2);
  assert.equal(anzahl(seite, '<legend class="schritt-titel">'), 2);
  assert.match(seite, /<div class="schalter" role="radiogroup" aria-labelledby="isp-jahr-titel">/);
  assert.match(seite, /id="sektor-suche"[^>]*aria-describedby="sektor-hinweis"/);
  assert.match(seite, /id="isp-verbrauch-regler"[^>]*aria-label="Stromverbrauch einstellen, 1 bis 1\.000 Gigawattstunden"/);
  assert.equal(anzahl(seite, '<caption class="sr-only">'), 2);
  assert.match(seite, /<ol class="rechenweg" aria-label="Rechenweg">/);
  assert.equal(anzahl(seite, '<h1'), 1);
});

// ---------- Zahlen, Fristen und Vorbehalte, die beim Kunden landen ----------

test('Kennwerte, Fristen und Vorbehalte stehen mit Bezugspunkt da', () => {
  pruefeZeilen([
    '<b>Für 2026 sind das rund 1,87 ct/kWh auf Ihren gesamten anrechenbaren Stromverbrauch.</b>',
    'Der Industriestrompreis ist eine Beihilfe des Bundes für stromintensive Unternehmen aus 91 Wirtschaftszweigen.',
    'Mindestens die Hälfte der Basis-Beihilfe fließt in Investitionen zur Dekarbonisierung.',
    "['Rechtsgrundlage', 'Richtlinie vom 17.11.2026', 'Billigkeitsleistung nach § 53 BHO, Bundesanzeiger BAnz AT 25.11.2026 B1.']",
    "['Laufzeit', '2026 bis 2028', 'Je Abrechnungsjahr ein eigener Antrag im Folgejahr.']",
    "['Berechtigte', '91 Wirtschaftszweige', 'Teilliste 1 des Anhangs I der KUEBLL. Es zählt die Zuordnung der Abnahmestelle nach WZ 2008 zum Ende des Abrechnungsjahres.']",
    "['Beihilfefähiger Anteil', '50 %', 'des anrechenbaren Stromverbrauchs: an der Abnahmestelle selbst verbrauchter Strom aus Fremdbezug und Eigenerzeugung.']",
    "['Referenzpreis 2026', `${ct(REFERENZPREIS_2026)} ct/kWh`, 'Vom BAFA veröffentlicht, aus dem EEX-Jahresfuture für Grundlaststrom im Vorjahr.']",
    "['Zielpreis', `${ct(ZIELPREIS, 0)} ct/kWh`, 'Trägt das Unternehmen mindestens selbst.']",
    "['Differenzpreis 2026', `${ct(differenz2026)} ct/kWh`, '8,744 − 5,000 = 3,744 ct/kWh.']",
    "['Flexibilitäts-Bonus', '+ 10 %', 'Wenn 80 % der Investitionspflicht in nachfrageseitige Flexibilität fließen und 75 % des Bonus in Dekarbonisierung.']",
    "['Gegenleistung', '50 % der Basis-Beihilfe', 'Investition in Dekarbonisierung binnen 48 Monaten nach Gewährung, bei technischen Gründen bis 72 Monate.']",
    "['Antragsfrist für 2026', '31.03.2027', 'Mit Antrag auf Strompreiskompensation bis 15.07.2027.']",
    "['Bewilligungsbehörde', 'BAFA', 'Auszahlung nach positivem Abschluss der Antragsprüfung.']",
    'Auf die Beihilfe besteht kein Rechtsanspruch. Sie steht unter Haushaltsvorbehalt und kann anteilig gekürzt werden.',
    'ohne Gewähr. Maßgeblich ist der Bescheid des BAFA. Kein Rechtsanspruch, anteilige Kürzung möglich.',
    'Ab 10 GWh anrechenbarem Stromverbrauch verlangt das BAFA einen Prüfungsvermerk, zum Beispiel von einem Wirtschaftsprüfer. Für 2026 ist er bis 31.05.2027 nachreichbar.',
    'Mengen mit Strompreiskompensation (SPK) zählen nicht mit. Die Sonderregel für 2026 ist eingerechnet.',
    'Für 2027 und 2028 liegt noch kein amtlicher Referenzpreis vor.',
    'Plus 10 %, wenn 80 % der Investitionspflicht in Flexibilität und 75 % des Bonus in Dekarbonisierung fließen.',
    'Das BAFA prüft die Zuordnung eigenständig und ist an die Einstufung des statistischen Landesamts nicht gebunden.',
  ]);
  assert.equal(sektoren.length, 91, 'Die Liste nennt nicht 91 Wirtschaftszweige');
});

test('Kennwerte im Kopf: Referenz-, Ziel- und Differenzpreis aus der Formel, Frist 31.03.2027', () => {
  pruefeZeilen([
    '<dt>Referenzpreis<small>amtlich, vom BAFA veröffentlicht</small></dt> <dd>{ct(REFERENZPREIS_2026)}<small>ct/kWh</small></dd>',
    '<dt>Zielpreis<small>trägt das Unternehmen mindestens selbst</small></dt> <dd>{ct(ZIELPREIS)}<small>ct/kWh</small></dd>',
    '<dt>Differenzpreis<small>auf 50 % des anrechenbaren Verbrauchs</small></dt> <dd>{ct(differenz2026)}<small>ct/kWh</small></dd>',
    '<dt>Antragsfrist<small>noch <span data-frist={FRIST}>{tageBisFrist}</span> Tage</small></dt> <dd>31.03.2027</dd>',
    'const differenz2026 = differenzpreis(REFERENZPREIS_2026);',
  ]);
});

test('Fahrplan nennt jede Frist mit ihrer Bedingung', () => {
  pruefeZeilen([
    "{ datum: '2027-01-01', anzeige: 'Januar 2027', titel: 'Anträge für 2026 möglich', copy: 'Förderzentrale Deutschland' }",
    "{ datum: FRIST, anzeige: '31.03.2027', titel: 'Antragsfrist', copy: 'Mit allen Nachweisen', frist: true }",
    "{ datum: '2027-05-31', anzeige: '31.05.2027', titel: 'Prüfungsvermerk', copy: 'Bis dahin nachreichbar, Pflicht ab 10 GWh' }",
    "{ datum: '2027-07-15', anzeige: '15.07.2027', titel: 'Frist mit SPK-Antrag', copy: 'Bei paralleler Strompreiskompensation' }",
    '<span>bis zum Ende der Antragsfrist am 31. März 2027.</span>',
  ]);
});

test('Gegenleistung: Pflichten und Ausschlüsse vollständig', () => {
  pruefeZeilen([
    'Wer den Industriestrompreis erhält, investiert mindestens 50 % der Basis-Beihilfe in Dekarbonisierung. Die Richtlinie nennt in Nummer 4.1 vier Kategorien.',
    "'<b>Kein Rechtsanspruch.</b> Haushaltsvorbehalt. Reichen die Mittel nicht, kürzt das BAFA alle Anträge anteilig.'",
    "'<b>Keine zweite Förderung.</b> Für Maßnahmen der Gegenleistung ist jede weitere Beihilfe ausgeschlossen, auch De-minimis.'",
    "'<b>Erst ab 2026.</b> Es zählen Maßnahmen, die nach Beginn des Abrechnungsjahres umgesetzt wurden.'",
    "'<b>Rückforderung.</b> Wer die Investition schuldig bleibt, zahlt die Beihilfe mit Zinsen zurück.'",
    "'<b>Ab 10 GWh:</b> Prüfungsvermerk eines Wirtschaftsprüfers oder vereidigten Buchprüfers an Stelle der Stromrechnungen'",
    'Die Maßnahmen werden in Deutschland umgesetzt, innerhalb von 48 Monaten nach Gewährung, und dürfen keine weitere Beihilfe erhalten.',
    'Voraussetzung ist, dass sich die Maßnahme auf den Strombedarf auswirkt.',
  ]);
});

test('4,1 ct des Ministeriums nur mit Bezug auf die halbe Menge', () => {
  pruefeZeilen([
    'Das Ministerium rechnet dort mit Bonus und gerundet 4,1 ct/kWh auf die halbe Menge, etwa 41.000 € bei 2 GWh. Der Rechner nutzt den amtlichen Referenzpreis.',
  ]);
  const stellen = [...seite.matchAll(/4,1 ct\/kWh(.{0,60})/g)];
  assert.ok(stellen.length > 0);
  for (const stelle of stellen) assert.match(stelle[1], /halbe Menge/, `ohne Bezug: "4,1 ct/kWh${stelle[1]}"`);
});

test('Antworten der FAQ nennen Zahlen, Fristen und Vorbehalte vollständig', () => {
  assert.equal(anzahl(seite, ' q: '), 12, 'Es stehen nicht zwölf Fragen in der Liste');
  pruefeZeilen([
    'Das BAFA zahlt auf die Hälfte des anrechenbaren Stromverbrauchs einen Differenzpreis, für 2026 sind das 3,744 ct/kWh.',
    'Ausgeschlossen sind Unternehmen in Schwierigkeiten, Unternehmen im Schuldnerverzeichnis und Unternehmen mit offener Rückforderungsanordnung der EU-Kommission.',
    'Auf den gesamten anrechenbaren Verbrauch gerechnet sind das rund 1,87 ct/kWh, mit Flexibilitäts-Bonus rund 2,06 ct/kWh. Beispiel des BAFA: 100 GWh Stromverbrauch ergeben 1.872.000 Euro Basis-Beihilfe, mit Bonus 2.059.200 Euro.',
    'Netzentgelte, Umlagen, Stromsteuer und die Marge des Lieferanten bleiben unverändert. Ihre Stromrechnung sinkt für 2026 rechnerisch um rund 1,9 ct/kWh.',
    'Die Antragsfrist endet am 31. März 2027. Der Prüfungsvermerk kann bis 31. Mai 2027 nachgereicht werden. Wer für dasselbe Jahr Strompreiskompensation beantragt, hat bis 15. Juli 2027 Zeit.',
    'Beispiel des BAFA: 100.000 Euro Basis-Beihilfe, 10.000 Euro Bonus, 57.500 Euro Investition, davon 40.000 Euro in Flexibilität.',
    'Für das Abrechnungsjahr 2026 gilt eine Sonderregel: 50 Prozent dieser Mengen werden zusätzlich berücksichtigt, der Betrag daraus wird zu fünf Sechsteln ausgezahlt und löst keine Investitionspflicht aus.',
    'Fehlt der Vermerk zum Fristende, bearbeitet das BAFA den Antrag weiter und rechnet mit höchstens 10 Gigawattstunden.',
    'Nein. Der Industriestrompreis ist eine Billigkeitsleistung nach § 53 der Bundeshaushaltsordnung und steht unter Haushaltsvorbehalt. Übersteigen die Anträge die verfügbaren Mittel, werden alle Beträge anteilig gekürzt.',
  ]);
});

// ---------- Vereinbarte Abweichungen von der alten Fassung ----------

test('Abgrenzung: Recht im Tandem mit Jurist, Steuer und Prüfungsvermerk beim Kunden', () => {
  pruefeZeilen([
    '<b>Abgrenzung:</b> Rechtsfragen zur Richtlinie klären wir im Tandem mit einem Juristen für Energierecht. Steuerfragen und den Prüfungsvermerk klären Sie mit Ihrem Steuerberater und Ihrem Wirtschaftsprüfer. Wir liefern die technische Grundlage: Zuordnung, Mengengerüst und Maßnahmen.',
    "a: 'Wir prüfen die Zuordnung Ihrer Abnahmestellen, grenzen den anrechenbaren Stromverbrauch ab, berechnen die Beihilfe und entwickeln die Maßnahmen für die Gegenleistung. Rechtsfragen zur Richtlinie klären wir im Tandem mit einem Juristen für Energierecht. Steuerfragen und den Prüfungsvermerk klären Sie mit Ihrem Steuerberater und Ihrem Wirtschaftsprüfer; dafür liefern wir die technische Grundlage.'",
    'Diese Seite gibt den Stand der Regelung wieder und ersetzt keine Rechts- oder Steuerberatung.',
  ]);
  assert.doesNotMatch(seite, /Ihrer Kanzlei/);
});

test('Leistung ohne alten Produktnamen, Angaben zur Person aus den zentralen Zahlen', () => {
  assert.doesNotMatch(seite, /effiDEcarb/i);
  pruefeZeilen([
    'Unsere Leistung: von der Prüfung bis zum Maßnahmenplan</h2>',
    "name: 'Beratung zum Industriestrompreis: Berechtigung prüfen und Gegenleistung planen'",
    'Energieauditor, European EnergyManager und zertifizierter Abwärmeberater. Seit {zahlen.praxisSeit} {zahlen.analysen} Energieanalysen, darunter {zahlen.audits} Energieaudits nach DIN EN 16247-1, davor Energiemanager eines metallverarbeitenden Werks.',
    "<a class=\"textlink\" href={url('/#ueber-uns')}>Werdegang und Nachweise</a>",
    'Das Honorar für die Bausteine nennen wir im Angebot, abgestimmt auf Zahl und Größe Ihrer Abnahmestellen.',
  ]);
  assert.doesNotMatch(seite, /Über 13 Jahre|über 50 Energieaudits|<img/);
});

test('Links: Termin auf der Startseite, keine alten Sprungziele, Kontaktdaten zentral', () => {
  assert.doesNotMatch(seite, /href="#termin"|components\/Termin|<Termin/);
  assert.doesNotMatch(seite, /\/#angebote|\/#waldemar/);
  assert.equal(anzahl(seite, "href={url('/#termin')}"), 4);
  assert.match(seite, /href=\{url\('\/energieeffizienzanalyse\/'\)\}>Energieaudit und Quickcheck ansehen<\/a>/);
  assert.match(seite, /<a class="btn btn-onDark" href=\{`tel:\$\{firma\.telefonHref\}`\}>\{firma\.telefon\}<\/a>/);
  assert.doesNotMatch(seite, /bess-consulting\.de'|\+49 ?7257/, 'Kontaktdaten stehen fest im Template');
  // Jede Sprungmarke der Seite hat ihr Ziel.
  for (const marke of new Set([...seite.matchAll(/href="#([a-z-]+)"/g)].map((m) => m[1]))) {
    assert.equal(anzahl(seite, ` id="${marke}"`), 1, `Sprungziel #${marke} fehlt`);
  }
});

test('Stand der Seite ist das Abrufdatum der Quellen, nicht der Stand der Website', () => {
  assert.match(seite, /const STAND_SEITE = '04\.12\.2026';/);
  assert.match(seite, /const STAND_SEITE_ISO = '2026-12-04';/);
  assert.match(seite, /dateModified: STAND_SEITE_ISO,/);
  const zentral = seite.match(/import \{([^}]*)\} from '\.\.\/\.\.\/data\/bess';/);
  assert.ok(zentral, 'Import aus data/bess fehlt');
  assert.doesNotMatch(zentral[1], /\bSTAND(_ISO)?\b/);
  assert.doesNotMatch(seite, /\{STAND\}/);
});

test('Titel höchstens 60, Beschreibung höchstens 155 Zeichen', () => {
  const titel = seite.match(/const titel = '([^']+)';/);
  const beschreibung = seite.match(/const beschreibung = '([^']+)';/);
  assert.ok(titel && beschreibung, 'Titel oder Beschreibung nicht gefunden');
  assert.ok(titel[1].length <= 60, `Titel hat ${titel[1].length} Zeichen`);
  assert.ok(beschreibung[1].length <= 155, `Beschreibung hat ${beschreibung[1].length} Zeichen`);
  assert.ok(beschreibung[1].includes('3,744 ct/kWh Differenzpreis') && beschreibung[1].includes('bis 31.03.2027'));
});

// ---------- Aufbau wie die übrigen Themenseiten ----------

test('Aufbau: Themenkopf, Abschnitte in fester Reihenfolge, Abschluss mit Stand', () => {
  const stellen = [
    '<section class="thema-hero">',
    '<nav class="brotkrumen" aria-label="Brotkrumen">',
    '<p class="kicker">Portfolio · Strompreis, Recht und Umsetzung</p>',
    '<aside class="kurz-erklaert" aria-labelledby="kennwerte-titel">',
    'id="rechner"',
    'id="sektor-liste"',
    '<table class="vergleich kenn-tabelle">',
    'id="gegenleistung"',
    'id="fristen"',
    'id="leistung"',
    '<div class="thema-akkordeon">',
    'id="quellen"',
    '<div class="thema-cta">',
    '<h2>Lohnt sich der Antrag für Ihren Standort?</h2>',
    '<p>In 30 Minuten klären wir Wirtschaftszweig, Stromverbrauch und die Größenordnung der Beihilfe.</p>',
    '<p class="stand-hinweis">Stand {STAND_SEITE}.',
  ].map((text) => [text, seite.indexOf(text)]);
  let davor = -1;
  for (const [text, stelle] of stellen) {
    assert.ok(stelle > -1, `"${text}" fehlt`);
    assert.ok(stelle > davor, `"${text}" steht an falscher Stelle`);
    davor = stelle;
  }
});

test('Strukturierte Daten und Kopfangaben wie auf den übrigen Themenseiten', () => {
  assert.match(
    seite,
    /const schema = \[ websiteSchema\(\), organisationSchema\(\), personSchema\(\), \{ '@type': 'WebPage',.*?\{ '@type': 'Service',.*?breadcrumbSchema\(\[.*?\]\), faqSchema\(faqs, seitenUrl\), \];/,
  );
  pruefeZeilen([
    "{ name: 'Industriestrompreis', pfad },",
    "'@id': `${seitenUrl}#leistung`,",
    "about: { '@id': `${seitenUrl}#leistung` },",
    'ogBild="/assets/og-industriestrompreis.png"',
  ]);
});

test('Quellen: sieben Dokumente von Behörden und EU-Kommission', () => {
  const adressen = [...seite.matchAll(/'(https:\/\/[^']+)'/g)].map((m) => new URL(m[1]).hostname);
  const erlaubt = ['www.bafa.de', 'www.bundesanzeiger.de', 'www.bundeswirtschaftsministerium.de', 'ec.europa.eu'];
  for (const host of adressen) assert.ok(erlaubt.includes(host), `unerwartete Quelle ${host}`);
  assert.equal(anzahl(seite, ', QUELLEN.'), 7);
  assert.doesNotMatch(seite, /target="_blank"/);
});
