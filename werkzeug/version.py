"""Trägt alle App-Dateien und eine Version in sw.js ein.

Nach jeder Änderung an der App ausführen, sonst bemerken installierte Apps die neue Version nicht:
    python3 werkzeug/version.py            schreibt sw.js
    python3 werkzeug/version.py --pruefen  meldet nur, ob sw.js aktuell ist
"""
import hashlib
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MUSTER = ['index.html', 'daten.js', 'manifest.webmanifest', 'css/*.css', 'js/*.js', 'modelle/**/*.js',
          'fonts/*.css', 'fonts/*.woff2', 'icons/*.png']


def neuer_inhalt():
    dateien = sorted({p.relative_to(ROOT).as_posix() for m in MUSTER for p in ROOT.glob(m)})
    text = (ROOT / 'sw.js').read_text(encoding='utf-8')
    text = re.sub(r"const DATEIEN = \[.*?\];",
                  lambda _: 'const DATEIEN = ' + json.dumps(dateien, indent=2) + ';', text, count=1, flags=re.S)
    text = re.sub(r"const VERSION = '.*?';", "const VERSION = '';", text, count=1)
    summe = hashlib.sha256(text.encode())
    for d in dateien:
        summe.update(d.encode() + b'\0' + (ROOT / d).read_bytes().replace(b'\r\n', b'\n') + b'\0')
    return text.replace("const VERSION = '';", f"const VERSION = '{summe.hexdigest()[:8]}';", 1)


if __name__ == '__main__':
    neu = neuer_inhalt()
    aktuell = neu == (ROOT / 'sw.js').read_text(encoding='utf-8')
    if '--pruefen' in sys.argv:
        print('Version aktuell' if aktuell else 'sw.js ist veraltet: python3 werkzeug/version.py ausführen')
        sys.exit(not aktuell)
    (ROOT / 'sw.js').write_text(neu, encoding='utf-8', newline='\n')
    nr = re.search(r"nr: '(.*?)'", (ROOT / 'js/version.js').read_text(encoding='utf-8'))[1]
    print(re.search(r"VERSION = '(.*?)'", neu)[1], f'(Version {nr}. Neue Funktion? Dann zuerst js/version.js ergänzen.)')
