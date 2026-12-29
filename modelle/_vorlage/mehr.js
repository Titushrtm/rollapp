(()=>{
/* Eigene Namen für Stellen im Plan, wenn ein Teil mehrmals vorkommt: Kennung -> [Name, Lage, kurzer Text] */
const TEIL={};
/* „Mehr dazu“ für jedes Teil (Kennung aus P oder TEIL) und jedes Kabel (n- und Kennung aus NET).
   w: Was ist das? k: Wenn es kaputt ist. p: So prüfst du es. Dazu möglich: m Messart, x Wörter aus LEX, f Fehlerbilder. */
const b={w:'BEISPIEL Was ist das?',k:'BEISPIEL Was fällt aus?',p:'BEISPIEL Wie prüft man es?',f:['tot']};
const MEHR={bat:{...b,m:'dc'},fu:b,key:b,hb:b,ho:b,ls:b,hd:b,'n-plus':b,'n-an':b,'n-hupe':b,'n-licht':b,'n-m':{...b,x:['Masse']}};

Object.assign(BUCH,{TEIL,MEHR});
})();
