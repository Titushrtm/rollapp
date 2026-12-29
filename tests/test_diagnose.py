import os,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
import asyncio
from playwright.async_api import async_playwright
ERW={'fuse':'alles','batt':'alles','gnd':'alles','keyb':'alles','oil':'estart','reg':'blinker','brk':'brems','sbk':'estart','rel':'estart','smd':'estart','cdi':'nostart','kill':'nostart','sup':'nostart','pu':'nostart','plug':'nostart','nokill':'nichtaus','stat':'fahrlicht','lsw':'fahrlicht','hdb':'birne','bsw':'blinker','bulb':'einseitig','hod':'hupe','tgd':'tankuhr','low':'oel','none':None,'chg':None}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox','--allow-file-access-from-files'])
        c=await b.new_context(viewport={'width':360,'height':780},device_scale_factor=1.3);await c.grant_permissions(['clipboard-read','clipboard-write'])
        pg=await c.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)));U=(ROOT/'index.html').as_uri();ev=pg.evaluate
        # Jeden simulierten Defekt mit dem Rundum-Check finden
        lese='''()=>{const g=(k,s='circle[fill="#ffe45c"]')=>[...document.querySelectorAll(`#sch .cmp[data-k=${k}]`)].map(e=>+!!e.querySelector(s));return{rl:g('rl'),hd:g('hd'),ta:g('ta'),bv:g('bv'),bh:g('bh'),ho:g('ho','path[fill="#ffe45c"]')[0],uhr:+!!document.querySelector('#sch .cmp path[d*="l8 -12"]'),dreht:+(document.querySelector('#sch [data-k=sm] text').textContent=='dreht'),sp:g('sp','path.blk')[0],run:+(document.querySelector('[data-t=run]').ariaPressed=='true')}}'''
        cl=lambda t:ev(f"document.querySelector('[data-t={t}]').click()")
        schlecht=0
        for f,w in ERW.items():
            await pg.goto(U+'#plan');await pg.reload();await cl('run');await pg.select_option('#fault',f)
            if (await ev(lese))['run']: await cl('run')
            C={}
            await cl('horn');await cl('brake');a=await ev(lese);C.update(hupe=a['ho'],tank=a['uhr'],sv=a['rl'][0],bl=int(a['bv'][0] and a['bh'][0]),oel=1-a['ta'][0])
            await cl('brake');a=await ev(lese);C['sh']=a['rl'][0];await cl('bl');a=await ev(lese);C['br']=int(a['bv'][1] and a['bh'][1])
            await cl('start');a=await ev(lese);C['start']=a['dreht'];await cl('start')
            await cl('run');a=await ev(lese);C['an']=a['run']
            if a['run']:
                C['abbl']=a['hd'][1];C['rueck']=a['rl'][1];await cl('hi');C['fern']=(await ev(lese))['hd'][2];await cl('key');C['aus']=1-(await ev(lese))['run']
            r=await ev('c=>diagnose(c)',C);ids=[x[0] for x in r]
            ok=(ids==[] if w is None else ids[:1]==[w]);schlecht+=not ok
            print('OK ' if ok else 'XX ',f,[(x[0],x[1]) for x in r])
        print('Abweichungen',schlecht)
        print('Ziele',await ev("()=>{const ids=FEHLER.map(f=>f.id),o=[],ks=CHECK.flatMap(g=>g[2].map(x=>x[0]));for(let i=0;i<20000;i++){const c={};for(const k of ks){const z=Math.random();if(z<.4)c[k]=0;else if(z<.8)c[k]=1}for(const x of diagnose(c))if(!ids.includes(x[0]))o.push(x[0]);const hat=ks.some(k=>c[k]===0);if(hat&&!diagnose(c).length)o.push('leer '+JSON.stringify(Object.keys(c).filter(k=>c[k]===0)))}return [...new Set(o)].slice(0,8)}"))
        print('Werte',await ev("[[0,'12,7'],[0,'12.1'],[2,'950'],[2,'OL'],[2,'1'],[3,'145'],[3,'5'],[5,'44'],[8,'17'],[11,'0,65'],[0,'abc'],[4,'3']].map(([i,v])=>WERTE[i][0]+' '+v+': '+JSON.stringify(bewerte(WERTE[i],v)))"))
        # Bedienung
        await pg.goto(U+'#check');await pg.reload();await pg.wait_for_timeout(200);await pg.screenshot(path=str(ROOT/'tests'/'n0.png'))
        for k,j in [('leck',1),('hupe',1),('sv',0),('sh',0),('bl',0),('br',0),('start',0)]: await pg.click(f'[data-k1={k}][data-j="{j}"]')
        await ev("document.getElementById('ergs').scrollIntoView()");await pg.wait_for_timeout(200);await pg.screenshot(path=str(ROOT/'tests'/'n1.png'))
        await ev("location.hash='werte'");await pg.wait_for_timeout(150);await pg.fill('#mv-0','12,1');await pg.fill('#mv-2','960');await pg.fill('#mv-3','OL');await pg.screenshot(path=str(ROOT/'tests'/'n2.png'))
        await ev("location.hash='f-estart'");await pg.wait_for_timeout(150);await pg.check('#c-estart-0');await pg.check('#c-estart-1')
        await ev("location.hash='check'");await pg.wait_for_timeout(100);await pg.click('#bk');await pg.wait_for_timeout(200);print(await pg.inner_text('#bkt'));print(await ev("navigator.clipboard.readText()"))
        await pg.goto(U+'#start');await pg.reload();await pg.wait_for_timeout(250);await pg.screenshot(path=str(ROOT/'tests'/'n3.png'));await pg.goto(U+'#plan');await pg.reload();await pg.wait_for_timeout(250);await pg.screenshot(path=str(ROOT/'tests'/'n4.png'))
        await ev("document.querySelector('#chips2 [data-s=blink]').click()");await pg.screenshot(path=str(ROOT/'tests'/'n5.png'),full_page=True)
        await pg.goto(U+'#werte');await pg.reload();print('Werte bleiben',await pg.input_value('#mv-0'))
        await pg.goto(U+'#check');await pg.click('#ckr');print('neu',await pg.inner_text('#ckn'))
        await pg.set_viewport_size({'width':1200,'height':900})
        for i,v in enumerate(['start','check','plan','werte']): await pg.goto(U+'#'+v);await pg.reload();await pg.wait_for_timeout(200);await pg.screenshot(path=str(ROOT/'tests'/f'nd{i}.png'))
        print('Fehler',E);await b.close()
asyncio.run(main())
