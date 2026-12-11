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

(folgt)

## Offen

(folgt)
