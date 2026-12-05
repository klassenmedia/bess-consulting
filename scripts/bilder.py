"""Erzeugt Icons und Vorschaubilder (Open Graph) aus Logo und Hausschrift.

Aufruf im Projektordner, nach `npm ci`:  python3 scripts/bilder.py
Braucht Pillow. Texte der Vorschaubilder stehen unten in VORSCHAUBILDER und
folgen den Seiten; Preise und Fristen dort und hier gemeinsam ändern.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

WURZEL = Path(__file__).resolve().parent.parent
ASSETS = WURZEL / "public" / "assets"
SCHRIFTEN = WURZEL / "node_modules" / "@fontsource"
KOPF_FETT = SCHRIFTEN / "barlow-semi-condensed/files/barlow-semi-condensed-latin-700-normal.woff"
TEXT_NORMAL = SCHRIFTEN / "barlow/files/barlow-latin-500-normal.woff"

BREITE, HOEHE = 1200, 630
SCHARF = 2  # doppelt rendern und verkleinern: glatte Kanten
RAND = 72
INK = (18, 38, 44)
MUTED = (74, 101, 109)
LINIE = (189, 210, 214)
TEAL = (29, 127, 149)
LEAF = (124, 194, 66)
WEISS = (255, 255, 255)

# Ausschnitt des Tropfens im Logo (1000 x 394)
TROPFEN = (710, 0, 1000, 394)

VORSCHAUBILDER = [
    {
        "datei": "og-start.png",
        "zeilen": ["Energieaudit nach DIN EN 16247-1", "Pflicht erfüllt, Maßnahmen"],
        "akzent": "entscheidungsreif",
        "kenndaten": [
            ("ab 4.800 €", "ein Standort bis 5 GWh"),
            ("50+", "Energieaudits durchgeführt"),
            ("48 Monate", "Begleitung als Paket"),
        ],
        "kurve": "lastgang",
    },
    {
        "datei": "og-industriestrompreis.png",
        "zeilen": ["Industriestrompreis 2026 bis 2028", "Berechtigung prüfen, Entlastung"],
        "akzent": "berechnen",
        "kenndaten": [
            ("91", "Wirtschaftszweige berechtigt"),
            ("3,744 ct/kWh", "Differenzpreis 2026"),
            ("31.03.2027", "Antragsfrist beim BAFA"),
        ],
        "kurve": "entlastung",
    },
]


def s(wert: float) -> int:
    return round(wert * SCHARF)


def schrift(datei: Path, groesse: float) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(datei), s(groesse))


def verlaufstext(bild: Image.Image, ort: tuple[int, int], text: str, font: ImageFont.FreeTypeFont) -> None:
    """Schreibt Text mit dem Verlauf Türkis nach Grün, wie das Akzentwort auf der Seite."""
    links, oben, rechts, unten = font.getbbox(text)
    breite, hoehe = rechts - links, unten
    maske = Image.new("L", (breite, hoehe), 0)
    ImageDraw.Draw(maske).text((-links, 0), text, font=font, fill=255)
    verlauf = Image.new("RGB", (breite, hoehe))
    stift = ImageDraw.Draw(verlauf)
    for x in range(breite):
        anteil = x / max(1, breite - 1)
        farbe = tuple(round(TEAL[i] + (LEAF[i] - TEAL[i]) * anteil) for i in range(3))
        stift.line([(x, 0), (x, hoehe)], fill=farbe)
    bild.paste(verlauf, (ort[0] + links, ort[1]), maske)


def kurvenpunkte(art: str) -> list[tuple[float, float]]:
    """Punkte im Einheitsquadrat, y nach oben."""
    if art == "entlastung":
        # Differenzpreis über dem Referenzpreis: null bis 5 ct, dann Steigung 1, ab 10 ct Steigung 1/2
        return [(0, 0), (1 / 16, 0), (6 / 16, 0.5), (1, 1)]
    woche = []
    tage = [0.82, 0.9, 0.86, 0.93, 0.8, 0.34, 0.3]
    for tag, spitze in enumerate(tage):
        for teil, hoehe in ((0.08, 0.26), (0.3, spitze * 0.86), (0.5, spitze), (0.72, spitze * 0.8), (0.94, 0.27)):
            woche.append(((tag + teil) / 7, hoehe))
    return woche


def zeichne_kurve(stift: ImageDraw.ImageDraw, art: str, feld: tuple[int, int, int, int]) -> None:
    links, oben, rechts, unten = feld
    breite, hoehe = rechts - links, unten - oben
    for anteil in (0, 0.5, 1):
        y = unten - anteil * hoehe
        stift.line([(s(links), s(y)), (s(rechts), s(y))], fill=LINIE, width=s(1))
    punkte = [(s(links + x * breite), s(unten - y * hoehe)) for x, y in kurvenpunkte(art)]
    if art == "lastgang":
        grundlast = unten - 0.26 * hoehe
        stift.rectangle([s(links), s(grundlast), s(rechts), s(unten)], fill=(226, 242, 213))
    stift.line(punkte, fill=TEAL, width=s(3), joint="curve")
    if art == "entlastung":
        x, y = punkte[2]
        stift.ellipse([x - s(6), y - s(6), x + s(6), y + s(6)], fill=LEAF)


def vorschaubild(angaben: dict, logo: Image.Image) -> Image.Image:
    bild = Image.new("RGB", (s(BREITE), s(HOEHE)), WEISS)
    stift = ImageDraw.Draw(bild)

    logo_breite = 210
    logo_klein = logo.resize((s(logo_breite), s(logo_breite * logo.height / logo.width)), Image.LANCZOS)
    bild.paste(logo_klein, (s(RAND), s(52)), logo_klein)
    zeichne_kurve(stift, angaben["kurve"], (BREITE - RAND - 300, 58, BREITE - RAND, 128))
    stift.rectangle([s(RAND), s(160), s(BREITE - RAND), s(162)], fill=INK)

    kopf = schrift(KOPF_FETT, 66)
    zeile_y = 196
    for zeile in angaben["zeilen"]:
        stift.text((s(RAND), s(zeile_y)), zeile, font=kopf, fill=INK)
        zeile_y += 76
    letzte = angaben["zeilen"][-1]
    if stift.textlength(letzte + " " + angaben["akzent"], font=kopf) <= s(BREITE - 2 * RAND):
        versatz = stift.textlength(letzte + " ", font=kopf)
        verlaufstext(bild, (s(RAND) + round(versatz), s(zeile_y - 76)), angaben["akzent"], kopf)
    else:
        verlaufstext(bild, (s(RAND), s(zeile_y)), angaben["akzent"], kopf)

    stift.rectangle([s(RAND), s(452), s(BREITE - RAND), s(454)], fill=INK)
    zahl = schrift(KOPF_FETT, 50)
    hinweis = schrift(TEXT_NORMAL, 22)
    spalte = (BREITE - 2 * RAND) / len(angaben["kenndaten"])
    for i, (wert, text) in enumerate(angaben["kenndaten"]):
        x = RAND + i * spalte
        if i:
            stift.line([(s(x), s(474)), (s(x), s(574))], fill=LINIE, width=s(1))
            x += 28
        stift.text((s(x), s(470)), wert, font=zahl, fill=INK)
        stift.text((s(x), s(538)), text, font=hinweis, fill=MUTED)
    return bild.resize((BREITE, HOEHE), Image.LANCZOS)


def icons(logo: Image.Image) -> None:
    tropfen = logo.crop(TROPFEN)
    tropfen = tropfen.crop(tropfen.getbbox())
    for groesse, datei, grund in ((512, "icon-512.png", None), (192, "icon-192.png", None), (180, "apple-touch-icon.png", WEISS)):
        feld = Image.new("RGBA", (groesse, groesse), (*grund, 255) if grund else (0, 0, 0, 0))
        hoehe = round(groesse * 0.78)
        skaliert = tropfen.resize((round(hoehe * tropfen.width / tropfen.height), hoehe), Image.LANCZOS)
        feld.paste(skaliert, ((groesse - skaliert.width) // 2, (groesse - hoehe) // 2), skaliert)
        (feld.convert("RGB") if grund else feld).save(ASSETS / datei, optimize=True)
    Image.open(ASSETS / "icon-512.png").save(WURZEL / "public" / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])


def main() -> None:
    logo = Image.open(ASSETS / "bess-logo.webp").convert("RGBA")
    icons(logo)
    for angaben in VORSCHAUBILDER:
        vorschaubild(angaben, logo).save(ASSETS / angaben["datei"], optimize=True)
        print("geschrieben:", angaben["datei"])


if __name__ == "__main__":
    main()
