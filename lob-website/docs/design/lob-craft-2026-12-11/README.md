# LOB, Craft-Durchgang 11.12.2026

Designlog für den Neuaufbau mit den Charles-Skills (unreasonable-craft, unslop, polish, ux-animation, design-principles, color-analysis, hero-effects, liquid-glass, app-audit). Nach einer Unterbrechung zuerst diese Datei lesen.

## Richtung

Vier Richtungen nebeneinander gerendert: `directions.html` / `directions.png`.

| | Richtung | Urteil |
|---|---|---|
| A | Court Club: Sainz-System geschärft, Riesenlogo, echtes Produkt statt Platzhalter | Basis. Der Nutzer will ausdrücklich carlossainz.es mit denselben Animationen. |
| B | Flutlicht: Nachtmatch, Scheinwerfer, Reflexdruck | Stärkste Stimmung, aber dunkel zuerst, Gelb auf Schwarz ist eine KI-Standardpalette. Nur das weiche Licht von oben wird übernommen. |
| C | Matchprotokoll: Anzeigetafel, Raster, Serif | Eigenständig, verlässt aber das gewünschte System und kippt Richtung Dashboard. Verworfen. |
| D | Die Flugbahn (Risiko): Das O ist der Ball | Die einzige Idee, die nur LOB haben kann. Wird zum Signature-Moment, aber nur an drei Stellen. |

**Gewählt: A + D.** Das System bleibt das der Vorgabe. Die eigene Idee ist das erhöhte O der Wortmarke als Ball am Scheitel des Lobs. Es tritt genau dreimal auf:

1. **Hero**: Eine gestrichelte Lob-Bahn steigt hinter dem Shirt auf und hat ihren Scheitel genau im O des großen Logos.
2. **In die Bag**: Das Teil fliegt auf einer Lob-Bahn (Bogen nach oben, Disney: Arcs, Slow in/Slow out) zum Bag-Knopf, die Zahl rollt weiter, der Knopf federt kurz (Follow-through).
3. **Drop-Seite**: Im Hero fällt die Bahn vom O auf den Wartelisten-Knopf. Sie zeichnet sich mit Fallbeschleunigung (Keyframes nach Bogenlänge), und der Knopf staucht sich bei der Landung (Squash and Stretch). Darunter zeigt der Ball auf der Court-Seitenansicht, wie weit der Weg bis zum Drop ist.

Überall sonst bleibt die Bewegung die der Vorgabe: Lamellen-Intro, Logo schrumpft in die Leiste, Zeilen steigen aus der Maske, Hintergrund wechselt pro Abschnitt.

## System

### Farbe

| Token | Wert | Rolle |
|---|---|---|
| `--cream` | `#fdf8f2` | Papier, helle Flächen |
| `--black` | `#111111` | Text, dunkle Flächen |
| `--peach` | `#e3d6c9` | Produktfoto-Hintergrund, Lookbook |
| `--accent` | `#1b3fa6` | Court-Blau, die eine laute Farbe |
| `--yellow` | `#d9f43c` | Ball-Gelb, nur für den Ball und ein Wort pro Abschnitt |
| `--grey` | `#e6e6e6` | Trennlinien auf Creme |
| `.mute` | `currentColor` zu 64 % | Zweitrangiger Text, auf Creme und Schwarz über 4,5 : 1 |

### Schrift

Archivo 900 bei 112 % Breite, versal, für Titel. Instrument Serif versal als Gegenstimme. DM Mono 500 versal für Labels, Preise, Navigation. Alle drei selbst gehostet (DSGVO, keine Anfrage an Google).

### Bewegung

| Token | Wert | Wofür |
|---|---|---|
| `--out` | `cubic-bezier(.22,1,.36,1)` | Eintritte, Zeilen, Drawer |
| `--io` | `cubic-bezier(.4,0,.2,1)` | Blenden, Farbwechsel |
| `--press` | `150ms` | Druck: `scale(.97)` |
| `--hover` | `200ms` | Hover-Farben, nur mit Maus |
| `--ui` | `300ms` | Popover, Menüs |

Hover nur in `@media (hover:hover) and (pointer:fine)`. Kein `transition: all`. Reduzierte Bewegung: Blenden bleiben, Bewegung fällt weg.

## Kritik

Eine Runde, frischer Kritiker ohne Anteil an der Arbeit, gewertet nach Awwwards (Design 40 %, Usability 30 %, Kreativität 20 %, Inhalt 10 %).

| | Design | Usability | Kreativität | Inhalt | gewichtet |
|---|---|---|---|---|---|
| Runde 1 | 6 | 6 | 6,5 | 6 | 6,1 |

Was danach behoben und nachgemessen wurde:

- Hintergrund und Text an Abschnittsgrenzen: Die Textfarbe folgt jetzt dem Ton des Hintergrunds (`html[data-tone]`), die Leiste nimmt ihn mit. Kein heller Text mehr auf Creme.
- Logo über „15. Januar“ auf der Drop-Seite: Das Logo schrumpft, bevor es den Text erreicht (`LOBM.header`, Schutzabstand zur Zeile darunter).
- Jede Bahn landet: Im Shop startet sie am Label „Drop 01“, hat den Scheitel im O und landet auf der Kaufen-Karte, die beim Aufprall federt. Auf der Drop-Seite fällt der Ball auf den Wartelisten-Knopf, wo der rechts steht, sonst auf das Quadrat vor „Drop 01“, das gelb wird. Beide Bahnen kommen aus `LOB.lobArc`: x gleichmäßig, y quadratisch, die Linie wird zum Scheitel langsamer und im Fall schneller.
- Kaufen: Die Bag geht nicht mehr von selbst auf. Der Knopf sagt „In der Bag · Ansehen“ und führt hin. Der Größenhinweis steht im Label direkt vor den Größen. Handy und Tablet haben eine mitlaufende Kaufleiste, die vor Newsletter und Footer zurücktritt.
- Suche nach Farben: „blau“ zeigt die blauen Varianten, „hoodie blau“ findet den Hoodie, der Treffer öffnet die Produktseite in dieser Farbe.
- Formulare prüfen beide Felder auf einmal und markieren sie. Wer auf der Warteliste steht, sieht es schon am Hero-Knopf.
- Hotspots massiv Schwarz statt 25 % Schwarz auf Blau, Tooltip mit dem Radius der Kaufleiste.
- Slider-Cursor zieht sich über dem Text auf den Pfeil zusammen.
- Keine Browser-Fettung 700 mehr (zwei Überschriften fielen darauf zurück), Gewichte nur 400, 500 Mono, 900.
- Logo in Menü und Suche so groß und so hoch wie das kleine Logo in der Leiste.
- Platzhalter „Foto folgt“ und die Prototyp-Zeile über dem Raster entfernt. Zeichnungen ohne Schatten, Render und Zeichnung nie im selben Bild.
- Ball-Karte auf dem Handy: Das Ziel-Label steht unter der Grundlinie, die Bahn kreuzt es nicht mehr.
- Newsletter-Block kürzer (40 vw statt 52 vw).

Nicht geändert, mit Grund:

- Großbuchstaben für längere Aussagen: gehören zur Vorlage carlossainz.es, die der Nutzer genau so wollte.
- Prototyp-Hinweis im Erfolgszustand der Warteliste: bleibt, weil die Adresse wirklich nicht gespeichert wird.

## Offen

- Fotos und Renders: Nur das Bandeja Shirt ist gerendert. Die anderen elf Teile zeigt der Shop als Zeichnungen, bis der Render-Chat sie liefert. Keine Menschen, kein Lookbook mit Personen.
- Der Hero-Render zeigt leichtes Banding im Verlauf. Braucht einen neuen Render mit mehr Samples oder Rauschen, nicht CSS.
- Shop gegen Drop: Der Shop tut so, als wäre er offen, die Drop-Seite sagt Januar. Entscheidung des Nutzers: Vorschau-Modus im Shop oder beide Seiten getrennt lassen.
- Drei Anmeldungen (Newsletter im Shop, Warteliste, Footer-Link): zusammenlegen, sobald es ein echtes Backend gibt.
- Testquirk: Der Check „m bg tone accent“ in t4 schlägt auf dem Handy fehl, obwohl der Ton nachgemessen stimmt (eigener Test `tone.js`).
- Wow-Momente: die Ball-Karte der Drop-Seite (Countdown als Flugbahn) und jetzt die landenden Bahnen. Für Site of the Day fehlt noch echtes Bildmaterial mit Menschen.
