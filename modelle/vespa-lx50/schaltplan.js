(()=>{
/* Schaltplan der Vespa LX 50 2T: Kabel, Teile, Defekte und welches Kabel wann Strom führt.
   Quelle: Piaggio-Schaltplan. Kabelwege, Farben und live() nur mit Beleg ändern.
   Gezeichnet wird in js/schaltplan.js, dort stehen auch die Zeichenhilfen w, box, lamp, swi, pin, dot, tx, g. */

/* Kabelfarben: Name, Farbwert, Kürzel, Kürzel im Piaggio-Plan, 1 = dunkel, 2 = schwarz (dann sind die Stromstriche weiß) */
const C={rs:['rot','#d8232a','rt','Rs',1],ne:['schwarz','#141414','sw','Ne',2],bi:['weiß','#ffffff','ws','Bi'],gi:['gelb','#ffd21f','ge','Gi'],bl:['blau','#1f62c9','bl','Bl',1],ve:['grün','#1f9a4a','gn','Ve',1],gr:['grau','#9aa3a6','gr','Gr'],ma:['braun','#8a5428','br','Ma'],vi:['violett','#8b46b8','vi','Vi'],ar:['orange','#ff8a1f','or','Ar'],az:['hellblau','#6cc6ee','hb','Az'],ro:['rosa','#ff9db8','rs','Ro']};
/* Systeme und welche Teilpläne sie zeigen */
const SYS={all:'Alles',ign:'Zündung',pwr:'Strom und Laden',start:'Anlasser und Bremslicht',light:'Licht',blink:'Blinker',horn:'Hupe und Tank',oil:'Öllampe',choke:'Choke'};
const SHOW={all:['ign','pwr','oil','start','blink','horn','light','choke'],ign:['ign'],pwr:['pwr'],start:['pwr','oil','start'],light:['light'],blink:['pwr','oil','blink'],horn:['pwr','horn'],oil:['pwr','oil'],choke:['pwr','oil','light','choke']};
/* Teile: Name, Systeme, Position im Rollerbild, Lage, Aufgabe/Prüfung */
const P={
reg:['Regler','pwr light blink oil choke',[99,92],'Vorne hinter der Hupenabdeckung','Regelt Licht und Ladung und enthält das Blinkrelais. Bei hoher Drehzahl nie mehr als 16 V.'],
key:['Zündschloss','ign pwr start blink horn choke',[116,84],'Vorne, innen am Beinschild','Gibt 12 V auf Weiß. In Stellung AUS legt es Grün an Masse, dann stirbt die Zündung ab.'],
hd:['Scheinwerfer','light',[80,46],'Im Lenkerkopf','Birne 12 V 35/35 W. Leuchtet nur bei laufendem Motor, ohne Sicherung.'],
ls:['Lichtschalter','light',[104,40],'Am Lenker','Schaltet Gelb/Schwarz auf Braun (Abblendlicht) oder Violett (Fernlicht).'],
bs:['Blinkerschalter','blink',[104,40],'Am Lenker','Verteilt den Blinktakt auf Rosa (links) oder Weiß/Blau (rechts).'],
sb:['Startknopf','start',[104,40],'Am Lenker','Bekommt nur Strom, wenn eine Bremse gezogen ist.'],
br:['Bremslichtschalter','start',[88,52],'An den beiden Bremshebeln','Zwei Schalter parallel. Einer reicht für Bremslicht und Start.'],
hb:['Hupenknopf','horn',[104,40],'Am Lenker','Schaltet 12 V von Weiß auf Grau/Schwarz.'],
ho:['Hupe','horn',[88,104],'Vorne hinter der Hupenabdeckung','Arbeitet mit Gleichstrom aus der Batterie.'],
ta:['Tacho und Kontrollen','light oil blink horn',[92,29],'Im Lenkerkopf','Drei Beleuchtungsbirnen plus Kontrolllampen und Tankuhr.'],
bat:['Batterie 12 V','pwr start blink horn oil choke',[186,113],'Unter der Sitzbank im Batteriefach','Ruhespannung geladen etwa 12,6 V oder mehr. Beim Abklemmen immer Minus zuerst.'],
fu:['Sicherung 7,5 A','pwr start blink horn',[172,128],'Links neben dem Batteriefach','Schützt Blinker, Hupe, Bremslicht, Startknopf und Ladung. Zündung und Fahrlicht laufen ohne sie.'],
rel:['Anlasserrelais','start',[206,124],'Neben der Batterie','Pins: 30 Batterie, 87 Anlasser, 86 Startknopf, 85 Masse. Muss beim Starten klicken.'],
cdi:['CDI mit Zündspule','ign',[196,140],'Unter dem Helmfach, nahe Vergaser','Zündkabel zur Kerze verfolgen, dann findest du sie. Erst Stator und Kabel messen, dann tauschen.'],
sp:['Zündkerze','ign',[176,158],'Hinter der mittleren Klappe','Champion RN2C, Abstand 0,6 bis 0,7 mm, 25 bis 30 Nm, alle 5.000 km neu.'],
st:['Lichtmaschine (Stator)','ign pwr light',[222,170],'Im Motor hinter Polrad und Lüfter','Hat drei Spulengruppen: Zündung, Licht, Laden. Alles am 6-poligen Motorstecker messbar.'],
pl:['Motorstecker 6-polig','ign pwr light',[206,190],'Unten am Motor nahe Hauptständer','Grau, Gelb, Rot, Grün, Weiß, Blau. Hier misst du den Stator ohne den Motor zu öffnen.'],
sm:['Anlasser','start',[238,154],'Am Motorgehäuse','Bekommt über das Relais direkt Batteriestrom, ohne Sicherung.'],
ec:['E-Choke','choke',[218,138],'Am Vergaser','Kalt etwa 35 Ω. Bekommt nur bei laufendem Motor Strom und schließt durch Wärme.'],
hz:['Vergaserheizung','choke',[232,130],'Am Vergaser','Wärmt den Vergaser bei Kälte. Ein eigenes Steuergerät schaltet sie.'],
tg:['Tankgeber','horn',[262,112],'Oben auf dem Tank unter der Sitzbank','Schwarz ist Masse, Weiß/Grün geht zur Uhr, Gelb/Grün zur Reservelampe.'],
ol:['Ölstandgeber','oil start blink choke',[280,124],'Im Öltank','Achtung: Durch seinen Stecker läuft der Strom für Bremslicht, Startknopf und Blinker.'],
rl:['Rücklicht und Bremslicht','light start',[303,118],'Hinten','Eine Birne 12 V 5/21 W: 5 W Rücklicht, 21 W Bremslicht.'],
bv:['Blinker vorn','blink',[70,96],'Vorne links und rechts','Je 12 V 10 W.'],
bh:['Blinker hinten','blink',[298,136],'Hinten links und rechts','Je 12 V 10 W.']};

/* Defekte: Name, Auswirkung, markiertes Teil, passendes Fehlerbild */
const FG={Strom:['fuse','batt','gnd','keyb','oil','reg','chg','low'],Starten:['brk','sbk','rel','smd','cdi','kill','sup','pu','plug','ec','nokill'],Licht:['stat','lsw','hdb','bsw','bulb'],Sonstiges:['hod','tgd']};
const F={none:['Kein Defekt','Alles arbeitet normal.'],
fuse:['Sicherung durch','Blinker, Hupe, Bremslicht, Tankuhr und Startknopf sind tot. Zündung und Fahrlicht gehen, der Kickstarter auch. Bei laufendem Motor kann die Ladespule das Batterienetz noch kurz zucken lassen. So nicht fahren.','fu','alles'],
batt:['Batterie leer','Anlasser dreht nicht. Der Kickstarter geht, weil die Zündung ihren Strom selbst erzeugt. Läuft der Motor, versorgt die Ladespule den Rest nur schwach.','bat','leer'],
gnd:['Massekabel der Batterie locker','Wirkt wie eine leere Batterie, obwohl sie voll ist. Zündung und Fahrlicht gehen.','','alles'],
keyb:['Zündschloss gibt keinen Strom weiter','Alles im Batterienetz ist tot, obwohl Batterie und Sicherung gut sind. Der Motor läuft per Kickstarter.','key2','alles'],
oil:['Stecker am Ölstandgeber ab','Bremslicht, Startknopf, Blinker und Vergaserheizung fallen zusammen aus. Hupe und Tankuhr gehen noch.','ol','estart'],
reg:['Regler defekt','Hier gezeigt: kein Fahrlicht, keine Blinker, Batterie lädt nicht. Ein Regler kann auch nur teilweise ausfallen oder zu viel Spannung liefern.','reg','blinker'],
chg:['Ladespule defekt','Erst merkst du nichts. Nach einigen Fahrten ist die Batterie leer.','st2','leer'],
low:['2-Takt-Öl fast leer','Die Öllampe leuchtet dauerhaft. Sofort Öl nachfüllen, sonst frisst der Kolben.','ol','oel'],
brk:['Bremsschalter vorn defekt','Vorn: kein Bremslicht und kein E-Start. Stell die Bremse auf „hinten“, dann geht beides wieder.','br1','brems'],
sbk:['Startknopf defekt','Bremslicht leuchtet, aber das Relais klickt nicht.','sb','estart'],
rel:['Anlasserrelais defekt','Bremslicht leuchtet, das Relais bekommt Strom, aber der Anlasser bleibt still.','rel','estart'],
smd:['Anlasser defekt','Das Relais klickt und 12 V kommen am Anlasser an, aber er dreht nicht.','sm','klick'],
cdi:['CDI defekt','Kein Funke, der Motor geht aus. Speisespule und Pickup liefern noch.','cdi','nostart'],
kill:['Grün hat Masseschluss','Kein Funke, obwohl CDI und Stator gut sind. Zündschloss oder Kabel prüfen.','key1','nostart'],
sup:['Speisespule im Stator defekt','Die CDI bekommt keinen Strom, also kein Funke.','st1','nostart'],
pu:['Pickup defekt','Die CDI hat Strom, weiß aber nicht, wann sie zünden soll. Kein Funke.','st1','unterwegs'],
plug:['Zündkerze oder Kerzenstecker defekt','Die CDI schickt Hochspannung, aber an der Kerze springt kein Funke.','sp','nostart'],
ec:['E-Choke bekommt keinen Kontakt','Er wird nicht warm und bleibt offen. Der warme Motor läuft zu fett und stottert.','ec','warmlauf'],
nokill:['Stoppleitung unterbrochen','Der Motor läuft weiter, auch wenn du die Zündung ausschaltest. Probier es aus.','key1','nichtaus'],
stat:['Lichtspule im Stator defekt','Kein Fahrlicht und kein Strom am Choke. Blinker, Hupe und Zündung gehen.','st3','fahrlicht'],
lsw:['Lichtschalter defekt','Abblendlicht und Fernlicht sind aus. Rücklicht, Standlicht und Tacho leuchten.','ls','fahrlicht'],
hdb:['Abblendlicht durchgebrannt','Nur das Abblendlicht fehlt. Schalt auf Fernlicht: Das geht noch.','hd1','birne'],
bsw:['Blinkerschalter defekt','Der Blinktakt kommt am Schalter an, aber keine Seite leuchtet.','bs','blinker'],
bulb:['Blinkerbirne vorn links durch','Nur diese eine Lampe bleibt dunkel. Der Rest der Seite blinkt weiter.','bl1','einseitig'],
hod:['Hupe defekt','Am Kabel kommen beim Drücken 12 V an, aber die Hupe bleibt still.','ho','hupe'],
tgd:['Tankgeber defekt','Die Tankuhr bleibt unten, auch bei vollem Tank.','tg','tankuhr']};

/* Beschreibung der Kabel */
const NET={rs:'Batterie + zu Sicherung und Anlasserrelais (Pin 30). Hat immer 12 V, auch bei Zündung aus.',rsbl:'Von der Sicherung zum Zündschloss. Immer 12 V. Hier kommt auch der Ladestrom vom Stator (Blau) an.',bi:'Geschaltetes Plus vom Zündschloss zu Hupe, Tankuhr, Reservelampe und Ölstandgeber. 12 V bei Zündung an.',gi:'Plus hinter dem Ölstandgeber zu Bremsschaltern, Regler Pin 5 und Vergaserheizung. 12 V bei Zündung an.',bine:'Von den Bremsschaltern zum Bremslicht und zum Startknopf. 12 V nur bei gezogener Bremse.',vene:'Vom Startknopf zum Relais, Pin 86. 12 V, wenn Bremse und Startknopf gedrückt sind.',sm:'Vom Relais, Pin 87, zum Anlasser. Dickes Kabel mit hohem Strom.',ign:'Speisespule zur CDI und zum Zündschloss. Bei laufendem Motor etwa 150 bis 200 V, nicht anfassen.',kill:'Zündschloss legt Grün an Masse, so geht der Motor aus.',ig2:'Masse der Zündung zwischen Stator und CDI.',ig3:'Zündimpuls vom Pickup zur CDI. Sagt der CDI, wann gezündet wird.',hv:'Zündkabel von der CDI zur Kerze. Hochspannung!',grbl:'Wechselstrom der Lichtspule zum Regler, Pin 2. Am Stator grau, im Kabelbaum grau/blau.',gine:'Geregelter Wechselstrom vom Regler, Pin 1, zu Fahrlicht, Tachobeleuchtung und Choke. Nur bei laufendem Motor.',ch:'Ladestrom zwischen Stator, Regler (Pin 8, gelb) und Bordnetz (blau).',lo:'Vom Lichtschalter zum Abblendlicht.',hi:'Vom Lichtschalter zum Fernlicht und zur blauen Kontrolle im Tacho.',blne:'Blinktakt vom Regler, Pin 7, zum Blinkerschalter.',ro:'Blinker links vorn, hinten und Kontrolle.',bibl:'Blinker rechts vorn, hinten und Kontrolle.',grne:'Vom Hupenknopf zur Hupe.',ar:'Öllampe. Regler Pin 4 lässt sie beim Einschalten etwa 5 Sekunden zur Probe leuchten.',give:'Reservelampe zum Tankgeber. Der Geber schaltet bei wenig Sprit nach Masse.',bive:'Tankuhr zum Tankgeber. Der Widerstand ändert sich mit dem Füllstand.',h1:'Vom Steuergerät zur Vergaserheizung.',h2:'Zweite Leitung der Vergaserheizung.',m:'Masse. Alle schwarzen Kabel enden am Rahmen oder an Batterie minus. Schlechte Masse macht die seltsamsten Fehler.'};

/* Welches Kabel führt gerade Strom? */
function live(){const f=S.f,L={},on=S.key||f=='nokill',can=on&&!['cdi','kill','sup','pu','plug'].includes(f);if(!can)S.run=0;
 L.rs=f!='batt'&&f!='gnd';L.ch=S.run&&!['reg','fuse','chg','gnd'].includes(f);L.rsbl=f!='fuse'&&(L.rs||L.ch);L.bi=L.rsbl&&S.key&&f!='keyb';L.gi=L.bi&&f!='oil';
 L.bine=L.gi&&(S.brake==1&&f!='brk'||S.brake==2);L.vene=L.bine&&S.start&&f!='sbk';L.sm=L.vene&&L.rs&&f!='rel';L.mot=L.sm&&f!='smd';L.turn=S.run||L.mot;
 L.ign=L.turn&&f!='kill'&&f!='sup';L.pu=L.turn&&f!='pu';L.hv=L.turn&&(can||f=='plug')&&on;L.sp=L.hv&&f!='plug';L.kill=(!S.key&&f!='nokill'||f=='kill')&&L.turn;
 L.grbl=S.run&&f!='stat';L.gine=L.grbl&&f!='reg';L.lo=L.gine&&!S.hi&&f!='lsw';L.hi=L.gine&&S.hi&&f!='lsw';
 L.blne=L.gi&&f!='reg'&&S.bl;L.ro=L.blne&&S.bl==1&&f!='bsw';L.bibl=L.blne&&S.bl==2&&f!='bsw';L.grne=L.bi&&S.horn;L.hup=L.grne&&f!='hod';L.ar=L.bi&&f=='low';L.h=L.gine&&L.gi;L.tank=L.bi&&f!='tgd';return L}
/* Was zeigt ein Messgerät gegen den Rahmen? */
function volt(n){const d=L.ch&&L.rs?'13 bis 14,5 V':L.rs?'etwa 12 V':'nur schwache, schwankende Spannung',dc=x=>x?d:'0 V',ac=x=>x?'Wechselspannung für 12-V-Lampen (Messgerät auf V~)':'0 V';
 switch(n){case'm':return'0 V, so soll es sein';case'rs':return S.f=='batt'?'unter 11 V, Batterie leer':S.f=='gnd'?'0 V gegen den Rahmen, aber 12 V gegen Batterie minus':d;
 case'rsbl':if(S.f=='batt'&&!L.ch)return'unter 11 V, Batterie leer';case'bi':case'gi':case'bine':case'vene':case'grne':case'sm':return dc(L[n]);case'ar':return dc(L.ar);
 case'blne':case'ro':case'bibl':return L[n]?'springt im Takt zwischen 0 und 12 V':'0 V';case'lo':case'hi':case'gine':return ac(L[n]);
 case'grbl':return L.grbl?'Wechselspannung. Genau messen nur bei abgezogenem Regler: 25 bis 30 V':'0 V';
 case'ch':return'Blau wie die Batterie. Gelb nur nach Anleitung messen: „Batterie ist immer wieder leer“';
 case'ign':case'kill':return S.f!='kill'&&L.ign?'bis etwa 200 V. Nicht messen!':'0 V';case'hv':return L.hv?'Hochspannung. Nicht messen!':'0 V';
 case'give':case'bive':return L.bi?'je nach Füllstand zwischen 0 und 12 V':'0 V';default:return''}}


/* Teilpläne: Höhe und Zeichnung */
const B={
ign:[280,()=>{box('st',62,40,66,136,'','st1');tx(95,64,'Speise-|spule');tx(95,112,'Masse');tx(95,154,'Pickup');box('cdi',236,44,68,128,'CDI');
 w('ve','128 64 236 64','ign',L.ign,{ac:1,l:[158,56]});w('bi','128 108 236 108','ig2',L.ign,{l:[158,100]});w('rs','128 150 236 150','ig3',L.pu,{l:[158,142]});
 dot(196,64);w('ve','196 64 196 218 151 218','ign',L.kill,{l:[212,212]});swi('key',134,218,(!S.key&&S.f!='nokill')||S.f=='kill','key1');w('ne','117 218 76 218','m',L.kill);g(70,218);
 w('ne','270 172 270 204','hv',L.hv,{w:7});cmp('sp',`<rect x="260" y="${204+Y}" width="20" height="26" rx="3" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/>${L.sp?`<path class="blk" d="M270 ${230+Y}l-6 9h8l-5 10" fill="none" stroke="var(--red)" stroke-width="3.5"/>`:''}`);g(270,250,1);
 tx(134,252,'Zündschloss|(Stopp-Kontakt)');tx(290,222,'Kerze','start')}],
pwr:[232,()=>{tx(82,38,'Batterie');tx(164,38,'Sicherung');tx(282,38,'Zündschloss');box('bat',58,46,48,32,'+  –');w('ne','70 78 70 92','m',L.bi||L.ch);g(70,94,1);if(S.f=='gnd')O.s+=`<path d="M61 ${76+Y}l18 18m0-18l-18 18" stroke="var(--red)" stroke-width="5"/>`;
 w('rs','106 62 144 62','rs',(L.rs&&L.bi)||L.ch);dot(124,62);w('rs','124 62 124 94','rs',L.sm);tx(124,110,'zum Relais');box('fu',144,48,42,28,'7,5 A');
 w('rs-bl','186 62 266 62','rsbl',L.bi,{l:[242,54]});dot(212,62);swi('key',283,62,S.key&&S.f!='keyb','key2');w('bi','300 62 328 62 328 216 12 216','bi',L.bi,{l:[312,54]});
 w('bl','212 62 212 142','ch',L.ch,{l:[224,112]});box('st',172,142,80,34,'Ladespule','st2');w('gi','172 159 132 159','ch',L.ch,{l:[152,151]});box('reg',54,138,70,42,'Regler');pin(124,159,8);tx(258,164,'im Stator','start')}],
oil:[142,()=>{dot(12,62);w('bi','12 62 118 62','bi',L.bi,{l:[84,54]});box('ol',118,44,66,68,'');w('gi','118 94 26 94','gi',L.gi,{l:[84,86]});O.s+=`<path d="M122 ${62+Y}L142 ${78+Y}L122 ${94+Y}" fill="none" stroke="${S.f=='oil'?'none':'var(--red)'}" stroke-width="3" pointer-events="none"/><path d="M180 ${62+Y}L164 ${78+Y}L180 ${94+Y}" fill="none" stroke="var(--ink)" stroke-width="2" pointer-events="none"/>`;tx(151,38,'Ölstandgeber');
 w('ar','184 62 234 62','ar',L.ar,{l:[208,54]});lamp('ta',248,62,L.ar,0,13,'ta1');w('ne','262 62 312 62','m',L.ar);g(314,62);tx(262,38,'Öllampe');w('ar','184 94 246 94','ar',0,{l:[212,113]});box('reg',246,84,74,34,'Regler');pin(246,94,4)}],
start:[322,()=>{dot(26,70);w('gi','26 70 94 70','gi',L.bine,{l:[60,62]});dot(76,70);w('gi','76 70 76 122 94 122','gi',L.bine&&S.brake==2);swi('br',111,70,S.brake==1&&S.f!='brk','br1');swi('br',111,122,S.brake==2,'br2');tx(111,46,'Bremse vorn');tx(111,154,'Bremse hinten');
 w('bi-ne','128 70 256 70','bine',L.bine,{l:[208,62]});w('bi-ne','128 122 172 122 172 70','bine',L.bine&&(S.brake==2||L.vene));dot(172,70);dot(172,122);lamp('rl',270,70,L.bine,0,13,'rl1');w('ne','284 70 312 70','m',L.bine);g(314,70);tx(270,104,'Bremslicht');
 w('bi-ne','172 122 172 190 128 190','bine',L.vene,{l:[198,162]});swi('sb',111,190,S.start&&S.f!='sbk');tx(182,196,'Startknopf','start');w('ve-ne','94 190 66 190 66 244 104 244','vene',L.vene,{l:[88,221]});
 box('rel',104,228,70,76,'Relais');pin(104,244,86);pin(104,288,85);pin(174,244,87);pin(174,288,30);w('ne','94 288 70 288','m',L.vene);g(64,288);
 w('rs','184 244 238 244','sm',L.sm,{l:[210,236],w:6});cmp('sm',`<circle cx="256" cy="${244+Y}" r="18" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/><text x="256" y="${249+Y}" text-anchor="middle" style="font-weight:800">${L.mot?"dreht":"M"}</text>`);w('ne','274 244 312 244','m',L.mot);g(314,244);tx(256,218,'Anlasser');w('rs','184 288 222 288','rs',L.sm,{w:6});tx(228,293,'von Batterie +','start')}],
blink:[354,()=>{dot(26,64);w('gi-rs','26 64 98 64','gi',L.blne,{l:[66,56]});box('reg',98,46,72,40,'Regler');pin(98,64,5);pin(170,64,7);w('bl-ne','180 64 252 64 252 88','blne',L.blne,{l:[214,56]});
 cmp('bs',`<rect x="218" y="${88+Y}" width="68" height="36" rx="5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/><path d="M252 ${92+Y}L${S.bl==1?236:S.bl==2?268:252} ${118+Y}" stroke="var(--red)" stroke-width="3.5"/>`);tx(294,60,'Blinker-|schalter');
 w('ro','236 124 236 146 76 146','ro',L.ro,{l:[111,139]});w('bi-bl','268 124 268 258 76 258','bibl',L.bibl,{l:[111,251]});
 [[76,'links|vorn','bv'],[146,'links|hinten','bh'],[216,'Kontrolle|links','ta']].forEach(([x,t,k])=>{const o=L.ro&&!(S.f=='bulb'&&t=='links|vorn');w('ro',`${x} 146 ${x} 158`,'ro',o);lamp(k,x,171,o,1,13,t=='links|vorn'?'bl1':k=='ta'?'ta7':'');g(x,186,1);tx(x,212,t)});
 [[76,'rechts|vorn','bv'],[146,'rechts|hinten','bh'],[216,'Kontrolle|rechts','ta']].forEach(([x,t,k])=>{w('bi-bl',`${x} 258 ${x} 270`,'bibl',L.bibl);lamp(k,x,283,L.bibl,1,13,k=='ta'?'ta7':'');g(x,298,1);tx(x,324,t)})}],
horn:[258,()=>{dot(12,62);w('bi','12 62 94 62','bi',L.hup,{l:[70,54]});swi('hb',111,62,S.horn);w('gr-ne','128 62 226 62','grne',L.hup,{l:[176,54]});cmp('ho',`<path d="M226 ${50+Y}h12l16-12v48l-16-12h-12z" fill="${L.hup?'#ffe45c':'var(--bg)'}" stroke="var(--ink)" stroke-width="2.5"/>`);w('ne','256 62 312 62','m',L.hup);g(314,62);tx(111,96,'Hupenknopf');tx(240,104,'Hupe');
 dot(12,134);w('bi','12 134 97 134','bi',0,{l:[70,126]});lamp('ta',111,134,0,0,13,'ta2');w('gi-ve','125 134 222 134','give',0,{l:[172,126]});tx(111,164,'Reservelampe');
 dot(12,190);w('bi','12 190 97 190','bi',L.bi,{l:[70,182]});cmp('ta',`<circle cx="111" cy="${190+Y}" r="14" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/><path d="M111 ${194+Y}l${L.tank?'8 -12':'-9 -6'}" stroke="var(--red)" stroke-width="3"/>`,'ta3');w('bi-ve','125 190 222 190','bive',L.tank,{l:[172,182]});g(111,208,1);tx(111,238,'Tankuhr');
 box('tg',222,120,68,88,'Tank-|geber');w('ne','290 164 312 164','m',L.tank);g(314,164)}],
light:[402,()=>{box('st',58,46,78,34,'Lichtspule','st3');w('gr-bl','136 63 198 63','grbl',L.grbl,{ac:1,l:[163,55]});box('reg',198,46,74,62,'Regler');pin(198,63,2);pin(198,92,1);pin(272,77,6);w('ne','282 77 312 77','m',L.grbl);g(314,77);w('gi-ne','188 92 40 92','gine',L.gine,{ac:1,l:[110,106]});
 dot(40,132);w('gi-ne','40 132 298 132','gine',L.gine,{ac:1});[[78,'Rücklicht','rl','rl2'],[150,'Standlicht','hd','hd3'],[224,'Tacho 3×','ta','ta4'],[298,'Kontrolle','ta','ta5']].forEach(([x,t,k,id])=>{w('gi-ne',`${x} 132 ${x} 144`,'gine',L.gine,{ac:1});lamp(k,x,157,L.gine,0,13,id);g(x,172,1);tx(x,200,t)});
 dot(40,262);w('gi-ne','40 262 88 262','gine',L.gine,{ac:1,l:[66,254]});box('ls',88,228,74,92,'Licht-|schalter');w('ma','162 246 236 246','lo',L.lo&&S.f!='hdb',{ac:1,l:[200,238]});lamp('hd',250,246,L.lo&&S.f!='hdb',0,13,'hd1');w('ne','264 246 312 246','m',L.lo&&S.f!='hdb');g(314,246);tx(250,278,'Abblendlicht');
 w('vi','162 306 236 306','hi',L.hi,{ac:1,l:[182,298]});dot(204,306);lamp('hd',250,306,L.hi,0,13,'hd2');w('ne','264 306 312 306','m',L.hi);g(314,306);tx(250,338,'Fernlicht');w('vi','204 306 204 364 239 364','hi',L.hi,{ac:1});lamp('ta',250,364,L.hi,0,10,'ta6');w('ne','261 364 312 364','m',L.hi);g(314,364);tx(196,391,'Fernlichtkontrolle')}],
choke:[232,()=>{dot(40,62);w('gi-ne','40 62 108 62','gine',L.gine&&S.f!='ec',{ac:1,l:[76,54]});box('ec',108,46,76,32,'E-Choke');w('ne','184 62 312 62','m',L.gine&&S.f!='ec');g(314,62);tx(143,112,'Steuergerät');box('hz',100,120,86,78,'Heizung','hz1');
 dot(26,136);w('gi','26 136 90 136','gi',L.gi,{l:[66,128]});dot(40,160);w('gi-ne','40 160 90 160','gine',L.gine,{ac:1});w('ne','90 184 74 184','m',L.h);g(66,184);pin(100,136,1);pin(100,160,6);pin(100,184,2);pin(186,136,3);pin(186,184,4);
 w('az','196 136 270 136 270 146','h1',L.h,{l:[232,128]});box('hz',252,146,36,28,'≋','hz2');w('ar-ne','270 174 270 184 196 184','h2',L.h,{l:[232,202]});tx(258,222,'Vergaserheizung')}]};
/* Leitungen am linken Rand, die mehrere Teilpläne verbinden */
const schienen=rail=>{rail(12,'bi','bi',['pwr',216],[['oil',62],['horn',190]],L.bi);rail(26,'gi','gi',['oil',94],[['start',70],['blink',64],['choke',136]],L.gi);rail(40,'gi-ne','gine',['light',92],[['light',262],['choke',160]],L.gine,1);};

/* Schalter über dem Plan: [Kennung in S, Name, Stellungen]. Ohne Stellungen ist es ein einfacher An/Aus-Schalter. */
const SCHALTER={
liste:[['key','Zündung'],['run','Motor läuft'],['start','Startknopf'],['horn','Hupe'],['hi','Fernlicht'],['brake','Bremse',['los','vorn','hinten']],['bl','Blinker',['aus','links','rechts']]],
anfang:{key:1,run:1,brake:0,start:0,bl:1,hi:0,horn:0},
/* Nach dem Umlegen: Läuft der Motor, ist auch die Zündung an. */
umgelegt(k){if(k=='run'&&S.run)S.key=1},
/* Springt der Motor gerade an? Dann gilt nach 1,6 Sekunden „danach“. */
startet:()=>L.mot&&!S.run&&L.sp,
danach:{run:1,start:0},
/* „Im Schaltplan zeigen“: passende Stellung zu System s und Defekt f */
zeige(s,f){const z={key:1,run:1,bl:1,brake:s=='start'?1:0,horn:+(s=='horn'),start:+(s=='start'&&f!='brk'),hi:0};
 if(s=='start')z.run=0;if(s=='ign'&&!['none','nokill'].includes(f))Object.assign(z,{brake:1,start:1,run:0});if(f=='nokill')z.key=0;return z},
/* Defekt gewechselt: Nach einem Zündungsdefekt läuft der Motor wieder. */
defekt(alt){if(['cdi','kill','sup','pu','plug'].includes(alt)||S.f=='none')S.run=S.key}};

Object.assign(BUCH,{C,SYS,SHOW,P,FG,F,NET,live,volt,B,schienen,SCHALTER});
})();
