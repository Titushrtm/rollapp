# Rollapp (Reparaturbuch Vespa LX 50)

Interaktives Reparaturbuch für die Vespa LX 50, 2-Takt, Vergaser, Baujahr 2005 bis 2009, original.
Installierbare Webapp (PWA), läuft offline. Nur für den privaten Gebrauch des Nutzers, später sollen weitere Modelle dazukommen. Zielgruppe sind Anfänger ohne Vorwissen, die mit dem Handy am Roller stehen.
Antworten an den Nutzer: Deutsch und sehr kurz.

## Stand
Reine statische Seite ohne Build und ohne Abhängigkeiten. `index.html` im Browser öffnen genügt, nur Offline und Installieren brauchen http(s).
Adresse: https://titushrtm.github.io/rollapp/ (GitHub Pages, Branch `main`, Ordner `/`). Darum nur relative Pfade.

**Nach jeder Änderung an der App: `python3 werkzeug/version.py` ausführen.** Es schreibt Dateiliste und Version in `sw.js`. Sonst bekommen installierte Apps die Änderung nie.

**Versionsnummer (Wunsch des Nutzers): Jede große Änderung bekommt eine neue Nummer.** Vorher in `js/version.js` oben eintragen: große Änderung nächste ganze Zahl (4, 5, 6), kleine Änderung Stelle dahinter (4.1). Dazu Datum und kurz in einfachen Worten, was neu ist. Die Nummer auch in den Titel des Pull Requests schreiben.

Aufteilung: Alles zu einem Rollermodell liegt in `modelle/<modell>/`, die App selbst in `js/`. Normale Skripte mit gemeinsamen globalen Namen, keine Module, damit die Seite auch per Doppelklick läuft. Die Reihenfolge steht unten in `index.html`.

- `index.html`: nur der Aufbau. Einige Texte (Überschriften, Regler, Quellen) sind dort noch auf die LX 50 bezogen.
- `css/app.css`: gesamte Gestaltung
- `modelle/vespa-lx50/`
  - `inhalte.js`: `MODELL` (Kennung und Name), `FEHLER` Fehlerbilder, `BAUM` Fragenbaum, `MESS` Multimeter, `ERK` Systemerklärungen, `LEX`, `VOR`, `WERK`, `WART`, `WARTPLAN` (WART zum Rechnen, beide müssen zusammenpassen), `LADEN`, `PINS`, `MECH`
  - `diagnose.js`: `CHECK` + `diagnose()` Rundum-Check, `WERTE` + `bewerte()` Messwerte
  - `schaltplan.js`: `C` Farben, `P` Bauteile, `NET` Kabelbeschreibungen, `B` Zeichnung je System, `F` Defekte, `WEGE` Kabel im Rollerbild, `live()`, `volt()`
  - `mehr.js`: `TEIL` eigene Namen für Stellen im Plan (z. B. Ladespule statt Stator), `MEHR` ausführliche Erklärungen für „Mehr dazu“. Jedes Teil und jedes Kabel braucht einen Eintrag. Zahlen nur, wenn sie schon in den anderen Dateien stehen.
- `js/kern.js`: `S` (gesamter Zustand), Laden und Speichern
- `js/schaltplan.js`: Zeichenhilfen, `plan()`, `bike()`, Info zu Kabeln und Teilen
- `js/fehlersuche.js`: Fragen und Fehlerbilder
- `js/pruefen.js`: Rundum-Check, Bericht, Messwerte
- `js/wissen.js`: Multimeter, Begriffe, Spritweg, Motor-Animation
- `js/wartung.js`: Kilometerstand, `faelligkeit()` rechnet aus `WARTPLAN` und dem Verlauf, was fällig ist
- `js/verlauf.js`: Einträge anlegen, ändern, löschen
- `js/sicherung.js`: Datei speichern, prüfen und einlesen
- `js/ansichten.js`: `route()`, alle Klicks, `boot()`
- `fonts/`: Jost lokal eingebunden (SIL Open Font License)
- `manifest.webmanifest`, `icons/`: Name und eigenes Icon. PNGs sind aus `icons/icon.svg` erzeugt. Kein Vespa-Logo verwenden.
- `sw.js`: speichert alle Dateien. Eine neue Version wartet, bis `js/pwa.js` sie übernimmt.
- `js/pwa.js`: Anleitung zum Installieren, Offline-Status, automatisches Update (Wunsch des Nutzers). Neu geladen wird nur direkt nach dem Öffnen oder im Hintergrund, nie bei offener Eingabe. Kommt ein neues Formular dazu, `eingabeOffen()` ergänzen.
- `js/version.js`: `VERSIONEN` mit Nummer, Datum und Neuigkeiten
- `werkzeug/version.py`: siehe oben
- `tests/`: Prüfungen mit Playwright

Wichtig zu wissen:
- `live()` berechnet aus Schaltern und Defekt, welches Kabel Strom führt. `volt()` liefert die Messgerät-Anzeige.
- `route()` steuert die Ansichten über den Hash (`#start`, `#fehler`, `#check`, `#plan`, `#wissen`, `#werte`, `#heft`, `#f-<id>`).
- Speicherung in localStorage: `vespa-lx50-done`, `vespa-lx50-chk`, `vespa-lx50-mv`, `vespa-lx50-heft`, `vespa-lx50-km`. Dazu `rollapp-version` (zuletzt gesehene Version). Schlüssel und IDs beibehalten oder umwandeln.
  - `done` hängt an der Nummer des Schritts, `mv` an der Nummer in `WERTE`. Darum nichts umsortieren oder dazwischen einfügen, nur anhängen.
  - `heft`: Liste von `{id, datum: 'JJJJ-MM-TT', km: Zahl oder null, notiz, wart: [Kennungen aus WARTPLAN]}`. `km`: `{km, datum}`.
  - Sicherungsdatei: `{app, format, modell, erstellt, daten}`. Ändert sich der Aufbau, `FORMAT` erhöhen und alte Dateien weiter lesen.
- Wartung zählt ab dem letzten Eintrag. Ohne Eintrag heißt es „Unbekannt“, es wird nie geraten. „Bald“ (500 km, 60 Tage) ist eine Festlegung der App.
- Antriebsriemen und Sekundärluftkasten: Der Plan nennt nur 15.000, 30.000 und 45.000 km. Danach rechnet die App mit demselben Abstand weiter und sagt das dazu. Das ist eine Annahme, keine Angabe von Piaggio.
- Notizen sind Eingaben des Nutzers: immer mit `esc()` ausgeben.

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
python3 tests/test_mehr.py       # "Fehlgeschlagen 0": Erklärungen zu Teilen und Kabeln
python3 tests/test_heft.py       # "Fehlgeschlagen 0": Wartung, Verlauf, Sicherung
python3 tests/test_pwa.py        # "Fehlgeschlagen 0": Installierbar, offline, Update
```
`BREITE ... plan` ist harmlos, das ist die seitlich scrollbare Schalterleiste.
Ein anderer Browser geht mit der Umgebungsvariable `CHROME=/pfad/zu/chrome`.

## Nicht getestet
Echtes Safari, iPhone, iPad und Android-Geräte. Geprüft wurde nur in Chromium.

## Ideen
1. Weitere Modelle: neuer Ordner in `modelle/` mit eigenen Quellen und eigener `MODELL.id` (trennt den Speicher), dazu eine Auswahl. Das Rollerbild in `bike()` und die LX-50-Texte in `index.html` müssen dann auch ins Modell.
2. Fotos zu Reparaturen.
3. Vor einer Weitergabe an andere klären: Impressum, Datenschutz, Haftungshinweis.
