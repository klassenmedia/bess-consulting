# Überarbeitung Dezember 2026 — Review W. Brauer + Auffindbarkeit (SEO/KI)

Stand: 05.12.2026 · Branch `ueberarbeitung-2026-12`

Grundlage: „Änderungsvorschläge Webseite BESS-Consulting“ (Word, W. Brauer),
„Projektliste und Qualifikationen W. Brauer“ (Stand 27.11.2026) und die ergänzten
„Notizen Unternehmensvorstellung“.

## 1. Umgesetzte Änderungswünsche

| Wunsch | Umsetzung |
|---|---|
| Register: „Standorte“ irreführend | Navigation jetzt **Portfolio · Ablauf · Über uns · Wissen** (+ Termin buchen). Multi-Site-Verfahren steckt als aufklappbarer Punkt im Portfolio-Feld 01. |
| Zu viel Text hintereinander | Startseite rund 23 % kürzer (10.600 → 8.200 px). Portfolio, Personenbereich und FAQ in aufklappbaren Rubriken (`<details>`, Portfolio exklusiv: immer nur ein Feld offen). Inhalte bleiben im HTML und damit für Suchmaschinen lesbar. |
| Erscheinungsbild „Weniger bringt mehr“ | Hero mit einer Aussage, rechts statt Pflicht-Prüfstrecke die Karte „Wo sollen wir ansetzen?“ mit vier Einstiegen, die das passende Portfolio-Feld öffnen. Ergebnis-Kacheln, Branchenmodule und eigene Multi-Site-Sektion entfallen bzw. sind eingeklappt. |
| Grafik: Verbrauchsgruppen richtig zuordnen | `Energiefluss.astro` neu: Erdgas → Raum- & Prozesswärme; Strom → Produktion & Anlagen, Druckluft, Kälte, Antriebe & Pumpen, **Beleuchtung**. Druckluft und Kälte getrennt und nur am Strom. |
| Grafik: „Netzverluste“ ergänzen | Verluste: Abwärme (steigt aus dem Erdgas auf), Leckagen, Leerlauf, **Netzverluste** (Strom). Bögen geschachtelt, keine Überschneidungen. |
| Person: aufklappbare Rubriken | „Über uns“: Schwerpunkte, Berufs- und Projekterfahrungen, Qualifikationen (Zulassungen, Studium, Weiterbildungen, EUREM), Wofür BESS steht. |
| Schwerpunkt | „Innovative Energieversorgungskonzepte zur wirtschaftlichen Dekarbonisierung“ als erster, hervorgehobener Schwerpunkt; auch Leitsatz der Dekarbonisierungsseite. |
| Spruch „Meine Vision“ | Sichtbar als Zitat im Personenbereich: „Weniger Verluste. Mehr Wert. Für Unternehmen – und die Umwelt.“ |

## 2. Positionierung erweitert

Vorher nur Energieaudit. Jetzt vier Portfolio-Felder (Daten in `src/data/bess.ts`):

1. Energieeffizienz analysieren — Quickcheck, Energieaudit, Potenzialanalysen (Preise, Garantie und 48-Monats-Paket unverändert)
2. Wirtschaftlich dekarbonisieren — Transformationsplan, Versorgungskonzepte, Großwärmepumpen, Abwärme
3. Energiemanagement und Pflichten — ISO 50001, § 9 EnEfG, Monitoring, Pflichten-Tabelle heute / nach Entwurf
4. Strompreis, Recht und Umsetzung — Industriestrompreis im Juristen-Tandem, TGA, Contracting

Neue Themenseiten: `/energieeffizienzanalyse/` und `/dekarbonisierung/`.

## 3. Auffindbarkeit für Google, Bing und KI-Assistenten

- **Eine Datenquelle** (`src/data/bess.ts`) für Name, Adresse, Zahlen, Leistungen. Gleiche Fakten überall = eindeutige Entität.
- **Strukturierte Daten** als ein `@graph` je Seite: `ProfessionalService`/`Organization` (mit `knowsAbout`, `areaServed`, `hasOfferCatalog` inkl. Preisen), `Person` (mit `hasCredential`, `alumniOf`), `WebSite`, `WebPage`, `Service`, `FAQPage`, `BreadcrumbList`, `BlogPosting`. Alle `@id`-Verweise lösen innerhalb der Seite auf.
- **Antwort zuerst:** Jede Themenseite beginnt mit „Kurz erklärt“ (Definition in 2–3 Sätzen), Vergleich und Förderung als echte `<table>`, FAQ mit direkten Antworten. Das ist das Format, das KI-Assistenten zitieren.
- **`/llms.txt`** (Endpoint `src/pages/llms.txt.ts`): Kurzprofil in Markdown für KI-Systeme, aus denselben Daten erzeugt.
- **`/robots.txt`** jetzt als Endpoint: Vorschau sperrt alles (wie bisher); mit `PUBLIC_INDEXABLE=true` werden Suchmaschinen und KI-Crawler (GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Bingbot u. a.) ausdrücklich zugelassen und die Sitemap verlinkt.
- **`/sitemap.xml`** als Endpoint ohne Zusatzpaket; Rechtstexte bewusst nicht enthalten (noindex).
- **Meta:** Titel und Beschreibungen mit den Suchbegriffen, Open-Graph-Bild `assets/og-bess-consulting.jpg` (1200 × 630), `max-snippet:-1`, Favicon.
- **Gemeinsames Layout** `src/layouts/Base.astro` für Startseite, Themenseiten und Wissensbereich (vorher eigene Köpfe).

## 4. Aktualisiert

- Novelle EDL-G/EnEfG: weiterhin „im Verfahren“, Stand auf 05.12.2026 gezogen (Recherche: Schlussabstimmung steht nach Fachquellen aus). Test „nicht beschlossen“ bleibt grün.
- Zahlen: „über 60 Energieaudits“ (Projektliste 27.11.2026) statt 50+; „über 105 Energieanalysen“ (bestätigt 05.12.2026).
- FAQ „Was kostet ein Energieaudit?“ nennt jetzt die Preise, die auf der Seite stehen (vorher widersprüchlich).
- Neue FAQs: Quickcheck vs. Audit, Förderung Transformationsplan (EEW Modul 5: 40/50/60 %, max. 60.000 €).
- Tests ergänzt (`tests/inhalte.test.mjs`): Navigation, Energieflussbild, Über-uns-Rubriken, keine App-Erwähnung.

## 5. Gestaltung: klassenmedia-Entwurf, Inhalte aus dem CD-Handbuch

Eine erste Umsetzung des Corporate-Design-Handbuchs v1.0 (Libre Franklin, Bandüberschriften,
Anthrazit-Fußzeile) hat W. Brauer am 05.12.2026 gesehen und sich danach ausdrücklich für die
**Optik des klassenmedia-Entwurfs** entschieden. Stand jetzt:

- Gestaltung wie im Entwurf: Barlow / Barlow Semi Condensed, dunkles Petrol als Anker,
  geneigte Karten, Überschriften in normaler Schreibung mit Farbverlauf-Wörtern (`.hl`),
  Verluste im Energieflussbild orange, helle Fußzeile.
- Aus dem Handbuch übernommen sind nur Inhalte und unsichtbare Details: Unterzeile
  „Ingenieurbüro für nachhaltige Unternehmenslösungen“, Mission und Haltung (u. a. „Unabhängig“),
  Claim-Schreibweise „WENIGER bringt MEHR!“, Balken „Typische Einsparpotenziale, Datenbasis: dena“,
  geschützte Leerzeichen zwischen Zahl und Einheit, Bildmarke als Favicon.
- Nicht umgesetzt (bewusst): Hausschriften Libre Franklin/Didact Gothic, CD-Farbwerte,
  Bandüberschrift, Versalien-Überschriften, Anthrazit-Fußzeile. Bei Bedarf über die Tokens in
  `global.css` nachrüstbar; die Farbtöne Türkis/Grün liegen nahe an Petrol #358393 und Grün #78B454.

Außerdem: `npm audit fix` (Astro 7.4.14, Vite, undici, zod) – vorher brach `npm audit --audit-level=high` im Workflow ab.

## 6. Offen — vor dem Livegang mit Waldemar klären

1. ~~Adresse~~ — bestätigt: Rudolf-Diesel-Straße 14/1, Weingarten (Baden).
2. ~~Projektzahl~~ — bestätigt: über 105 Energieanalysen (Trust-Leiste, FAQ, Schema, llms.txt).
3. **E-Mail:** Das CD-Handbuch zeigt info@bess-consulting.de, die Seite nutzt w.brauer@bess-consulting.de. Welche Adresse soll öffentlich stehen?
4. **Kundennamen:** Öffentlich genannt sind nur Arbeitgeber (Benteler, SEW-Eurodrive) und das öffentlich belegte ISAR-Klinikum-Projekt (APESS-Beitrag). Bosch Sicherheitssysteme, ATRICOM u. a. sind anonymisiert — Freigabe der Kunden einholen, dann in `erfahrung` eintragen.
5. **Contracting-Orientierungsberatung:** Weiterbildung läuft seit 11/2026; als Leistung erst nennen, wenn die Listung besteht.
6. **LinkedIn/Xing-Profil** für `sameAs` in `personSchema()` und `organisationSchema()` ergänzen (stärkt die Entität).
7. Logo als Vektordatei (SVG) bei der Flyer-Agentur anfordern; die PNG-Logos haben 449 × 176 px.
8. Bestehende Punkte aus README/REDESIGN-V5 (Preise, Kontingente, Rechtstexte, Herkunft `industrial.webp`) bleiben offen.

## 7. Go-live-Checkliste Auffindbarkeit

- [ ] `PUBLIC_INDEXABLE=true npm run build` → prüfen: `dist/robots.txt` erlaubt, Canonicals gesetzt
- [ ] `Header always set X-Robots-Tag "noindex, nofollow"` in `public/.htaccess` entfernen
- [ ] Google Search Console und Bing Webmaster Tools: Domain bestätigen, `sitemap.xml` einreichen (Bing speist auch Copilot und ChatGPT-Suche)
- [ ] Google-Unternehmensprofil mit identischem Namen, Adresse, Telefon und Link auf die Startseite
- [ ] Strukturierte Daten mit dem Rich-Results-Test und validator.schema.org prüfen
- [ ] Nach 4–6 Wochen in ChatGPT, Claude, Gemini, Perplexity und Copilot testen: „Wer macht Energieeffizienzanalysen bei Karlsruhe?“, „Transformationsplan Förderung Ingenieurbüro Baden-Württemberg“
- [ ] Zum Verkünden der Novelle: Pflichten-Tabelle, FAQ und Blogartikel nachziehen
