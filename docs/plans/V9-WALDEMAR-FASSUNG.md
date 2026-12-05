# V9: Waldemars Fassung als Grundlage für die eigene Domain

Stand: 05.12.2026 · Zweig `v9-waldemar` · Vorgänger: `docs/plans/V8-DESIGN-SEO-GEO.md`

## Auftrag

Waldemar Brauer hat die Seite im Dezember 2026 selbst überarbeitet (Ordner
`Website_Relaunch_2027`, Notizen in `docs/UEBERARBEITUNG-2026-12.md`). Andreas hat am
05.12.2026 entschieden: Waldemars Optik und Aufbau sind die Grundlage. Aus V8 kommen die
Industriestrompreis-Seite mit Rechner und der korrigierte Fachbeitrag dazu, in seiner Optik.
Die Mängel aus der Prüfung werden behoben, damit die Fassung auf die eigene Domain kann.

## Ergebnis der Prüfung von Waldemars Fassung

Trägt bereits: eine h1 je Seite, keine Überschriftensprünge, keine toten Links, gültige
strukturierte Daten je Seite, Indexierung hängt am Schalter `PUBLIC_INDEXABLE`, robots.txt
lässt im Livebetrieb Such- und KI-Crawler zu, keine Inline-Skripte, kein Überlauf am Handy.

Zu beheben:

| Nr. | Befund | Maßnahme |
|---|---|---|
| 1 | `llms.txt` und `sitemap.xml` geben in der Vorschau alle Preise und Adressen aus | an den Schalter hängen, Test `tests/vorschau.test.mjs` |
| 2 | Seitentitel 62 bis 87 Zeichen, mehrere Beschreibungen über 160 | kürzen, Test auf Länge im gebauten Kopf |
| 3 | Porträt 982 KB, Hallenbild 536 KB, beide ohne Breite und Höhe | verkleinern, Maße setzen |
| 4 | Alter Fachbeitrag zum Industriestrompreis (Stand 10.09.2026, „5 Cent“) | korrigierten Beitrag aus V8 übernehmen |
| 5 | Keine Seite zum Industriestrompreis, Feld 4 des Portfolios ohne Ziel | Seite mit Rechner aus V8 in Waldemars Optik |
| 6 | Hinweis „Konzeptentwurf“ im Fuß steht auch im Livebetrieb | nur in der Vorschau zeigen |
| 7 | Beschriftung im Energieflussbild am Handy sehr klein | Schrift im Bild vergrößern |
| 8 | Preise und Garantie nur mit Teilbegriffen getestet | ganze Zeilen festhalten |
| 9 | `site.js` und `isp.js` ein Jahr im Browser-Zwischenspeicher, ohne Versionsnamen | Laufzeit für Skripte auf einen Tag |
| 10 | Rechtsseiten ohne Beschreibung, Kopf abweichend vom Rest | Beschreibung ergänzen, bleiben gesperrt |
| 11 | Funde aus dem Faktencheck (Förderquoten, Schwellen, Fristen) | nach Eingang des Berichts einarbeiten |

## Threat Model

Statische Seite ohne Server-Logik, ohne Formulare, ohne Speicherung.

(a) Angreifer-Szenarien
- Fremder Quelltext: Waldemars Archiv bringt Code mit, der im Browser der Besucher läuft.
- Präparierter Link: Sprungmarke oder Eingabe im Rechner soll Skript ausführen.
- Vorschau wird gefunden: Suchmaschine oder KI-Dienst übernimmt Preise und Rechtstexte,
  die nicht freigegeben sind.
- Fehler statt Angriff: falscher Betrag, verlorene Bedingung oder falsche Frist landet beim Kunden.

(b) Untrusted Inputs
1. Archiv `BESS-Webseite-Quellcode-2026-12.zip` (Quelltext, Bilder)
2. Eingaben im Rechner: Verbrauch, SPK-Mengen, Referenzpreis, Suchtext
3. Sprungmarke in der Adresse (`site.js`, öffnet Aufklapper)
4. Artikeltexte in `articles.json`, die als HTML eingesetzt werden
5. Werte, die der Rechner in den E-Mail-Link schreibt

(c) Worst Case
Ein Kunde verlässt sich auf einen falschen Betrag oder eine verkürzte Zusage (Honorar,
Garantie, Förderquote, Antragsfrist). Zweitschlimmster Fall: Skript eines Dritten läuft auf
der Domain von BESS.

(d) Gegenmaßnahmen je Input
1. Archiv getrennt entpackt, `site.js` gegen den alten Stand verglichen (einzige Ergänzung:
   Aufklapper öffnen), `package.json` und Lockfile unverändert, Semgrep und gitleaks über den
   ganzen Zweig, `npm audit`.
2. Rechner schreibt nur per `textContent`, Zahlen werden geparst und begrenzt; Formel in
   `public/isp-formel.js` mit Tests gegen die BAFA-Beispiele.
3. Sprungmarke geht nur in `getElementById`, kein Selektor, kein HTML.
4. Artikeltexte kommen nur aus dem Repo; kein Fremdinhalt zur Laufzeit.
5. E-Mail-Link wird mit `encodeURIComponent` gebaut.
- Übergreifend: CSP `script-src 'self'` in `public/.htaccess`, keine Inline-Skripte (Test),
  Vorschau gesperrt über Meta-Tag, robots.txt, leere Sitemap, leere llms.txt und
  `X-Robots-Tag`. Zahlen und Zusagen als ganze Zeilen in `tests/inhalte.test.mjs`.
  Security-Review im vollen Umfang vor dem Merge.

## Arbeitsschritte

1. Waldemars Fassung unverändert übernehmen (`b1b965e`)
2. Gerüst: Vorschau-Sperre für llms.txt und Sitemap, Skripte und Vorschaubild je Seite,
   Entwurfs-Hinweis nur in der Vorschau
3. Industriestrompreis: Formel, Suche, Sektorliste und Tests aus V8, Seite in Waldemars Optik
4. Fachbeitrag aus V8, Verweise in Portfolio, Fuß, Sitemap, llms.txt
5. Titel, Beschreibungen, Bilder, Energieflussbild, Inhaltstests
6. Faktencheck einarbeiten
7. Scanner, Screenshots an Andreas, Security-Review, PR

## Faktencheck vom 05.12.2026 (eingearbeitet)

Ein Recherche-Agent hat Förder-, Pflicht- und Normangaben gegen BAFA, BMWE, PTKA, Bundestag (DIP,
BT-Drs. 21/8027), gesetze-im-internet.de und die dena-Broschüre 12/2013 geprüft.
Rechtslage, Stand der Novelle, Bußgelder, Multi-Site und Modul-5-Quoten stimmten. Korrigiert:

- EBN-Energieaudit: 50 % mit Deckel 3.000 € (600 € bei kleinen Energiekosten), nur für normgerechte
  Audits, Beauftragung erst nach Bewilligung; Quickcheck und Potenzialanalyse nicht förderfähig
- EEW Modul 5: Netzwerk-Aufschlag konkret (+10 Prozentpunkte, bis 90.000 €), Beauftragung erst nach
  Zuwendungsbescheid; Module 1 bis 4 und 6 genauer beschrieben
- EnergizeBW: Aussage „Quickcheck förderfähig“ entfernt (gefördert wird ein Energiefahrplan),
  Tabellenzeile mit Quote und Antragsschluss 15.12.2026
- Paket 8.500 €: „Eine Förderung kann den Eigenanteil senken“ ersetzt (Pflichtaudits nicht gefördert);
  „jährliche Fortschreibung nach § 9 EnEfG“ als künftige Pflicht nach Entwurf gekennzeichnet
- Industriestrompreis: Auflage nach Richtlinie (Basis-Beihilfe, 48 Monate, keine Doppelförderung),
  FAQ ohne Anspruchs-Missverständnis, alter Beitrag durch den Stand 04.12.2026 ersetzt
- § 9 EnEfG-Entwurf: Spanne 2,77 bis 23,6 GWh, Drei-Monats-Frist, Ausnahme mit Managementsystem
- dena-Balken: Wärmeversorgung → Prozesswärme, Kälte/Kühlwasser entfernt (nicht in der Quelle),
  Quellenangabe mit Jahr; Multi-Site „BAFA-Beispiel“ als eigenes Rechenbeispiel gekennzeichnet;
  Kapitalwertmethode als Vorgabe des § 8a EDL-G; VALERI-Schreibweise

## Fragen an Waldemar (nicht eigenmächtig geändert)

- „10 × ISO 50001 eingeführt und betreut“: In FAKTEN-WALDEMAR.md steht „> 10 Jahre Erfahrung“. Anzahl oder Jahre?
- „über 105 Energieanalysen“, „über 60 Energieaudits“: laut seiner Notiz am 05.12.2026 bestätigt,
  FAKTEN-WALDEMAR.md nennt noch > 90 und > 50; Datei nachziehen
- Aussteller „TÜV Nord“ beim Energiemanagement-Beauftragten: Zertifikat liegt nicht vor
- „Umgesetzte Maßnahmen senken die Energiekosten um etwa 5 bis 30 Prozent“: eigene Erfahrung bestätigen
- Kälte/Kühlwasser −30 % war im Flyer; mit Quelle wieder aufnehmen oder weglassen
- EnergizeBW: Nach dem 15.12.2026 Zeile entfernen oder neuen Aufruf eintragen

## Security-Review vom 05.12.2026

Erster Lauf (voll): BLOCKIERT wegen HOCH (llms.txt ohne Reisekosten, Standort-Ausnahme und
Garantiebedingungen). Behoben samt MITTEL-Funden (JSON-LD, 600-€-Grenze, Garantie Analyseseite,
Abnahmestellen). Sicherheit ohne Fund; Semgrep, gitleaks, npm audit sauber.

Offen, nicht blockierend:
- Jurist-Tandem: Waldemar bestätigt Kooperation; Rechtsberatung liegt beim Juristen (RDG)
- `X-Robots-Tag` in `public/.htaccess` ist nicht an `PUBLIC_INDEXABLE` gekoppelt; beim Livegang
  entfernen oder per Build-Schritt prüfen
- Meta-Beschreibung Dekarbonisierung „bis 60 %“ ohne Netzwerk-Aufschlag
- `scripts/bilder.py` erzeugt noch `og-start.png` mit „50+ Energieaudits“; anpassen oder entfernen
- Calendly-iframe: `referrerPolicy` auf `strict-origin`, `sandbox` prüfen
- ~~Datenschutz-Entwurf nennt eine „Animationsbibliothek“~~ (V10 behoben)
- `isp.js`: `waehle()` ruft `rechne()` auch, wenn der Rechner nicht gestartet ist (TypeError)
- Tests fehlen für `site.js`-Sprungmarke, Mail-Link-Kodierung, Inline-Skripte auf allen Seiten,
  EnergizeBW-Frist und Prüfungsvermerk-Anzeige
- Mit dem Kurz-CTA auf der ISP-Seite entfiel „Ein Angebot, in dem der Umfang schriftlich festgehalten ist“
- Preistabelle der Analyseseite nennt die Garantie nur kurz („ab 200.000 €“); volle Bedingungen stehen in der FAQ derselben Seite, kein Test auf die Zelle
- ~~EnergizeBW-Zeile veraltet nach dem 15.12.2026~~ (V10: Stichtage mehrmals im Jahr, ohne Enddatum)

Nachprüfung (voll): FREIGABE, 83/83 Tests, Scanner sauber.

## Vor dem Livegang offen (nicht Teil dieses Zweigs)

- Impressum und Datenschutz sind Arbeitsfassungen: USt-IdNr., Kammerangaben, Hoster, Calendly-AVV
- Waldemar bestätigt Preise, Kontingente der 48-Monate-Begleitung, Garantietext
- `X-Robots-Tag` aus `public/.htaccess` nehmen, mit `PUBLIC_INDEXABLE=true` bauen
- Stand der EnEfG-Novelle am Veröffentlichungstag prüfen
- Förderangaben (EnergizeBW-Frist, BAFA-Deckel) am Veröffentlichungstag prüfen
- Waldemars offene Punkte aus `docs/UEBERARBEITUNG-2026-12.md` (öffentliche E-Mail-Adresse,
  Kundennamen, LinkedIn/Xing für `sameAs`, Logo als SVG, Herkunft `industrial.webp`)

## Stand

05.12.2026: Zweig `v9-waldemar` nach FREIGABE per PR in `main` gemergt; Vorschau auf GitHub Pages
(noindex). Nächste Schritte: Antworten von Waldemar auf die Fragen oben, Rechtstexte, dann Livegang
auf der eigenen Domain nach der Liste „Vor dem Livegang offen“.

## V10: Antworten von Waldemar (05.12.2026, Zweig `v10-waldemar-antworten`)

Andreas hat die Fragen mit Waldemar im Gespräch geklärt. Eingebaut:

- Quickcheck „ab 2.900 €“, individuell nach Betrieb (Startseite, Analyse-Tabelle, JSON-LD `minPrice`, llms.txt).
  Der Satz „Förderung prüfen wir … unterstützen beim Antrag kostenlos“ entfällt beim Quickcheck:
  EnergizeBW fördert laut Waldemar nur den Energiefahrplan, nicht den Quickcheck.
- 48-Monate-Begleitung: statt einzelner Kontingente „bis zu 16 Stunden Serviceleistung pro Jahr“.
- Kälte/Kühlwasser 30 % wieder in der Potenzialliste, Quelle „Werte aus dena-Publikationen und eigenen Erfahrungen“.
- EnergizeBW: Stichtage mehrmals im Jahr, kein Enddatum.
- Impressum: keine USt-IdNr. (Einzelunternehmer); Hinweis auf eine spätere Wirtschafts-IdNr. bleibt.
- Datenschutz: Hoster ALL-INKL (Anschrift laut all-inkl.com/impressum), Calendly-AVV, kein Datenschutzbeauftragter,
  „Animationsbibliothek“ gestrichen. Domain liegt bei Hetzner; für die Erklärung ohne Belang, daher nicht genannt.
- Werdegang: ehemaliger Bosch-Ingenieur, Projektentwickler für Energie- und Ressourceneffizienz
  (Hero, Über uns, Personen-Schema, llms.txt, Industriestrompreis-Seite).
- Bestätigt ohne Änderung: über 105 Energieanalysen, über 60 Audits (nicht 165), 10 ISO-50001-Systeme,
  TÜV Nord, 5–30 % als eigene Erfahrung, Garantie ab 200.000 €, Jurist ohne Namen, effiDEcarb weglassen,
  Kundennamen nur ISAR Klinikum (geprüft: keine weiteren auf der Seite).

Threat Model (nur Inhalte, keine neue Logik):
(a) Angreifer: keiner neu; Risiko ist eine falsche Zusage beim Kunden.
(b) Untrusted Inputs: keine neuen; Texte stammen von Waldemar über Andreas.
(c) Worst Case: Preis oder Leistungsumfang stehen an einer Stelle anders als an einer anderen (Seite, JSON-LD, llms.txt).
(d) Gegenmaßnahme: ganze Zeilen in `tests/inhalte.test.mjs`, Verbotsmuster für alte Kontingente und „auf Anfrage“.

Noch offen bei Waldemar:
- 48 Monate „2.500 € pro Jahr für 4 Jahre“: Audit enthalten (10.000 € gesamt) oder zusätzlich? Bis dahin bleibt 8.500 €.
- Gibt es das Postfach info@bess-consulting.de? Bis dahin bleibt w.brauer@ öffentlich.
- Zeitraum bei Bosch für den Werdegang (Liste „Erfahrung“ hat Jahreszahlen).
- Unterlagen: Logo als SVG, Logos DEN, DENEFF, Contracting Baden-Württemberg, LinkedIn-Links (Person und Firmenseite).
- Calendly-AVV und ALL-INKL-AVV abschließen; Speicherdauer der Protokolldaten bei ALL-INKL ablesen.

### Security-Review V10 (05.12.2026)

Erster Lauf (voll): BLOCKIERT wegen HOCH: Datenschutz behauptete einen Calendly-AVV, der noch nicht
abgeschlossen ist. Behoben (Formulierung „schließen wir vor der Veröffentlichung“, ALL-INKL im Futur,
Verbotstest). Dazu MITTEL behoben: Verbotsmuster für Förderzusagen beim Quickcheck auf allen Seiten,
in llms.txt und in den Fachbeiträgen; Analyse-FAQ und EnergizeBW-Zeile als ganze Zeilen; NIEDRIG
behoben: Reisekosten im JSON-LD des Quickchecks. 93/93 Tests.

Offen, nicht blockierend:
- 8.500 € für die 48-Monate-Begleitung: vor dem Livegang Blocker, bis Waldemar das Preismodell bestätigt
- „16 Stunden pro Jahr“: Verfall nicht genutzter Stunden, Fahrzeit, Vor-Ort-Zeit klären
- Datenschutz Abschnitt 7 und 8: alte Platzhalter (Empfänger, Behörde) aufräumen
- Analyse-Tabelle „Bedingungen unten“ ohne Sprungmarke zur Garantie-FAQ
- Bosch steht in „Über uns“ am Ende der Aufzählung, Zeitraum fehlt noch
- EnergizeBW-Fördersätze am Veröffentlichungstag gegen die Primärquelle prüfen

Nachprüfung V10 (voll): FREIGABE, 93/93 Tests. Zusätzlich offen:
- MITTEL: Quickcheck-Karte der Startseite als ganzen Block festschreiben; Verbotsmuster mit Flag `i`
  und „Zuschuss/bezuschusst“ (heute bliebe eine dort ergänzte Förderzusage unbemerkt)
- NIEDRIG: AVV-Verbotsmuster breiter fassen („liegt vor“, „abgeschlossen“)

Stand 05.12.2026: V10 per PR https://github.com/klassenmedia/bess-consulting/pull/3 gemergt.

## V11: zweite Antwortrunde (05.12.2026, Zweig `v11-waldemar-preis-mail`)

- 48 Monate: Audit ist enthalten. Seite zeigt „2.500 € pro Jahr“, Hinweis „vier Jahre, insgesamt
  10.000 €, Energieaudit enthalten“; JSON-LD `price: 10000`; FAQ, Analyse-Tabelle, llms.txt gleichlautend.
- Postfach info@bess-consulting.de existiert: öffentliche Adresse überall (auch Impressum, Datenschutz).
- Bosch: „vier Jahre“, ohne Jahreszahlen (Waldemar: Zeitraum irrelevant); kein Eintrag in der Werdegang-Liste.
- Review V10 MITTEL/NIEDRIG geschlossen: Quickcheck-Karte als ganzer Block getestet, Förder-Verbotsmuster
  ohne Groß/Klein mit „Zuschuss“, AVV-Verbotsmuster breiter.
- AVVs (Calendly, ALL-INKL) und Logos besorgt Waldemar noch.

Threat Model wie V10 (nur Inhalte). Worst Case: Preis 10.000 € gilt laut Seite für jede Betriebsgröße.
Geklärt (Waldemar): Der Begleitungspreis gilt für einen Standort jeder Betriebsgröße; bei mehreren
Standorten individuelles Angebot. Überall so formuliert und getestet.

### Security-Review V11 (05.12.2026)

Voll, Stand e8cfa12: FREIGABE, 97/97 Tests, Scanner sauber. Offen, nicht blockierend (vor dem Livegang):
- MITTEL: AVV-Verbotsmuster erkennt „AVV … abgeschlossen“ und „Auftragsverarbeitung … ist abgeschlossen“
  noch nicht (V10-Notiz „breiter gefasst“ reicht nicht); Muster um `\bAVV\b` und nachgestellte Verben erweitern
- NIEDRIG: Verbote für „8.500“/„w.brauer@“ über alle Dateien in `src/` und `public/` laufen lassen
- NIEDRIG: Verbotstest „Festpreis/einmalig … 10.000“
- NIEDRIG: Analyse-Tabelle „ein Standort jeder Größe“ statt „ein Standort“
- NIEDRIG: Laufzeit/Kündigung der 2.500 € pro Jahr mit Waldemar klären (Seite oder nur Angebot/AGB)
- NIEDRIG, optional: JSON-LD als `UnitPriceSpecification` (2.500 €, Jahr)

## V12: feste Laufzeit und Testlücken (05.12.2026, Zweig `v12-laufzeit-tests`)

- Waldemar: Die vier Jahre sind fest vereinbart. „Feste Laufzeit vier Jahre“ in Karte, FAQ,
  Analyse-Tabelle („ein Standort jeder Größe“), JSON-LD und llms.txt.
- Review V11 geschlossen: AVV-Verbotsmuster mit `AVV` und nachgestellten Verben (M1); Verbot von
  „8.500 €“, „8500“, „w.brauer@“ und „Festpreis/einmalig … 10.000“ in allen Textdateien unter `src/` und `public/` (N1, N2);
  Analyse-Tabelle eindeutig (N3); Laufzeit geklärt (N4). Offen bleibt optional N5 (JSON-LD als Jahrespreis).

### Security-Review V12 (05.12.2026)

Kurz/voll für Preise, Stand 5e01213: FREIGABE, 99/99 Tests. Offen, nicht blockierend (NIEDRIG):
- Verbotsmuster enger als beschrieben: „8.500 Euro“, „Einmalzahlung“, „pauschal“, „jederzeit kündbar“ rutschen durch;
  `8500\b` ohne Wortgrenze vorn (Fehlalarm bei 38500)
- Mindestzahl „> 20 Dateien“ zu grob; besser bestimmte Dateien je Ordner prüfen
- Dateipfade über `new URL` (Namen mit #, ?, %); Endungsliste ohne .svg, .yml, .webmanifest
- `engines.node >= 20.1` in package.json fehlt (recursive readdirSync)
- `PRAESENTATION.md` nennt noch „ca. 8.500 €“ (historisch); README nachgezogen
- JSON-LD-Preis als Jahrespreis (N5, optional)

## V13: Beschriftung Energieflussbild (05.12.2026)

Die Namen schwebten per `translateZ(60px)` vor den Bändern und rutschten im gekippten Bild in die Lücken.
Jetzt in derselben Ebene; Test verbietet translateZ in `.fluss-texte`. Kurz-Review: FREIGABE, 100/100.
Offen (NIEDRIG): Test erkennt translate3d, `translate:`, andere Selektoren und Inline-Styles nicht;
Darstellung in Safari/iOS mit Maus-Tilt vor dem Livegang einmal ansehen (zwei Ebenen bei gleicher Tiefe).

## V14: Logo als SVG (05.12.2026, Zweig `v14-logo-svg`)

Waldemar hat das Logo als Inkscape-SVG geliefert. Fürs Web bereinigt (Editor-Daten, lokaler Pfad,
leere Texte, ungenutzte Verläufe, überflüssige Stilangaben raus; Pfaddaten auf 3 Nachkommastellen;
Pixelvergleich: praktisch identisch) und auf 12 KB verkleinert. Eingebunden in Kopf, Fuß, Rechtsseiten
und 404; JSON-LD behält die webp. Threat Model: einzige untrusted Quelle ist die gelieferte Datei;
Worst Case aktiver Inhalt in der SVG; Gegenmaßnahme: <img>-Einbindung (kein Script), CSP, Test mit
Positivliste der Elemente und Verbot externer Verweise. Kurz-Review: FREIGABE, NIEDRIG-Funde behoben
(Positivliste, alle Logo-Einbindungen geprüft, Datei verkleinert).
Offen: Darstellung in Safari/Firefox und Auslieferung auf ALL-INKL beim Livegang ansehen.

## V15: Umbrüche und Werdegang (05.12.2026, Zweig `v15-umbrueche-werdegang`)

Andreas meldete abgeschnittenen Text in der Pflichttabelle und bat, alles auf Überlauf zu prüfen.
Prüfung aller 11 Seiten in 360/390/768/1024/1280/1440 px (jedes Akkordeon einzeln geöffnet): echte
Funde nur die Pflichttabelle (`nowrap`) und die beiden Vergleichstabellen (Mindestbreite 720 px).
Fix: Umbruch erlaubt, Vergleichstabellen stapeln sich unter 720 px mit `data-label` je Zelle,
Silbentrennung für lange Wörter. Übrig bleiben nur Deko (Hero, Finder-Karte, Verlust-Band) und der
am Handy bewusst verborgene Tabellenkopf. Inhalte nach Waldemar: Werks-Energiemanager bei Benteler,
internationales Produktmanagement für effiziente Antriebstechnik, BOSCH in Großbuchstaben überall,
Zertifikate neueste zuerst, DEN-Weiterbildung ohne „laufend“. Threat Model: keine neuen Eingaben,
`data-label` sind feste Strings im Quelltext; Worst Case falscher Inhalt beim Kunden, Gegenmaßnahme
Tests auf Wortlaut, Reihenfolge und Beschriftung jeder Zelle.
Kurz-Review: FREIGABE. MITTEL-Funde (Test erkannte gelöschte/falsch beschriftete Zellen, min-width und
thead per display:none nicht) sowie NIEDRIG nowrap-Selektor behoben, alle fünf Mutationen jetzt rot.
Offen (NIEDRIG): gestapelte Tabelle verliert in Safari/VoiceOver evtl. die Tabellenrolle; Labels per
::before tragen die Zuordnung, ARIA-Rollen bei Bedarf ergänzen. Vor dem Livegang mit VoiceOver ansehen.

## V16: ohne Dachzeilen (05.12.2026, Zweig `v16-ohne-eyebrows`)

Andreas: kleine Zeilen über Überschriften wirken generiert. Entfernt: Hero-Zeile mit Firmenname,
„Über uns“, „Meine Vision“, „Portfolio · …“ auf drei Themenseiten, „Kurz erklärt“ (bleibt als
aria-label), „Ihr Anlass“/Motto-Kopf der Finder-Karte (Motto steht weiter im Portfolio), „Direkt
erreichen“. Kein `text-transform: uppercase` mehr im CSS; Test verbietet Rückkehr. Threat Model:
keine neuen Eingaben, reine Oberfläche; Worst Case verlorene Zugänglichkeit, Gegenmaßnahme aria-label.
Kurz-Review: FREIGABE. MITTEL (Landmarken-Ziele ungetestet) und NIEDRIG (Versal-Verbot nur global.css,
Sperrliste) behoben; neue Positivregel fand „Fehler 404“ und die Blog-Metazeile, beide angepasst.
Offen (NIEDRIG): Firmenzusatz „Ingenieurbüro für nachhaltige Unternehmenslösungen“ steht nur noch im
Footer, mit Andreas abgestimmt.

## V17: Finder ohne Nummern (05.12.2026, Zweig `v17-finder-ohne-nummern`)

Andreas: auch die Kästchen 1–4 in der Finder-Karte weg. Entfernt, Liste ungeordnet, Raster zweispaltig.
Threat Model: keine Eingaben, reine Oberfläche. Kurz-Review: FREIGABE; NIEDRIG-Testlücken (Link-Ziele,
alle vier Einträge, ul, Raster) behoben.
