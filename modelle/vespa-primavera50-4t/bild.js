(()=>{
/* „Wo sitzt was?“ ohne Schaltplan: Es gibt noch keine belegten Kabelwege, darum sind keine Kabel gezeichnet.
   Kommt später ein Schaltplan dazu, ziehen SYS und P nach schaltplan.js um. */
const SYS={all:'Alles',strom:'Strom und Sicherungen',licht:'Licht und Blinker',motor:'Motor und Öl',brems:'Bremsen und Reifen'};
/* Teile: Name, Systeme, Position im Bild, Lage, Aufgabe */
const P={
ta:['Tacho und Kontrolllampen','strom motor',[92,29],'Im Lenkerkopf','Zeigt Tempo, Benzin und Kilometer. Hier leuchten auch die Motorlampe und die Reservelampe.'],
hd:['Scheinwerfer','licht',[80,48],'Vorne im Lenkerkopf','LED für Abblendlicht und Fernlicht. Nur die Werkstatt kann ihn ersetzen.'],
hv:['Bremshebel','brems',[122,34],'Am Lenker, rechts vorn, links hinten','Rechts bremst vorn, links bremst hinten. Zum Starten musst du einen davon ziehen.'],
key:['Zündschloss','strom',[118,78],'Vorne, innen am Beinschild','ON heißt startbereit. Bei CLOSE und LOCK kannst du den Schlüssel abziehen. Nie während der Fahrt drehen.'],
fu:['Kleine Sicherungen','strom licht motor',[112,104],'Im vorderen Staufach','Jede schützt eine Gruppe von Teilen. Nur durch genau gleich starke ersetzen.'],
bat:['Batterie und Hauptsicherung','strom motor',[142,166],'Unter der Gummiabdeckung in der Mitte vom Trittbrett','Batterie 12 V, 6 Ah. Direkt dabei sitzt die Hauptsicherung mit 15 A.'],
tk:['Tankdeckel','motor',[222,92],'Unter der Sitzbank','Etwa 8 Liter. Mindestens 95 Oktan, höchstens E10. Kein Öl ins Benzin.'],
sp:['Zündkerze','motor',[188,152],'Am Motor hinter einer kleinen Klappe','NGK MR8BI-8, Abstand 0,7 bis 0,8 mm. Nur bei kaltem Motor ausbauen.'],
oe:['Motoröl mit Messstab','motor',[222,186],'Am Motor','Muss zwischen MIN und MAX stehen. Vor jeder Fahrt ansehen, spätestens alle 2.500 km.'],
sv:['Scheibenbremse','brems',[62,190],'Am Vorderrad','Scheibe 200 mm mit Bremsflüssigkeit DOT 4.'],
sh:['Trommelbremse','brems',[262,190],'Am Hinterrad','Trommel 140 mm. Lässt sich nachstellen.'],
rv:['Vorderreifen','brems',[40,208],'Vorn','110/70-12, 1,8 bar bei kaltem Reifen.'],
rh:['Hinterreifen','brems',[284,208],'Hinten','120/70-12, 2,0 bar bei kaltem Reifen, zu zweit 2,2 bar.'],
bv:['Blinker vorn','licht',[74,98],'Vorne links und rechts','Birne 12 V, bernsteinfarben, Sockel BAZ9s.'],
bh:['Blinker hinten','licht',[300,138],'Hinten links und rechts','Birne 12 V, bernsteinfarben, Sockel BAZ9s.'],
rl:['Rücklicht und Bremslicht','licht',[305,114],'Hinten','Das Bremslicht ist eine LED, das Rücklicht hat eine Birne.']};

const WEGE={};
const UEBERSICHT={wege:[],ohne:['hv','sv','sh','rv','rh','bv','bh','rl','hd','tk']};
const BILD={
feld:'0 0 340 232',
text:'Roller von links mit den Teilen des gewählten Systems',
form:rad=>`<path d="M16 222H330" stroke="var(--ink)" stroke-width="3"/>${rad(62,190)}${rad(262,190)}
 <path d="M98 58L74 186" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/><path d="M26 176C30 148 60 138 84 150C98 158 102 172 102 184C82 166 48 164 26 176Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>
 <path d="M86 58C80 94 92 142 108 174L190 180C204 192 224 196 234 184C244 166 264 154 300 162C316 146 314 118 302 102L288 96H184C170 112 178 148 160 160H132C122 128 122 88 110 56Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>
 <path d="M172 96C174 80 196 78 216 83C242 89 268 82 290 88C303 91 302 99 294 100H180C174 100 171 99 172 96Z" fill="var(--ink)"/>
 <path d="M68 46C68 28 88 21 108 27C119 31 119 49 110 58H84C74 58 68 53 68 46Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/><path d="M110 36L134 30" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/><path d="M71 35C63 39 63 53 72 57" fill="var(--sky)" stroke="var(--ink)" stroke-width="3"/>
 <path d="M178 152h34v-14h34v14l14 10v28l-20 12h-44l-8-22h-10z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="M118 160h48v14h-48z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="M302 104h9v20h-7z" fill="var(--btn)" stroke="var(--ink)" stroke-width="2"/>`};

/* „Mehr dazu“. Zahlen nur, wenn sie in inhalte.js oder diagnose.js stehen. */
const MEHR={
ta:{w:'Der Tacho sammelt alle Meldungen. Wenn du die Zündung einschaltest, leuchten alle Anzeigen kurz auf. Mit der MODE-Taste wechselst du zwischen den Kilometerzählern.',k:'Ist nur der Tacho dunkel, liegt es an ihm. Sind auch Blinker und Bremslicht tot, ist es ihre gemeinsame Sicherung.',p:'Zündung an. Dann Blinker und Bremslicht testen.',x:['Motorlampe (MIL)'],f:['tacho','mil']},
hd:{w:'Im Scheinwerfer sitzen LEDs. Sie halten lange, aber du kannst sie nicht einzeln wechseln.',k:'Geht nur Abblendlicht oder nur Fernlicht nicht, ist es der Schalter oder der Scheinwerfer. Sind beide aus, zuerst die Sicherung ansehen.',p:'Motor draußen starten und umschalten. Innen beschlagen ist keine Störung.',m:'cont',x:['Sicherung'],f:['scheinwerfer']},
hv:{w:'Ziehst du einen Bremshebel, bremst der Roller und das Bremslicht geht an. Auch zum Starten musst du einen Hebel ziehen.',k:'Leuchtet das Bremslicht nur bei einer Bremse, ist wohl der Schalter am anderen Hebel defekt.',p:'Zündung an, jede Bremse einzeln ziehen und das Bremslicht ansehen.',f:['bremslicht','estart','bremsev']},
key:{w:'Das Zündschloss schaltet den Strom ein und sperrt den Lenker. Bei ON und OFF lässt sich mit ihm auch die Sitzbank öffnen.',k:'Dann ist vieles auf einmal tot. Das kommt aber viel seltener vor als eine leere Batterie.',p:'Zuerst Batterie und Hauptsicherung prüfen. Erst wenn beide gut sind, das Zündschloss prüfen lassen.',m:'dc',f:['alles']},
fu:{w:'Statt einer großen Sicherung für alles gibt es kleine für jede Gruppe. So bleibt bei einem Fehler der Rest an.',k:'Alle Teile dieser Gruppe sind gleichzeitig tot. Welche das sind, steht auf der Startseite in der Tabelle.',p:'Zündung aus, immer nur eine herausziehen. Der Metallstreifen darf nicht gerissen sein. Vor dem Ersetzen die Ursache suchen.',m:'cont',x:['Sicherung','Kurzschluss','Ampere (A)'],f:['sicherung','tacho','scheinwerfer','standlicht']},
bat:{w:'Die Batterie startet den Motor und versorgt die Elektrik. Ohne sie geht hier gar nichts, einen Kickstarter nennt das Handbuch nicht.',k:'Der Anlasser klickt nur, dreht müde oder alles ist tot.',p:'Vier Schrauben lösen, Gummiabdeckung im Trittbrett abnehmen. Klemmen ansehen und Spannung messen: ab 12,6 V ist sie voll. Bei laufendem Motor nie abklemmen.',m:'dc',x:['Hauptsicherung','Spannung (Volt)'],f:['alles','klick','leer']},
tk:{w:'Hier tankst du. Eine elektrische Pumpe bringt das Benzin zum Motor. Das Motoröl hat seinen eigenen Platz, darum nie Öl ins Benzin mischen.',k:'Ist der Deckel nicht richtig zu, riecht es nach Benzin.',p:'Zündung aus, kein Feuer. Deckel fest schließen. Tropft etwas, nicht starten.',x:['4-Takt','Einspritzung'],f:['benzin']},
sp:{w:'Die Zündkerze macht den Funken, der das Benzin verbrennt.',k:'Der Motor springt schlecht an, ruckelt oder geht aus.',p:'Nur bei kaltem Motor: Klappe ab, Stecker abziehen, Kerze herausdrehen und ansehen. Den Funken nicht selbst testen, dort liegt Hochspannung an. Das darf nur die Werkstatt.',f:['nostart','unruhig']},
oe:{w:'Das Öl schmiert den Motor von innen. Es bleibt im Motor und wird bei der Inspektion gewechselt.',k:'Bei zu wenig Öl geht der Motor kaputt. Zu viel ist auch schlecht.',p:'Motor kalt, Hauptständer, gerader Boden. Messstab herausdrehen und ansehen. War der Motor warm, etwa 10 Minuten warten.',x:['4-Takt'],f:['oel','oelleck']},
sv:{w:'Wenn du rechts ziehst, drückt Bremsflüssigkeit zwei Beläge an die Scheibe.',k:'Der Hebel wird weich oder die Bremse zieht schlecht. Dann nicht fahren.',p:'Durch das Fenster am Behälter schauen: Unter MIN nicht fahren. Die Flüssigkeit muss alle 2 Jahre neu, das macht die Werkstatt.',x:['Bremsflüssigkeit'],f:['bremsev']},
sh:{w:'Wenn du links ziehst, werden im Rad zwei Backen von innen gegen die Trommel gedrückt.',k:'Sie greift erst spät oder gar nicht.',p:'Sie soll nach etwa einem Drittel vom Hebelweg greifen. Beim Loslassen muss das Rad frei drehen.',f:['bremseh']},
rv:{w:'Der Reifen hat keinen Schlauch. Die Luft hält direkt in der Felge.',k:'Mit zu wenig Luft wird der Roller schwammig und bremst schlechter.',p:'Bei kaltem Reifen messen: 1,8 bar. Nach Rissen, Schnitten und Nägeln suchen.',f:['reifen','lenk']},
rh:{w:'Hinten lastet mehr Gewicht, darum braucht er mehr Luft als vorn.',k:'Mit zu wenig Luft fährt der Roller langsamer, braucht mehr Benzin und wird unsicher.',p:'Bei kaltem Reifen messen: 2,0 bar, zu zweit 2,2 bar.',f:['reifen','schwach']},
bv:{w:'In jedem Blinker sitzt eine kleine Halogenbirne.',k:'Meistens ist nur eine Birne durchgebrannt.',p:'Zündung aus, Gummideckel ab, Fassung gegen den Uhrzeigersinn drehen. Birne ansehen und gegen die gleiche tauschen.',f:['einseitig']},
bh:{w:'In jedem Blinker sitzt eine kleine Halogenbirne.',k:'Meistens ist nur eine Birne durchgebrannt.',p:'Zündung aus, Schraube lösen, Birne ansehen und gegen die gleiche tauschen.',f:['einseitig']},
rl:{w:'Hier sitzen zwei Lichter: das Rücklicht und das Bremslicht. Das Bremslicht leuchtet nur beim Bremsen.',k:'Ohne Bremslicht sehen andere nicht, dass du bremst. Dann nicht fahren.',p:'Zündung an, jede Bremse einzeln ziehen, vor einer Wand ansehen.',f:['bremslicht','standlicht']}};

Object.assign(BUCH,{SYS,P,WEGE,UEBERSICHT,BILD,MEHR});
})();
