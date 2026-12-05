// Bedienung des Industriestrompreis-Rechners. Gerechnet wird in isp-formel.js.
// Eingaben werden nur als Zahl gelesen, Ausgaben nur über textContent geschrieben.
import { REFERENZPREIS_2026, aufMwh, berechne, zahlAusEingabe } from './isp-formel.js';
import { bereiteSektoren, sucheSektoren } from './isp-suche.js';

const GWH_MAX = 2000;
const KWH_JE_GWH = 1e6;
const REGLER_DEKADE = 100; // 100 Reglerschritte je Zehnerpotenz
const TREFFER_MAX = 8;
const KURVE = { xMin: 4, xMax: 20, yMax: 10 };
const MS_JE_TAG = 86400000;

const el = (id) => document.getElementById(id);
const zahl = (wert, stellen = 0) =>
  wert.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
const euro = (betrag) => `${zahl(Math.round(betrag))} €`;
const ct = (wert, stellen = 3) => zahl(wert, stellen);
const setze = (id, text) => {
  const ziel = el(id);
  if (ziel) ziel.textContent = text;
};
const zeige = (id, sichtbar) => {
  const ziel = el(id);
  if (ziel) ziel.hidden = !sichtbar;
};

const felder = {
  verbrauch: el('isp-verbrauch'),
  verbrauchRegler: el('isp-verbrauch-regler'),
  spk: el('isp-spk'),
  referenz: el('isp-referenz'),
  bonus: el('isp-bonus'),
  jahr: Array.from(document.querySelectorAll('input[name="isp-jahr"]')),
  mail: el('isp-mail'),
};
const vorgaben = Array.from(document.querySelectorAll('.vorgaben button[data-gwh]'));

let verbrauchGwh = 40;
let spkGwh = 0;
let gewaehlterSektor = '';

const gwhAusRegler = (stellung) => {
  const gwh = 10 ** (stellung / REGLER_DEKADE);
  if (gwh < 10) return Math.round(gwh * 10) / 10;
  if (gwh < 100) return Math.round(gwh);
  return Math.round(gwh / 5) * 5;
};
const reglerAusGwh = (gwh) => Math.min(300, Math.max(0, Math.round(REGLER_DEKADE * Math.log10(Math.max(gwh, 1)))));
const alsEingabe = (gwh) => gwh.toLocaleString('de-DE', { maximumFractionDigits: 3 });
const alsGwh = (gwh) => gwh.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 3 });

function lies() {
  const szenario = felder.jahr.some((knopf) => knopf.checked && knopf.value === 'szenario');
  const referenzpreis = szenario ? zahlAusEingabe(felder.referenz.value, 5, 20, REFERENZPREIS_2026) : REFERENZPREIS_2026;
  return { szenario, referenzpreis, flexBonus: felder.bonus.checked };
}

function rechne() {
  const { szenario, referenzpreis, flexBonus } = lies();
  const e = berechne({
    verbrauchKwh: verbrauchGwh * KWH_JE_GWH,
    spkKwh: spkGwh * KWH_JE_GWH,
    referenzpreis,
    flexBonus,
    sonderregel2026: !szenario,
  });
  const differenz = ct(e.differenzCent);

  felder.referenz.disabled = !szenario;
  setze('isp-referenz-wert', `${ct(referenzpreis)} ct/kWh`);

  setze('aus-gesamt', euro(e.gesamt));
  setze('aus-jekwh', `entspricht ${ct(e.jeKwhCent, 2)} ct/kWh auf Ihren gesamten Stromverbrauch`);
  setze('aus-differenz', `${differenz} ct/kWh`);
  setze('aus-anrechenbar', `${alsGwh(e.anrechenbarKwh / KWH_JE_GWH)} GWh`);
  setze('aus-basis', euro(e.basis));
  setze('aus-zusatz', euro(e.zusatzBasis));
  setze('aus-bonus', euro(e.bonus));
  setze('aus-invest', euro(e.investGesamt));
  setze('aus-flex', euro(e.investFlex));
  setze('aus-frei', euro(e.frei));
  zeige('zeile-zusatz', e.zusatzBasis > 0);
  zeige('zeile-bonus', flexBonus);
  zeige('zeile-flex', flexBonus);
  zeige('aus-vermerk', e.pruefungsvermerk);

  setze('weg-differenz', `min(50 % × ${ct(referenzpreis)}; ${ct(referenzpreis)} − 5,000) = ${differenz} ct/kWh`);
  setze('weg-basis', `0,5 × ${zahl(e.anrechenbarKwh)} kWh × ${differenz} ct/kWh = ${euro(e.basis)}`);
  setze('weg-zusatz', `0,5 × 5/6 × ${zahl(e.zusatzKwh)} kWh × ${differenz} ct/kWh = ${euro(e.zusatzBasis)}`);
  setze('weg-bonus', `0,1 × ${euro(e.basis + e.zusatzBasis)} = ${euro(e.bonus)}`);
  setze(
    'weg-invest',
    flexBonus
      ? `0,5 × ${euro(e.basis)} + 0,75 × ${euro(e.bonus)} = ${euro(e.investGesamt)}`
      : `0,5 × ${euro(e.basis)} = ${euro(e.investGesamt)}`,
  );
  zeige('weg-zeile-zusatz', e.zusatzBasis > 0);
  zeige('weg-zeile-bonus', flexBonus);

  const links = `${(((referenzpreis - KURVE.xMin) / (KURVE.xMax - KURVE.xMin)) * 100).toFixed(2)}%`;
  const hoehe = `${((e.differenzCent / KURVE.yMax) * 100).toFixed(2)}%`;
  const punkt = el('kurve-punkt');
  const lot = el('kurve-lot');
  if (punkt && lot) {
    punkt.style.left = links;
    punkt.style.bottom = hoehe;
    lot.style.left = links;
    lot.style.height = hoehe;
  }

  schreibeMail(e, { szenario, referenzpreis, flexBonus });
}

// Der Link enthält nur Zahlen aus dem Rechner und einen Eintrag aus der Sektorliste,
// keinen frei getippten Text.
function schreibeMail(e, { szenario, referenzpreis, flexBonus }) {
  if (!felder.mail) return;
  const adresse = felder.mail.getAttribute('href').split('?')[0];
  const zeilen = [
    'Guten Tag Herr Brauer,',
    '',
    'bitte prüfen Sie unsere Berechtigung für den Industriestrompreis.',
    '',
    `Wirtschaftszweig (WZ 2008): ${gewaehlterSektor || 'noch offen'}`,
    `Stromverbrauch: ${alsEingabe(verbrauchGwh)} GWh pro Jahr`,
    `Davon mit Strompreiskompensation: ${alsEingabe(Math.min(spkGwh, verbrauchGwh))} GWh`,
    `Abrechnungsjahr: ${szenario ? `Szenario mit Referenzpreis ${ct(referenzpreis)} ct/kWh` : '2026'}`,
    `Flexibilitäts-Bonus: ${flexBonus ? 'ja' : 'nein'}`,
    `Überschlag laut Rechner: ${euro(e.gesamt)}`,
    '',
    'Unternehmen:',
    'Ansprechpartner:',
    'Telefon:',
  ];
  const betreff = encodeURIComponent('Industriestrompreis: Anfrage zur Prüfung');
  felder.mail.setAttribute('href', `${adresse}?subject=${betreff}&body=${encodeURIComponent(zeilen.join('\n'))}`);
}

function vorgabenZuruecksetzen() {
  vorgaben.forEach((knopf) => knopf.setAttribute('aria-pressed', 'false'));
}

// Erst nach abgeschlossener Eingabe kappen: Beim Tippen von "44" wäre "4" sonst schon die Grenze.
function kappeSpk() {
  if (spkGwh <= verbrauchGwh) return;
  spkGwh = verbrauchGwh;
  felder.spk.value = alsEingabe(spkGwh);
}

function starteRechner() {
  const noetig = [felder.verbrauch, felder.verbrauchRegler, felder.spk, felder.referenz, felder.bonus];
  if (noetig.some((feld) => !feld) || !felder.jahr.length) return;

  felder.verbrauch.addEventListener('input', () => {
    verbrauchGwh = aufMwh(zahlAusEingabe(felder.verbrauch.value, 0, GWH_MAX, verbrauchGwh));
    felder.verbrauchRegler.value = String(reglerAusGwh(verbrauchGwh));
    vorgabenZuruecksetzen();
    rechne();
  });
  felder.verbrauch.addEventListener('change', () => {
    felder.verbrauch.value = alsEingabe(verbrauchGwh);
    kappeSpk();
    rechne();
  });
  felder.verbrauchRegler.addEventListener('input', () => {
    verbrauchGwh = gwhAusRegler(zahlAusEingabe(felder.verbrauchRegler.value, 0, 300, 160));
    felder.verbrauch.value = alsEingabe(verbrauchGwh);
    vorgabenZuruecksetzen();
    rechne();
  });
  felder.verbrauchRegler.addEventListener('change', () => {
    kappeSpk();
    rechne();
  });
  felder.spk.addEventListener('input', () => {
    spkGwh = aufMwh(zahlAusEingabe(felder.spk.value, 0, GWH_MAX, spkGwh));
    rechne();
  });
  felder.spk.addEventListener('change', () => {
    spkGwh = Math.min(spkGwh, verbrauchGwh);
    felder.spk.value = alsEingabe(spkGwh);
    rechne();
  });
  felder.referenz.addEventListener('input', rechne);
  felder.bonus.addEventListener('change', rechne);
  felder.jahr.forEach((knopf) => knopf.addEventListener('change', rechne));

  vorgaben.forEach((knopf) => {
    knopf.addEventListener('click', () => {
      verbrauchGwh = zahlAusEingabe(knopf.dataset.gwh, 0, GWH_MAX, verbrauchGwh);
      felder.verbrauch.value = alsEingabe(verbrauchGwh);
      felder.verbrauchRegler.value = String(reglerAusGwh(verbrauchGwh));
      vorgabenZuruecksetzen();
      knopf.setAttribute('aria-pressed', 'true');
      kappeSpk();
      rechne();
    });
  });

  rechne();
}

function starteSektorsuche() {
  const suche = el('sektor-suche');
  const liste = el('sektor-treffer');
  const befund = el('sektor-befund');
  const zeilen = Array.from(document.querySelectorAll('#sektor-liste tbody tr'));
  if (!suche || !liste || !befund || !zeilen.length) return;

  const sektoren = bereiteSektoren(
    zeilen.map((zeile) => ({ code: zeile.cells[0].textContent.trim(), name: zeile.cells[1].textContent.trim() })),
  );

  const melde = (text, art) => {
    befund.textContent = text;
    befund.className = art ? `befund ${art}` : 'befund';
  };

  const waehle = (sektor) => {
    gewaehlterSektor = `${sektor.code} ${sektor.name}`;
    liste.replaceChildren();
    melde(`${sektor.code} steht auf der Liste: ${sektor.name}. Es zählt die amtliche Zuordnung Ihrer Abnahmestelle.`, 'ist-treffer');
    rechne();
  };

  suche.addEventListener('input', () => {
    const { gesucht, treffer, eindeutig } = sucheSektoren(suche.value, sektoren);
    liste.replaceChildren();
    // Eine frühere Auswahl gilt nicht mehr, auch nicht im E-Mail-Link.
    if (gewaehlterSektor) {
      gewaehlterSektor = '';
      rechne();
    }
    if (!gesucht) {
      melde('', '');
      return;
    }

    if (!treffer.length) {
      melde(
        `Kein Treffer unter den ${sektoren.length} Wirtschaftszweigen. Prüfen Sie den WZ-Code Ihrer Abnahmestelle oder sprechen Sie uns an.`,
        'ist-leer',
      );
      return;
    }
    if (eindeutig) {
      waehle(treffer[0]);
      return;
    }

    treffer.slice(0, TREFFER_MAX).forEach((sektor) => {
      const eintrag = document.createElement('li');
      const knopf = document.createElement('button');
      const code = document.createElement('b');
      const name = document.createElement('span');
      knopf.type = 'button';
      code.textContent = sektor.code;
      name.textContent = sektor.name;
      knopf.append(code, name);
      knopf.addEventListener('click', () => waehle(sektor));
      eintrag.append(knopf);
      liste.append(eintrag);
    });
    const rest = treffer.length - TREFFER_MAX;
    melde(
      rest > 0
        ? `${treffer.length} Treffer, die ersten ${TREFFER_MAX} stehen oben. Wählen Sie den Zweig, der zum Schwerpunkt Ihrer Abnahmestelle passt.`
        : `${treffer.length} Treffer. Wählen Sie den Zweig, der zum Schwerpunkt Ihrer Abnahmestelle passt.`,
      '',
    );
  });
}

// Tage bis zum Stichtag: Der Build schreibt einen Stand, das Skript hält ihn aktuell.
function aktualisiereFristen() {
  document.querySelectorAll('[data-frist]').forEach((ziel) => {
    const stichtag = Date.parse(`${ziel.dataset.frist}T23:59:59+02:00`);
    if (!Number.isFinite(stichtag)) return;
    const tage = Math.ceil((stichtag - Date.now()) / MS_JE_TAG);
    ziel.textContent = tage > 0 ? zahl(tage) : '0';
  });
}

starteRechner();
starteSektorsuche();
aktualisiereFristen();
