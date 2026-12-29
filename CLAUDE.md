# Vespa LX 50 Reparaturbuch

Interaktives Reparaturbuch für die Vespa LX 50, 2-Takt, Vergaser, Baujahr 2005 bis 2009, original.
Ziel: Daraus eine richtige Webapp bauen. Zielgruppe sind Anfänger ohne Vorwissen, die mit dem Handy am Roller stehen.
Antworten an den Nutzer: Deutsch und sehr kurz.

## Stand
Reine statische Seite ohne Build und ohne Abhängigkeiten. `index.html` im Browser öffnen genügt.

- `index.html`: Aufbau, CSS und Logik (ein Skript in einem Block, alles eigene Funktionen)
- `daten.js`: alle Inhalte als globale Konstanten
  - `FEHLER` Fehlerbilder, `BAUM` Fragenbaum, `CHECK` + `diagnose()` Rundum-Check
  - `WERTE` + `bewerte()` Messwerte, `MESS` Multimeter, `ERK` Systemerklärungen
  - `LEX`, `VOR`, `WERK`, `WART`, `LADEN` Begriffe, Vorbereitung, Werkzeug, Wartung, Laden
- `fonts/`: Jost lokal eingebunden (SIL Open Font License)
- `tests/`: Prüfungen mit Playwright

Wichtige Stellen in `index.html`:
- `P` Bauteile, `NET` Kabelbeschreibungen, `B` Zeichnung je System, `F` Defekte
- `live()` berechnet aus Schaltern und Defekt, welches Kabel Strom führt. `volt()` liefert die Messgerät-Anzeige.
- `S` ist der gesamte Zustand. `route()` steuert die Ansichten über den Hash (`#start`, `#fehler`, `#check`, `#plan`, `#wissen`, `#werte`, `#f-<id>`).
- Speicherung in localStorage: `vespa-lx50-done`, `vespa-lx50-chk`, `vespa-lx50-mv`. Schlüssel und IDs beibehalten oder umwandeln.
- `window.claude?.hot` stammt aus der Artefakt-Umgebung und kann entfernt werden, `boot()` muss dann direkt aufgerufen werden.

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
```
`BREITE ... plan` ist harmlos, das ist die seitlich scrollbare Schalterleiste.
Ein anderer Browser geht mit der Umgebungsvariable `CHROME=/pfad/zu/chrome`.

## Ideen für die Webapp
1. Installierbar und offline nutzbar (Manifest, Service Worker, Icon). In der Garage gibt es oft kein Netz.
2. Code aufteilen (Schaltplan, Diagnose, Inhalte), Inhalte als JSON oder TypeScript mit Prüfung.
3. Mehrere Roller, Notizen und Fotos, Reparaturverlauf, Wartung nach Kilometerstand.
4. Vor einer Veröffentlichung klären: Impressum und Datenschutz, eigener Name und eigenes Logo (Vespa ist eine Marke), Haftungshinweis.
