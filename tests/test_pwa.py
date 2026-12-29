"""Prüft Installierbarkeit, Offline-Betrieb und Update unter /rollapp/ wie auf GitHub Pages."""
import asyncio, functools, http.server, json, os, pathlib, shutil, subprocess, sys, tempfile, threading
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
        await pg.wait_for_function("document.getElementById('offl').textContent.startsWith('Offline bereit')", timeout=15000)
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
        pruefe('Offline: Startseite', 'Vespa LX 50' in await pg2.inner_text('h1'))
        pruefe('Offline: alle Schriften', await pg2.evaluate("Promise.all([400,500,700,800].map(w=>document.fonts.load(w+' 16px Jost'))).then(a=>a.every(x=>x.length&&x[0].status=='loaded'))"))
        for v in await pg2.evaluate("[...document.querySelectorAll('#nav a')].map(a=>a.hash.slice(1)).concat('check')"):
            await pg2.goto(f'{U}?quelle=test#{v}'); await pg2.reload()
            pruefe(f'Offline: #{v}', await pg2.evaluate("v=>{const s=[...document.querySelectorAll('[data-v]')].filter(e=>!e.hidden);return s.length>0&&s.every(e=>e.dataset.v==v)&&s.some(e=>e.innerText.length>80)}", v))
        await pg2.goto(U + 'index.html#f-hupe'); await pg2.reload()
        pruefe('Offline: Haken aus alter Fassung', await pg2.is_checked('#c-hupe-1'))
        pruefe('Offline: Messwert aus alter Fassung', await pg2.input_value('#mv-0') == '12,1')
        await pg2.close(); await pg.close(); await c.set_offline(False)

        # Kaputtes Update: eine Datei fehlt, die alte Version muss bleiben
        srv = Server(tmp, port)
        f = app/'index.html'; f.write_text(f.read_text(encoding='utf-8').replace('<title>', '<title>NEU '), encoding='utf-8')
        subprocess.run([sys.executable, str(app/'werkzeug/version.py')], check=True, capture_output=True)
        srv.sperre = 'jost-latin-800'
        pg = await c.new_page(); pg.on('pageerror', lambda e: E.append(str(e)))
        ladungen = []; pg.on('load', lambda _: ladungen.append(1))
        await pg.goto(U + '#werte')
        # Einen Versuch ganz abwarten, nicht nur eine feste Zeit
        x = await pg.evaluate('''async()=>{const r=await navigator.serviceWorker.getRegistration(),w=await new Promise(ok=>{if(r.installing)return ok(r.installing);r.addEventListener('updatefound',()=>ok(r.installing));r.update().catch(()=>{})});
            while(!['redundant','installed'].includes(w.state))await new Promise(z=>setTimeout(z,50));return[w.state,await caches.keys(),r.active.state]}''')
        pruefe(f'Unvollständiges Update wird verworfen {x}', x[0] == 'redundant' and len(x[1]) == 1 and x[2] == 'activated' and await pg.is_hidden('#neu') and not (await pg.title()).startswith('NEU'))

        # Richtiges Update: nur Hinweis, Neuladen erst nach dem Tippen
        srv.sperre = None; await pg.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update())')
        await pg.wait_for_selector('#neu:not([hidden])', timeout=15000); await pg.wait_for_timeout(500)
        pruefe('Hinweis da, kein automatisches Neuladen', len(ladungen) == 1 and not (await pg.title()).startswith('NEU'))
        await pg.screenshot(path=str(ROOT/'tests'/'pwa-update.png'))
        await pg.click('#neu-nein'); pruefe('Später blendet aus', await pg.is_hidden('#neu'))
        zwei = await c.new_page(); await zwei.goto(U); await zwei.wait_for_selector('#neu:not([hidden])')
        pruefe('Hinweis kommt beim nächsten Öffnen wieder', True)
        await pg.reload(); await pg.wait_for_selector('#neu:not([hidden])'); n = len(ladungen)
        async with pg.expect_navigation(): await pg.click('#neu-ja')
        await pg.wait_for_timeout(500)
        pruefe('Nach dem Tippen läuft die neue Version', (await pg.title()).startswith('NEU') and len(ladungen) == n + 1 and pg.url.endswith('#werte'))
        pruefe('Daten nach dem Update noch da', await pg.input_value('#mv-0') == '12,1')
        pruefe('Alter Speicher gelöscht', len(await pg.evaluate('caches.keys()')) == 1)
        pruefe('Zweiter Tab lädt nicht von allein neu', not (await zwei.title()).startswith('NEU'))
        async with zwei.expect_navigation(): await zwei.click('#neu-ja')
        pruefe('Zweiter Tab lädt nach dem Tippen', (await zwei.title()).startswith('NEU'))
        pruefe(f'Nichts von fremden Servern {extern}', not extern); pruefe(f'Keine Fehlermeldungen {E}', not E)
        await b.close(); srv.aus()
    shutil.rmtree(tmp)
    print('Fehlgeschlagen', ok.count(False)); sys.exit(not all(ok))
asyncio.run(main())
