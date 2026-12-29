(()=>{
/* Schaltplan der Vespa Primavera 50 4T 3V Euro 5.
   Quelle: Werkstatthandbuch 1Q000857, Steckerlisten S. 80 bis 96, Sicherungen S. 74 und 75, Relais S. 70.
   Das Handbuch enthält keinen Gesamtplan. Verbunden ist, was laut Steckerlisten an beiden Enden zusammenpasst.
   Wo die Angaben sich widersprechen oder etwas fehlt, steht es im Text zum Kabel (NET). Farben und live() nur mit Beleg ändern.
   Nicht verwenden: S. 71 und S. 196 bis 208 nennen 20 A, andere Sicherungsnummern und einen Steuergerät-Stecker mit 20 Pins. Das passt nicht zur Euro-5-Version. */

/* Kabelfarben: Name, Farbwert, Kürzel, Name im Handbuch, 1 = dunkel, 2 = schwarz */
const C={rs:['rot','#d8232a','rt','Red',1],ne:['schwarz','#141414','sw','Black',2],bi:['weiß','#ffffff','ws','White'],gi:['gelb','#ffd21f','ge','Yellow'],ar:['orange','#ff8a1f','or','Orange'],bl:['blau','#1f62c9','bl','Blue',1],ve:['grün','#1f9a4a','gn','Green',1],gr:['grau','#9aa3a6','gr','Grey'],ma:['braun','#8a5428','br','Brown',1],vi:['violett','#8b46b8','vi','Purple',1],az:['hellblau','#6cc6ee','hb','Light blue, Sky blue'],ro:['rosa','#ff9db8','rs','Pink']};
const SYS={all:'Alles',pwr:'Strom und Laden',start:'Anlasser und Bremslicht',light:'Scheinwerfer',pos:'Rücklicht und USB',blink:'Blinker',horn:'Hupe und Tacho',inj:'Motor und Einspritzung',brems:'Bremsen und Reifen'};
const SHOW={all:['pwr','start','light','pos','blink','horn','inj'],pwr:['pwr'],start:['pwr','start'],light:['pwr','light'],pos:['pwr','pos'],blink:['pwr','blink'],horn:['pwr','horn'],inj:['pwr','inj'],brems:['pwr','start']};
/* Teile: Name, Systeme, Position im Bild, Lage, Aufgabe */
const P={
ta:['Tacho und Kontrolllampen','light blink horn inj',[92,29],'Im Lenkerkopf','Zeigt Tempo, Benzin und Kilometer. Hier leuchten auch die Motorlampe und die Reservelampe.'],
hd:['Scheinwerfer','light',[80,48],'Vorne im Lenkerkopf','LED für Abblendlicht und Fernlicht. Nur die Werkstatt kann ihn ersetzen.'],
hv:['Bremshebel mit Bremsschaltern','brems start',[122,34],'Am Lenker, rechts vorn, links hinten','Rechts bremst vorn, links bremst hinten. Zum Starten musst du einen davon ziehen.'],
sb:['Startknopf','start',[128,46],'Rechts am Lenker','Schickt das Startsignal zum Anlasserrelais.'],
ls:['Lichtschalter','light',[122,34],'Links am Lenker','Verteilt das Licht auf Braun (Abblendlicht) oder Violett (Fernlicht).'],
bs:['Blinkerschalter','blink',[122,34],'Links am Lenker','Verteilt den Blinktakt auf Rosa (links) oder Weiß/Blau (rechts).'],
hb:['Hupenknopf','horn',[122,34],'Links am Lenker','Schaltet Strom von Weiß auf Grau/Schwarz.'],
key:['Zündschloss','pwr',[118,78],'Vorne, innen am Beinschild','ON heißt startbereit. Bei CLOSE und LOCK kannst du den Schlüssel abziehen. Nie während der Fahrt drehen.'],
fu:['Kleine Sicherungen','pwr start light pos blink horn inj',[112,104],'Im vorderen Staufach','Jede schützt eine Gruppe von Teilen. Nur durch genau gleich starke ersetzen.'],
ecu:['Motorsteuergerät','inj start',[98,86],'Vorne hinter der inneren Verkleidung','Kleiner Computer. Steuert Einspritzung und Zündung und gibt den Anlasser frei.'],
br:['Blinkrelais','blink',[96,100],'Vorne hinter der inneren Verkleidung','Macht aus Dauerstrom das Blinken.'],
reg:['Spannungsregler','pwr',[92,114],'Vorne hinter der inneren Verkleidung','Macht aus dem Strom der Lichtmaschine Ladestrom für die Batterie.'],
ho:['Hupe','horn',[90,130],'Vorne hinter der Abdeckung','Bekommt Strom über Grau/Schwarz, solange du den Knopf drückst.'],
usb:['USB-Buchse','pos',[126,112],'Im vorderen Staufach','Schafft höchstens 500 mA. Geht nur bei Zündung an.'],
ob:['Diagnosebuchse (OBD)','pos inj',[126,156],'Unter der Batterieabdeckung im Trittbrett','Hier liest die Werkstatt Fehler aus.'],
bat:['Batterie und Hauptsicherung','pwr start',[142,166],'Unter der Gummiabdeckung in der Mitte vom Trittbrett','Batterie 12 V, 6 Ah. Direkt dabei sitzt die Hauptsicherung mit 15 A.'],
rel:['Anlasserrelais','start',[166,170],'Unter dem Trittbrett','Schaltet den starken Strom für den Anlasser. Muss beim Starten klicken.'],
zs:['Zündspule','inj',[166,170],'Unter dem Trittbrett','Macht aus 12 V die Hochspannung für die Zündkerze.'],
sp:['Zündkerze','inj',[188,152],'Am Motor hinter einer kleinen Klappe','NGK MR8BI-8, Abstand 0,7 bis 0,8 mm. Nur bei kaltem Motor ausbauen.'],
ei:['Einspritzdüse','inj',[206,130],'Unter dem Helmfach','Spritzt das Benzin fein in den Motor.'],
pu:['Benzinpumpe','inj',[246,116],'Im Tank','Drückt das Benzin mit 2,5 bar zur Einspritzdüse.'],
tg:['Tankgeber','horn',[246,116],'Im Tank, unter dem Helmfach','Meldet dem Tacho, wie voll der Tank ist.'],
tk:['Tankdeckel','inj',[222,92],'Unter der Sitzbank','Etwa 8 Liter. Mindestens 95 Oktan, höchstens E10. Kein Öl ins Benzin.'],
sm:['Anlasser','start',[214,166],'Am Motor','Bekommt über das Relais direkt Batteriestrom.'],
st:['Lichtmaschine mit Drehzahlgeber','pwr inj',[236,170],'Im Motor. Der Stecker sitzt nahe der Kühlhaube','Macht bei laufendem Motor Strom. Der Drehzahlgeber sagt dem Steuergerät, wann es zünden soll.'],
oe:['Motoröl mit Messstab','inj',[222,190],'Am Motor','Muss zwischen MIN und MAX stehen. Vor jeder Fahrt ansehen, spätestens alle 2.500 km.'],
gs:['Temposensor','horn',[66,182],'Am Vorderrad','Meldet dem Tacho, wie schnell sich das Rad dreht.'],
sv:['Scheibenbremse','brems',[62,190],'Am Vorderrad','Scheibe 200 mm mit Bremsflüssigkeit DOT 4.'],
sh:['Trommelbremse','brems',[262,190],'Am Hinterrad','Trommel 140 mm. Lässt sich nachstellen.'],
rv:['Vorderreifen','brems',[40,208],'Vorn','110/70-12, 1,8 bar bei kaltem Reifen.'],
rh:['Hinterreifen','brems',[284,208],'Hinten','120/70-12, 2,0 bar bei kaltem Reifen, zu zweit 2,2 bar.'],
bv:['Blinker vorn','blink',[74,98],'Vorne links und rechts','Birne 12 V 6 W, bernsteinfarben, Sockel BAZ9s.'],
bh:['Blinker hinten','blink',[300,138],'Hinten links und rechts','Birne 12 V 6 W, bernsteinfarben, Sockel BAZ9s.'],
rl:['Rücklicht und Bremslicht','pos start',[305,114],'Hinten','Das Bremslicht ist eine LED, das Rücklicht hat eine Birne mit 12 V 10 W.'],
kz:['Kennzeichenlicht','pos',[306,152],'Hinten am Kennzeichen','Birne 12 V 5 W.']};

/* Defekte: Name, Auswirkung, markiertes Teil, passendes Fehlerbild */
const FG={Strom:['h1','batt','gnd','keyb','reg','stat'],Sicherungen:['s3','s5','s6','s7','s8'],Starten:['brk','sbk','rel','smd','ecu','pump','inj','coil','pick','plug'],Licht:['lsw','hdb','led','kzb','blr','bulb'],Sonstiges:['hkn','hod','tgd']};
const F={none:['Kein Defekt','Alles arbeitet normal.'],
h1:['Hauptsicherung durch','Hier gezeigt: alles ist tot, auch der Motor. Such zuerst die Ursache.','hf1','alles'],
batt:['Batterie leer','Hier ganz leer gezeigt: Nichts geht. Ist sie nur schwach, leuchtet der Tacho noch und der Anlasser klickt oder dreht müde.','bat','klick'],
gnd:['Massekabel der Batterie locker','Wirkt wie eine leere Batterie, obwohl sie voll ist.','','alles'],
keyb:['Zündschloss gibt keinen Strom weiter','Orange bleibt tot, obwohl Rot/Schwarz Strom hat. Tacho, Blinker, Rücklicht und Motor gehen nicht.','key','alles'],
reg:['Regler defekt','Hier gezeigt: Er lädt nicht. Erst merkst du nichts, später ist die Batterie leer.','reg','leer'],
stat:['Lichtmaschine defekt','Es kommt kein Strom zum Regler. Die Batterie wird beim Fahren leer.','st2','leer'],
s3:['Sicherung 3 durch','Abblendlicht und Fernlicht sind tot. Alles andere geht.','f3','scheinwerfer'],
s5:['Sicherung 5 durch','Rücklicht, Kennzeichenlicht und USB sind tot. Bremslicht und Blinker gehen noch.','f5','standlicht'],
s6:['Sicherung 6 durch','Tacho, Blinker, Bremslicht, Hupe und Anlasser sind zusammen tot. Der Scheinwerfer geht noch.','f6','tacho'],
s7:['Sicherung 7 durch','Das Motorsteuergerät ist tot. Der Motor startet nicht und die Motorlampe bleibt dunkel.','f7','nostart'],
s8:['Sicherung 8 durch','Dem Tacho und der Diagnosebuchse fehlt der Dauerstrom. Blinker und Bremslicht gehen weiter. Was der Tacho dann noch zeigt, steht nicht im Handbuch.','f8','sicherung'],
brk:['Bremsschalter rechts defekt','Vorderbremse: kein Bremslicht und kein Start. Stell die Bremse auf „hinten“, dann geht beides wieder.','br1','bremslicht'],
sbk:['Startknopf defekt','Das Bremslicht leuchtet, aber das Relais klickt nicht.','sb','estart'],
rel:['Anlasserrelais defekt','Der Startbefehl kommt an, aber der Anlasser bekommt keinen Strom.','rel','estart'],
smd:['Anlasser defekt','Das Relais klickt und Strom kommt am Anlasser an, aber er dreht nicht.','sm','klick'],
ecu:['Motorsteuergerät ohne Funktion','Kein Funke, kein Benzin, kein Anlasser. Selten, darum zuerst Sicherung 7 und Stecker prüfen.','ecu','nostart'],
pump:['Benzinpumpe defekt','Der Anlasser dreht, aber es kommt kein Benzin an.','pu','nostart'],
inj:['Einspritzdüse defekt','Der Anlasser dreht, aber es wird kein Benzin eingespritzt.','ei','nostart'],
coil:['Zündspule defekt','Der Anlasser dreht, aber es gibt keine Hochspannung.','zs','nostart'],
pick:['Drehzahlgeber defekt','Das Steuergerät weiß nicht, wann es zünden soll. Kein Funke und kein Benzin.','st1','unterwegs'],
plug:['Zündkerze defekt','Die Hochspannung kommt an, aber es springt kein Funke.','sp','nostart'],
lsw:['Lichtschalter defekt','Gelb hat Strom, aber Braun und Violett nicht.','ls','scheinwerfer'],
hdb:['Abblendlicht defekt','Nur das Abblendlicht fehlt. Schalt auf Fernlicht: Das geht noch.','hd1','scheinwerfer'],
led:['Bremslicht-LED defekt','Kein Bremslicht, aber der Anlasser geht. Also sind Bremsschalter und Sicherung gut.','rl1','bremslicht'],
kzb:['Kennzeichenlicht: Birne durch','Nur das Kennzeichenlicht fehlt. Das Rücklicht geht, also ist Sicherung 5 gut.','kz','standlicht'],
blr:['Blinkrelais defekt','Kein Blinker geht, aber Tacho und Bremslicht gehen.','br','tacho'],
bulb:['Blinkerbirne vorn links durch','Nur diese eine Lampe bleibt dunkel.','bl1','einseitig'],
hkn:['Hupenknopf defekt','Grau/Schwarz bekommt beim Drücken keinen Strom.','hb','hupe'],
hod:['Hupe defekt','Am Kabel kommt beim Drücken Strom an, aber die Hupe bleibt still.','ho','hupe'],
tgd:['Tankgeber defekt','Die Tankanzeige stimmt nicht mehr. Schau in den Tank.','tg','']};

/* Beschreibung der Kabel */
const NET={
rs:'Von der Batterie zur Hauptsicherung und zum Anlasserrelais. Hat immer Strom, auch bei Zündung aus.',
rsne:'Von der Hauptsicherung zu Zündschloss, Regler und den Sicherungen 3, 7 und 8. Hat immer Strom.',
ar:'Vom Zündschloss zu den Sicherungen 5 und 6 und zum Motorsteuergerät. Hat Strom bei Zündung an.',
bi:'Hinter Sicherung 6. Versorgt Tacho, Bremsschalter und Hupenknopf. Hat Strom bei Zündung an.',
blb:'Zum Blinkrelais. Laut Sicherungsliste kommt der Strom von Sicherung 6. Dort nennt das Handbuch Weiß, am Relais aber Blau. Wo die Farbe wechselt, ist nicht belegt.',
gine:'Hinter Sicherung 5. Versorgt Rücklicht, Kennzeichenlicht, USB und Diagnosebuchse. Hat Strom bei Zündung an.',
gi:'Von Sicherung 3 zum Lichtrelais. Hat immer Strom.',
gi2:'Vom Lichtrelais zum Lichtschalter. Das Motorsteuergerät schaltet das Relais über Weiß/Schwarz. Wann genau, steht nicht im Handbuch. In der App geht es bei Zündung an.',
rsbi:'Von Sicherung 7 zum Motorsteuergerät. Hat immer Strom.',
grrs:'Von Sicherung 8 zum Tacho und zur Diagnosebuchse. Hat immer Strom.',
gi3:'Drei gelbe Kabel von der Lichtmaschine zum Regler. Führen Wechselstrom bei laufendem Motor.',
bivi:'Verbindet Regler und Motorsteuergerät. Eine genaue Beschreibung fehlt im Handbuch.',
bine:'Von den Bremsschaltern zum Bremslicht. Hat Strom nur bei gezogener Bremse. Dass auch der Startknopf hier hängt, ist aus der Steckerliste geschlossen: Ein anderes Kabel gibt es dort für ihn nicht.',
vi:'Vom Startknopf zum Anlasserrelais. Hat Strom, wenn du Bremse und Startknopf drückst.',
vebi:'Vom Anlasserrelais zum Motorsteuergerät. Erst wenn das Steuergerät hier Masse gibt, klickt das Relais. Am Relais heißt das Kabel Grün/Weiß, am Steuergerät Violett/Weiß.',
sm:'Vom Relais zum Anlasser. Dickes Kabel mit sehr hohem Strom.',
ma:'Vom Lichtschalter zum Abblendlicht.',
vih:'Vom Lichtschalter zum Fernlicht und zur Fernlichtlampe im Tacho.',
blne:'Blinktakt vom Relais zum Blinkerschalter.',
ro:'Blinker links. Hinten links nennt das Handbuch Rot statt Rosa.',
bibl:'Blinker rechts.',
grne:'Vom Hupenknopf zur Hupe. Achtung: Auch ein Kabel der Benzinpumpe ist grau/schwarz, das hat hiermit nichts zu tun.',
bive:'Vom Tankgeber zum Tacho.',
az:'Signal vom Temposensor zum Tacho.',
neve:'Masse des Temposensors, sie kommt vom Tacho.',
magi:'Vom Motorsteuergerät zur Motorlampe im Tacho. Das Steuergerät schaltet hier die Masse.',
nevi:'Strom vom Motorsteuergerät für Benzinpumpe, Einspritzdüse, Lambdasonde und zwei Ventile. An der Einspritzdüse nennt das Handbuch Schwarz/Grün.',
pmp:'Von der Benzinpumpe zum Motorsteuergerät. Das Steuergerät schaltet hier die Masse und lässt so die Pumpe laufen.',
rsgi:'Von der Einspritzdüse zum Motorsteuergerät. Das Steuergerät schaltet hier die Masse.',
rone:'Vom Motorsteuergerät zur Zündspule. Hier kommt der Befehl für den Funken. Nicht messen.',
hv:'Zündkabel von der Spule zur Kerze. Hochspannung, lebensgefährlich!',
pkp:'Signal vom Drehzahlgeber zum Motorsteuergerät, Plus.',
pkm:'Signal vom Drehzahlgeber zum Motorsteuergerät, Minus.',
m:'Masse. Der Rückweg des Stroms über Rahmen und Motor zu Batterie minus. Ein Massepunkt sitzt am Rahmen nahe der Batterie, einer am Anlasser.'};

/* Welches Kabel führt gerade Strom? */
function live(){const f=S.f,L={};
 L.rs=f!='batt'&&f!='gnd';L.rsne=L.rs&&f!='h1';L.ar=L.rsne&&!!S.key&&f!='keyb';
 L.bi=L.blb=L.ar&&f!='s6';L.gine=L.ar&&f!='s5';L.gi=L.rsne&&f!='s3';L.rsbi=L.rsne&&f!='s7';L.grrs=L.rsne&&f!='s8';
 L.ecu=L.ar&&L.rsbi&&f!='ecu';L.kann=L.ecu&&!['pump','inj','coil','pick','plug'].includes(f);if(!L.kann)S.run=0;
 L.gi3=!!S.run&&f!='stat';L.ch=L.gi3&&f!='reg';L.bivi=L.ch;
 L.gi2=L.gi&&L.ecu;L.ma=L.gi2&&!S.hi&&f!='lsw';L.vih=L.gi2&&!!S.hi&&f!='lsw';
 L.bine=L.bi&&(S.brake==1&&f!='brk'||S.brake==2);L.vi=L.bine&&!!S.start&&f!='sbk';L.vebi=L.vi&&L.ecu;L.sm=L.vebi&&f!='rel';L.mot=L.sm&&f!='smd';L.turn=!!S.run||L.mot;
 L.blne=L.bi&&f!='blr'&&!!S.bl;L.ro=L.blne&&S.bl==1;L.bibl=L.blne&&S.bl==2;L.grne=L.bi&&!!S.horn&&f!='hkn';L.hup=L.grne&&f!='hod';L.tank=L.bive=L.bi&&f!='tgd';
 L.pkp=L.pkm=L.turn&&f!='pick';L.nevi=L.ecu;L.pmp=L.ecu&&L.turn&&f!='pump';L.rsgi=L.ecu&&L.pkp&&f!='inj';L.rone=L.ecu&&L.pkp;L.hv=L.rone&&f!='coil';L.sp=L.hv&&f!='plug';
 L.mil=L.magi=L.ecu&&L.bi&&['pump','inj','coil','pick'].includes(f);return L}
/* Was zeigt ein Messgerät gegen den Rahmen? */
function volt(n){const d=L.ch?'14 bis 15 V bei höherer Drehzahl':'etwa 12 V',dc=x=>x?d:S.f=='batt'?'0 V oder viel zu wenig, Batterie leer':'0 V';
 switch(n){case'm':return'0 V, so soll es sein';case'rs':return S.f=='gnd'?'0 V gegen den Rahmen, aber etwa 12 V gegen Batterie minus':dc(L.rs);
 case'rsne':case'ar':case'bi':case'blb':case'gine':case'gi':case'gi2':case'rsbi':case'grrs':case'bine':case'vi':case'sm':case'ma':case'vih':case'grne':case'nevi':return dc(L[n]);
 case'blne':case'ro':case'bibl':return L[n]?'springt im Takt zwischen 0 und 12 V':'0 V';
 case'gi3':return L.gi3?'Wechselspannung. Besser den Widerstand messen, Motor aus: 0,2 bis 1 Ω':'0 V';
 case'bive':return L.bi?'je nach Füllstand verschieden':'0 V';case'rone':return'Nicht messen!';case'hv':return'Hochspannung. Nicht messen!';default:return''}}

/* Kleine Sicherung: Nummer, links oben x und y */
const fuse=(n,x,y)=>box('fu',x,y,44,28,'F'+n,'f'+n);
/* Platz im Stecker mit zwei Zeichen, etwas größer als pin */
const platz=(x,y,n)=>(O.s+=`<g pointer-events="none"><circle cx="${x}" cy="${y+Y}" r="12.5" fill="var(--ink)"/><text x="${x}" y="${y+Y+5}" text-anchor="middle" style="fill:var(--bg);font-weight:700">${n}</text></g>`);
/* Teilpläne: Höhe und Zeichnung. Jede Sicherung ist in dem Plan gezeichnet, den sie versorgt. */
const B={
pwr:[238,()=>{tx(80,38,'Batterie');tx(172,38,'Hauptsicherung');tx(285,38,'Zündschloss');box('bat',56,46,48,32,'–  +');w('ne','68 78 68 86','m',L.rsne);g(68,88,1);if(S.f=='gnd')O.s+=`<path d="M59 ${72+Y}l18 18m0-18l-18 18" stroke="var(--red)" stroke-width="5"/>`;
 w('rs','104 62 142 62','rs',L.rsne);dot(122,62);w('rs','122 62 122 84','rs',L.sm);tx(122,100,'zum Relais');box('bat',142,48,44,28,'15 A','hf1');
 w('rs-ne','186 62 268 62','rsne',L.ar,{l:[242,54]});dot(214,62);w('rs-ne','214 62 214 112','rsne',L.rsne);w('rs-ne','12 112 214 112','rsne',L.rsne,{l:[176,128]});dot(126,112);w('rs-ne','126 112 126 130','rsne',L.ch);
 swi('key',285,62,S.key&&S.f!='keyb');w('ar','302 62 328 62 328 216 26 216','ar',L.ar,{l:[314,54]});
 box('reg',92,130,68,48,'Regler');w('ne','92 154 72 154','m',L.ch);g(66,154);[140,154,168].forEach(y=>w('gi',`160 ${y} 232 ${y}`,'gi3',L.gi3,{ac:1,w:3,l:y==140?[218,134]:0}));box('st',232,130,80,48,'Licht-|maschine','st2');
 w('bi-vi','126 178 126 196','bivi',L.bivi);tx(136,199,'zum Steuergerät','start')}],
start:[358,()=>{dot(26,62);w('ar','26 62 56 62','ar',L.bine);fuse(6,56,48);w('bi','100 62 133 62','bi',L.bine,{l:[108,52]});dot(116,62);w('bi','116 62 116 122 133 122','bi',L.bine&&S.brake==2);
 swi('hv',150,62,S.brake==1&&S.f!='brk','br1');swi('hv',150,122,S.brake==2,'br2');tx(158,38,'Bremse vorn');tx(150,154,'Bremse hinten');
 w('bi-ne','167 62 262 62','bine',L.bine,{l:[234,54]});w('bi-ne','167 122 206 122 206 62','bine',L.bine&&(S.brake==2||L.vi));dot(206,62);dot(206,122);lamp('rl',276,62,L.bine&&S.f!='led',0,13,'rl1');w('ne','290 62 312 62','m',L.bine&&S.f!='led');g(314,62);tx(276,96,'Bremslicht');
 w('bi-ne','206 122 206 190 167 190','bine',L.vi,{l:[232,160]});swi('sb',150,190,S.start&&S.f!='sbk');tx(216,196,'Startknopf','start');w('vi','133 190 76 190 76 244 104 244','vi',L.vi,{l:[62,222]});
 box('rel',104,228,72,76,'Relais');pin(104,244,2);pin(104,288,3);w('ve-bi','94 288 76 288 76 332 120 332','vebi',L.vebi,{l:[101,322]});box('ecu',120,316,104,32,'Steuergerät','ecu1');
 w('rs','176 244 238 244','sm',L.sm,{l:[206,236],w:6});cmp('sm',`<circle cx="256" cy="${244+Y}" r="18" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/><text x="256" y="${249+Y}" text-anchor="middle" style="font-weight:800">${L.mot?'dreht':'M'}</text>`);w('ne','274 244 312 244','m',L.mot);g(314,244);tx(256,218,'Anlasser');w('rs','176 288 216 288','rs',L.sm,{w:6});tx(222,293,'von Batterie +','start')}],
light:[306,()=>{dot(12,62);w('rs-ne','12 62 56 62','rsne',L.ma||L.vih);fuse(3,56,48);w('gi','100 62 134 62','gi',L.gi2,{l:[116,54]});box('ls',134,42,70,40,'Licht-|relais','lr1');w('gi','204 62 234 62','gi2',L.ma||L.vih,{l:[218,54]});box('ls',234,40,78,64,'Licht-|schalter');
 w('ma','252 104 252 142 134 142','ma',L.ma,{l:[196,134]});lamp('hd',120,142,L.ma&&S.f!='hdb',0,13,'hd1');w('ne','106 142 74 142','m',L.ma&&S.f!='hdb');g(68,142);tx(120,174,'Abblendlicht');
 w('vi','292 104 292 206 134 206','vih',L.vih,{l:[256,198]});dot(214,206);lamp('hd',120,206,L.vih,0,13,'hd2');w('ne','106 206 74 206','m',L.vih);g(68,206);tx(120,238,'Fernlicht');
 w('vi','214 206 214 264 130 264','vih',L.vih);lamp('ta',120,264,L.vih,0,10,'ta6');w('ne','109 264 74 264','m',L.vih);g(68,264);tx(120,293,'Fernlichtlampe')}],
pos:[262,()=>{dot(26,62);w('ar','26 62 56 62','ar',L.gine);fuse(5,56,48);w('gi-ne','100 62 306 62','gine',L.gine,{l:[122,54]});[[150,'Rücklicht','rl','rl2'],[240,'Kennzeichen','kz','']].forEach(([x,t,k,id])=>{const o=L.gine&&!(k=='kz'&&S.f=='kzb');dot(x,62);w('gi-ne',`${x} 62 ${x} 82`,'gine',o);lamp(k,x,96,o,0,13,id);w('ne',`${x} 110 ${x} 118`,'m',o);g(x,118,1);tx(x,146,t)});
 w('gi-ne','306 62 306 186 210 186','gine',L.gine);dot(306,162);w('gi-ne','306 162 306 162 210 162','gine',0);box('usb',150,152,60,24,'USB');w('ne','150 164 116 164','m',0);g(110,164);box('ob',150,180,60,68,'OBD');w('ne','150 200 116 200','m',0);g(110,200);
 w('gr-rs','210 230 250 230','grrs',0,{l:[230,222]});tx(256,235,'Sicherung 8','start')}],
blink:[354,()=>{dot(26,64);w('ar','26 64 48 64','ar',L.blne);fuse(6,48,50);w('bi','92 64 106 64','bi',L.blne);w('bl','106 64 132 64','blb',L.blne,{l:[112,54]});box('br',132,46,62,36,'Relais');w('bl-ne','194 64 252 64 252 88','blne',L.blne,{l:[222,56]});
 cmp('bs',`<rect x="218" y="${88+Y}" width="68" height="36" rx="5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/><path d="M252 ${92+Y}L${S.bl==1?236:S.bl==2?268:252} ${118+Y}" stroke="var(--red)" stroke-width="3.5"/>`);tx(294,60,'Blinker-|schalter');
 w('ro','236 124 236 146 76 146','ro',L.ro,{l:[111,139]});w('bi-bl','268 124 268 258 76 258','bibl',L.bibl,{l:[111,251]});
 [[76,'links|vorn','bv'],[146,'links|hinten','bh'],[216,'Kontrolle|links','ta']].forEach(([x,t,k])=>{const o=L.ro&&!(S.f=='bulb'&&k=='bv');w('ro',`${x} 146 ${x} 158`,'ro',o);lamp(k,x,171,o,1,13,k=='bv'?'bl1':k=='ta'?'ta7':'');g(x,186,1);tx(x,212,t)});
 [[76,'rechts|vorn','bv'],[146,'rechts|hinten','bh'],[216,'Kontrolle|rechts','ta']].forEach(([x,t,k])=>{w('bi-bl',`${x} 258 ${x} 270`,'bibl',L.bibl);lamp(k,x,283,L.bibl,1,13,k=='ta'?'ta7':'');g(x,298,1);tx(x,324,t)})}],
horn:[304,()=>{dot(26,62);w('ar','26 62 48 62','ar',L.bi);fuse(6,48,48);w('bi','92 62 133 62','bi',L.hup,{l:[108,52]});dot(112,62);swi('hb',150,62,S.horn&&S.f!='hkn');w('gr-ne','167 62 236 62','grne',L.hup,{l:[202,54]});cmp('ho',`<path d="M236 ${50+Y}h12l16-12v48l-16-12h-12z" fill="${L.hup?'#ffe45c':'var(--bg)'}" stroke="var(--ink)" stroke-width="2.5"/>`);w('ne','266 62 312 62','m',L.hup);g(314,62);tx(150,96,'Knopf');tx(250,104,'Hupe');
 w('bi','112 62 112 146 124 146','bi',L.bi);box('ta',134,124,70,162,'Tacho','ta0');platz(134,146,19);dot(12,190);w('rs-ne','12 190 48 190','rsne',0);fuse(8,48,176);w('gr-rs','92 190 124 190','grrs',0,{l:[108,182]});platz(134,190,20);w('ne','124 260 90 260','m',L.bi);g(84,260);platz(134,260,17);
 platz(204,146,12);w('bi-ve','214 146 252 146','bive',L.tank,{l:[232,138]});box('tg',252,126,62,40,'Tank-|geber');w('ne','283 166 283 174','m',L.tank);g(283,174,1);
 platz(204,204,14);w('az','214 204 252 204','az',0,{l:[232,196]});platz(204,228,8);w('ne-ve','214 228 252 228','neve',0,{l:[230,244]});box('gs',252,194,66,44,'Tempo-|sensor');
 platz(204,268,16);w('ma-gi','214 268 236 268','magi',L.mil);box('ecu',236,254,98,30,'Steuergerät','ecu1')}],
inj:[440,()=>{box('ecu',236,44,92,352,'Motor-|steuer-|gerät');dot(12,62);w('rs-ne','12 62 56 62','rsne',L.ecu);fuse(7,56,48);w('rs-bi','100 62 226 62','rsbi',L.ecu,{l:[176,54]});platz(236,62,'M2');
 dot(26,100);w('ar','26 100 226 100','ar',L.ecu,{l:[176,92]});platz(236,100,'J1');
 w('ne-vi','226 138 60 138 60 224','nevi',L.nevi,{l:[176,130]});platz(236,138,'M1');dot(60,180);w('ne-vi','60 180 96 180','nevi',L.pmp);box('pu',96,164,72,32,'Pumpe');w('gr-ne','168 180 226 180','pmp',L.pmp,{l:[196,172]});platz(236,180,'L1');
 w('ne-vi','60 224 96 224','nevi',L.rsgi);box('ei',96,208,72,32,'Düse');w('rs-gi','168 224 226 224','rsgi',L.rsgi,{l:[196,216]});platz(236,224,'L2');
 box('zs',96,252,72,32,'Spule');w('ro-ne','168 268 226 268','rone',L.rone,{l:[196,260]});platz(236,268,'M4');w('ne','96 268 60 268 60 290','hv',L.hv,{w:7});cmp('sp',`<rect x="50" y="${290+Y}" width="20" height="26" rx="3" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/>${L.sp?`<path class="blk" d="M60 ${316+Y}l-6 9h8l-5 10" fill="none" stroke="var(--red)" stroke-width="3.5"/>`:''}`);g(60,336,1);tx(60,364,'Kerze');
 box('st',96,304,72,50,'Drehzahl-|geber','st1');w('rs','168 314 226 314','pkp',L.pkp,{l:[196,306]});platz(236,314,'B3');w('ma','168 342 226 342','pkm',L.pkp,{l:[196,360]});platz(236,342,'G4');
 lamp('ta',126,384,L.mil,0,13,'ta8');w('ma-gi','140 384 226 384','magi',L.mil,{l:[196,402]});platz(236,384,'F2');tx(126,416,'Motorlampe');w('ne','290 396 290 408','m',L.ecu);g(290,408,1)}]};
/* Leitungen am linken Rand, die mehrere Teilpläne verbinden */
const schienen=rail=>{rail(12,'rs-ne','rsne',['pwr',112],[['light',62],['horn',190],['inj',62]],L.rsne);rail(26,'ar','ar',['pwr',216],[['start',62],['pos',62],['blink',64],['horn',62],['inj',100]],L.ar)};

const SCHALTER={
liste:[['key','Zündung'],['run','Motor läuft'],['start','Startknopf'],['horn','Hupe'],['hi','Fernlicht'],['brake','Bremse',['los','vorn','hinten']],['bl','Blinker',['aus','links','rechts']]],
anfang:{key:1,run:1,brake:0,start:0,bl:1,hi:0,horn:0},
umgelegt(k){if(k=='run'&&S.run)S.key=1},
startet:()=>L.mot&&!S.run&&L.kann,
danach:{run:1,start:0},
zeige(s,f){const st=s=='start'||['pump','inj','coil','pick','plug','ecu'].includes(f);return{key:1,run:+!st,bl:1,brake:+st,horn:+(s=='horn'),start:+(st&&!['brk','led'].includes(f)),hi:0}},
defekt(alt){if(['pump','inj','coil','pick','plug','ecu','s7','h1','batt','gnd','keyb'].includes(alt)||S.f=='none')S.run=S.key}};

Object.assign(BUCH,{C,SYS,SHOW,P,FG,F,NET,live,volt,B,schienen,SCHALTER});
})();
