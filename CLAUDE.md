# Rollapp (Reparaturbuch Vespa LX 50)

Interaktives Reparaturbuch für die Vespa LX 50, 2-Takt, Vergaser, Baujahr 2005 bis 2009, original.
Installierbare Webapp (PWA), läuft offline. Nur für den privaten Gebrauch des Nutzers, später sollen weitere Modelle dazukommen. Zielgruppe sind Anfänger ohne Vorwissen, die mit dem Handy am Roller stehen.
Antworten an den Nutzer: Deutsch und sehr kurz.

## Stand
Reine statische Seite ohne Build und ohne Abhängigkeiten. `index.html` im Browser öffnen genügt, nur Offline und Installieren brauchen http(s).
Adresse: https://titushrtm.github.io/rollapp/ (GitHub Pages, Branch `main`, Ordner `/`). Darum nur relative Pfade.

**Nach jeder Änderung an der App: `python3 werkzeug/version.py` ausführen.** Es schreibt Dateiliste und Version in `sw.js`. Sonst bekommen installierte Apps die Änderung nie.

- `index.html`: Aufbau, CSS und Logik (ein Skript in einem Block, alles eigene Funktionen)
- `daten.js`: alle Inhalte als globale Konstanten
  - `FEHLER` Fehlerbilder, `BAUM` Fragenbaum, `CHECK` + `diagnose()` Rundum-Check
  - `WERTE` + `bewerte()` Messwerte, `MESS` Multimeter, `ERK` Systemerklärungen
  - `LEX`, `VOR`, `WERK`, `WART`, `LADEN` Begriffe, Vorbereitung, Werkzeug, Wartung, Laden
- `fonts/`: Jost lokal eingebunden (SIL Open Font License)
- `manifest.webmanifest`, `icons/`: Name und eigenes Icon. PNGs sind aus `icons/icon.svg` erzeugt. Kein Vespa-Logo verwenden.
- `sw.js`: speichert alle Dateien. Eine neue Version wartet, bis der Nutzer „Jetzt laden“ tippt. Nie automatisch neu laden.
- `js/pwa.js`: Anleitung zum Installieren, Offline-Status, Hinweis auf neue Version
- `werkzeug/version.py`: siehe oben
- `tests/`: Prüfungen mit Playwright

Wichtige Stellen in `index.html`:
- `P` Bauteile, `NET` Kabelbeschreibungen, `B` Zeichnung je System, `F` Defekte
- `live()` berechnet aus Schaltern und Defekt, welches Kabel Strom führt. `volt()` liefert die Messgerät-Anzeige.
- `S` ist der gesamte Zustand. `route()` steuert die Ansichten über den Hash (`#start`, `#fehler`, `#check`, `#plan`, `#wissen`, `#werte`, `#f-<id>`).
- Speicherung in localStorage: `vespa-lx50-done`, `vespa-lx50-chk`, `vespa-lx50-mv`. Schlüssel und IDs beibehalten oder umwandeln.

## Fachliche Regeln, nicht versehentlich ändern
- Kabelwege und Farben stammen aus dem Piaggio-Schaltplan „Vespa LX 50 2T“. Messwerte größtenteils aus dem Werkstatthandbuch.
- Die Versorgung für Bremslicht, Startknopf, Blinker und Vergaserheizung läuft durch den Stecker am Ölstandgeber.
- Fahrlicht ist Wechselstrom vom Regler, ohne Sicherung, nur bei laufendem Motor. Die Zündung braucht keine Batterie.
- Zum Abstellen legt das Zündschloss Grün an Masse.
- E-Choke (etwa 35 Ω) stammt aus allgemeinen Piaggio-Notizen, nicht aus dem LX-50-Handbuch.
- Ladespule: Handbuch misst Gelb gegen Schwarz, Techniknotizen Gelb gegen Blau. Beide nennen.
- Schwierigkeit „Selbst, Geübt, Werkstatt“ und viele Ursachen sind Einschätzungen. An einem echten Roller wurde nichts getestet.
- Technische Werte nie aus dem Gedächtnis ergänzen, immer mit Quelle.
- Sicherheitshinweise (Hochspannung, Benzin, Bremsen, Sicherung höchstens 7,5 A) nie streichen oder abschwächen.

Quellen:
- Schaltplan: https://manuals.plus/m/b294cc6e6873f2593a7017126904295139c6313f2364e1ce51fe0f4127f9c30a
- Werkstatthandbuch: https://www.vespaonline.de/wsc/attachment/86395-piaggio-lx50-1343404-de-pdf/
- Techniknotizen: https://www.49ccscoot.com/manuals/Piaggio_Tech_Manual.pdf

## Gestaltung
Hellblau, Dunkelblau, ein Rot als Akzent. Hell- und Dunkelmodus. Muss ab 320 px Breite funktionieren, Tippflächen mindestens 44 px. Text kurz, einfache Wörter, keine Fachbegriffe ohne Erklärung.

## Tests
```
pip install playwright && playwright install chromium
python3 tests/test_seite.py      # Listen leer, "Haken True", keine Fehlermeldungen
python3 tests/test_diagnose.py   # "Abweichungen 0"
python3 tests/test_pwa.py        # "Fehlgeschlagen 0": Installierbar, offline, Update
```
`BREITE ... plan` ist harmlos, das ist die seitlich scrollbare Schalterleiste.
Ein anderer Browser geht mit der Umgebungsvariable `CHROME=/pfad/zu/chrome`.

## Nicht getestet
Echtes Safari, iPhone, iPad und Android-Geräte. Geprüft wurde nur in Chromium.

## Ideen
1. Weitere Modelle mit eigenem Schaltplan und eigenen Quellen.
2. Fotos zu Reparaturen.
3. Vor einer Weitergabe an andere klären: Impressum, Datenschutz, Haftungshinweis.
