// Sektorsuche des Industriestrompreis-Rechners: reine Funktionen ohne DOM.
// Die Liste führt vierstellige Klassen der WZ 2008. Betriebe kennen ihren Code oft fünfstellig
// (Unterklasse 24.42.0) oder mit Abschnittsbuchstaben (C 24.42). Tests: tests/isp-suche.test.mjs.

const CODE_STELLEN = 4;
const ANFRAGE_MIN = 2;
const ANFRAGE_MAX = 60;
const NUR_CODE = /^[\d.,\s]+$/;
const CODE_WORT = /^\d[\d.,]*$/;
// "WZ", "WZ 2008" und der Abschnittsbuchstabe gehören nicht zum Code.
const VORSATZ_WZ = /^wz(?=[\s\d:.-]|$)\s*(2008(?=[\s:.-]|$))?[\s:.-]*/;
const VORSATZ_ABSCHNITT = /^[a-u][\s.-]*(?=\d)/;

// Kleinschreibung, ß wie ss, Umlaute wie ae, oe, ue: "giesserei" findet "Gießerei".
const falten = (text) =>
  text.normalize('NFC').toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue');

export function bereiteSektoren(liste) {
  return liste.map(({ code, name }) => ({ code, name, ziffern: code.replace(/\D/g, ''), klein: falten(name) }));
}

// Lesarten eines getippten Codes als Ziffernfolge mit höchstens vier Stellen.
function lesarten(codeText) {
  const ziffern = codeText.replace(/\D/g, '');
  if (!ziffern) return [];
  // "5.10": einstellige Abteilung, die führende Null fehlt sicher.
  if (/^\d[.,]/.test(codeText)) return [{ ziffern: `0${ziffern}`.slice(0, CODE_STELLEN), sicher: true }];
  const direkt = { ziffern: ziffern.slice(0, CODE_STELLEN), sicher: true };
  // "510" kann 05.10 meinen. Diese Lesart wird nur vorgeschlagen, nie selbstständig gewählt.
  return /^\d{3}$/.test(codeText) ? [direkt, { ziffern: `0${ziffern}`, sicher: false }] : [direkt];
}

function nachCode(codeText, sektoren) {
  // Mehr als fünf Ziffern sind mehrere Codes ("24.42, 10.71"): Treffer zeigen, nichts selbst wählen.
  const einzelcode = codeText.replace(/\D/g, '').length <= CODE_STELLEN + 1;
  for (const lesart of lesarten(codeText)) {
    const treffer = sektoren.filter((s) => s.ziffern.startsWith(lesart.ziffern));
    if (treffer.length) {
      const vollstaendig = lesart.sicher && lesart.ziffern.length === CODE_STELLEN;
      return { treffer, eindeutig: einzelcode && vollstaendig && treffer.length === 1 };
    }
  }
  return { treffer: [], eindeutig: false };
}

// Ergebnis: gesucht (Anfrage lang genug), treffer, eindeutig (vollständiger Code mit genau einem Treffer).
export function sucheSektoren(anfrage, sektoren) {
  const roh = falten(String(anfrage ?? '').trim()).slice(0, ANFRAGE_MAX);
  const kern = roh.replace(VORSATZ_WZ, '').replace(VORSATZ_ABSCHNITT, '').trim();
  if (kern.length < ANFRAGE_MIN) return { gesucht: false, treffer: [], eindeutig: false };
  if (NUR_CODE.test(kern)) return { gesucht: true, ...nachCode(kern, sektoren) };

  const worte = kern.split(/\s+/).filter(Boolean);
  // Eine Zahl kann Code oder Teil des Namens sein ("Kaltband ... weniger als 600 mm").
  const passt = (sektor, wort) =>
    sektor.klein.includes(wort) || (CODE_WORT.test(wort) && nachCode(wort, [sektor]).treffer.length > 0);
  return { gesucht: true, treffer: sektoren.filter((s) => worte.every((wort) => passt(s, wort))), eindeutig: false };
}
