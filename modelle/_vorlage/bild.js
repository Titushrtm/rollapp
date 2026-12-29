(()=>{
/* Bild für „Wo sitzt was?“. BEISPIEL: einfacher Umriss, die Stellen der Teile stehen bei P. */
/* Kabel im Bild je System: [Farbe, Weg]. UEBERSICHT: was „Alles“ zeigt und welche Teile es weglässt. */
const WEGE={pwr:[['rt','170 120 200 110 90 70']],licht:[['ge','90 70 64 80']]};
const UEBERSICHT={wege:['pwr'],ohne:['hb']};
const BILD={feld:'0 0 340 232',text:'BEISPIEL Motorrad von links',
form:rad=>`${rad(62,190)}${rad(262,190)}<path d="M62 190L90 60L220 100L262 190" fill="none" stroke="var(--ink)" stroke-width="8" stroke-linejoin="round"/>`};

Object.assign(BUCH,{WEGE,UEBERSICHT,BILD});
})();
