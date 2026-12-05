# BESS Consulting — Website

Statische Seite für BESS Consulting (Waldemar Brauer, Weingarten in Baden): Energieaudits nach
DIN EN 16247-1, Energie-Quickcheck, Begleitung bis zur Umsetzung und Beratung zum
Industriestrompreis. Astro, ohne Backend und ohne Node-Laufzeit im Betrieb.

| Seite | Datei |
|---|---|
| Startseite (Leistungen, Honorare, Fragen) | `src/pages/index.astro` |
| Industriestrompreis mit Rechner | `src/pages/industriestrompreis/index.astro` |
| Wissen und Fachbeiträge | `src/pages/blog/`, Inhalte in `src/content/articles.json` |
| Impressum, Datenschutz | `src/pages/impressum/`, `src/pages/datenschutzerklaerung/` |

Arbeitsstand, offene Punkte und Fragen an den Kunden: `docs/plans/V8-DESIGN-SEO-GEO.md`.
Belegte Zahlen und Zusagen: `docs/FAKTEN-WALDEMAR.md`. Rechtsstand: `docs/RECHTSSTAND.md`.

## Entwicklung

```bash
npm ci
```

```bash
npm run dev
```

Läuft auf http://localhost:4321.

## Tests und Build

```bash
npm test
```

```bash
npm run build
```

`npm run build` führt zuerst die Tests aus und baut dann für die eigene Domain (Base `/`) nach
`dist/`. Für die GitHub-Pages-Vorschau unter `/bess-consulting/` baut der Workflow
`.github/workflows/pages.yml` bei jedem Push auf `main`.

Die Tests sichern, was beim Kunden als Zahl oder Zusage ankommt:

- `tests/isp-formel.test.mjs`: Rechenkern des Rechners gegen die Beispiele aus dem BAFA-Merkblatt
- `tests/isp-suche.test.mjs`: Suche in der Liste der 91 berechtigten Wirtschaftszweige
- `tests/inhalte.test.mjs`: Preise, Garantiezeilen, Stand der Novelle
- `tests/articles.test.mjs`: erlaubtes Markup in den Fachbeiträgen
- `tests/vorschau.test.mjs`: Vorschau-Schalter für `robots.txt`, `sitemap.xml`, `llms.txt`

## Vorschau und Livegang

Ohne `PUBLIC_INDEXABLE=true` ist jeder Build eine Vorschau: alle Seiten `noindex`, `robots.txt`
sperrt, `sitemap.xml` ist leer, `llms.txt` enthält nur einen Hinweis.

Für den Livegang:

1. Rechtstexte durch BESS freigeben lassen (Impressum und Datenschutz sind Arbeitsfassungen).
2. Offene Zusagen bestätigen lassen, Liste in `docs/plans/V8-DESIGN-SEO-GEO.md`.
3. Mit `PUBLIC_INDEXABLE=true` und `PUBLIC_SITE=https://<Domain>` bauen.
4. In `public/.htaccess` die Zeile `X-Robots-Tag "noindex, nofollow"` entfernen. Sie steht fest
   in der Datei und hält die Seite sonst trotz Schalter aus dem Index.
5. Rechtsstand der Novelle am Tag der Veröffentlichung prüfen (Schlussabstimmung im Bundestag).

`robots.txt`, `sitemap.xml` und `llms.txt` entstehen im Build aus `src/pages/*.ts`. Preise stehen
in `index.astro`, in `llms.txt.ts` und in `scripts/bilder.py`: gemeinsam ändern.

## Bilder

```bash
python3 scripts/bilder.py
```

Erzeugt Favicon, App-Icons und die beiden Vorschaubilder (Open Graph) aus Logo und Hausschrift.
Braucht Pillow und ein vorheriges `npm ci`.

## Sicherheit

`public/.htaccess` setzt CSP, Framing-Sperre und weitere Kopfzeilen. Sie wirken nur auf einem
Apache-Server, nicht in der GitHub-Pages-Vorschau. Die CSP erlaubt kein Inline-JavaScript:
Skripte liegen in `public/` (`site.js`, `isp.js`, `isp-formel.js`, `isp-suche.js`). Der Kalender
(Calendly) lädt erst nach Klick.

Der Rechner schreibt Ausgaben nur über `textContent` und baut den E-Mail-Link nur aus Zahlen und
einem Eintrag der Sektorliste.

Vor jedem Merge: Tests, `npm audit`, gitleaks, Semgrep und ein Security-Review mit dem
Subagenten `security-reviewer`. Letzter Stand im Plan.

---

Umsetzung: [KlassenMedia](https://klassen-media.de)
