(()=>{
/* VORLAGE. Alles hier ist erfunden (BEISPIEL) und muss ersetzt werden. Was fehlt, einfach weglassen,
   auch in der letzten Zeile. Die App meldet den Bereich dann als „fehlt noch“. */

/* Gruppen der Fehlerbilder */
const KAT={strom:'Strom und Licht'};
/* id: nur a bis z und Ziffern, nie ändern. c: Gruppe aus KAT. t: Titel. w: Warum? go: System,Defekt für den Schaltplan.
   s: Schritte von leicht nach schwer, Text oder [Messart aus MESS, Text]. Nur hinten anhängen, die Häkchen hängen an der Nummer.
   u: [Ursache, Abhilfe, Schwierigkeit 1 Selbst, 2 Geübt, 3 Werkstatt]. stop:1 = nicht fahren. */
const FEHLER=[
{id:'tot',c:'strom',t:'BEISPIEL Alles tot',go:'pwr,fuse',w:'Hupe und Licht hängen an derselben Sicherung.',
s:['Sicherung herausziehen und ansehen.',['dc','Batterie messen.']],
u:[['Sicherung','Ersetzen. Brennt sie wieder durch, Kurzschluss suchen.',1],['Batterie','Laden oder ersetzen.',1]]},
{id:'hupe',c:'strom',t:'BEISPIEL Hupe geht nicht',go:'pwr,hod',w:'Der Knopf schaltet den Strom zur Hupe.',
s:['Hupenknopf mehrmals drücken.'],u:[['Hupe','Ersetzen.',1]]}];

/* Fragenbaum, beginnt bei a: [Frage, Hinweis, [[Antwort, Ziel]]]. Ziel: nächste Frage oder !Fehlerbild|wahrscheinliche Ursache */
const BAUM={a:['BEISPIEL Was geht nicht?','',[['Alles','!tot|Sicherung oder Batterie.'],['Nur die Hupe','!hupe|Hupe oder Knopf.']]]};

/* Erklärung je System aus SYS: [Text, passende Fehlerbilder]. all ist Pflicht. */
const ERK={all:['BEISPIEL Alles hängt an der Batterie.',['tot']],pwr:['Die Batterie versorgt über Sicherung und Zündschloss die Hupe.',['tot','hupe']],licht:['Das Licht hat drei Stellungen.',['tot']]};

/* Multimeter. Erlaubte Messarten: dc, volt, cont, ohm, ac. [Name, Schalterstellung, Anzeige, Schritte, [[Anzeige, Bedeutung]]] */
const MESS={dc:['Batterie messen','V⎓ 20','12.6',['BEISPIEL Rote Spitze an Plus, schwarze an Minus.'],[['BEISPIEL','voll']]]};
const LEX=[['Masse','BEISPIEL Der Rückweg zur Batterie über den Rahmen.']];
const VOR=['BEISPIEL Schlüssel abziehen.'];
const WERK=['BEISPIEL Multimeter'];

/* Wartungstabelle für „Werte“. Erste Zeile: vor jeder Fahrt. */
const WART=[['Vor jeder Fahrt','BEISPIEL Bremsen und Licht'],['Alle 6.000 km oder jedes Jahr','BEISPIEL Öl neu'],['Alle 2 Jahre','BEISPIEL Bremsflüssigkeit neu']];
/* Dieselben Arbeiten zum Rechnen. alle: km. jahre: Jahre. Beides zusammen: was zuerst kommt. bis: letzter km-Stand im Plan. */
const WARTPLAN=[{id:'oel',t:'BEISPIEL Öl neu',alle:6000,jahre:1},{id:'bremsfluessigkeit',t:'BEISPIEL Bremsflüssigkeit neu',jahre:2}];
const MECH=[['Motor','BEISPIEL']];

const TEXTE={
/* Pflicht, sobald es Fehlerbilder gibt: die Gefahren dieses Fahrzeugs */
warnung:`<p><b>Sicherheit:</b> BEISPIEL Motor nur draußen laufen lassen. Kein Feuer neben Benzin. Bei Bremse und Lenkung im Zweifel Werkstatt.</p>`,
/* Pflicht: Woher stammen die Angaben? Was ist nur eine Einschätzung? */
quellen:`<p>BEISPIEL Alle Angaben sind erfunden.</p>`};

Object.assign(BUCH,{KAT,FEHLER,BAUM,ERK,MESS,LEX,VOR,WERK,WART,WARTPLAN,MECH,TEXTE});
})();
