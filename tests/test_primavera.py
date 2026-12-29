"""Prüft die Diagnose und die Angaben der Vespa Primavera 50 4T: Gruppen nach dem Sicherungsplan, Werte wie im Handbuch, nichts von der LX 50, Schaltplan bei jedem Defekt."""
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
        pruefe('Quellen und Unklarheiten genannt', all(w in alles for w in ('1Q000839', '1Q000857', 'keinen gezeichneten Gesamtplan', 'Es gilt 15 A')))
        w = {x['id']: (x.get('alle'), x.get('jahre')) for x in await s.evaluate('WARTPLAN')}
        pruefe('Wartungsplan', w == {'oelstand': (2500, None), 'inspektion': (5000, 1), 'bremsfluessigkeit': (None, 2), 'motoroel': (10000, 1), **{k: (10000, None) for k in ('oelsieb', 'kerze', 'riemen', 'luftfilter', 'ventile', 'rollen', 'getriebeoel')}}, w)
        # Defekt: was tot sein muss und was noch gehen muss. Alles eingeschaltet, Motor läuft nur, wenn er kann.
        alle = 'bi gine gi2 bine vi sm blne ro grne rsbi grrs nevi ma'
        for f, tot in {'none': '', 'h1': alle, 'batt': alle, 'gnd': alle, 'keyb': 'bi gine gi2 bine vi sm blne ro grne nevi ma', 's3': 'gi2 ma', 's5': 'gine', 's6': 'bi bine vi sm blne ro grne', 's7': 'rsbi nevi gi2 ma sm', 's8': 'grrs', 'brk': 'bine vi sm', 'sbk': 'vi sm',
                       'rel': 'sm', 'smd': '', 'ecu': 'nevi gi2 ma sm', 'lsw': 'ma', 'blr': 'blne ro', 'hkn': 'grne', 'hod': '', 'led': '', 'reg': '', 'stat': '', 'pump': '', 'plug': ''}.items():
            r = await s.evaluate("([f,n])=>{Object.assign(S,{f,key:1,run:0,brake:1,start:1,hi:0,horn:1,bl:1});L=live();return n.filter(k=>!L[k])}", [f, alle.split()]); pruefe('Schaltplan ' + f, sorted(r) == sorted(tot.split()), r)
        r = await s.evaluate("FG.Starten.filter(f=>{Object.assign(S,{f,key:1,run:1,brake:0,start:0});L=live();return S.run})"); pruefe('Motor läuft weiter nur bei Defekten am Anlasser', r == ['brk', 'sbk', 'rel', 'smd'], r)
        r = await s.evaluate("['key','brake','start'].map(k=>{Object.assign(S,{f:'none',key:1,run:0,brake:1,start:1});S[k]=0;L=live();return L.mot})"); pruefe('Anlasser braucht Zündung, Bremse und Knopf', r == [False] * 3, r)
        await s.goto(U + '#plan'); await s.reload(); await s.evaluate("S.run=0;all()")
        for k in ('brake', 'start'): await s.click(f'[data-t={k}]')
        await s.wait_for_timeout(1900); pruefe('Motor springt im Plan an', await s.evaluate('S.run==1&&S.start==0'))
        farben = {'rsne': 'rs-ne', 'ar': 'ar', 'bi': 'bi', 'gine': 'gi-ne', 'gi': 'gi', 'rsbi': 'rs-bi', 'grrs': 'gr-rs', 'bine': 'bi-ne', 'vi': 'vi', 'vebi': 've-bi', 'ma': 'ma', 'vih': 'vi', 'blne': 'bl-ne', 'ro': 'ro', 'bibl': 'bi-bl', 'grne': 'gr-ne', 'bive': 'bi-ve', 'az': 'az', 'neve': 'ne-ve', 'magi': 'ma-gi', 'nevi': 'ne-vi', 'pmp': 'gr-ne', 'rsgi': 'rs-gi', 'rone': 'ro-ne', 'pkp': 'rs', 'pkm': 'ma', 'gi3': 'gi', 'bivi': 'bi-vi', 'rs': 'rs', 'm': 'ne'}
        r = await s.evaluate("()=>{S.sys='all';all();const o={};W.forEach(([c,n])=>(o[n]??=new Set).add(c));return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,[...v].join()]))}"); pruefe('Kabelfarben wie im Handbuch', {k: v for k, v in r.items() if farben.get(k, v) != v} == {} and set(farben) <= set(r), r)
        pruefe('Keine Fehlermeldungen', not E, E); await b.close()
    print('Fehlgeschlagen', ok.count(False)); sys.exit(not all(ok))
asyncio.run(main())
