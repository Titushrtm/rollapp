"""Prüft Heft: Kilometerstand, Wartung, Verlauf, Sicherung."""
import asyncio, json, os, pathlib, sys, tempfile
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent


async def main():
    ok = []
    def pruefe(name, wert, info=''):
        ok.append(bool(wert)); print('OK ' if wert else 'XX ', name, '' if wert else info)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox', '--allow-file-access-from-files'])
        E = []
        async def seite(**k):
            c = await b.new_context(viewport={'width': 360, 'height': 780}, timezone_id='Europe/Berlin', accept_downloads=True, **k)
            s = await c.new_page(); s.on('pageerror', lambda e: E.append(str(e))); s.set_default_timeout(5000)
            await s.clock.set_fixed_time('2026-03-10T00:30:00+01:00')  # kurz nach Mitternacht, in UTC noch der Vortag
            return s
        U = (ROOT/'index.html').as_uri() + '#heft'; G = U.replace('#heft', '#garage')
        pg = await seite(); await pg.goto(U); ev = pg.evaluate

        # WARTPLAN muss genau zu den Texten in WART passen
        pruefe('WARTPLAN passt zu WART', *(await ev('''()=>{const z=[];for(const [a,t] of WART.slice(1)){const n=[...a.matchAll(/[\\d.]+/g)].map(x=>+x[0].replace('.','')),j=/Jahre/.test(a);
            for(const x of t.split(', '))z.push([x,j?'':n[0],j?n[0]:'',n.length>1?n.at(-1):''].join('|'));if(n.length>1&&n.some((x,i)=>x!=n[0]*(i+1)))z.push('ungleiche Abstände')}
            const w=WARTPLAN.map(p=>[p.t,p.alle||'',p.jahre||'',p.bis||''].join('|'));return [z.join()==w.join()&&new Set(WARTPLAN.map(p=>p.id)).size==WARTPLAN.length,z.join()+' / '+w.join()]}''')))
        # Rechnen: [Arbeit, Einträge, km, Tag] -> status, rest
        F = [('kerze', [], 3000, 'spaeter', 2000), ('kerze', [], 4500, 'bald', 500), ('kerze', [], 4499, 'spaeter', 501), ('kerze', [], 5000, 'unbekannt', 0),
             ('kerze', [], None, 'ohnekm', 0), ('kerze', [[0]], 4999, 'bald', 1), ('kerze', [[7000]], 12000, 'faellig', 0), ('kerze', [[7000]], 12320, 'faellig', -320),
             ('kerze', [[7000], [3000]], 7100, 'spaeter', 4900), ('kerze', [[9000]], 8000, 'spaeter', 6000), ('riemen', [[14000]], 20000, 'spaeter', 9000),
             ('riemen', [[45000]], 59800, 'bald', 200), ('riemen', [], 50000, 'unbekannt', 0)]
        for a, l, km, st, rest in F:
            r = await ev("([a,l,km])=>faelligkeit(WARTPLAN.find(p=>p.id==a),l.map(x=>({datum:'2025-01-01',km:x[0],wart:[a]})),km,'2026-03-10')", [a, l, km])
            pruefe(f'{a} {l} bei {km}: {st} {rest}', r['status'] == st and r['rest'] == rest, r)
            if a == 'riemen': pruefe('   Hinweis auf Planende', ('Der Plan endet bei 45.000 km' in r['text']) == (l == [[45000]]), r)
        for d, st, rest in [('2024-03-10', 'faellig', 0), ('2024-03-11', 'bald', 1), ('2024-03-09', 'faellig', -1), ('2024-05-09', 'bald', 60), ('2024-05-10', 'spaeter', 61)]:
            r = await ev("d=>faelligkeit(WARTPLAN.at(-1),[{datum:'2020-01-01',wart:['bremsfluessigkeit']},{datum:d,wart:['bremsfluessigkeit']}],null,'2026-03-10')", d)
            pruefe(f'Bremsflüssigkeit {d}: {st} {rest}', r['status'] == st and r['rest'] == rest, r)
        pruefe('Kilometer lesen', await ev("()=>JSON.stringify(['12345','12.345',' 12 345 km','0','','abc','12,5','-5','1.23','1234567','1.234.567'].map(leseKm).map(x=>Number.isNaN(x)?'NaN':x))") == '[12345,12345,12345,0,null,"NaN","NaN","NaN","NaN","NaN","NaN"]')
        pruefe('Tag prüfen', await ev("()=>JSON.stringify(['2026-02-28','2026-02-29','2024-02-29','2026-13-01','','x'].map(echterTag))") == '[true,false,true,false,false,false]')

        # Kilometerstand
        pruefe('Ohne km keine Vermutung', 'Trag oben deinen Kilometerstand ein' in await pg.inner_text('#wa') and await pg.locator('#wa .faellig').count() == 0)
        await pg.fill('#km-ein', 'viel'); await pg.click('#km-form button'); pruefe('Unsinn wird abgelehnt', 'ganze Kilometer' in await pg.inner_text('#km-txt') and await ev("localStorage.getItem('vespa-lx50-km')") is None)
        await pg.fill('#km-ein', '12.300'); await pg.click('#km-form button'); pruefe('km gespeichert', json.loads(await ev("localStorage.getItem('vespa-lx50-km')")) == {'km': 12300, 'datum': '2026-03-10'}, await ev("localStorage.getItem('vespa-lx50-km')"))
        pruefe('Unbekannt nennt den Planstand', 'Laut Plan war das bei 10.000 km dran' in await pg.inner_text('#wa .unbekannt'))

        # Eintrag anlegen
        await pg.click('[data-erledigt=kerze]')
        pruefe('Formular vorbelegt', [await pg.input_value('#he-datum'), await pg.input_value('#he-km'), await pg.is_checked('#hw-kerze'), await pg.is_visible('#hw-kerze')] == ['2026-03-10', '12300', True, True])
        await pg.fill('#he-km', ''); await pg.click('#he-form .go'); pruefe('Wartung braucht km', 'Kilometerstand' in await pg.inner_text('#he-fehler'))
        await pg.fill('#he-km', '6000'); await pg.fill('#he-datum', '2026-03-11'); await pg.click('#he-form .go'); pruefe('Zukunft abgelehnt', 'Zukunft' in await pg.inner_text('#he-fehler'))
        böse = 'Kerze <img src=x onerror="window.pwn=1"> & "neu"\nZeile 2'
        await pg.fill('#he-datum', '2025-05-01'); await pg.fill('#he-notiz', böse); await pg.click('#he-form .go')
        pruefe('Eintrag sichtbar, HTML entschärft', 'Kerze <img src=x' in await pg.inner_text('#he-liste') and await ev('window.pwn') is None)
        pruefe('Alter Eintrag ändert km nicht', await pg.input_value('#km-ein') == '12300')
        pruefe('Kerze jetzt fällig', 'Seit 1.300 km fällig' in await pg.inner_text('#wa .faellig'))
        await pg.goto(U.replace('#heft', '#start')); await pg.reload(); pruefe('Startseite zeigt Fälliges', 'Wartung: 1 fällig' in await pg.inner_text('#weiter'))
        # Reparatur aus einer Anleitung
        await pg.goto(U.replace('#heft', '#f-hupe')); await pg.click('#f-hupe [data-rep]'); await pg.wait_for_selector('#he-form:not([hidden])')
        pruefe('Titel übernommen', await pg.input_value('#he-notiz') == 'Hupe geht nicht: '); await pg.fill('#he-notiz', 'Hupe neu'); await pg.fill('#he-km', '12.500'); await pg.click('#he-form .go')
        pruefe('Höherer km-Stand wird übernommen', await pg.input_value('#km-ein') == '12500'); pruefe('Neuester zuerst', 'Hupe neu' in await pg.locator('#he-liste li').first.inner_text())
        await pg.locator('[data-aendern]').first.click(); await pg.fill('#he-notiz', 'Hupe und Kabel neu'); await pg.click('#he-form .go')
        pruefe('Ändern legt nichts doppelt an', await pg.locator('#he-liste li').count() == 2 and 'Kabel' in await pg.inner_text('#he-liste'))
        await pg.click('#he-neu'); await pg.fill('#he-notiz', 'weg'); await pg.click('#he-form .go')
        pg.once('dialog', lambda d: asyncio.ensure_future(d.dismiss())); await pg.locator('[data-loeschen]').first.click(); pruefe('Löschen abgebrochen', await pg.locator('#he-liste li').count() == 3)
        pg.once('dialog', lambda d: asyncio.ensure_future(d.accept())); await pg.locator('li:has-text("weg") [data-loeschen]').click(); pruefe('Gelöscht', await pg.locator('#he-liste li').count() == 2)

        # Zweiter Tab
        zwei = await pg.context.new_page(); zwei.on('pageerror', lambda e: E.append(str(e))); await zwei.goto(U)
        await zwei.click('#he-neu'); await zwei.fill('#he-notiz', 'aus Tab 2'); await zwei.click('#he-form .go'); await pg.wait_for_timeout(200)
        pruefe('Zweiter Tab erscheint sofort', 'aus Tab 2' in await pg.inner_text('#he-liste')); await zwei.close()

        # Sicherung
        await pg.goto(U.replace('#heft', '#check')); await pg.click('[data-k1=hupe][data-j="0"]'); await pg.goto(U.replace('#heft', '#werte')); await pg.fill('#mv-0', '12,1')
        await pg.goto(U.replace('#heft', '#f-hupe')); await pg.check('#c-hupe-1'); await pg.goto(G)
        async with pg.expect_download() as d: await pg.click('#si-ex')
        d = await d.value; tmp = pathlib.Path(tempfile.mkdtemp()); f = tmp/d.suggested_filename; await d.save_as(f)
        pruefe('Dateiname', f.name == 'rollapp-sicherung-2026-03-10.json', f.name)
        SP = "Object.fromEntries(Object.entries(localStorage).filter(x=>x[0].startsWith('vespa-lx50-')).map(([k,v])=>[k,JSON.parse(v)]))"; alt = await ev(SP); pruefe('Alle fünf Bereiche gespeichert', len(alt) == 5, alt.keys())
        neu = await seite(); await neu.goto(G); await neu.set_input_files('#si-datei', f); await neu.wait_for_selector('#si-frage:not([hidden])')
        pruefe('Erst fragen, dann ersetzen', await neu.evaluate(SP) == {} and '3 Einträge' in await neu.inner_text('#si-frage') and '10.03.2026' in await neu.inner_text('#si-frage'), await neu.inner_text('#si-frage'))
        await neu.click('#si-nein'); pruefe('Abbrechen ändert nichts', await neu.evaluate(SP) == {})
        await neu.set_input_files('#si-datei', f); await neu.click('#si-ja'); pruefe('Hin und zurück identisch', await neu.evaluate(SP) == alt)
        await neu.evaluate("location.hash='heft'"); pruefe('Sofort sichtbar', await neu.locator('#he-liste li').count() == 3 and await neu.input_value('#mv-0') == '12,1' and await neu.is_checked('#c-hupe-1') and await neu.evaluate('window.pwn') is None)
        await neu.reload(); pruefe('Nach Neuladen noch da', await neu.locator('#he-liste li').count() == 3); await neu.goto(G)
        gut = json.loads(f.read_text())
        for name, inhalt, text in [('kein JSON', 'hallo', 'keine Sicherung'), ('fremdes JSON', '{"a":1}', 'keine Sicherung'), ('leer', '', 'keine Sicherung'), ('null', 'null', 'keine Sicherung'),
                                   ('neueres Format', json.dumps({**gut, 'format': 3}), 'neuer als deine App'), ('nur Kaputtes', json.dumps({**gut, 'fahrzeuge': [5, {'id': '../x', 'name': 'x', 'daten': {}}]}), 'kein Fahrzeug lesbar')]:
            g = tmp/'x.json'; g.write_text(inhalt); await neu.set_input_files('#si-datei', g); await neu.wait_for_function('t=>document.getElementById("si-txt").textContent.includes(t)', arg=text)
            pruefe(f'Abgelehnt: {name}', await neu.is_hidden('#si-frage') and await neu.evaluate(SP) == alt)
        k = json.loads(f.read_text()); d0 = k['fahrzeuge'][0]['daten']; d0['heft'] += [{'id': 'q', 'datum': '2026-99-01'}, 5, {'id': '"><b>', 'datum': '2026-01-01', 'km': None, 'notiz': '<b>x</b>', 'wart': 'kerze'}]; d0['done'] = {'c-hupe-1': 1, '__x': 1, 'c-hupe-2': '<b>'}; d0['chk'] = []
        g = tmp/'x.json'; g.write_text(json.dumps(k)); await neu.set_input_files('#si-datei', g); await neu.wait_for_selector('#si-ja'); pruefe('Unlesbares wird gemeldet', 'nicht übernommen: 2' in await neu.inner_text('#si-frage'))
        await neu.click('#si-ja'); s = await neu.evaluate(SP); pruefe('Nur Gültiges übernommen', len(s['vespa-lx50-heft']) == 4 and s['vespa-lx50-done'] == {'c-hupe-1': 1} and s['vespa-lx50-chk'] == {}, s)
        # Speicher voll: nichts darf halb überschrieben sein
        vor = await neu.evaluate(SP); await neu.evaluate("()=>{const o=Storage.prototype.setItem;let n=0;Storage.prototype.setItem=function(k,v){if(++n==3)throw new Error('voll');o.call(this,k,v)}}")
        await neu.set_input_files('#si-datei', f); await neu.click('#si-ja'); pruefe('Speicher voll: alter Stand bleibt', await neu.evaluate(SP) == vor and 'nicht geklappt' in await neu.inner_text('#si-txt'))

        # iPhone-Weg nachgestellt: Teilen statt Download
        ios = await seite(); await ios.add_init_script("Object.defineProperty(navigator,'standalone',{value:true});navigator.canShare=()=>true;navigator.share=async d=>{window.geteilt=[d.files[0].name,await d.files[0].text()]}")
        await ios.goto(G); await ios.click('#si-ex'); await ios.wait_for_function('window.geteilt'); g = await ios.evaluate('window.geteilt'); pruefe('iPhone: Datei wird geteilt', g[0].endswith('.json') and json.loads(g[1])['app'] == 'rollapp')
        await ios.evaluate("()=>{navigator.share=async()=>{throw new DOMException('x','AbortError')}}"); await ios.click('#si-ex'); await ios.wait_for_function("document.getElementById('si-txt').textContent.includes('nichts gesichert')"); pruefe('iPhone: Abbruch wird gemeldet', True)
        # Kaputter Speicher darf den Start nicht verhindern
        kap = await seite(); await kap.add_init_script("for(const k of ['done','chk','mv','heft','km'])localStorage.setItem('vespa-lx50-'+k,'{kaputt')"); await kap.goto(U); pruefe('Start mit kaputtem Speicher', 'Noch keine Einträge' in await kap.inner_text('#he-liste'))

        # Tippflächen und Breite
        for w in (320, 360, 820, 1180):
            await neu.set_viewport_size({'width': w, 'height': 800}); await neu.goto(U)
            if await neu.is_visible('#he-neu'): await neu.click('#he-neu')
            x = await neu.evaluate("()=>[...document.querySelectorAll('#nav a,[data-v=heft] :is(button,input,textarea,summary,label[for^=hw])')].filter(e=>e.offsetWidth&&!e.matches('#he-wart input')).filter(e=>{const r=e.getBoundingClientRect();return r.height<44||r.width<44||r.right>innerWidth||e.scrollWidth>e.clientWidth+1}).map(e=>e.id||e.textContent).concat(document.documentElement.scrollWidth>innerWidth?['Seite zu breit']:[])")
            pruefe(f'Tippflächen und Breite bei {w}', not x, x)
        pruefe('Keine Fehlermeldungen', not E, E); await b.close()
    print('Fehlgeschlagen', ok.count(False)); sys.exit(not all(ok))
asyncio.run(main())
