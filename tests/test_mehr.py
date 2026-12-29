"""Prüft „Mehr dazu“: jedes Teil und jedes Kabel hat eine Erklärung, keine neuen Zahlen, Bedienung am Handy."""
import asyncio, os, pathlib, sys
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent


async def main():
    ok = []
    def pruefe(name, wert, info=''):
        ok.append(bool(wert)); print('OK ' if wert else 'XX ', name, '' if wert else info)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox', '--allow-file-access-from-files'])
        c = await b.new_context(viewport={'width': 390, 'height': 844}); pg = await c.new_page(); E = []; pg.on('pageerror', lambda e: E.append(str(e))); pg.set_default_timeout(5000)
        U = (ROOT/'index.html').as_uri(); await pg.goto(U + '#plan'); ev = pg.evaluate
        x = await ev('''()=>{const o=[];for(const [k,m] of Object.entries(MEHR)){if(!(k.startsWith('n-')?NET[k.slice(2)]:TEIL[k]||P[k]))o.push('unbekannt '+k);if(!m.w||!m.k||!m.p)o.push('unvollständig '+k);
            for(const f of m.f||[])if(!FEHLER.some(z=>z.id==f))o.push('Fehlerbild '+k+f);for(const l of m.x||[])if(!LEX.some(z=>z[0]==l))o.push('Wort '+k+l);if(m.m&&!MESS[m.m])o.push('Messart '+k)}
            for(const k in P)if(!MEHR[k])o.push('fehlt '+k);return o}''')
        pruefe('Verweise stimmen, jedes Teil hat Text', not x, x)
        x = await ev('''()=>{const z=t=>(t.match(/\\d+(?:[.,]\\d+)?/g)||[]),alt=new Set(z(JSON.stringify([FEHLER,ERK,MESS,LEX,VOR,WERK,WART,LADEN,CHECK,WERTE,P,F,NET,PINS,MECH])));
            return Object.entries({...MEHR,...Object.fromEntries(Object.entries(TEIL).map(([k,v])=>['T'+k,{w:v.join(' ')}]))}).flatMap(([k,m])=>z([m.w,m.k,m.p].join(' ')).filter(n=>!alt.has(n)).map(n=>k+':'+n))}''')
        pruefe('Keine Zahl, die nicht schon in den geprüften Inhalten steht', not x, x)
        # Alles im Plan antippen: Text da, und verschiedene Stellen heißen verschieden
        x = await ev('''()=>{const o=[],I=document.getElementById('info'),k=(e)=>e.dispatchEvent(new MouseEvent('click',{bubbles:true})),namen={};
            const teste=(sel,wer)=>{k(document.querySelector(sel));if(I.querySelector('.lang'))o.push('nicht zugeklappt '+wer);const m=I.querySelector('[data-mehr]');if(!m)return o.push('kein Knopf '+wer);k(m);if(!I.querySelector('.lang')||I.innerText.length<250||/undefined/.test(I.innerText))o.push('kein Text '+wer);return I.querySelector('.h').innerText};
            const kabel=document.querySelectorAll('#sch [data-w]').length;for(let i=0;i<kabel;i++)teste(`#sch [data-w="${i}"]`,'Kabel '+i);
            const t=[...document.querySelectorAll('#sch .cmp')].map(e=>e.dataset.k+'|'+e.dataset.i);t.forEach((id,i)=>{document.querySelectorAll('#sch .cmp')[i].setAttribute('data-test','');const n=teste('#sch [data-test]',id);(namen[n]??=new Set()).add(id)});
            for(const n in namen)if(namen[n].size>1&&!/^Blinker vorn$/.test(n))o.push('gleicher Name '+n+[...namen[n]]);return [o,kabel,t.length,Object.keys(namen).length]}''')
        pruefe(f'{x[1]} Kabel und {x[2]} Teile angetippt, {x[3]} verschiedene Namen', not x[0], x[0])
        await ev("document.querySelector('#sch [data-i=st2]').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); a = await pg.inner_text('#info')
        await ev("document.querySelector('#sch [data-i=st1]').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); d = await pg.inner_text('#info')
        pruefe('Ladespule und Speisespule haben eigene Texte', a.startswith('Ladespule') and d.startswith('Speisespule und Pickup'), (a, d))
        # Bedienung
        async def sichtbar(s):
            try: await pg.wait_for_selector(s, timeout=2000); return True
            except Exception: return False
        await pg.click('#info [data-mehr]'); pruefe('Aufgeklappt', await pg.get_attribute('#info [data-mehr]', 'aria-expanded') == 'true' and await ev("document.activeElement.hasAttribute('data-mehr')"))
        await ev("document.querySelector('#info .scr').scrollTop=100;document.querySelector('[data-t=horn]').click()"); pruefe('Schalter lassen Text offen und an der Stelle', await ev("document.querySelector('#info .scr').scrollTop") == 100)
        await pg.click('#info [data-mm]'); pruefe('Zur Messanleitung und zurück', await ev('location.hash') == '#wissen' and await sichtbar('#mmt a[href="#plan"]')); await pg.click('#mmt a[href="#plan"]'); pruefe('Auswahl noch da', 'Speisespule' in await pg.inner_text('#info'))
        await pg.click('#info [data-mehr]'); pruefe('Wieder zu', await pg.locator('#info .lang').count() == 0); await pg.click('#clr'); pruefe('Schließen', 'Tipp auf ein Kabel' in await pg.inner_text('#info'))
        await ev("location.hash='f-hupe'"); await pg.click('#f-hupe [data-mm]'); pruefe('Aus einer Anleitung geht es weiter zur Anleitung zurück', await sichtbar('#mmt a[href="#f-hupe"]'))
        await ev("location.hash='start'"); await pg.click('#parts [data-k=st]'); await pg.click('#parts [data-mehr]'); pruefe('Auch auf der Startseite', 'Dynamo' in await pg.inner_text('#parts')); await pg.click('#parts [data-mm]'); pruefe('Zurück zu den Teilen', await sichtbar('#mmt a[href="#start"]'))
        for w, h in ((320, 568), (390, 844), (844, 390), (820, 1180), (1180, 820)):
            await pg.set_viewport_size({'width': w, 'height': h}); await pg.goto(U + '#plan'); await pg.reload(); await pg.eval_on_selector('#sch [data-i=st1]', "e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true}))"); await pg.click('#info [data-mehr]')
            await ev("document.querySelector('.pbox').scrollIntoView()"); await pg.wait_for_timeout(50)
            x = await ev("()=>{const o=[],r=e=>e.getBoundingClientRect(),i=r(document.getElementById('info')),n=r(document.getElementById('nav'));if(i.top<n.bottom||i.bottom>innerHeight)o.push('Kasten '+[i.top,i.bottom]);const c=r(document.getElementById('clr'));if(c.top<n.bottom||c.width<44||c.height<44)o.push('Schließen');for(const e of document.querySelectorAll('#info button,#info a')){const b=r(e);if(b.height<44||b.right>i.right)o.push(e.textContent)}const s=document.querySelector('#info .scr');if(s.scrollWidth>s.clientWidth)o.push('breit');if(document.documentElement.scrollWidth>innerWidth)o.push('Seite breit');return o}")
            pruefe(f'Passt bei {w} x {h}', not x, x)
        pruefe('Keine Fehlermeldungen', not E, E); await b.close()
    print('Fehlgeschlagen', ok.count(False)); sys.exit(not all(ok))
asyncio.run(main())
