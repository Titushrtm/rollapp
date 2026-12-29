(()=>{
/* BEISPIEL-Schaltplan, erfunden. Echte Kabelwege und Farben nur aus einem Schaltplan übernehmen und die Quelle nennen.
   Breite ist immer 340. Zeichenhilfen aus js/schaltplan.js: w Kabel, box Kasten, lamp Lampe, swi Schalter, pin, dot, tx Text, g Masse, cmp eigenes. */

/* Kabelfarben: Name, Farbwert, Kürzel, Kürzel im Plan des Herstellers, 1 = dunkel, 2 = schwarz */
const C={rt:['rot','#d8232a','rt','R',1],sw:['schwarz','#141414','sw','B',2],ge:['gelb','#ffd21f','ge','Y']};
/* Systeme (all ist Pflicht) und welche Teilpläne sie zeigen */
const SYS={all:'Alles',pwr:'Strom und Hupe',licht:'Licht'};
const SHOW={all:['pwr','licht'],pwr:['pwr'],licht:['licht']};
/* Teile: Name, Systeme, Stelle im Bild, Lage, Aufgabe */
const P={
bat:['Batterie','pwr',[170,120],'BEISPIEL unter der Sitzbank','Speichert den Strom.'],
fu:['Sicherung','pwr licht',[200,110],'BEISPIEL neben der Batterie','Schützt die Kabel.'],
key:['Zündschloss','pwr licht',[90,70],'BEISPIEL vorne','Schaltet den Strom ein.'],
hb:['Hupenknopf','pwr',[84,56],'BEISPIEL am Lenker','Schaltet die Hupe.'],
ho:['Hupe','pwr',[80,110],'BEISPIEL vorne','Macht laut.'],
ls:['Lichtschalter','licht',[90,50],'BEISPIEL am Lenker','Schaltet das Licht.'],
hd:['Scheinwerfer','licht',[64,80],'BEISPIEL vorne','Macht Licht.']};
/* Defekte: Name, Auswirkung, markiertes Teil, Fehlerbild. FG: Gruppen für die Auswahl. none ist Pflicht. */
const FG={Strom:['fuse','hod']};
const F={none:['Kein Defekt','Alles arbeitet normal.'],fuse:['Sicherung durch','Hupe und Licht sind tot.','fu','tot'],hod:['Hupe defekt','Nur die Hupe ist still.','ho','hupe']};
/* Kabel */
const NET={plus:'Von der Batterie zur Sicherung und zum Zündschloss.',an:'Plus, sobald die Zündung an ist.',hupe:'Vom Knopf zur Hupe.',licht:'Vom Lichtschalter zum Scheinwerfer.',m:'Masse, der Rückweg über den Rahmen.'};
/* Welches Kabel führt gerade Strom? S: Stellung der Schalter, S.f: Defekt */
function live(){const L={};L.plus=S.f!='fuse';L.an=L.plus&&S.key;L.hupe=L.an&&S.hupe;L.laut=L.hupe&&S.f!='hod';L.licht=L.an&&S.licht==2;return L}
/* Was zeigt ein Messgerät gegen den Rahmen? */
const volt=n=>n=='m'?'0 V, so soll es sein':L[n]?'Batteriespannung':'0 V';
/* Teilpläne: Höhe und Zeichnung. w(Farbe, Weg, Kabel, Strom an?, {l: Stelle der Beschriftung}) */
const B={
pwr:[190,()=>{box('bat',20,46,48,32,'+  –');w('sw','32 78 32 92','m',L.plus);g(32,94,1);w('rt','68 62 100 62','plus',1,{l:[84,54]});box('fu',100,48,42,28,'BSP');w('rt','142 62 183 62','plus',L.plus);swi('key',200,62,S.key);
 w('ge','217 62 300 62 300 140 217 140','an',L.an,{l:[258,54]});swi('hb',200,140,S.hupe);w('ge','183 140 142 140','hupe',L.hupe,{l:[162,132]});box('ho',84,124,58,32,L.laut?'laut':'Hupe');w('sw','84 140 60 140','m',L.hupe);g(54,140);tx(200,38,'Zündschloss');tx(200,174,'Knopf')}],
licht:[120,()=>{w('ge','300 62 217 62','an',L.an,{l:[258,54]});dot(300,62);swi('ls',200,62,S.licht==2);w('ge','183 62 120 62','licht',L.licht,{l:[150,54]});lamp('hd',106,62,L.licht);w('sw','92 62 60 62','m',L.licht);g(54,62);tx(106,98,'Scheinwerfer');tx(200,98,'Schalter')}]};
/* Leitungen, die mehrere Teilpläne verbinden: rail(x, Farbe, Kabel, [von, y], [[nach, y]], Strom an?) */
const schienen=rail=>rail(300,'ge','an',['pwr',140],[['licht',62]],L.an);

/* Schalter über dem Plan: [Kennung, Name, Stellungen]. Pflicht, wenn es einen Plan gibt: liste, anfang und zeige. */
const SCHALTER={
liste:[['key','Zündung'],['hupe','Hupe'],['licht','Licht',['aus','Stand','an']]],
anfang:{key:1,hupe:0,licht:2},
zeige:(s,f)=>({key:1,hupe:+(f=='hod'),licht:2})};

Object.assign(BUCH,{C,SYS,SHOW,P,FG,F,NET,live,volt,B,schienen,SCHALTER});
})();
