# Rollapp (Reparaturbuch für Fahrzeuge)

Interaktives Reparaturbuch mit Garage für mehrere Fahrzeuge. Zwei Reparaturbücher: Vespa LX 50 (2-Takt, Vergaser, 2005 bis 2009, original) und Vespa Primavera 50 (4-Takt, 3 Ventile, i-get, Euro 5, Modell 2022).
Installierbare Webapp (PWA), läuft offline. Nur für den privaten Gebrauch des Nutzers. Zielgruppe sind Anfänger ohne Vorwissen, die mit dem Handy am Fahrzeug stehen.
Antworten an den Nutzer: Deutsch und sehr kurz.

**Neues Fahrzeug einbauen: `modelle/ANLEITUNG.md` lesen und Schritt für Schritt folgen.**

## Stand
Reine statische Seite ohne Build und ohne Abhängigkeiten. `index.html` im Browser öffnen genügt, nur Offline und Installieren brauchen http(s).
Adresse: https://titushrtm.github.io/rollapp/ (GitHub Pages, Branch `main`, Ordner `/`). Darum nur relative Pfade.

**Nach jeder Änderung an der App: `python3 werkzeug/version.py` ausführen.** Es schreibt Dateiliste und Version in `sw.js` und die Version in `index.html`. Sonst bekommen installierte Apps die Änderung nie.

**Versionsnummer (Wunsch des Nutzers): Jede große Änderung bekommt eine neue Nummer.** Vorher in `js/version.js` oben eintragen: große Änderung nächste ganze Zahl (4, 5, 6), kleine Änderung Stelle dahinter (4.1). Dazu Datum und kurz in einfachen Worten, was neu ist. Die Nummer auch in den Titel des Pull Requests schreiben.

**Mergen (Wunsch des Nutzers vom 29.12.2026): Claude merged eigene Pull Requests selbst nach `main`**, mit Merge-Commit, sobald alle Tests sauber sind. Danach prüfen, ob die Seite die neue Version ausliefert. Vorher fragen, wenn gespeicherte Daten oder Sicherheitshinweise betroffen sind. Pull Requests von anderen nie selbst mergen.

Aufteilung: Alles zu einem Fahrzeug liegt in `modelle/<id>/`, die App selbst in `js/`. In `js/` und `index.html` steht nichts, was nur für ein Modell gilt. Normale Skripte mit gemeinsamen globalen Namen, keine Module, damit die Seite auch per Doppelklick läuft.

Ablauf: `modelle/liste.js` und `js/start.js` laufen zuerst. `start.js` bestimmt das gewählte Fahrzeug (`FZ`), lädt dessen Dateien und danach die App (Reihenfolge steht dort). Jede Modelldatei trägt ihre Teile in `BUCH` ein, `js/buch.js` macht daraus die globalen Namen mit leeren Vorgaben. Es ist immer nur ein Reparaturbuch geladen, beim Wechsel lädt die Seite neu.

- `index.html`: nur der Aufbau. `data-v` = Ansicht, `data-b` = Bereich aus `BEREICHE`, `data-text` = Text aus `TEXTE`, `data-wort` = Wort je Fahrzeugart
- `css/app.css`: gesamte Gestaltung
- `modelle/liste.js`: `MODELLE`, alle Reparaturbücher. `modelle/_vorlage/`: erfundenes Beispiel zum Kopieren, dient auch als Testfahrzeug. `modelle/gemeinsam/`: Teile für mehrere Modelle (Motor-Animation)
- `modelle/vespa-lx50/`
  - `inhalte.js`: `FEHLER` Fehlerbilder, `BAUM` Fragenbaum, `MESS` Multimeter, `ERK` Systemerklärungen, `LEX`, `VOR`, `WERK`, `WART`, `WARTPLAN` (WART zum Rechnen, beide müssen zusammenpassen), `LADEN`, `PINS`, `MECH`, `TEXTE` (Sicherheit, Grundregel, Quellen)
  - `diagnose.js`: `CHECK` + `diagnose()` Rundum-Check, `WERTE` Messwerte
  - `schaltplan.js`: `C` Farben, `P` Bauteile, `NET` Kabelbeschreibungen, `B` Zeichnung je System, `F` Defekte, `SCHALTER` über dem Plan, `live()`, `volt()`
  - `bild.js`: `BILD` Rollerbild, `WEGE` Kabel darin
  - `mehr.js`: `TEIL` eigene Namen für Stellen im Plan (z. B. Ladespule statt Stator), `MEHR` ausführliche Erklärungen für „Mehr dazu“. Jedes Teil und jedes Kabel braucht einen Eintrag. Zahlen nur, wenn sie schon in den anderen Dateien stehen.
- `modelle/vespa-primavera50-4t/`: dieselben Dateien wie bei der LX 50. Jede Sicherung ist in dem Teilplan gezeichnet, den sie versorgt, Sicherung 6 darum dreimal
- `js/start.js`: `GARAGE`, `FZ`, `MODELL`, lädt alles Weitere
- `js/buch.js`: Teile des Reparaturbuchs mit Vorgaben, `BEREICHE` und `hat()`
- `js/kern.js`: `S` (gesamter Zustand), Laden und Speichern
- `js/garage.js`: Fahrzeuge anlegen, ändern, löschen, wechseln
- `js/schaltplan.js`: Zeichenhilfen, `plan()`, `bike()`, Info zu Kabeln und Teilen
- `js/fehlersuche.js`: Fragen und Fehlerbilder
- `js/pruefen.js`: Rundum-Check, Bericht, Messwerte, `bewerte()`
- `js/wissen.js`: Multimeter, Begriffe, startet die Motor-Animation
- `js/wartung.js`: Kilometerstand, `faelligkeit()` rechnet aus `WARTPLAN` und dem Verlauf, was fällig ist
- `js/verlauf.js`: Einträge anlegen, ändern, löschen
- `js/sicherung.js`: ganze Garage als Datei speichern, prüfen und einlesen
- `js/ansichten.js`: `route()`, alle Klicks, Hinweise „Fehlt noch“, `boot()`
- `fonts/`: Jost lokal eingebunden (SIL Open Font License)
- `manifest.webmanifest`, `icons/`: Name und eigenes Icon. PNGs sind aus `icons/icon.svg` erzeugt. Kein Vespa-Logo verwenden.
- `sw.js`: speichert alle Dateien. Eine neue Version wartet, bis `js/pwa.js` sie übernimmt.
- `js/pwa.js`: Anleitung zum Installieren, Offline-Status, automatisches Update (Wunsch des Nutzers). Neu geladen wird nur direkt nach dem Öffnen oder im Hintergrund, nie bei offener Eingabe. Die neue Version wird frühestens 1,5 Sekunden nach dem Laden übernommen: Früher hängt Chromium, neue Tabs bleiben dann leer. Nicht verkürzen. Kommt ein neues Formular dazu, `eingabeOffen()` ergänzen.
- `js/version.js`: `VERSIONEN` mit Nummer, Datum und Neuigkeiten
- `werkzeug/version.py`: siehe oben
- `tests/`: Prüfungen mit Playwright

Wichtig zu wissen:
- `live()` berechnet aus Schaltern und Defekt, welches Kabel Strom führt. `volt()` liefert die Messgerät-Anzeige.
- `route()` steuert die Ansichten über den Hash (`#garage`, `#start`, `#fehler`, `#check`, `#plan`, `#wissen`, `#werte`, `#heft`, `#f-<id>`).
- Die App öffnet immer mit der Garage (Wunsch des Nutzers). Fehlt zu einem Fahrzeug etwas, bleibt der Bereich sichtbar und sagt „Fehlt noch“ (Wunsch des Nutzers). Fahrzeuge ohne Reparaturbuch haben nur das Heft.
- Speicherung in localStorage je Fahrzeug: `<id>-done`, `-chk`, `-mv`, `-heft`, `-km`. Das erste Fahrzeug hat die `id` `vespa-lx50` (Stand vor Version 5), neue heißen `fz-…`. `rollapp-garage`: Liste von `{id, modell, name}`. Dazu `rollapp-zuletzt` (auch in sessionStorage, je Tab) und `rollapp-version` (zuletzt gesehene Version). Schlüssel und IDs beibehalten oder umwandeln.
  - `done` hängt an der Nummer des Schritts, `mv` an der Nummer in `WERTE`. Darum nichts umsortieren oder dazwischen einfügen, nur anhängen.
  - `heft`: Liste von `{id, datum: 'JJJJ-MM-TT', km: Zahl oder null, notiz, wart: [Kennungen aus WARTPLAN]}`. `km`: `{km, datum}`.
  - Sicherungsdatei: `{app, format: 2, erstellt, fahrzeuge: [{id, modell, name, daten}]}`. Format 1 enthielt nur ein Fahrzeug (`{modell, daten}`) und bleibt lesbar. Ändert sich der Aufbau, `FORMAT` erhöhen und alte Dateien weiter lesen.
- Wartung zählt ab dem letzten Eintrag. Ohne Eintrag heißt es „Unbekannt“, es wird nie geraten. „Bald“ (500 km, 60 Tage) ist eine Festlegung der App.
- Antriebsriemen und Sekundärluftkasten: Der Plan nennt nur 15.000, 30.000 und 45.000 km. Danach rechnet die App mit demselben Abstand weiter und sagt das dazu. Das ist eine Annahme, keine Angabe von Piaggio.
- Notizen sind Eingaben des Nutzers: immer mit `esc()` ausgeben.

## Fachliche Regeln zur Vespa LX 50, nicht versehentlich ändern
- Kabelwege und Farben stammen aus dem Piaggio-Schaltplan „Vespa LX 50 2T“. Messwerte größtenteils aus dem Werkstatthandbuch.
- Die Versorgung für Bremslicht, Startknopf, Blinker und Vergaserheizung läuft durch den Stecker am Ölstandgeber.
- Fahrlicht ist Wechselstrom vom Regler, ohne Sicherung, nur bei laufendem Motor. Die Zündung braucht keine Batterie.
- Zum Abstellen legt das Zündschloss Grün an Masse.
- E-Choke (etwa 35 Ω) stammt aus allgemeinen Piaggio-Notizen, nicht aus dem LX-50-Handbuch.
- Ladespule: Handbuch misst Gelb gegen Schwarz, Techniknotizen Gelb gegen Blau. Beide nennen.
- Schwierigkeit „Selbst, Geübt, Werkstatt“ und viele Ursachen sind Einschätzungen. An einem echten Roller wurde nichts getestet.
- Technische Werte nie aus dem Gedächtnis ergänzen, immer mit Quelle.
- Sicherheitshinweise (Hochspannung, Benzin, Bremsen, Sicherung höchstens 7,5 A) nie streichen oder abschwächen.

Quellen (Vespa LX 50):
- Schaltplan: https://manuals.plus/m/b294cc6e6873f2593a7017126904295139c6313f2364e1ce51fe0f4127f9c30a
- Werkstatthandbuch: https://www.vespaonline.de/wsc/attachment/86395-piaggio-lx50-1343404-de-pdf/
- Techniknotizen: https://www.49ccscoot.com/manuals/Piaggio_Tech_Manual.pdf

## Fachliche Regeln zur Vespa Primavera 50 4T
- Quellen: Werkstatthandbuch „Vespa Primavera-Sprint 50 4T 3V i.e. E5“, Code 1Q000857, Februar 2021 (PDF vom Nutzer, nicht ins Repository legen) und Bedienungsanleitung 1Q000839, 09/2020: https://www.manualslib.de/manual/810053/Vespa-Primavera-Sprint-50-4T-3V.html (Seiten über `?page=N`).
- Der Schaltplan ist aus den Steckerlisten (S. 80 bis 96) zusammengesetzt, einen Gesamtplan gibt es im Handbuch nicht. Geschlossen, nicht belegt: Startknopf hängt am Ausgang der Bremsschalter, Hupe an Sicherung 6 (weißes Kabel). Verzweigungen sind vereinfacht.
- Widersprüche im Handbuch, in der App genannt: Blinkrelais Blau statt Weiß, Blinker hinten links Rot statt Rosa, Anlasserrelais Grün/Weiß und Steuergerät Violett/Weiß, Einspritzdüse Schwarz/Grün statt Schwarz/Violett.
- S. 71 und S. 196 bis 208 stammen erkennbar von einer älteren Version (Hauptsicherung 20 A, andere Sicherungsnummern, Stecker mit 20 Pins). Nicht übernehmen. Es gelten 15 A und die Sicherungsliste S. 74 und 75. Benzindruck 2,5 bar und Pumpe etwa 1,5 Ω stehen nur dort.
- Offen: Lage von Lichtrelais und Kerzenklappe (links oder rechts), Kabelwege im Rahmen, Messwerte der Sensoren, Belegung der Zündspule, wann das Lichtrelais schaltet, Drehmoment der Hinterradmutter (S. 7 und 16 widersprechen sich). Nicht raten.
- Wartungsplan S. 38: Nach 30.000 km geht es mit der Durchsicht der 5.000 km weiter. Rollen neu und Kupplung sind darum bei 20.000 und 50.000 dran, das steht nur in `WART`.
- Nicht verwenden: Handbücher zum 50 4T 4V und zur 125/150, auch nicht den Schaltplan „Primavera 125-150 i.e. 3Valvole (2013) USA“ und den der Liberty 50. Auf mopedscooter.net heißt das Handbuch der 125/150 fälschlich „Primavera 50“.
- Kein Funkentest zum Selbermachen: Laut Handbuch nur durch Fachleute.

## Gestaltung
Hellblau, Dunkelblau, ein Rot als Akzent. Hell- und Dunkelmodus. Muss ab 320 px Breite funktionieren, Tippflächen mindestens 44 px. Text kurz, einfache Wörter, keine Fachbegriffe ohne Erklärung.

## Tests
```
pip install playwright && playwright install chromium
python3 tests/test_seite.py      # Listen leer, "Haken True", keine Fehlermeldungen
python3 tests/test_diagnose.py   # "Abweichungen 0"
python3 tests/test_mehr.py       # "Fehlgeschlagen 0": Erklärungen zu Teilen und Kabeln
python3 tests/test_heft.py       # "Fehlgeschlagen 0": Wartung, Verlauf, Sicherung
python3 tests/test_modelle.py    # "Fehlgeschlagen 0": jedes Fahrzeug und die Vorlage, zeigt auch, was noch fehlt
python3 tests/test_primavera.py  # "Fehlgeschlagen 0": Diagnose und Werte der Primavera
python3 tests/test_garage.py     # "Fehlgeschlagen 0": mehrere Fahrzeuge, Umstieg, Sicherung
python3 tests/test_pwa.py        # "Fehlgeschlagen 0": Installierbar, offline, Update
```
`BREITE ... plan` ist harmlos, das ist die seitlich scrollbare Schalterleiste.
Ein anderer Browser geht mit der Umgebungsvariable `CHROME=/pfad/zu/chrome`.

## Nicht getestet
Echtes Safari, iPhone, iPad und Android-Geräte. Geprüft wurde nur in Chromium.

## Ideen
1. Fotos zu Reparaturen.
2. Vor einer Weitergabe an andere klären: Impressum, Datenschutz, Haftungshinweis.
