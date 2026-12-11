# LOB – Padel-Streetwear-Website (Prototyp)

Zwei Seiten, ohne Build-Schritt, reines HTML/CSS/JS:

| Datei | Inhalt |
| --- | --- |
| `index.html` | Shop-Prototyp: Hero mit Court-Luftbild, Kapitel-Slider, Auswahl-Liste, Kollektion mit Filtern, Court-Statement, Drop-Termin, Signature-Karte „Bandeja Shirt“ mit Hotspots, Archiv, Lookbook, Produktseiten (`#p-…`), Bag, Suche, Menü, Newsletter |
| `drop.html` | Pre-Launch-Seite: Countdown, Court-Karte mit Fortschritts-Ball, Warteliste mit Größenwahl, Teaser, Fakten, FAQ |
| `assets/products.js` | **Alle Produkte, Preise, Farben, Größen, Texte, Lookbook-Bilder** – hier wird gepflegt |
| `assets/lob.js` | Zeichnungen: Wortmarke, technische Flats der Kleidung (inkl. Jersey), Court mit Lob-Flugbahn |
| `assets/base.css` | Farben, Schriften, Abstände (alles ganz oben unter `:root`), Header, Splash, Menü, Footer |
| `assets/shop.css` | Sektionen der Startseite und Produktseite |
| `assets/shop.js` | Shop-Logik, Slider, Hotspots, Drag-Leisten |
| `assets/motion.js` | Bewegung: weiches Scrollen, Splash-Balken, Zeilen-Einblendungen, Hintergrund-Wechsel, Header-Logo, Parallax |
| `assets/vendor/lenis.min.js` | Lenis 1.3.27 (MIT-Lizenz, siehe `LENIS-LICENSE.txt`) für das weiche Scrollen |
| `assets/img/` | Ablage für eure Fotos |

## Gestaltung und Bewegung

Aufbau, Typografie und Animationen orientieren sich an carlossainz.es: breite, schwere Versal-Headlines, kursive Serif-Akzente, Mono-Labels mit Quadrat, durchgehende Farbflächen pro Sektion. Inhalte, Bilder und Marke sind komplett eigene (LOB), es wird nichts von der Vorlage übernommen.

- **Farben:** Creme `#fdf8f2`, Schwarz `#111111`, Pfirsich `#e3d6c9`, Akzent Court-Blau `#1b3fa6`, Ball-Gelb `#d9f43c`. Der Akzent steckt in einer einzigen Variable `--accent` in `assets/base.css`; für Rot z. B. `#e8092b` eintragen.
- **Schriften:** Archivo (breit, 900), Instrument Serif (kursiv) und DM Mono, alle frei über Google Fonts. Sie ersetzen die kommerziellen Schriften der Vorlage.
- **Wortmarke:** L und B auf der Grundlinie, das O nach oben gesetzt: ein Dreieck, das O ist der Ball am höchsten Punkt des Lobs. Höhe über `RISE` in `assets/lob.js`.
- **Splash:** Zwei Reihen schräger Balken klappen beim Laden weg und beim Seitenwechsel wieder zu.
- **Header:** Das Logo steht über die ganze Breite im Hero und schrumpft beim Scrollen in die Leiste, die Navigation rückt nach.
- **Zeilen-Einblendung:** Headlines steigen Zeile für Zeile aus einer Maske auf; der Seitenhintergrund wechselt weich pro Sektion.
- **Kapitel-Slider:** Am Desktop folgt ein „Nächste Folie“-Cursor der Maus, sonst runde Pfeile; Fortschrittsbalken, Tastatur und Wischen.
- **Signature „Bandeja Shirt“:** Vorder- und Rückseite mit sechs Hotspots (Plus dreht sich, Text klappt auf).
- **Drag-Leisten:** Lookbook, Produktgalerie und „Passt dazu“ lassen sich mit der Maus ziehen („Ziehen“-Cursor).
- **Barrierearm:** Bei „Bewegung reduzieren“ im Betriebssystem entfallen Splash, weiches Scrollen und Animationen.

## Ansehen

**Am einfachsten:** `dist/lob-shop.html` herunterladen und per Doppelklick im Browser öffnen. Die Datei enthält alles, nur die Schriften kommen aus dem Internet. Die Pre-Launch-Seite ist `dist/lob-drop.html` (beide verlinken aufeinander, also beide in denselben Ordner legen).

Nach Änderungen an den Seiten die Einzeldateien neu erzeugen:

```bash
python3 build-single.py
```

Zum Entwickeln mit lokalem Server:

```bash
cd lob-website && python3 -m http.server 8000
```

Dann <http://localhost:8000> öffnen (Pre-Launch: <http://localhost:8000/drop.html>).

## Eigene Fotos einsetzen

Jede Bildfläche zeigt eine technische Zeichnung und darunter, welches Foto dort hingehört – das ist gleichzeitig eure Shot-Liste fürs Shooting.

1. Foto als JPG oder WebP nach `assets/img/` legen, Format **3:4** (z. B. 1500 × 2000 px).
2. In `assets/products.js` beim Produkt den Pfad eintragen, Reihenfolge Vorderseite, Rückseite, Detail, am Körper:

```js
photos: ['assets/img/court-hoodie-front.jpg', 'assets/img/court-hoodie-back.jpg', '', 'assets/img/court-hoodie-court.jpg']
```

Leere Einträge zeigen weiter den Platzhalter. Lookbook-Fotos kommen in `LOB_LOOKS` unter `src`.

- **Nur eine Farbe fotografiert?** Mit `photoColor: 'weiss'` erscheinen die Fotos nur bei dieser Farbe, bei den anderen bleibt die Zeichnung.
- **Freigestellte Bilder für die Signature-Karte:** `cut: ['assets/img/…-front-cut.png', 'assets/img/…-back-cut.png']` (PNG mit transparentem Hintergrund, 3:4). Die Hotspot-Positionen für die Fotos stehen in `assets/shop.js` bei `PINS` in Spalte 6 und 7 (x und y in Prozent).
- `python3 build-single.py` bettet die Fotos aus `assets/img/` in die Einzeldateien ein.

## Wichtige Stellen zum Anpassen

- **Launch-Termin:** `drop.html`, Zeile mit `const OPEN = … , DROP = …` (aktuell Fr, 15.01.2027, 18 Uhr MEZ) plus die Texte im HTML.
- **Versand:** `assets/shop.js`, `FREE = 120` (Grenze für kostenlosen Versand) und `SHIP = 4.9`.
- **Kontakt-E-Mail:** `hallo@lob.example` ist ein Platzhalter (in `shop.js` und `drop.html`).

## Vor dem echten Launch

- **Checkout:** Der Button „Zur Kasse“ ist ein Platzhalter. Empfehlung: Shopify (Buy Button / Storefront API) oder Shopify-Theme mit diesem Design.
- **Newsletter/Warteliste:** Formulare speichern noch nichts. Anbinden z. B. an Klaviyo, Brevo oder Mailchimp, mit Double-Opt-in.
- **Rechtstexte:** Impressum (§ 5 DDG), Datenschutzerklärung, AGB, Widerrufsbelehrung, Cookie-Einwilligung bei Tracking.
- **Markenname:** „LOB“ vor dem Launch beim DPMA/EUIPO auf Verwechslungsgefahr prüfen lassen.

Alle Produkte, Preise, Materialangaben und Texte sind Beispielinhalte.
