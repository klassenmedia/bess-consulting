# BESS Consulting — Website

Statische Marketingseite für BESS Consulting (Waldemar Brauer, Bruchsal).
Astro + Tailwind CSS, ohne Backend und ohne Node-Laufzeit im Betrieb.

**Positionierung (ab 12/2026):** Energieeffizienz analysieren, wirtschaftlich
dekarbonisieren. Portfolio aus Energieeffizienzanalyse/Energieaudit,
Dekarbonisierung, Energiemanagement und Strompreis/Umsetzung. Details:
`docs/UEBERARBEITUNG-2026-12.md`. Alle Firmendaten zentral in `src/data/bess.ts`.

## Entwicklung

```bash
npm ci
npm run dev
```

Läuft auf http://localhost:4321.

## Build

Der Build kennt zwei Ziele, gesteuert über `PUBLIC_BASE`:

```bash
npm run build
```

Baut für die eigene Domain (Base `/`). Ergebnis liegt in `dist/` und wird
bei ALL-INKL in das Webverzeichnis geladen.

```bash
npm run build:pages
```

Baut für die GitHub-Pages-Vorschau unter dem Unterpfad `/bess-consulting/`.
Diesen Build erledigt der Workflow `.github/workflows/pages.yml` automatisch
bei jedem Push auf `main`.

## Vorschau lokal ansehen

```bash
npm run preview
```

## Stand und Freigaben

Der Entwurf steht bewusst auf `noindex` — `robots.txt` (erzeugt aus
`src/pages/robots.txt.ts`) sperrt zusätzlich alle Crawler. Vor dem Go-Live:

- Rechtstexte durch BESS freigeben (Impressum und Datenschutz sind Arbeitsfassungen)
- Zahlen und Preise sind von Waldemar bestätigt (05.12.2026): über 105 Analysen, über 60 Audits; Quickcheck ab 2.900 €, Audit 4.800/5.800 €, Audit + 48 Monate 2.500 € pro Jahr (feste Laufzeit, ein Standort, insgesamt 10.000 €)
- BAFA-Förderquoten und Eigenanteil-Spanne fachlich prüfen
- `PUBLIC_INDEXABLE=true` setzen (schaltet robots.txt, Canonicals und Meta-Robots um) und den `X-Robots-Tag` in `.htaccess` entfernen
- Go-live-Checkliste Auffindbarkeit in `docs/UEBERARBEITUNG-2026-12.md` abarbeiten

Details und offene Punkte: `docs/plans/REDESIGN-V5.md`.

## Sicherheit

`public/.htaccess` setzt CSP, HSTS-Vorbereitung, Framing-Sperre und weitere Header
für den Apache-Betrieb bei ALL-INKL. Die CSP verlangt, dass kein Inline-JavaScript
verwendet wird — Skripte gehören nach `public/site.js`.

Nach jeder Änderung: Security-Review mit dem Subagenten `security-reviewer`.
Letzter Stand siehe `docs/plans/REDESIGN-V5.md`.

---

Umsetzung: [KlassenMedia](https://klassen-media.de)
