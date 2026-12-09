# LOB – Padel-Streetwear-Website (Prototyp)

Zwei Seiten, ohne Build-Schritt, reines HTML/CSS/JS:

| Datei | Inhalt |
| --- | --- |
| `index.html` | Shop-Prototyp: Startseite, Kollektion mit Filtern (Linie, Farbe, Preis), Produktseiten (`#p-…`), Bag mit Versandschwelle, Suche, Lookbook, Story, Newsletter |
| `drop.html` | Pre-Launch-Seite: Countdown bis zum Drop, Warteliste, drei Teaser-Teile, FAQ |
| `assets/products.js` | **Alle Produkte, Preise, Farben, Größen, Texte, Lookbook-Bilder** – hier wird gepflegt |
| `assets/lob.js` | Zeichnungen: Wortmarke, technische Flats der Kleidung, Court mit Lob-Flugbahn |
| `assets/base.css`, `assets/shop.css` | Gestaltung (Farben ganz oben in `base.css` unter `:root`) |
| `assets/shop.js` | Shop-Logik |
| `assets/img/` | Ablage für eure Fotos |

## Lokal ansehen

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
