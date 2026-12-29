"""Trägt alle App-Dateien und eine Version in sw.js ein, die Version auch in index.html.

Nach jeder Änderung an der App ausführen, sonst bemerken installierte Apps die neue Version nicht:
    python3 werkzeug/version.py            schreibt sw.js und index.html
    python3 werkzeug/version.py --pruefen  meldet nur, ob beide aktuell sind
"""
import hashlib
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MUSTER = ['index.html', 'manifest.webmanifest', 'css/*.css', 'js/*.js', 'modelle/**/*.js',
          'fonts/*.css', 'fonts/*.woff2', 'icons/*.png']


def neuer_inhalt():
    """Neuer Text für sw.js und index.html. Beide tragen dieselbe Version, damit eine Seite merkt, ob sie veraltet ist."""
    dateien = sorted({p.relative_to(ROOT).as_posix() for m in MUSTER for p in ROOT.glob(m) if '_vorlage' not in p.parts})
    sw = (ROOT / 'sw.js').read_text(encoding='utf-8')
    sw = re.sub(r"const DATEIEN = \[.*?\];",
                lambda _: 'const DATEIEN = ' + json.dumps(dateien, indent=2) + ';', sw, count=1, flags=re.S)
    sw = re.sub(r"const VERSION = '.*?';", "const VERSION = '';", sw, count=1)
    seite, n = re.subn(r'data-version=".*?"', 'data-version=""', (ROOT / 'index.html').read_text(encoding='utf-8'), count=1)
    assert n == 1, 'data-version fehlt in index.html'
    summe = hashlib.sha256(sw.encode())
    for d in dateien:
        inhalt = seite.encode() if d == 'index.html' else (ROOT / d).read_bytes().replace(b'\r\n', b'\n')
        summe.update(d.encode() + b'\0' + inhalt + b'\0')
    v = summe.hexdigest()[:8]
    return {'sw.js': sw.replace("const VERSION = '';", f"const VERSION = '{v}';", 1),
            'index.html': seite.replace('data-version=""', f'data-version="{v}"', 1)}


if __name__ == '__main__':
    neu = neuer_inhalt()
    aktuell = all(t == (ROOT / d).read_text(encoding='utf-8') for d, t in neu.items())
    if '--pruefen' in sys.argv:
        print('Version aktuell' if aktuell else 'sw.js ist veraltet: python3 werkzeug/version.py ausführen')
        sys.exit(not aktuell)
    for d, t in neu.items():
        (ROOT / d).write_text(t, encoding='utf-8', newline='\n')
    nr = re.search(r"nr: '(.*?)'", (ROOT / 'js/version.js').read_text(encoding='utf-8'))[1]
    print(re.search(r"VERSION = '(.*?)'", neu['sw.js'])[1], f'(Version {nr}. Neue Funktion? Dann zuerst js/version.js ergänzen.)')
