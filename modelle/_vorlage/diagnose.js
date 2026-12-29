(()=>{
/* Rundum-Check: [Gruppe, Hinweis, [[Kennung, Frage, Hilfe]]]. Ja bedeutet immer: in Ordnung. */
const CHECK=[['BEISPIEL Zündung an','Motor aus.',[['hupe','Geht die Hupe?',''],['licht','Geht das Licht?','']]]];
/* c: Kennung -> 1 (geht) oder 0 (geht nicht). Fehlt eine Antwort, nichts daraus schließen. Ergebnis: [[Fehlerbild, Verdacht, Grund]] */
function diagnose(c){
 if(c.hupe===0&&c.licht!==1)return[['tot','Sicherung oder Batterie','Beides hängt an derselben Sicherung.']];
 const r=[];if(c.hupe===0)r.push(['hupe','Hupe oder Knopf','Das Licht geht, also ist Strom da.']);if(c.licht===0)r.push(['tot','Licht oder Sicherung','']);return r}
/* Messwerte: [Name, wo, Soll-Text, min, max, Einheit, wenn zu niedrig, wenn zu hoch, Fehlerbild]. Nur hinten anhängen. */
const WERTE=[['BEISPIEL Batterie in Ruhe','Batteriepole','erfunden',1,2,'V','Laden.','Später noch mal messen.','tot']];

Object.assign(BUCH,{CHECK,diagnose,WERTE});
})();
