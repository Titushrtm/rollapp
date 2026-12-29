(()=>{
/* Rundum-Check der Primavera 50 4T. Ja bedeutet immer: in Ordnung. Kennungen nicht ändern, sie sind gespeichert. */
const CHECK=[
['Zuerst: Schlüssel abgezogen','Einmal um den Roller gehen.',[['leck','Ist es unter dem Roller trocken?','Kein Benzin, kein Öl, kein Benzingeruch.'],['oel','Steht das Motoröl zwischen MIN und MAX?','Motor kalt, Hauptständer, Messstab herausdrehen.'],['bf','Ist genug Bremsflüssigkeit im Fenster zu sehen?','Am Behälter der Vorderbremse, Lenker gerade.'],['bv','Fühlt sich die Vorderbremse fest an?','Rechter Hebel. Er darf nicht nachgeben.'],['bh','Greift die Hinterradbremse nach etwa einem Drittel?','Linker Hebel. Roller dabei schieben.'],['lenk','Dreht der Lenker leicht und ohne Spiel?','Es darf nichts haken oder klacken.'],['reif','Sind Reifen und Luftdruck in Ordnung?','Kalt messen: vorn 1,8 bar, hinten 2,0 bar, zu zweit 2,2 bar.']]],
['Zündung an, Motor aus','Noch nicht starten.',[['tacho','Geht der Tacho an?',''],['mil','Leuchtet die Motorlampe kurz und geht dann aus?','Blinkt sie oder bleibt sie an, tipp auf Nein.'],['kz','Leuchtet das Kennzeichenlicht?',''],['bl','Blinken links beide Lampen?',''],['br','Blinken rechts beide Lampen?',''],['sv','Bremslicht mit der Vorderbremse?','Vor eine Wand stellen, dann siehst du es.'],['sh','Bremslicht mit der Hinterradbremse?',''],['hupe','Geht die Hupe?','']]],
['Starten','Draußen, auf dem Hauptständer, Hinterrad frei. Bremse ziehen, kein Gas.',[['start','Dreht der Anlasser den Motor kräftig?',''],['an','Springt der Motor an?','']]],
['Motor läuft','Nur wenn er anspringt.',[['abbl','Leuchtet das Abblendlicht?',''],['fern','Leuchtet das Fernlicht?',''],['ruhig','Läuft er ruhig im Stand?',''],['gas','Nimmt er sauber Gas an?','Kurz und gefühlvoll. Finger weg vom Hinterrad.'],['milan','Bleibt die Motorlampe aus?','']]]
];
/* c: Kennung -> 1 (geht) oder 0 (geht nicht). Fehlt eine Antwort, wird nichts daraus geschlossen.
   Gruppen nach dem Sicherungsplan im Handbuch: Tacho+Blinker+Bremslicht+Starterrelais, Abblend+Fernlicht, Kennzeichenlicht+Standlicht+USB. */
function diagnose(c){const r=[],n=k=>c[k]===0,j=k=>c[k]===1,add=(id,t,w)=>r.push([id,t,w]);
 const blink=n('bl')&&n('br'),brems=n('sv')&&n('sh'),licht=n('abbl')&&n('fern'),
  tot=n('tacho')&&n('kz')&&!['bl','br','sv','sh','hupe','start','mil','an','abbl','fern'].some(j),
  gruppe=!tot&&n('tacho')&&blink&&brems;
 if(n('leck'))add('oelleck','Etwas läuft aus','Finde zuerst heraus, was es ist. Bei Benzin nicht starten.');
 if(n('oel'))add('oel','Motoröl stimmt nicht','Erst in Ordnung bringen, dann starten.');
 if(n('bf')||n('bv'))add('bremsev','Vorderbremse unsicher','So nicht fahren.');
 if(n('bh'))add('bremseh','Hinterradbremse unsicher','So nicht fahren.');
 if(n('lenk'))add('lenk','Lenkung prüfen','So nicht fahren.');
 if(n('reif'))add('reifen','Reifen prüfen','So nicht fahren.');
 if(tot)add('alles','Kein Strom','Tacho und Kennzeichenlicht sind zusammen tot. Sie haben verschiedene Sicherungen, also liegt es wohl davor: Batterie, Klemmen oder Hauptsicherung.');
 if(gruppe)add('tacho','Sicherung für Tacho, Blinker und Bremslicht','Alle drei sind zusammen tot und hängen an derselben Sicherung.');
 if(!tot){
  if(!gruppe){
   if(n('tacho'))add('tacho','Tacho geht nicht',j('bl')||j('br')||j('sv')||j('sh')?'Blinker oder Bremslicht gehen, also ist die gemeinsame Sicherung gut. Der Tacho selbst oder sein Kabel.':'Teste noch Blinker und Bremslicht, das grenzt es ein.');
   if(blink)add('tacho','Beide Blinker tot',j('tacho')||j('sv')||j('sh')?'Die gemeinsame Sicherung ist gut. Blinkgeber oder Schalter prüfen lassen.':'Teste noch Tacho und Bremslicht, das grenzt es ein.');
   else if(n('bl')||n('br'))add('einseitig','Blinker '+(n('bl')?'links':'rechts'),j('bl')||j('br')?'Die andere Seite geht, also meistens die Birne.':'Teste noch die andere Seite.');
   if(brems)add('bremslicht','Bremslicht geht nicht',j('start')?'Der Anlasser geht, also ist die gemeinsame Sicherung gut. LED, Schalter oder Kabel.':'LED, Schalter oder Kabel.');
   else if(n('sv')||n('sh'))add('bremslicht','Bremslicht geht nicht bei Bremse '+(n('sv')?'vorn':'hinten'),j('sv')||j('sh')?'Mit der anderen Bremse geht es, also ist die LED gut. Bremsschalter prüfen lassen.':'Teste noch die andere Bremse.');
   if(n('start'))add(j('tacho')?'klick':'estart','Anlasser dreht nicht kräftig','Zuerst die Batterie messen. Bremse gezogen?');
  }
  if(licht)add('scheinwerfer','Sicherung vom Scheinwerfer, Schalter oder LED','Abblendlicht und Fernlicht sind zusammen aus.');
  else if(n('abbl')||n('fern'))add('scheinwerfer',n('abbl')?'Abblendlicht geht nicht':'Fernlicht geht nicht',j('abbl')||j('fern')?'Das andere Licht geht, also ist die Sicherung gut.':'Teste noch das andere Licht.');
  if(n('kz'))add('standlicht','Kennzeichenlicht geht nicht','Meistens die Birne. Ist auch das Standlicht aus, die gemeinsame Sicherung.');
  if(n('hupe'))add('hupe','Hupe oder Hupenknopf','Im Zweifel auch die Sicherungen ansehen.');
  if(n('mil'))add('mil','Motorlampe auffällig','Bleibt sie an oder blinkt sie, muss die Werkstatt den Fehler auslesen. Bleibt sie dunkel, zuerst die Sicherung vom Motorsteuergerät ansehen.');
 }
 if(n('an')&&!n('start'))add('nostart','Motor springt nicht an',n('mil')?'Die Motorlampe ist auffällig, fang damit an.':'Zuerst Benzin, dann Zündkerze.');
 else if(n('an')&&!tot&&!gruppe)add('nostart','Motor springt nicht an','Zuerst muss der Anlasser kräftig drehen.');
 if(n('milan'))add('mil','Motorlampe leuchtet bei laufendem Motor','Blinkt sie, sofort Motor aus. Leuchtet sie, bald zur Werkstatt.');
 if(n('ruhig'))add('unruhig','Läuft unruhig','Oft Zündkerze oder Einspritzung.');
 if(n('gas'))add('schwach','Nimmt schlecht Gas an','Luftfilter, Zündkerze oder Einspritzung.');
 return r}
/* Messwerte. Nur hinten anhängen, die Nummer ist gespeichert. */
const WERTE=[
['Batterie in Ruhe','Batteriepole im Trittbrett, Zündung aus','ab 12,6 V',12.6,13.2,'V','Laden, dann noch mal messen. Unter 12 V ist sie leer.','Gerade geladen oder gefahren? In ein paar Stunden noch mal messen.','leer'],
['Zündkerze','Abstand der Elektroden, NGK MR8BI-8, Motor kalt','0,7 bis 0,8 mm',0.7,0.8,'mm','Nicht biegen. Lieber eine neue Kerze einsetzen.','Kerze ist abgenutzt, ersetzen.','unruhig'],
['Reifendruck vorn','Reifen kalt','1,8 bar'],
['Reifendruck hinten','Reifen kalt','2,0 bar, zu zweit 2,2 bar',2,2.2,'bar','Aufpumpen.','Etwas Luft ablassen.','reifen'],
['Ladung','Batteriepole, Motor bei 5.000 U/min, Licht aus, Hinterrad frei','14 bis 15 V',14,15,'V','Die Batterie wird nicht richtig geladen. Lichtmaschine messen, dann Regler prüfen lassen.','Nicht weiterfahren. Regler prüfen lassen.','leer'],
['Lichtmaschine','Je zwei gelbe Kabel am getrennten Stecker, Motor aus','0,2 bis 1 Ω',0.2,1,'Ω','Kurzschluss in der Spule. Werkstatt.','Spule gerissen oder Stecker schmutzig. Werkstatt.','leer'],
['Lichtmaschine gegen Rahmen','Jedes gelbe Kabel gegen blankes Metall','kein Durchgang'],
['Ruhestrom','Zündung aus. Messgerät in Reihe zwischen Batterie minus und schwarzem Kabel, nur für Geübte','höchstens 0,5 mA'],
['Wicklung der Benzinpumpe','Nur Werkstatt','etwa 1,5 Ω']];

Object.assign(BUCH,{CHECK,diagnose,WERTE});
})();
