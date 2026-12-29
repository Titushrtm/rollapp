import os,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
import asyncio,re,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox','--allow-file-access-from-files'])
        c=await b.new_context(viewport={'width':360,'height':760},device_scale_factor=1.3)
        pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        U=(ROOT/'index.html').as_uri()
        await pg.goto(U);ev=pg.evaluate
        print('Daten',await ev('''()=>{const o=[],ids=FEHLER.map(f=>f.id);if(new Set(ids).size!=ids.length)o.push('doppelte id');
 const opt=[...document.querySelectorAll('#fault option')].map(x=>x.value),sy=[...document.querySelectorAll('#chips1 button')].map(x=>x.dataset.s);
 for(const f of FEHLER){if(f.go){const[s,x]=f.go.split(',');if(!sy.includes(s)||!opt.includes(x))o.push('go '+f.id)}for(const s of f.s)if(Array.isArray(s)&&!MESS[s[0]])o.push('mess '+f.id);for(const u of f.u)if(u.length!=3||![1,2,3].includes(u[2]))o.push('u '+f.id);if(!KAT[f.c])o.push('kat')
  const t=[f.w,...f.s.flat()].join(' ');for(const m of t.matchAll(/„([^“]+)“/g)){const z=m[1];if(/lies|wie bei/.test(t.slice(Math.max(0,m.index-12),m.index))&&!FEHLER.some(x=>x.t.startsWith(z)))o.push('Verweis '+f.id+': '+z)}}
 const seen=new Set(),ziel=new Set();let pf=0;const go=k=>{if(k[0]=='!'){pf++;const i=k.slice(1).split('|')[0];if(!ids.includes(i))o.push('Ziel '+k);ziel.add(i);return}if(!BAUM[k]){o.push('Knoten '+k);return}seen.add(k);BAUM[k][2].forEach(a=>go(a[1]))};go('a');
 for(const k in BAUM)if(!seen.has(k))o.push('verwaist '+k);const nie=ids.filter(i=>!ziel.has(i));
 for(const k in ERK)ERK[k][1].forEach(i=>ids.includes(i)||o.push('ERK '+i));return{fehler:o,Fehlerbilder:ids.length,Schritte:FEHLER.reduce((a,f)=>a+f.s.length,0),Defekte:opt.length-1,Pfade:pf,ohneFrage:nie}}'''))
        # Links und Ansichten
        print('Links',await ev("[...document.querySelectorAll('a[href^=\"#\"]')].filter(a=>!['garage','start','fehler','check','plan','wissen','werte','heft'].includes(a.hash.slice(1))&&!document.getElementById(a.hash.slice(1))).map(a=>a.hash)"))
        click=lambda s:ev(f"document.querySelector(`{s}`).dispatchEvent(new MouseEvent('click',{{bubbles:true,cancelable:true}}))")
        # alle Defekte: was leuchtet, was sagt das Messgeraet
        await pg.goto(U+'#plan')
        st='''()=>{const g=(k,s='circle[fill="#ffe45c"]')=>[...document.querySelectorAll(`#sch .cmp[data-k=${k}]`)].map(e=>+!!e.querySelector(s)).join('');return ['rl','hd','ta','bv','bh'].map(k=>k+g(k)).join(' ')+' Hupe'+g('ho','path[fill="#ffe45c"]')+' Anl:'+document.querySelector('#sch [data-k=sm] text').textContent+' Funke'+g('sp','path.blk')+' Motor '+(document.querySelector('[data-t=run]').ariaPressed=='true'?1:0)+' rot:'+document.querySelectorAll('#sch .bad').length}'''
        for run in (1,0):
            print('--- Motor laeuft, Bremse vorn, Hupe' if run else '--- Motor steht, Bremse vorn, Startknopf')
            for f in await ev("[...document.querySelectorAll('#fault option')].map(o=>o.value)"):
                await pg.goto(U+'#plan');await pg.reload();await click('[data-t=brake]');await click('[data-t=horn]')
                if not run: await click('[data-t=run]');await click('[data-t=start]')
                await pg.select_option('#fault',f)
                if not run and await ev("document.querySelector('[data-t=run]').ariaPressed")=='true': await click('[data-t=run]')
                print(f.ljust(6),await ev(st))
        # Antippen aller Kabel in mehreren Zustaenden
        r=[]
        for f in ['none','batt','gnd','fuse','kill']:
            await pg.select_option('#fault',f)
            r+=await ev('''()=>{const I=document.getElementById('info'),bad=[];for(let i=0;i<document.querySelectorAll('#sch [data-w]').length;i++){document.querySelector(`#sch [data-w="${i}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));if(/undefined|zeigt jetzt:\\s*</.test(I.innerText+I.innerHTML)||I.innerText.length<40)bad.push(i+I.innerText)}return bad}''')
        print('Kabelinfo',r)
        # Buttons in Anleitungen
        r=await ev('''async()=>{const o=[];const w=()=>new Promise(r=>setTimeout(r,60));for(const f of FEHLER){location.hash='f-'+f.id;await w();const d=document.getElementById('f-'+f.id);if(!d.open||d.closest('[data-v]').hidden)o.push('auf '+f.id);for(const b of d.querySelectorAll('[data-go],[data-mm]')){b.click();await w();const h=location.hash;if(!['#plan','#wissen'].includes(h))o.push(f.id+h);const z=document.querySelector((h=='#plan'?'#fix':'#mmt')+' a');if(!z||z.hash!='#f-'+f.id)o.push('zurueck '+f.id+' '+h);location.hash='f-'+f.id;await w()}}return o}''')
        print('Knoepfe',r)
        # Suche
        await pg.goto(U+'#fehler');await pg.reload()
        for q in ['Blinker','ruckelt','Öl','xyz']:
            await pg.fill('#q',q);print('Suche',q,await ev("[...document.querySelectorAll('#fl details')].filter(d=>!d.hidden).length"),await ev("document.getElementById('leer').hidden"))
        await pg.fill('#q','')
        # Haken bleibt nach Neuladen
        await ev("location.hash='f-hupe'");await pg.wait_for_timeout(100);await pg.check('#c-hupe-1');await pg.reload();await pg.wait_for_timeout(150);print('Haken',await pg.is_checked('#c-hupe-1'))
        # Breite in allen Ansichten bei 320 und 360 mit allem offen
        for w in (320,360,412,768,1200):
            await pg.set_viewport_size({'width':w,'height':800})
            for v in ['start','fehler','check','plan','wissen','werte','heft']:
                await ev(f"location.hash='{v}'");await ev("document.querySelectorAll('details').forEach(d=>d.open=true)");await pg.wait_for_timeout(60)
                x=await ev("[document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('section:not([hidden]) *')].filter(e=>!e.closest('svg,.scroll')&&e.getBoundingClientRect().right>innerWidth+1).length]")
                if x!=[0,0]: print('BREITE',w,v,x)
        # Textueberlappung in den Zeichnungen
        ov='''id=>{const v=document.getElementById(id),vb=v.viewBox.baseVal,o=[];const t=[...v.querySelectorAll('text')].map(e=>{const b=e.getBBox();return[e.textContent,b.x,b.y+3,b.x+b.width,b.y+b.height-3]});t.forEach((a,i)=>{if(a[1]<vb.x||a[3]>vb.x+vb.width+.5)o.push('RAND '+a[0]);t.slice(i+1).forEach(b=>{if(a[1]<b[3]&&b[1]<a[3]&&a[2]<b[4]&&b[2]<a[4])o.push(a[0]+'/'+b[0])})});return o}'''
        await ev("location.hash='wissen'");await pg.wait_for_timeout(80)
        for m in ['dc','volt','cont','ohm','ac']:
            await click(f'#mms [data-mm={m}]');print('mm',m,await ev(ov,'mm'))
        print('eng',await ev(ov,'eng'),'fuel',await ev(ov,'fuel'))
        await ev("location.hash='plan'");await pg.wait_for_timeout(80);print('sch',await ev(ov,'sch'));await ev("location.hash='start'");await pg.wait_for_timeout(80);
        for s in ['all','ign','pwr','start','light','blink','horn','oil','choke']:
            await click(f'#chips1 [data-s={s}]');x=await ev(ov,'bike');x and print('bike',s,x)
        print('Fehlermeldungen',errs);await b.close()
asyncio.run(main())
