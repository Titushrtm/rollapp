"""Prüft jedes Fahrzeug aus modelle/liste.js und die Vorlage: Verweise, Schaltplan in jedem Zustand, Quellen, Breite.
    python3 tests/test_modelle.py            alle
    python3 tests/test_modelle.py vespa-lx50 nur dieses
"""
import asyncio, json, os, pathlib, re, shutil, sys, tempfile
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
VORLAGE = "{id:'vorlage',name:'BEISPIEL 125',titel:'BEISPIEL 125',text:'BEISPIEL',art:'motorrad',entfaellt:['stecker'],dateien:['_vorlage/inhalte.js','_vorlage/diagnose.js','_vorlage/schaltplan.js','_vorlage/bild.js','_vorlage/mehr.js']},"

def kopie():
    """Kopie der App, in deren Liste auch die Vorlage steht"""
    z = pathlib.Path(tempfile.mkdtemp())/'app'
    shutil.copytree(ROOT, z, ignore=shutil.ignore_patterns('.git', 'node_modules', '*.png'))
    f = z/'modelle/liste.js'; t = f.read_text(encoding='utf-8'); assert t.count('const MODELLE = [') == 1
    f.write_text(t.replace('const MODELLE = [', 'const MODELLE = [' + VORLAGE), encoding='utf-8'); return z

DATEN = r'''()=>{const o=[],x=(ok,t)=>{if(!ok)o.push(t)},ids=FEHLER.map(f=>f.id),doppelt=a=>new Set(a).size!=a.length,fb=(i,wo)=>x(ids.includes(i),`Fehlerbild „${i}“ fehlt (${wo})`);
 x(/^[a-z0-9-]{1,40}$/.test(MODELL.id)&&!/^(fz-|rollapp)/.test(MODELL.id),'id des Modells');x(['roller','moped','motorrad','auto'].includes(MODELL.art),'art');for(const k of ['name','titel','text'])x(MODELL[k],k+' fehlt');
 for(const b of MODELL.entfaellt||[])x(BEREICHE[b]&&!hat(b),'entfaellt: '+b);
 x(TEXTE.quellen,'TEXTE.quellen fehlt');x(!FEHLER.length||/Sicherheit/.test(TEXTE.warnung||''),'TEXTE.warnung fehlt');for(const k in BUCH)x(BUCH[k]!=null,'leer: '+k);
 x(!doppelt(ids),'Fehlerbild doppelt');for(const f of FEHLER){x(/^[a-z0-9]+$/.test(f.id),'Kennung '+f.id);x(KAT[f.c],'Gruppe '+f.id);x(f.t&&f.w&&f.s.length&&f.u.length,'unvollständig '+f.id);
  for(const s of f.s)if(Array.isArray(s))x(MESS[s[0]]&&s[1],'Messart '+f.id);for(const u of f.u)x(u.length==3&&[1,2,3].includes(u[2]),'Ursache '+f.id);if(f.go&&B){const [s,d]=f.go.split(',');x(SYS[s]&&F[d],'go '+f.id)}}
 if(BAUM){const seen=new Set(),geh=k=>{if(k[0]=='!'){const [i,t]=k.slice(1).split('|');fb(i,'Fragen');x(t,'Ursache fehlt '+k);return}if(seen.has(k))return;x(BAUM[k],'Frage '+k);if(!BAUM[k])return;seen.add(k);BAUM[k][2].forEach(a=>geh(a[1]))};geh('a');for(const k in BAUM)x(seen.has(k),'Frage nie erreicht '+k)}
 for(const k in MESS)x(['dc','volt','cont','ohm','ac'].includes(k)&&MESS[k].length==5,'Messart '+k);
 const ck=CHECK.flatMap(g=>g[2].map(q=>q[0]));x(!doppelt(ck),'Check doppelt');let z=1;const rnd=()=>(z=z*48271%2147483647)/2147483647;
 for(let i=0;i<4000;i++){const c={};for(const k of ck){const q=rnd();if(q<.4)c[k]=0;else if(q<.8)c[k]=1}const r=diagnose(c);r.forEach(e=>fb(e[0],'Diagnose'));x(r.length||!ck.some(k=>c[k]===0),'Diagnose findet nichts: '+Object.keys(c).filter(k=>c[k]===0));if(o.length>20)return o}
 WERTE.forEach(w=>{x(w.length==4&&0||w.length==3||w.length==9,'Messwert '+w[0]);if(w.length==9){x(w[3]<=w[4],'min/max '+w[0]);fb(w[8],w[0]);x([w[3],w[4]].every(z=>bewerte(w,z==1?'1,0':String(z))[0]),'Grenzen '+w[0])}});
 const wt=WART.map(w=>w[1]).join(' ');x(!doppelt(WARTPLAN.map(p=>p.id)),'Wartung doppelt');for(const p of WARTPLAN){x(/^[a-z0-9-]+$/.test(p.id)&&(p.alle>0||p.jahre>0),'Wartung '+p.id);x(wt.includes(p.t),'nicht in WART: '+p.t)}
 if(B||BILD){x(ERK.all&&SYS.all,'all fehlt');for(const k in SYS){x(ERK[k],'ERK '+k);(ERK[k]?.[1]||[]).forEach(i=>fb(i,'ERK '+k))}for(const k in P){x(P[k].length==5,'Teil '+k);P[k][1].split(' ').forEach(s=>x(SYS[s],`Teil ${k}: System ${s}`))}UEBERSICHT.ohne.forEach(k=>x(P[k],'UEBERSICHT '+k));Object.values(WEGE).flat().forEach(([c])=>c.split('-').forEach(q=>x(C[q],'Farbe '+q)))}
 if(B){for(const k in SYS){x(SHOW[k],'SHOW '+k);(SHOW[k]||[]).forEach(b=>x(B[b]&&SYS[b],'Teilplan '+b))}const g=Object.values(FG).flat();x(!doppelt(g)&&g.length==Object.keys(F).length-1&&F.none,'FG und F passen nicht');for(const k of g)if(F[k][3])fb(F[k][3],'Defekt '+k);
  const fest='v sys f net part teil mehr gas wz q kat mm back von done chk mv heft km'.split(' ');for(const [k,,st] of SCHALTER.liste){x(!fest.includes(k),'Schalter heißt wie ein Name der App: '+k);x(k in SCHALTER.anfang,'Anfang '+k);x(!st||SCHALTER.anfang[k]<st.length,'Stellung '+k)}}
 for(const [k,m] of Object.entries(MEHR)){x(k.startsWith('n-')?NET[k.slice(2)]:TEIL[k]||P[k],'MEHR unbekannt '+k);x(m.w&&m.k&&m.p,'MEHR unvollständig '+k);(m.f||[]).forEach(i=>fb(i,'MEHR '+k));(m.x||[]).forEach(l=>x(LEX.some(q=>q[0]==l),'Wort '+l));x(!m.m||MESS[m.m],'MEHR Messart '+k)}
 if(B){for(const k in P)x(MEHR[k],'MEHR fehlt '+k)}return [...new Set(o)]}'''
PLAN = r'''()=>{if(!B)return[[],0];const o=new Set,t=e=>document.getElementById(e).innerHTML;let n=0;const c=s=>document.querySelector(s).click(),schlecht=wo=>{for(const i of ['sch','bike','parts','info','erk1','erk2','tg','eff'])if(/undefined|NaN|null/.test(t(i)))o.add(i+' '+wo);n++};
 for(const s in SYS){c(`#chips2 [data-s="${s}"]`);for(const f in F){const e=document.getElementById('fault');e.value=f;e.dispatchEvent(new Event('change'));schlecht(s+' '+f);if(F[f][2]&&s=='all'&&!document.querySelector('#sch .bad'))o.add('Defekt nicht markiert '+f);
   for(const [k,,st] of SCHALTER.liste)for(let i=0;i<(st?st.length:2);i++){c(`[data-t="${k}"]`);schlecht([s,f,k,i].join(' '))}
   if(s=='all'){W.forEach(([,net],i)=>{if(!NET[net])o.add('Kabel ohne Text '+net);document.querySelector(`#sch [data-w="${i}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));if(!MEHR['n-'+net])o.add('MEHR fehlt n-'+net);if(/zeigt jetzt:\s*</.test(t('info')))o.add('Messwert leer '+net);schlecht('Kabel '+net+' '+f)});for(const g of document.querySelectorAll('#sch .cmp'))if(!P[g.dataset.k])o.add('Teil '+g.dataset.k)}}}
 for(const f of FEHLER)if(f.go){const [s,d]=f.go.split(',');for(const k in SCHALTER.zeige(s,d))if(!(k in SCHALTER.anfang))o.add('zeige '+k)}return[[...o],n]}'''
RAND = r'''()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('Seite zu breit');for(const a of document.querySelectorAll('a[href^="#"]'))if(!ANSICHTEN.includes(a.hash.slice(1))&&!document.getElementById(a.hash.slice(1)))o.push('Link '+a.hash);
 for(const v of document.querySelectorAll('#sch,#bike')){const b=v.viewBox.baseVal;if(b&&v.getBoundingClientRect().width)for(const t of v.querySelectorAll('text')){const r=t.getBBox();if(r.x<b.x-.5||r.x+r.width>b.x+b.width+.5)o.push('Text am Rand: '+t.textContent)}}return o}'''


async def main():
    ok = []
    def pruefe(name, x, info=''):
        ok.append(not x); print('XX ' if x else 'OK ', name, x or '', info)
    app = kopie(); nur = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox', '--allow-file-access-from-files'])
        U = (app/'index.html').as_uri(); pg = await b.new_page(); await pg.goto(U)
        alle = await pg.evaluate('MODELLE'); pruefe('Kennungen eindeutig', len({m['id'] for m in alle}) != len(alle))
        ordner = {d.name for d in (ROOT/'modelle').iterdir() if d.is_dir()} - {'_vorlage', 'gemeinsam'}; benutzt = {d.split('/')[0] for m in alle for d in m['dateien']}
        pruefe('Jeder Ordner steht in der Liste', sorted(ordner - benutzt)); unbekannt = set(nur) - {m['id'] for m in alle}; pruefe('Gesuchte Modelle gibt es', sorted(unbekannt))
        for m in alle:
            if nur and m['id'] not in nur: continue
            print('---', m['name']); fehlt = [d for d in m['dateien'] if not (app/'modelle'/d).exists()]; pruefe('Dateien vorhanden', fehlt)
            if m['id'] != 'vorlage': pruefe('Nichts mehr aus der Vorlage', [d for d in m['dateien'] if 'BEISPIEL' in (app/'modelle'/d).read_text(encoding='utf-8')] + (['liste.js'] if 'BEISPIEL' in json.dumps(m) else []))
            c = await b.new_context(viewport={'width': 320, 'height': 700}, reduced_motion='reduce'); s = await c.new_page(); E = []; s.on('pageerror', lambda e: E.append(str(e)))
            await s.add_init_script(f"localStorage.setItem('rollapp-garage',JSON.stringify([{{id:'fz-t',modell:'{m['id']}',name:'Test'}}]))"); await s.goto(U + '#start')
            pruefe('Buch geladen', not await s.evaluate('MODELL&&MODELL.id==%r' % m['id'])); pruefe('Verweise und Pflichtangaben', await s.evaluate(DATEN))
            x, n = await s.evaluate(PLAN); pruefe('Schaltplan', x, f'{n} Zustände')
            for v in ('start', 'fehler', 'check', 'plan', 'wissen', 'werte', 'heft'):
                await s.goto(U + '#' + v); await s.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); x = await s.evaluate(RAND)
                if x: pruefe(f'Ansicht {v}', x)
            print('    Fehlt noch:', ', '.join(await s.evaluate("Object.keys(BEREICHE).filter(b=>!hat(b)&&!(MODELL.entfaellt||[]).includes(b)).map(b=>BEREICHE[b][0])")) or 'nichts')
            pruefe('Keine Fehlermeldungen', E); await c.close()
        await b.close()
    shutil.rmtree(app.parent); print('Fehlgeschlagen', ok.count(False)); sys.exit(not all(ok))
if __name__ == '__main__': asyncio.run(main())
