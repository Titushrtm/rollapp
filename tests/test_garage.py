"""Prüft die Garage: alte Daten, mehrere Fahrzeuge, ohne Reparaturbuch, Löschen, Sicherung für alle, zweiter Tab.
Das zweite Modell ist die Vorlage aus modelle/_vorlage."""
import asyncio, json, os, pathlib, shutil, sys
from playwright.async_api import async_playwright
from test_modelle import kopie


async def main():
    ok = []
    def pruefe(name, wert, info=''):
        ok.append(bool(wert)); print('OK ' if wert else 'XX ', name, '' if wert else info)
    app = kopie(); tmp = app.parent
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox', '--allow-file-access-from-files']); E = []
        async def seite(speicher=None, w=360):
            c = await b.new_context(viewport={'width': w, 'height': 780}, timezone_id='Europe/Berlin', accept_downloads=True, reduced_motion='reduce')
            s = await c.new_page(); s.on('pageerror', lambda e: E.append(str(e))); s.set_default_timeout(5000); await s.clock.set_fixed_time('2026-03-10T12:00:00+01:00')
            await s.goto(U)
            if speicher is not None:
                await s.evaluate("d=>{localStorage.clear();sessionStorage.clear();for(const k in d)localStorage.setItem(k,d[k])}", {k: v if isinstance(v, str) else json.dumps(v) for k, v in speicher.items()}); await s.reload()
            return s
        U = (app/'index.html').as_uri(); LS = "Object.fromEntries(Object.entries(localStorage).filter(x=>!/version|zuletzt/.test(x[0])).map(([k,v])=>[k,JSON.parse(v)]))"
        async def namen(s): return await s.locator('#ga b').all_inner_texts()
        async def waehle(s, name):
            await s.goto(U + '#garage'); await s.locator('#ga a').nth((await namen(s)).index(name)).click(); await s.wait_for_function("n=>!document.getElementById('kopf').hidden&&document.getElementById('kopf-name').textContent==n", arg=name)
        async def anlegen(s, modell, name):
            await s.goto(U + '#garage'); await s.click('#ga-neu'); await s.select_option('#ga-modell', modell); await s.fill('#ga-name', name); await s.click('#ga-form .go')

        # Umstieg von Version 4: Daten liegen ohne Garage im Speicher
        alt = {'vespa-lx50-done': {'c-hupe-1': 1}, 'vespa-lx50-chk': {'hupe': 0}, 'vespa-lx50-mv': {'0': '12,1'}, 'vespa-lx50-km': {'km': 12300, 'datum': '2026-01-01'},
               'vespa-lx50-heft': [{'id': 'a1', 'datum': '2026-01-01', 'km': 12000, 'notiz': 'Alt', 'wart': ['kerze']}]}
        pg = await seite(alt); ev = pg.evaluate
        pruefe('Öffnen zeigt die Garage mit der Vespa', await ev('S.v') == 'garage' and await namen(pg) == ['Vespa LX 50'] and '12.300 km' in await pg.inner_text('#ga'), await pg.inner_text('#ga'))
        pruefe('In der Garage keine Leiste', await pg.is_hidden('#nav') and await pg.is_hidden('#kopf'))
        await pg.click('[data-fz]'); await pg.wait_for_function("typeof S!='undefined'&&S.v=='start'"); pruefe('Ein Tipp öffnet das Fahrzeug', await ev('location.hash') == '#start' and await pg.is_visible('#nav') and 'Vespa' in await pg.inner_text('#fz-titel'))
        await ev("location.hash='heft'"); pruefe('Alte Daten da', 'Alt' in await pg.inner_text('#he-liste') and await pg.input_value('#mv-0') == '12,1' and await pg.is_checked('#c-hupe-1') and await pg.input_value('#km-ein') == '12300')
        pruefe('Alter Speicher unberührt', await ev(LS) == alt, await ev(LS)); await pg.reload(); pruefe('Neuladen bleibt im Fahrzeug', await ev('S.v') == 'heft')
        neu = await pg.context.new_page(); await neu.goto(U); pruefe('Neu geöffnet: wieder die Garage', await neu.evaluate('S.v') == 'garage'); await neu.close()

        # Fahrzeug ohne Reparaturbuch
        böse = 'Golf <img src=x onerror="window.pwn=1">'
        await pg.goto(U + '#garage'); await pg.click('#ga-neu'); await pg.click('#ga-form .go'); pruefe('Name ist Pflicht', 'Namen' in await pg.inner_text('#ga-fehler')); await pg.fill('#ga-name', ' vespa lx 50 '); await pg.click('#ga-form .go'); pruefe('Kein doppelter Name', 'schon' in await pg.inner_text('#ga-fehler')); await pg.click('#ga-ab')
        await anlegen(pg, '', böse); pruefe('Angelegt, HTML entschärft', await namen(pg) == ['Vespa LX 50', böse] and await ev('window.pwn') is None and 'Noch ohne Reparaturbuch' in await pg.inner_text('#ga'), await namen(pg))
        await waehle(pg, böse); pruefe('Sagt, dass das Buch fehlt', 'noch kein Reparaturbuch' in await pg.inner_text('#fz-text') and await ev('window.pwn') is None and await pg.locator('main section:not([hidden])').count() == 1)
        for v in ('fehler', 'check', 'plan', 'wissen', 'werte'):
            await ev(f"location.hash='{v}'"); await pg.wait_for_timeout(30); x = await pg.locator('main section:not([hidden])').all_inner_texts(); pruefe(f'Ohne Buch: {v} sagt „Fehlt noch“', len(x) == 1 and 'Fehlt noch' in x[0], x)
        await ev("location.hash='heft'"); pruefe('Heft ist leer, nicht das der Vespa', 'Noch keine Einträge' in await pg.inner_text('#he-liste') and await pg.input_value('#km-ein') == '')
        await pg.fill('#km-ein', '80000'); await pg.click('#km-form button'); await pg.click('#he-neu'); pruefe('Ohne Plan keine Wartungsliste', await pg.is_hidden('#he-arbeiten')); await pg.fill('#he-notiz', 'Reifen'); await pg.click('#he-form .go')
        fz = (await ev('GARAGE'))[1]['id']; x = await ev(LS); pruefe('Getrennt gespeichert', x[fz + '-km']['km'] == 80000 and len(x[fz + '-heft']) == 1 and {k: v for k, v in x.items() if k in alt} == alt, x)
        # Angefangener Eintrag geht beim Wechsel nicht still verloren
        await pg.click('#he-neu'); await pg.fill('#he-notiz', 'halb'); await ev("location.hash='garage'"); pg.once('dialog', lambda d: asyncio.ensure_future(d.dismiss())); await pg.locator('[data-fz]').first.click()
        await ev("location.hash='heft'"); pruefe('Wechsel fragt nach', await pg.input_value('#he-notiz') == 'halb'); await pg.click('#he-ab')

        # Später kommt ein Reparaturbuch dazu
        await ev("location.hash='garage'"); await pg.locator('[data-fz-aendern]').nth(1).click(); await pg.select_option('#ga-modell', 'vorlage'); await pg.fill('#ga-name', 'Mein Beispiel'); await pg.click('#ga-form .go')
        await pg.wait_for_function("MODELL&&MODELL.id=='vorlage'"); pruefe('Buch nachträglich, Heft bleibt', 'Reifen' in await pg.text_content('#he-liste') and await namen(pg) == ['Vespa LX 50', 'Mein Beispiel'] and 'Gespeichert' in await pg.inner_text('#ga-txt'))
        await pg.locator('[data-fz-aendern]').nth(1).click(); pruefe('Danach fest', await pg.is_disabled('#ga-modell')); await pg.click('#ga-ab')
        await waehle(pg, 'Mein Beispiel'); pruefe('Wörter passen zum Motorrad', 'Ganzes Motorrad prüfen' in await pg.inner_text('.big'), await pg.inner_text('.big')); pruefe('Keine Vespa-Texte', not await ev("/Vespa|Piaggio|Roller/.test([...document.querySelectorAll('main section:not([data-v=garage])')].map(e=>e.textContent).join())"), await ev("[...document.querySelectorAll('main section:not([data-v=garage])')].map(e=>e.textContent).join().match(/.{60}(Vespa|Piaggio|Roller).{30}/)"))
        await ev("location.hash='wissen'"); x = await pg.inner_text('.fehlt:not([hidden])'); pruefe('Lücke wird genannt', 'Batterie laden' in x and 'So fährt es' in x, x); await ev("location.hash='werte'"); await pg.wait_for_timeout(30); pruefe('Was entfällt, fehlt nicht', await pg.locator('.fehlt:not([hidden])').count() == 0)
        await ev("location.hash='plan'"); await pg.click('[data-t=licht]'); pruefe('Schalter mit eigenen Stellungen', 'Licht: aus' in await pg.inner_text('#tg'))
        await ev("location.hash='f-hupe'"); await pg.click('#f-hupe [data-go]'); pruefe('Defekt im eigenen Plan', await pg.input_value('#fault') == 'hod' and await ev('S.hupe') == 1 and await pg.locator('#sch .bad').count() == 1)
        await waehle(pg, 'Vespa LX 50'); await ev("location.hash='f-hupe'"); pruefe('Vespa hat wieder ihre eigenen Haken', await pg.is_checked('#c-hupe-1') and await pg.locator('#f-hupe .st input').count() > 1)

        # Wartung nach km oder Zeit, was zuerst kommt
        F = [([], 1000, 'unbekannt'), ([(5000, '2026-02-01')], 6000, 'spaeter'), ([(5000, '2026-02-01')], 11000, 'faellig'), ([(5000, '2025-03-01')], 6000, 'faellig'), ([(5000, '2025-04-01')], 6000, 'bald'), ([(5000, '2026-02-01')], None, 'spaeter'), ([(5000, '2025-01-01')], None, 'faellig')]
        for l, km, st in F:
            r = await ev("([l,km])=>faelligkeit({id:'x',alle:6000,jahre:1},l.map(x=>({km:x[0],datum:x[1],wart:['x']})),km,'2026-03-10')", [l, km]); pruefe(f'km oder Jahr {l} {km}: {st}', r['status'] == st and 'undefined' not in r['text'], r)

        # Zwei gleiche Modelle
        await anlegen(pg, 'vespa-lx50', 'Zweite Vespa'); await waehle(pg, 'Zweite Vespa'); await ev("location.hash='heft'"); pruefe('Gleiches Modell, eigenes Heft', 'Noch keine Einträge' in await pg.inner_text('#he-liste') and 'Vespa' in await pg.text_content('#fz-titel'))

        # Sicherung für alles
        await pg.goto(U + '#garage'); vor = await ev(LS)
        async with pg.expect_download() as d: await pg.click('#si-ex')
        f = tmp/'s.json'; await (await d.value).save_as(f); x = json.loads(f.read_text()); pruefe('Sicherung enthält alle', x['format'] == 2 and [q['name'] for q in x['fahrzeuge']] == ['Vespa LX 50', 'Mein Beispiel', 'Zweite Vespa'])
        n = await seite({}); await n.set_input_files('#si-datei', f); await n.wait_for_selector('#si-ja'); t = await n.inner_text('#si-frage'); pruefe('Rückfrage nennt alle', all(q in t for q in ('ganze Garage', 'Mein Beispiel', '80.000 km', 'Zweite Vespa')), t)
        voll = lambda d: {k: v for k, v in d.items() if v not in ({}, [], None)}
        await n.click('#si-ja'); pruefe('Hin und zurück gleich', voll(await n.evaluate(LS)) == voll(vor), await n.evaluate(LS)); pruefe('Garage sofort sichtbar', len(await namen(n)) == 3)
        n = await seite({'rollapp-garage': [{'id': 'fz-weg', 'modell': '', 'name': 'Muss weg'}], 'fz-weg-km': {'km': 5, 'datum': '2026-01-01'}}); await n.set_input_files('#si-datei', f); await n.click('#si-ja'); await n.wait_for_function("document.getElementById('ga-txt').textContent.includes('eingelesen')"); x = await n.evaluate(LS); pruefe('Ersetzt ganz, lässt nichts zurück', 'fz-weg-km' not in x and voll(x) == voll(vor), x)
        # Alte Sicherung (Format 1): nur die Vespa, andere Fahrzeuge bleiben
        g = tmp/'alt.json'; g.write_text(json.dumps({'app': 'rollapp', 'format': 1, 'modell': 'vespa-lx50', 'erstellt': '2026-01-01T00:00:00Z', 'daten': {k[11:]: v for k, v in alt.items()} | {'km': {'km': 777, 'datum': '2026-01-02'}}}))
        await n.set_input_files('#si-datei', g); await n.wait_for_selector('#si-ja'); t = await n.inner_text('#si-frage'); await n.click('#si-ja'); x = await n.evaluate(LS); pruefe('Alte Sicherung lesbar, Rest bleibt', x['vespa-lx50-km']['km'] == 777 and x[fz + '-km']['km'] == 80000 and len(x['rollapp-garage']) == 3 and 'Andere Fahrzeuge bleiben' in t, t)
        g.write_text(json.dumps({'app': 'rollapp', 'format': 1, 'modell': 'gibtsnicht', 'daten': {}})); await n.set_input_files('#si-datei', g); await n.wait_for_function("document.getElementById('si-txt').textContent.includes('kennt die App nicht')"); pruefe('Unbekanntes Modell abgelehnt', await n.evaluate(LS) == x)

        # Löschen, auch im zweiten Tab
        zwei = await pg.context.new_page(); zwei.on('pageerror', lambda e: E.append(str(e))); await zwei.goto(U); await waehle(zwei, 'Mein Beispiel'); await zwei.evaluate("location.hash='heft'"); await pg.goto(U + '#garage'); vor = await ev(LS)
        await pg.locator('[data-fz-aendern]').nth(1).click(); pg.once('dialog', lambda d: asyncio.ensure_future(d.dismiss())); await pg.click('#ga-weg'); pruefe('Löschen abgebrochen', await ev(LS) == vor)
        frage = []; pg.once('dialog', lambda d: (frage.append(d.message), asyncio.ensure_future(d.accept()))); await pg.click('#ga-weg'); x = await ev(LS); pruefe('Gelöscht mit allen Daten, andere bleiben', not any(k.startswith(fz) for k in x) and len(x['rollapp-garage']) == 2 and x['vespa-lx50-heft'] == alt['vespa-lx50-heft'] and '1 Eintrag' in frage[0], (frage, x))
        await zwei.wait_for_function("location.hash=='#garage'&&S.v=='garage'"); pruefe('Zweiter Tab verlässt das gelöschte Fahrzeug', len(await namen(zwei)) == 2); await zwei.close()
        for _ in range(2):
            await pg.locator('[data-fz-aendern]').first.click(); pg.once('dialog', lambda d: asyncio.ensure_future(d.accept())); await pg.click('#ga-weg'); await pg.wait_for_function("document.getElementById('ga-txt').textContent.includes('gelöscht')")
        await pg.goto(U + '#plan'); await pg.reload(); pruefe('Leere Garage', await ev('S.v') == 'garage' and await pg.is_visible('#ga-leer') and await ev(LS) == {'rollapp-garage': []}, await ev(LS))
        await anlegen(pg, 'vespa-lx50', 'Neustart'); await waehle(pg, 'Neustart'); pruefe('Neuer Anfang', await ev('S.heft.length') == 0)
        for name, sp in (('kaputt', {'rollapp-garage': '{x'}), ('falsch', {'rollapp-garage': [5, {'id': 1}]}), ('unbekanntes Modell', {'rollapp-garage': [{'id': 'fz-1', 'modell': 'zukunft', 'name': 'Z'}]})):
            n = await seite(sp); pruefe(f'Start mit Garage {name}', await n.is_visible('#ga-neu') and await n.evaluate('S.v') == 'garage')

        # Breite und Tippflächen
        lang = 'Donaudampfschifffahrtsgesellschaftsroller'[:40]
        for w in (320, 390, 820, 1180):
            n = await seite({'rollapp-garage': [{'id': 'vespa-lx50', 'modell': 'vespa-lx50', 'name': lang}, {'id': 'fz-1', 'modell': '', 'name': 'Auto'}]}, w); await n.click('#ga-neu')
            T = "()=>[...document.querySelectorAll('#kopf a,main section:not([hidden]) :is(#ga a,button,select,input,summary)')].filter(e=>e.offsetWidth&&!e.closest('.scroll')).filter(e=>{const r=e.getBoundingClientRect();return r.height<44||r.width<44||r.right>innerWidth}).map(e=>e.id||e.textContent).concat(document.documentElement.scrollWidth>innerWidth?['Seite zu breit']:[])"
            x = await n.evaluate(T); await n.click('#ga-ab'); await waehle(n, lang); x += await n.evaluate(T); pruefe(f'Tippflächen und Breite bei {w}', not x, x)
        pruefe('Keine Fehlermeldungen', not E, E); await b.close()
    shutil.rmtree(tmp); print('Fehlgeschlagen', ok.count(False)); sys.exit(not all(ok))
asyncio.run(main())
