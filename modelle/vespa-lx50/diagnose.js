/* Rundum-Check: [Gruppe, Hinweis, [[Kennung, Frage, Hilfe]]]. Ja bedeutet immer: in Ordnung. */
const CHECK=[
['Zuerst: Schlüssel abgezogen','Einmal um den Roller gehen.',[['leck','Alles trocken unter dem Roller?','Kein Benzin, kein Öl, kein Benzingeruch.'],['oel','Ist genug 2-Takt-Öl im Öltank?','Der Einfüllstutzen sitzt unter der Sitzbank.'],['bv','Fühlt sich die Vorderbremse fest an?','Hebel ziehen, er darf nicht bis zum Griff gehen.'],['bh','Greift die Hinterradbremse?','Roller schieben und ziehen. Sie soll nach etwa einem Drittel Weg greifen.'],['lenk','Dreht der Lenker leicht und ohne Spiel?','Es darf nichts haken oder klacken.'],['reif','Sind Reifen und Luftdruck in Ordnung?','Vorn 1,6 bar, hinten 2,0 bar. Keine Risse.']]],
['Zündung an, Motor aus','Noch nicht starten.',[['lamp','Leuchtet die Öllampe kurz und geht dann aus?','Etwa 5 Sekunden, das ist der Lampentest.'],['hupe','Geht die Hupe?',''],['tank','Bewegt sich die Tankuhr?','Nur wenn Benzin im Tank ist.'],['sv','Bremslicht mit der Vorderbremse?','Vor eine Wand stellen, dann siehst du es.'],['sh','Bremslicht mit der Hinterradbremse?',''],['bl','Blinken links beide Lampen?',''],['br','Blinken rechts beide Lampen?','']]],
['Starten','Draußen, auf dem Hauptständer, Bremse ziehen.',[['start','Dreht der E-Starter den Motor kräftig?',''],['an','Springt der Motor an?','Mit E-Starter oder Kickstarter.']]],
['Motor läuft','Nur wenn er anspringt.',[['abbl','Leuchtet das Abblendlicht?',''],['fern','Leuchtet das Fernlicht?',''],['rueck','Leuchten Rücklicht und Tacho?',''],['leer','Läuft er im Stand ruhig?','Erst zwei Minuten warm laufen lassen.'],['gas','Nimmt er sauber Gas an?','Kurz und gefühlvoll Gas geben, Hinterrad frei.'],['qualm','Ist der Rauch normal?','Kalt ist etwas Rauch in Ordnung.'],['aus','Geht er mit dem Schlüssel aus?','']]]
];
/* c: Kennung -> 1 (geht) oder 0 (geht nicht). Fehlt eine Antwort, wird nichts daraus geschlossen. */
function diagnose(c){const r=[],n=k=>c[k]===0,j=k=>c[k]===1,add=(id,t,w)=>r.push([id,t,w]);
 const blink=n('bl')&&n('br'),brems=n('sv')&&n('sh'),netz=n('hupe')&&!j('tank')&&brems&&blink,oelst=!netz&&j('hupe')&&brems&&blink,licht=n('abbl')&&n('fern')&&n('rueck'),regler=blink&&licht&&!brems&&!n('hupe');
 if(n('leck'))add('oelleck','Etwas läuft aus','Finde zuerst heraus, was es ist. Bei Benzin nicht starten.');
 if(n('oel'))add('oel','2-Takt-Öl fehlt','Auffüllen, bevor du startest.');
 if(n('bv'))add('bremsev','Vorderbremse unsicher','So nicht fahren.');
 if(n('bh'))add('bremseh','Hinterradbremse unsicher','So nicht fahren.');
 if(n('lenk')||n('reif'))add('lenk',n('lenk')?'Lenkung prüfen':'Reifen prüfen','So nicht fahren.');
 if(n('aus'))add('nichtaus','Stoppleitung unterbrochen','Das grüne Kabel bekommt keine Masse.');
 if(netz)add('alles','Kein Strom im Batterienetz','Hupe, Bremslicht und Blinker sind zusammen tot. Prüf Sicherung, Batterie, Massekabel und Zündschloss.');
 if(oelst)add('estart','Stecker am Ölstandgeber','Hupe geht, aber Bremslicht und Blinker nicht. Genau hinter diesem Stecker hängen sie gemeinsam.');
 if(regler)add('blinker','Regler defekt','Blinker und Fahrlicht sind beide tot. Beides läuft durch den Regler.');
 if(!netz&&!oelst){
  if(brems)add('brems',n('start')?'Bremsschalter oder ihr Kabel':'Bremslichtbirne oder ihre Masse',n('start')?'Bremslicht und Starter hängen am selben Kabel.':j('start')?'Der Starter bekommt Strom, also sind die Schalter gut.':'Teste noch den E-Starter, das grenzt es ein.');
  else if(n('sv')||n('sh'))add('brems','Bremsschalter '+(n('sv')?'vorn':'hinten'),'Die andere Seite geht, also sind Birne und Strom in Ordnung.');
  if(n('start')&&!brems)add('estart',j('sv')||j('sh')?'Startknopf, Relais, Anlasser oder Batterie':'E-Starter geht nicht','Höre zuerst, ob das Relais neben der Batterie klickt.');
  if(blink&&!regler)add('blinker','Regler oder Blinkerschalter','Beide Seiten sind tot.');
  else if(!blink&&(n('bl')||n('br')))add('einseitig','Blinker '+(n('bl')?'links':'rechts'),'Die andere Seite geht, also Birne, Fassung oder Schalter.');
  if(n('lamp')&&!regler)add('oel','Öllampe ohne Lampentest','Lampe, Regler oder Ölstandgeber.');
  if(n('hupe'))add('hupe','Hupe oder Hupenknopf','');if(n('tank'))add('tankuhr','Tankgeber oder Tankuhr','')}
 if(n('an'))add('nostart','Motor springt nicht an','Schau dir zuerst die Zündkerze an.');
 if(licht&&!regler)add('fahrlicht','Regler oder Lichtspule','Alle Fahrlichter sind zusammen aus.');
 else if(!licht){if(n('abbl')&&n('fern'))add('fahrlicht','Lichtschalter oder Scheinwerferbirne','Das Rücklicht geht, also kommt Strom vom Regler.');else{if(n('abbl')||n('fern'))add('birne','Scheinwerferbirne','Nur einer der zwei Fäden leuchtet.');if(n('rueck'))add('birne','Rücklicht oder Tachobirne','Der Scheinwerfer geht, also Birne, Fassung oder Masse.')}}
 if(n('leer'))add('leerlauf','Leerlauf unruhig','Oft Leerlaufdüse oder Einstellung.');
 if(n('gas'))add('warmlauf','Nimmt schlecht Gas an','Vergaser, Choke oder Benzinhahn.');
 if(n('qualm'))add('qualm','Zu viel Rauch','Zu viel Öl oder Benzin.');
 return r}

/* Messwerte: [Name, wo, Soll-Text, min, max, Einheit, wenn zu niedrig, wenn zu hoch, Fehlerbild] */
const WERTE=[
['Batterie in Ruhe','Batteriepole, Zündung aus','ab 12,6 V',12.6,13.2,'V','Laden, dann noch mal messen. Unter 12 V ist sie leer.','Gerade geladen oder gefahren? In ein paar Stunden noch mal messen.','leer'],
['Batterie beim Starten','Batteriepole, während der Anlasser dreht','nicht unter 9,5 V',9.5,12.8,'V','Batterie schwach oder Kontakte schlecht.','Dreht der Anlasser wirklich? Die Spannung müsste absinken.','klick'],
['Zündung: Speisespule','Motorstecker getrennt, Grün gegen Weiß','800 bis 1100 Ω',800,1100,'Ω','Kurzschluss in der Spule.','Spule oder Kabel unterbrochen.','nostart'],
['Zündung: Pickup','Motorstecker getrennt, Rot gegen Weiß','90 bis 140 Ω',90,140,'Ω','Kurzschluss im Pickup.','Pickup oder Kabel unterbrochen.','nostart'],
['Stoppleitung','Motor- und CDI-Stecker ab, Grün am Kabelbaum gegen Masse','Zündung AUS fast 0 Ω, AN kein Durchgang'],
['Lichtspule','Reglerstecker ab, Grau/Blau (Pin 2) gegen Schwarz (Pin 6), 3000 U/min','25 bis 30 V~',25,30,'V','Lichtspule oder Kabel prüfen.','Drehzahl war wohl höher als 3000. Das ist kein Defekt.','fahrlicht'],
['Ladespule','Batterie und Regler ab, Gelb gegen Blau (laut Handbuch gegen Schwarz), 3000 U/min','26 bis 30 V~',26,30,'V','Ladespule oder Kabel prüfen.','Drehzahl war wohl höher als 3000. Das ist kein Defekt.','leer'],
['Bordspannung, Licht an','Batteriepole, 5000 U/min','13 bis 14,5 V',13,14.5,'V','Batterie wird nicht richtig geladen.','Der Regler lässt zu viel durch.','leer'],
['Bordspannung, Licht aus','Batteriepole, 5000 U/min','höchstens 16 V',13,16,'V','Batterie wird nicht richtig geladen.','Regler ersetzen, sonst gehen Birnen und Batterie kaputt.','durch'],
['Ladestrom','In Reihe zur Batterie, 3000 U/min','etwa 1,5 bis 2 A',1.5,2,'A','Ladespule messen, dann Regler ersetzen. Bei voller Batterie ist wenig normal.','Batterie war stark entladen oder Regler defekt.','leer'],
['E-Choke','An seinen zwei Kontakten, kalt','etwa 30 bis 40 Ω',30,40,'Ω','Kurzschluss im Choke.','Choke innen unterbrochen, ersetzen.','kalt'],
['Zündkerze','Abstand der Elektroden, Champion RN2C','0,6 bis 0,7 mm',0.6,0.7,'mm','Elektrode vorsichtig aufbiegen.','Elektrode vorsichtig zubiegen oder Kerze ersetzen.','nostart']];
/* Bewertet eine Eingabe wie 12,4 oder OL */
function bewerte(w,t){t=t.trim();if(!t||w.length<5)return null;const ol=/^(ol|1\.?|∞)$/i.test(t)&&w[5]=='Ω',v=ol?Infinity:parseFloat(t.replace(',','.'));if(isNaN(v))return[0,'Bitte eine Zahl eingeben.'];
 if(v>=w[3]&&v<=w[4])return[1,'Passt.'];const lo=v<w[3],g=lo?w[3]:w[4],nah=Math.abs(v-g)<=g*.08&&w[5]=='Ω';
 return[0,(nah?'Knapp daneben. Stecker reinigen und noch mal messen. ':lo?'Zu niedrig. ':ol?'Kein Durchgang. ':'Zu hoch. ')+(nah?'':lo?w[6]:w[7])]}
