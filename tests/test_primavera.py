"""Prüft die Diagnose und die Angaben der Vespa Primavera 50 4T: Gruppen nach dem Sicherungsplan, Werte wie im Handbuch, nichts von der LX 50."""
import asyncio, json, os, pathlib, sys
from playwright.async_api import async_playwright
U = (pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
F = [  # geht nicht, geht, erwartete Fehlerbilder in dieser Reihenfolge
    ('tacho kz bl br sv sh hupe start', '', ['alles']),
    ('tacho bl br sv sh', 'kz', ['tacho']),
    ('tacho bl br sv sh start an', 'kz', ['tacho']),
    ('tacho', 'bl br sv sh', ['tacho']), ('bl br', 'tacho sv sh', ['tacho']), ('bl', 'br', ['einseitig']),
    ('sv sh', 'tacho bl br start', ['bremslicht']), ('sv', 'sh', ['bremslicht']),
    ('start', 'tacho', ['klick']), ('start', '', ['estart']), ('kz', 'tacho', ['standlicht']), ('abbl fern', 'an tacho', ['scheinwerfer']), ('abbl', 'fern', ['scheinwerfer']),
    ('an', 'start', ['nostart']), ('mil an', 'start tacho', ['mil', 'nostart']), ('milan', 'an', ['mil']), ('hupe', 'tacho', ['hupe']),
    ('leck', '', ['oelleck']), ('oel', '', ['oel']), ('bf', '', ['bremsev']), ('bv', '', ['bremsev']), ('bh', '', ['bremseh']), ('reif', '', ['reifen']), ('lenk', '', ['lenk']), ('ruhig', '', ['unruhig']), ('gas', '', ['schwach'])]


async def main():
    ok = []
    def pruefe(name, x, info=''):
        ok.append(bool(x)); print('OK ' if x else 'XX ', name, '' if x else info)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox', '--allow-file-access-from-files']); s = await b.new_page(); E = []
        s.on('pageerror', lambda e: E.append(str(e)))
        await s.add_init_script("localStorage.setItem('rollapp-garage',JSON.stringify([{id:'fz-t',modell:'vespa-primavera50-4t',name:'Test'}]))"); await s.goto(U + '#start')
        for aus, an, soll in F:
            r = await s.evaluate('c=>diagnose(c)', {**{k: 0 for k in aus.split()}, **{k: 1 for k in an.split()}}); pruefe(f'{aus} | {an}', [x[0] for x in r] == soll, r)
        pruefe('Alles in Ordnung: kein Verdacht', await s.evaluate('diagnose(Object.fromEntries(CHECK.flatMap(g=>g[2].map(q=>[q[0],1])))).length') == 0)
        m = dict(await s.evaluate('MECH')); t = json.dumps(m, ensure_ascii=False)
        for w in ('NGK MR8BI-8', '0,7 bis 0,8 mm', '850 ml', '5W-40', '100 ml', '80W-90', '110/70-12', '1,8 bar', '120/70-12', '2,0 bar', '2,2 bar', '12 V, 6 Ah', '15 A', '7,5 A', '39 × 41,4', 'Einlass 0,10 mm, Auslass 0,15 mm', 'DOT 4'): pruefe('Wert ' + w, w in t)
        alles = await s.evaluate("JSON.stringify([KAT,FEHLER,BAUM,ERK,MESS,LEX,VOR,WERK,WART,LADEN,MECH,TEXTE,CHECK,WERTE,P,MEHR])")
        pruefe('Nichts von der LX 50', not [w for w in ('RN2C', 'Kickstarter durch', '2-Takt', 'CDI', 'Choke', 'Benzinhahn', 'Vergaser reinigen', 'Champion', '1,6 bar') if w in alles])
        pruefe('Sicherheit', all(w in alles for w in ('Hochspannung', 'nie stärker', 'Benzinleitungen nicht öffnen', 'nie die Batterie abklemmen', 'Katalysator')))
        pruefe('Quelle und Lücken genannt', '1Q000839' in alles and 'Noch nicht belegt' in alles); pruefe('Keine Fehlermeldungen', not E, E); await b.close()
    print('Fehlgeschlagen', ok.count(False)); sys.exit(not all(ok))
asyncio.run(main())
