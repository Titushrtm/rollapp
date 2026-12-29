# Neues Fahrzeug einbauen

## Was gebraucht wird
Vom Nutzer: genaues Modell, Baujahr, Motor (2-Takt, 4-Takt, Vergaser, Einspritzung). Dazu alles, was da ist: Handbuch, Schaltplan, Fotos.
Was fehlt, darf im Internet gesucht werden, immer mit Quelle. Passt die Quelle wirklich zu Baujahr und Motor? Im Zweifel fragen.

- Nie Werte, Kabelfarben oder Kabelwege aus dem Gedächtnis ergänzen und nie von einem anderen Modell übernehmen.
- Fehlt etwas, den Bereich weglassen. Die App schreibt dann „Fehlt noch“. Ein Fahrzeug darf halb fertig in die App.
- Titel und Code im Handbuch selbst prüfen, nicht nur den Namen der Webseite. Verlieren Tabellen im Text ihre Spalten, gilt die Zuordnung als unbekannt.
- Handbücher und PDFs nicht ins Repository legen: Es ist öffentlich und sie sind geschützt. Texte in eigenen Worten schreiben.
- Jedes Fahrzeug braucht eigene Sicherheitshinweise. Bei Autos auch an Airbag, Klimaanlage und Hochvolt denken.

## Schritte
1. `cp -r modelle/_vorlage modelle/<id>`. Die `id` nur aus a bis z, Ziffern und Strichen, später nie ändern.
2. Alles mit `BEISPIEL` ersetzen oder löschen. Dateien ohne Inhalt löschen.
3. In `modelle/liste.js` eintragen. Was es bei dem Fahrzeug gar nicht gibt, kommt in `entfaellt`.
4. `python3 tests/test_modelle.py <id>`: prüft alle Verweise, zeichnet jeden Zustand und sagt, was noch fehlt.
5. Eintrag in `js/version.js`, dann `python3 werkzeug/version.py`, alle Tests, Screenshots, Pull Request.

Der Nutzer legt das Fahrzeug danach in der Garage an. Hat er es schon „ohne Reparaturbuch“, geht das über „Ändern“, das Heft bleibt erhalten.

## Welche Datei wofür
| Datei | Bereich in der App |
|---|---|
| `inhalte.js` | Fehlerbilder, Fragen, Multimeter, Begriffe, Wartung, technische Daten, Sicherheit, Quellen |
| `diagnose.js` | Rundum-Check und Messwerte |
| `schaltplan.js` | Schaltplan mit Schaltern und Defekten |
| `bild.js` | „Wo sitzt was?“, braucht `SYS`, `P`, `C` und `ERK` aus den anderen Dateien |
| `mehr.js` | „Mehr dazu“ |
| `../gemeinsam/motor-2takt-vario.js` | Motor-Animation, nur für luftgekühlte 2-Takter mit Variomatik |

Aufbau: Jede Datei steht in `(()=>{ … })();` und trägt am Ende ihre Teile in `BUCH` ein. `js/buch.js` macht daraus die Namen, die die App benutzt, und kennt alle Bereiche.
Vollständiges Vorbild: `modelle/vespa-lx50/`.

## Nach dem Veröffentlichen nie ändern
Die Nutzerdaten hängen daran: `id` des Modells, `id` der Fehlerbilder und die Reihenfolge ihrer Schritte, Kennungen in `CHECK` und `WARTPLAN`, Reihenfolge in `WERTE`. Neues nur hinten anhängen.

## Grenzen
- Der Plan ist 340 breit und wird von Hand gezeichnet. Bei einem Auto nur die wichtigen Stromkreise zeichnen.
- Die Wartung kennt km, Jahre und beides zusammen. Betriebsstunden und eine abweichende erste Durchsicht gibt es noch nicht.
