# LOB – Padel-Streetwear-Website (Prototyp)

Zwei Seiten, ohne Build-Schritt, reines HTML/CSS/JS:

| Datei | Inhalt |
| --- | --- |
| `index.html` | Shop-Prototyp: Preloader, Court-Hero, Statement, „Ein Tag in LOB“ (Uhr), Konfigurator, Kollektion mit Filtern, Story, Linien, Details, Lookbook, Newsletter, Produktseiten (`#p-…`), Bag, Suche, Menü |
| `drop.html` | Pre-Launch-Seite: Countdown, Court-Rahmen mit Fortschritts-Ball, Warteliste mit Größenwahl, drei Teaser-Teile, FAQ |
| `assets/products.js` | **Alle Produkte, Preise, Farben, Größen, Texte, Lookbook-Bilder** – hier wird gepflegt |
| `assets/lob.js` | Zeichnungen: Wortmarke, technische Flats der Kleidung, Court mit Lob-Flugbahn |
| `assets/base.css`, `assets/shop.css` | Gestaltung (Farben ganz oben in `base.css` unter `:root`) |
| `assets/shop.js` | Shop-Logik und Scroll-Szenen der Startseite |
| `assets/motion.js` | Bewegung: weiches Scrollen, Preloader, Wort-Einblendungen, Wort-für-Wort-Färbung, Sticky-Szenen |
| `assets/vendor/lenis.min.js` | Lenis 1.3.27 (MIT-Lizenz, siehe `LENIS-LICENSE.txt`) für das weiche Scrollen |
| `assets/img/` | Ablage für eure Fotos |

## Gestaltung und Bewegung

Der Look orientiert sich am Stil von vonder.ai (ruhiges Off-White, leichte Serifenschrift, kleine Versal-Labels, Pill-Navigation), mit eigenen Inhalten und eigener Marke. Schriften: Newsreader und Zalando Sans (Google Fonts).

- **Wortmarke:** L und B stehen auf der Grundlinie, das O ist nach oben gesetzt. Die drei Buchstaben bilden ein Dreieck, das O ist der Ball am höchsten Punkt des Lobs. Höhe einstellbar über `RISE` in `assets/lob.js`.
- **Preloader:** L und B steigen auf, das O fällt von oben ein; danach gleitet die Fläche nach oben weg. Klick überspringt.
- **Scroll-Szenen:** Hero-Rahmen öffnet sich zur Vollfläche, die Uhr läuft von 06 bis 24 Uhr mit wechselnden Outfits, Lob-Bahnen zeichnen sich, Detail-Karten laufen seitlich.
- **Barrierearm:** Bei „Bewegung reduzieren“ im Betriebssystem entfallen Preloader, weiches Scrollen und Animationen.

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

1. Foto als JPG oder WebP nach `assets/img/` legen, Format **4:5** (z. B. 1600 × 2000 px).
2. In `assets/products.js` beim Produkt den Pfad eintragen, Reihenfolge Vorderseite, Rückseite, Detail, am Körper:

```js
photos: ['assets/img/court-hoodie-front.jpg', 'assets/img/court-hoodie-back.jpg', '', 'assets/img/court-hoodie-court.jpg']
```

Leere Einträge zeigen weiter den Platzhalter. Lookbook-Fotos kommen in `LOB_LOOKS` unter `src`.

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
