# V8: Gestaltung, Auffindbarkeit (SEO/GEO) und Industriestrompreis-Seite

Stand: 04.12.2026 · Branch `v8-design-seo-geo` · Auftrag Andreas: beide Seiten
(Startseite und Industriestrompreis-Landingpage) gestalterisch auf hohes Niveau
bringen, ohne Standard-Baukastenlook, und für Suchmaschinen und KI-Assistenten
auffindbar machen. Aufbau nach Zielgruppe und Kaufpsychologie.

## Ziel und Abnahme

1. Beide Seiten teilen ein Gestaltungssystem („Technische Unterlage“): Typografie
   und Haarlinien statt Kartenraster, Instrumente nur dort, wo gerechnet oder
   geprüft wird, Fachgrafiken aus dem Arbeitsalltag eines Auditors.
2. Die Industriestrompreis-Seite liegt als `/industriestrompreis/` im selben
   Projekt (gemeinsamer Kopf, Fuß, Styles, interne Verlinkung).
3. Jede Seite hat Titel, Beschreibung, Canonical, Open Graph, strukturierte Daten
   als ein `@graph`, dazu `sitemap.xml`, `robots.txt`, `llms.txt`.
4. Sichtbare FAQ und FAQ-Markup sind deckungsgleich.
5. Zahlen und Zusagen bleiben wie freigegeben; Rechtsstand und
   Industriestrompreis-Fakten sind gegen Primärquellen geprüft, Stand genannt.
6. Vorschau bleibt `noindex`, bis Andreas den Livegang freigibt.

## Threat Model

**(a) Angreifer-Szenarien.** Statische Seite ohne Backend, ohne Login, ohne
gespeicherte Daten. Realistisch sind: eingeschleustes Markup über DOM-Senken der
Rechner, Datenabfluss an Dritte über Einbettungen, Irreführung durch falsche
Zahlen (kein Angriff, aber der teuerste Fehler), Missbrauch präparierter Links.

**(b) Untrusted Inputs.**
- Rechner-Eingaben (Regler, Zahlenfelder, Auswahl) auf der Industriestrompreis-Seite
- Suchfeld für den Wirtschaftszweig auf der Industriestrompreis-Seite
- URL (Hash/Query)
- Fremdinhalt im Calendly-iframe
- Redaktionelle Inhalte aus `articles.json` (autorenkontrolliert, Allowlist-Test)

**(c) Worst Case.** Eine falsche Förderhöhe oder ein überholter Rechtsstand wird
vom Kunden als Zusage gelesen (Haftung, § 5 UWG). Zweitens: Der Kalender lädt
ohne Einwilligung und überträgt Besucherdaten in die USA.

**(d) Gegenmaßnahme je Input.**
- Rechner: Werte nur als Zahl lesen, auf Bereich begrenzen, Ausgabe ausschließlich
  über `textContent`. Rechenkern als reine Funktionen in `public/isp-formel.js`
  mit Tests (Normal-, Grenz-, Unsinnswerte).
- Anfrage per E-Mail: kein Versand über eigene Server. Die Seite baut nur einen
  `mailto:`-Link aus Zahlen des Rechners und einem Eintrag der Sektorliste, alles
  über `encodeURIComponent`. Frei getippter Text gelangt nicht hinein.
- Sektorsuche: reine Funktionen in `public/isp-suche.js` mit Tests; Treffer werden
  nur über `textContent` angezeigt.
- URL: wird nicht in den DOM geschrieben.
- Calendly: Zwei-Klick-Einwilligung, iframe entsteht erst nach Klick, kein
  Fremdskript; CSP `frame-src https://calendly.com`, `script-src 'self'`.
- JSON-LD: `<` wird als `<` ausgegeben, damit kein Text den Skriptblock
  schließen kann.
- Zahlen/Recht: Inhaltstests halten Preise, Garantiezeilen und Kernformel fest;
  jede Rechtsaussage trägt Quelle und Stand.

## Arbeitspakete

1. Grundgerüst: `Base.astro`, Kopf, Fuß, Terminblock, `site.ts`, `schema.ts`
2. Auffindbarkeit: `robots.txt`, `sitemap.xml`, `llms.txt`, OG-Bilder, Favicon
3. Startseite: Abschnitte neu gesetzt, Fachgrafiken Lastgang und Stichprobe
4. Industriestrompreis-Seite neu im System, Rechner mit Entlastungskurve
5. Tests, Scanner, Security-Review, Bildschirmfotos an Andreas, danach Deploy

## Stand und offene Punkte

Stand 04.12.2026, Branch `v8-design-seo-geo`.

### Erledigt

- Pakete 1 bis 4 umgesetzt: gemeinsames Grundgerüst, strukturierte Daten als ein
  `@graph` je Seite, `robots.txt`, `sitemap.xml`, `llms.txt`, Vorschaubilder, Icons,
  Startseite, Industriestrompreis-Seite mit Rechner, Wissen und Fachbeiträge im
  selben System. Fachbeitrag zum Industriestrompreis auf Stand 04.12.2026.
- Abhängigkeiten per `npm audit fix` angehoben, 0 Funde.
- `compressHTML: false`, weil Astro sonst Wortabstände an Zeilenumbrüchen verschluckt.
- Security-Review (voll) am 04.12.2026: zuerst BLOCKIERT wegen der Sektorsuche
  (fünfstellige WZ-Codes und Vorsätze wie „C 24.42“ ergaben „Kein Treffer“). Behoben
  und mit Tests belegt, dazu: Zahleneingabe „0.125“ und „44.525“, gleiche Werte in
  Anzeige, E-Mail und Rechnung, Vorschau-Schalter für `llms.txt` und `sitemap.xml`,
  veralteter Zweig im E-Mail-Link, Befundtext der Suche. Nachprüfung am 05.12.2026:
  FREIGABE, keine falsche Positivauskunft in 188.271 geprüften Suchanfragen.
  Danach noch ohne weitere Prüfrunde ergänzt (vom Reviewer so empfohlen): Namen mit
  Zahl („Kaltband 600 mm“) werden wieder gefunden, mehrere Codes in einer Eingabe
  wählen nichts selbstständig aus, zerlegte Umlaute, zusätzliche Tests.

### Variante „Kurzfassung“

Andreas hat am 04.12.2026 eine zweite Fassung mit weniger Text gewünscht. Sie kürzt
beide Seiten um rund ein Viertel des sichtbaren Textes, Zahlen und Zusagen bleiben.
Ob sie die ausführliche Fassung ersetzt, entscheidet Andreas.

Stand 05.12.2026: Die Kurzfassung liegt als Zweig `v8-kurzfassung` (ein Commit auf
`v8-design-seo-geo`, hochgeladen, ohne Pull Request). Sie ändert nur `index.astro`,
`industriestrompreis/index.astro` und `blatt.css`. Tests und Build laufen durch.
Ein Security-Review dieser Fassung steht noch aus und ist Pflicht, bevor sie in den
Pull Request kommt (voller Umfang, weil Texte mit Zahlen und Zusagen berührt sind).
Sichtbare Wörter: Startseite rund 1.975 → 1.490, Industriestrompreis rund 1.960 → 1.530.
Auf der Industriestrompreis-Seite entfallen Absatz und Quellenzeile zum BDEW.
Entscheidung von Andreas am 05.12.2026: „Kurzfassung als V2 nehmen und mergen“.

Unterbrochen am 05.12.2026 (Rechner musste aus). Die Kurzfassung ist als Commit auf
`v8-design-seo-geo` übernommen, aber nur lokal, noch nicht hochgeladen. Der Pull
Request auf GitHub zeigt deshalb noch die ausführliche, freigegebene Fassung.
Nächste Schritte in dieser Reihenfolge:

1. `npm run build`, `npm audit`, gitleaks, Semgrep auf dem lokalen Stand.
2. Security-Review der Kurzfassung mit `security-reviewer`, voller Umfang (Texte mit
   Zahlen und Zusagen). Erst bei FREIGABE weiter.
3. Hochladen, Text des Pull Requests um die Kurzfassung ergänzen.
4. Stand von `main` vor dem Merge taggen (Rückweg), dann Pull Request mergen. Die
   Freigabe von Andreas dafür liegt vor.
5. Vorschau auf GitHub Pages prüfen: Kurzfassung sichtbar, weiterhin `noindex`.

### Offen aus dem Security-Review (nicht blockierend, vor Livegang abarbeiten)

1. CSP und weitere Kopfzeilen wirken nur auf Apache. Für die GitHub-Pages-Vorschau
   fehlt eine zweite Schutzschicht: CSP als `<meta>` in `Base.astro` ergänzen.
2. Allowlist-Test für Artikel-HTML (`tests/articles.test.mjs`) lässt sich mit
   Attributen ohne Leerzeichen, Entities im `href` und einfachen Anführungszeichen
   umgehen. Jedes Tag gegen eine feste Grammatik prüfen, Negativtests ergänzen.
   Voraussetzung für einen Missbrauch ist Schreibzugriff auf `articles.json`.
3. `X-Robots-Tag "noindex, nofollow"` steht fest in `public/.htaccess`. Beim Livegang
   entfernen (steht im README) oder die Datei schalterabhängig erzeugen.
4. Testlücken: DOM-Logik in `public/isp.js` und `public/site.js`, `schema.ts`
   (JSON-LD mit `</script>` im Inhalt), Gleichheit von sichtbaren FAQ und FAQ-Markup.
5. Hinweis zum Prüfungsvermerk: erscheint bei 2026 auch, wenn nur SPK-Mengen
   anrechenbar sind, und nennt im Szenario-Modus die Frist für 2026.
6. Tage-Zähler und abgelaufene Termine entstehen beim Build. Ohne JavaScript oder
   bei altem Build steht eine veraltete Zahl da: regelmäßig neu bauen oder nur per
   Skript setzen.
7. `mailto`-Text nutzt `%0A`; einzelne Mail-Programme erwarten `%0D%0A`.
8. Calendly-Frame ohne `sandbox`, Referrer-Policy enger fassen.
9. Werkzeuge: Actions nur per Tag gepinnt, gitleaks und Semgrep nicht im Workflow,
   kein Pre-Commit-Hook, kein Linter, keine Typprüfung.
10. `LICENSE-Manrope.txt` vermutlich Altlast; Rechenkern ohne eigene Obergrenze.
11. Sektorsuche: Füllwörter und Satzzeichen ergeben „Kein Treffer“, obwohl der Code
    gelistet ist: „WZ-2008 24.42“, „NACE 24.42“, „24.42 - Erzeugung …“ (Kopie aus
    Registerauszug), „24-42“, „5100“. Satzzeichen an Wortgrenzen entfernen, Vorsätze
    erweitern, bei leerer Wortsuche die Treffer des Codes als Liste zeigen.
12. `tests/vorschau.test.mjs` prüft nur den Quelltext. Ein vertauschter Schalter
    fiele nicht auf: Endpunkte so umbauen, dass die Ausgabe testbar ist.
13. Zahlenfeld: „1.250“ wird deutsch als 1.250 GWh gelesen, „2.500“ als 2,5. Nach
    Verlassen des Felds sichtbar; ein Hinweis „Dezimalkomma“ am Feld würde es klären.
14. Leere `sitemap.xml` in der Vorschau ist nach Schema ungültig, folgenlos.

### Vor dem Livegang auf der eigenen Domain (Blocker)

- Rechtstexte freigeben: Impressum und Datenschutzerklärung tragen sichtbare
  Arbeitsnotizen, im Impressum fehlen USt-IdNr. und Kammerangaben. Die Formulierung
  zur Expertenliste prüfen (die Liste führt die dena, nicht das BAFA). Die
  Datenschutzerklärung nennt eine Animationsbibliothek, die es nicht gibt.
- Kontingente der 48-Monate-Begleitung von Waldemar bestätigen lassen. Sie stehen
  auf der Seite, in `llms.txt` und in den strukturierten Daten.
- Rechtsstand der Novelle am Tag der Veröffentlichung prüfen.
- Rollback: letzten funktionierenden Stand vor dem Merge taggen.

### Fragen an Waldemar

Referenzkunden, Logos und Fallbeispiele · Beispiel APESS · Wortlaut „beim BAFA
registrierter Energieauditor“ · Preis des Quickchecks · Dauer und interner Aufwand ·
Branchenmodule · Details der Garantie und ob sie für effiDEcarb gilt · Trefferquote
des Quickchecks · Zertifikat Abwärmeberater · Jurist, Kanzlei oder Wirtschaftsprüfer
als Partner · Honorarlogik und „anrechenbar“ · Herkunft von „5–35 %“ und „< 1 Jahr“ ·
Erfahrung mit Strompreiskompensation und BesAR · stellt BESS den Antrag selbst ·
PDF-Kurzanalyse lieferbar · Marke „effiDEcarb“ · LinkedIn- und Google-Profil für
`sameAs` · endgültige Adresse der Seite.
