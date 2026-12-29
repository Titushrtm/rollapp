"""Prüft Installierbarkeit, Offline-Betrieb und Update unter /rollapp/ wie auf GitHub Pages."""
import asyncio, functools, http.server, json, os, pathlib, re, shutil, subprocess, sys, tempfile, threading
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent


class Server:
    """Liefert den Ordner aus, der rollapp/ enthält. Absolute Pfade fallen damit als 404 auf."""
    def __init__(self, ordner, port=0):
        srv = self; self.sperre = None
        class H(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *a): pass
            def do_GET(self):
                if srv.sperre and srv.sperre in self.path: return self.send_error(404)
                super().do_GET()
        self.s = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(H, directory=str(ordner)))
        self.port = self.s.server_port
        threading.Thread(target=self.s.serve_forever, daemon=True).start()
    def aus(self): self.s.shutdown(); self.s.server_close()


async def main():
    ok = []
    def pruefe(name, wert):
        ok.append(bool(wert)); print('OK ' if wert else 'XX ', name)
    pruefe('sw.js ist aktuell', subprocess.run([sys.executable, str(ROOT/'werkzeug/version.py'), '--pruefen'], capture_output=True).returncode == 0)
    tmp = pathlib.Path(tempfile.mkdtemp()); app = tmp/'rollapp'
    shutil.copytree(ROOT, app, ignore=shutil.ignore_patterns('.git', 'node_modules'))
    srv = Server(tmp); U = f'http://127.0.0.1:{srv.port}/rollapp/'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
        c = await b.new_context(viewport={'width': 360, 'height': 780})
        pg = await c.new_page(); E = []; extern = []
        pg.on('pageerror', lambda e: E.append(str(e)))
        pg.on('request', lambda r: extern.append(r.url) if not r.url.startswith((U, 'data:', 'blob:')) else None)
        await pg.goto(U)
        await pg.wait_for_function("document.getElementById('offl').textContent.includes('Offline bereit')", timeout=15000)
        print('   ', await pg.inner_text('#offl'))
        pruefe('Kein Update-Hinweis beim ersten Besuch', await pg.is_hidden('#neu'))
        cdp = await c.new_cdp_session(pg)
        m = await cdp.send('Page.getAppManifest'); pruefe('Manifest ohne Fehler', not m['errors'] and m['url'].endswith('/rollapp/manifest.webmanifest'))
        i = await cdp.send('Page.getInstallabilityErrors'); x = [e['errorId'] for e in i['installabilityErrors'] if e['errorId'] != 'in-incognito']; pruefe(f'Installierbar {x}', not x)
        for ic in json.loads(m['data'])['icons'] + [{'src': 'icons/icon-180.png', 'sizes': '180x180'}]:
            g = await pg.evaluate("async s=>{const i=new Image;i.src=s;await i.decode();return i.naturalWidth+'x'+i.naturalHeight}", ic['src']); pruefe(f"Icon {ic['src']} {g}", g == ic['sizes'])
        # Daten der alten Fassung bleiben lesbar
        await pg.evaluate("localStorage.setItem('vespa-lx50-done','{\"c-hupe-1\":1}');localStorage.setItem('vespa-lx50-chk','{\"hupe\":0}');localStorage.setItem('vespa-lx50-mv','{\"0\":\"12,1\"}')")

        # Offline: Netz aus und Server aus
        port = srv.port; srv.aus(); await c.set_offline(True)
        pg2 = await c.new_page(); pg2.on('pageerror', lambda e: E.append(str(e)))
        await pg2.goto(U); await pg2.evaluate('document.fonts.ready')
        pruefe('Offline: Garage', 'Vespa LX 50' in await pg2.inner_text('#ga')); await pg2.click('[data-fz]'); pruefe('Offline: Startseite', 'Vespa LX 50' in await pg2.inner_text('#fz-titel'))
        pruefe('Offline: alle Schriften', await pg2.evaluate("Promise.all([400,500,700,800].map(w=>document.fonts.load(w+' 16px Jost'))).then(a=>a.every(x=>x.length&&x[0].status=='loaded'))"))
        for v in await pg2.evaluate("[...document.querySelectorAll('#nav a')].map(a=>a.hash.slice(1)).concat('check','garage')"):
            await pg2.goto(f'{U}?quelle=test#{v}'); await pg2.reload()
            pruefe(f'Offline: #{v}', await pg2.evaluate("v=>{const s=[...document.querySelectorAll('[data-v]')].filter(e=>!e.hidden);return s.length>0&&s.every(e=>e.dataset.v==v)&&s.some(e=>e.innerText.length>80)}", v))
        await pg2.goto(U + 'index.html#f-hupe'); await pg2.reload()
        pruefe('Offline: Haken aus alter Fassung', await pg2.is_checked('#c-hupe-1'))
        pruefe('Offline: Messwert aus alter Fassung', await pg2.input_value('#mv-0') == '12,1')
        await pg2.close(); await pg.close(); await c.set_offline(False)

        # Kaputtes Update: eine Datei fehlt, die alte Version muss bleiben
        srv = Server(tmp, port)
        def neue_version(n):
            f = app/'index.html'; f.write_text(re.sub('<title>.*?</title>', f'<title>NEU {n}</title>', f.read_text(encoding='utf-8')), encoding='utf-8')
            f = app/'js/version.js'; f.write_text(f.read_text(encoding='utf-8').replace('const VERSIONEN = [', f"const VERSIONEN = [{{ nr: '{n}', datum: '2030-01-01', neu: ['Neues {n}'] }},", 1), encoding='utf-8')
            subprocess.run([sys.executable, str(app/'werkzeug/version.py')], check=True, capture_output=True)
        neue_version(90)
        srv.sperre = 'jost-latin-800'
        pg = await c.new_page(); pg.on('pageerror', lambda e: E.append(str(e)))
        ladungen = []; pg.on('load', lambda _: ladungen.append(1))
        await pg.goto(U + '#werte')
        # Einen Versuch ganz abwarten, nicht nur eine feste Zeit
        x = await pg.evaluate('''async()=>{const r=await navigator.serviceWorker.getRegistration(),w=await new Promise(ok=>{if(r.installing)return ok(r.installing);r.addEventListener('updatefound',()=>ok(r.installing));r.update().catch(()=>{})});
            while(!['redundant','installed'].includes(w.state))await new Promise(z=>setTimeout(z,50));return[w.state,await caches.keys(),r.active.state]}''')
        pruefe(f'Unvollständiges Update wird verworfen {x}', x[0] == 'redundant' and len(x[1]) == 1 and x[2] == 'activated' and await pg.is_hidden('#neu') and not (await pg.title()).startswith('NEU'))

        # Automatisches Update
        SUCHE = 'navigator.serviceWorker.getRegistration().then(r=>r.update())'
        FERTIG = "async()=>{const r=await navigator.serviceWorker.getRegistration();for(let i=0;i<200&&!r.waiting;i++)await new Promise(z=>setTimeout(z,50));await new Promise(z=>setTimeout(z,400));return !!r.waiting}"
        async def sichtbar(s, ja):  # Wechsel in den Hintergrund nachstellen
            await s.evaluate("ja=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>!ja});document.dispatchEvent(new Event('visibilitychange'))}", ja)
        async def titel(s, n):
            try: await s.wait_for_function('t=>document.title==t', arg=f'NEU {n}', timeout=10000); return True
            except Exception: return False
        srv.sperre = None; n = len(ladungen); await pg.evaluate(SUCHE)
        pruefe('Unbenutzt: lädt von allein', await titel(pg, 90)); await pg.wait_for_timeout(500)
        pruefe('Genau einmal neu geladen, gleiche Ansicht', len(ladungen) == n + 1 and pg.url.endswith('#werte'), )
        pruefe('Hinweis nennt Version und Neues', 'Aktualisiert auf Version 90' in await pg.inner_text('#neu') and 'Neues 90' in await pg.inner_text('#neu'))
        await pg.screenshot(path=str(ROOT/'tests'/'pwa-update.png'))
        pruefe('Daten nach dem Update noch da', await pg.input_value('#mv-0') == '12,1'); pruefe('Alter Speicher gelöscht', len(await pg.evaluate('caches.keys()')) == 1)
        await pg.click('#neu-ok'); await pg.reload(); await pg.wait_for_timeout(300); pruefe('Hinweis kommt nur einmal', await pg.is_hidden('#neu'))

        neue_version(91); await pg.click('h2 >> visible=true'); n = len(ladungen); await pg.evaluate(SUCHE)
        pruefe('In Benutzung: wartet', await pg.evaluate(FERTIG) and len(ladungen) == n and await pg.title() == 'NEU 90')
        await pg.goto(U + '#heft'); await pg.click('#he-neu'); await pg.fill('#he-notiz', 'halb getippt'); await sichtbar(pg, False); await pg.wait_for_timeout(1800)
        pruefe('Offenes Formular bleibt, auch im Hintergrund', await pg.title() == 'NEU 90' and await pg.input_value('#he-notiz') == 'halb getippt')
        await sichtbar(pg, True); await pg.click('#he-form .go'); await pg.fill('#km-ein', '777'); await pg.evaluate('document.activeElement.blur()'); await sichtbar(pg, False); await pg.wait_for_timeout(1800)
        pruefe('Getippter Kilometerstand bleibt', await pg.title() == 'NEU 90'); await sichtbar(pg, True); await pg.click('#km-form button')
        await pg.goto(U + '#garage'); await pg.click('#ga-neu'); await pg.fill('#ga-name', 'halb'); await pg.evaluate('document.activeElement.blur()'); await sichtbar(pg, False); await pg.wait_for_timeout(1800)
        pruefe('Offenes Fahrzeug-Formular bleibt', await pg.title() == 'NEU 90'); await sichtbar(pg, True); await pg.click('#ga-ab')
        async with pg.expect_file_chooser() as w: await pg.click('#si-im')
        await w.value; await sichtbar(pg, False); await pg.wait_for_timeout(1800); pruefe('Offene Dateiauswahl bleibt', await pg.title() == 'NEU 90')
        await pg.evaluate("document.getElementById('si-datei').dispatchEvent(new Event('cancel'))"); await sichtbar(pg, True); await pg.goto(U + '#heft'); await pg.click('h2 >> visible=true')
        await sichtbar(pg, False); pruefe('Im Hintergrund: lädt', await titel(pg, 91)); pruefe('Eintrag und km noch da', 'halb getippt' in await pg.inner_text('#he-liste') and await pg.input_value('#km-ein') == '777')

        # Zwei Tabs: der benutzte darf nicht mitgerissen werden
        zwei = await c.new_page(); zwei.on('pageerror', lambda e: E.append(str(e))); await zwei.goto(U + '#heft'); await zwei.click('#he-neu'); await zwei.fill('#he-notiz', 'Tab 2')
        neue_version(92); await pg.reload(); await pg.evaluate(SUCHE); pruefe('Erster Tab lädt', await titel(pg, 92)); await zwei.wait_for_timeout(1800)
        pruefe('Zweiter Tab behält die Eingabe', await zwei.title() == 'NEU 91' and await zwei.input_value('#he-notiz') == 'Tab 2')
        await zwei.click('#he-form .go'); await sichtbar(zwei, False); pruefe('Danach lädt auch er', await titel(zwei, 92))

        # Update lag schon bereit, als die App geschlossen wurde
        neue_version(93); await pg.click('h2 >> visible=true'); await zwei.close(); await pg.evaluate(SUCHE); await pg.evaluate(FERTIG); drei = await c.new_page(); drei.on('pageerror', lambda e: E.append(str(e))); await drei.goto(U)
        pruefe('Beim nächsten Öffnen sofort aktuell', await titel(drei, 93)); pruefe('Startseite zeigt die Nummer', 'Version 93' in await drei.inner_text('#versionen') or 'Version 93' in await drei.text_content('#versionen'))
        # Mehrmals: Übernimmt die neue Version schon beim Laden, hängt Chromium in den meisten Fällen
        for n in (94, 95, 96, 97):
            neue_version(n); await drei.click('h1 >> visible=true'); await drei.evaluate(SUCHE); await drei.evaluate(FERTIG); vier = await c.new_page(); vier.on('pageerror', lambda e: E.append(str(e)))
            await vier.goto(U); pruefe(f'Neuer Tab bekommt Version {n}', await titel(vier, n)); await vier.close()
        # Seite älter als der Dienst: genau einmal neu laden, keine Schleife
        fuenf = await c.new_page(); l5 = []; fuenf.on('load', lambda _: l5.append(1))
        await fuenf.add_init_script("new MutationObserver((_,o)=>{if(document.documentElement){document.documentElement.dataset.version='alt';if(document.body)o.disconnect()}}).observe(document,{childList:true,subtree:true})")
        await fuenf.goto(U); await fuenf.wait_for_timeout(5000); pruefe('Veraltete Seite lädt genau einmal neu', len(l5) == 2)
        pruefe(f'Nichts von fremden Servern {extern}', not extern); pruefe(f'Keine Fehlermeldungen {E}', not E)
        await b.close(); srv.aus()
    shutil.rmtree(tmp)
    print('Fehlgeschlagen', ok.count(False)); sys.exit(not all(ok))
asyncio.run(main())
