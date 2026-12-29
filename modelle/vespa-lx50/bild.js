(()=>{
/* Bild vom Roller für „Wo sitzt was?“. Die Lage der Teile steht bei P in schaltplan.js. */
/* Kabel im Rollerbild je System. Die Übersicht zeigt nur die wichtigsten Systeme und lässt Teile weg. */
const WEGE={ign:[['ve','222 170 206 190 186 172 196 140'],['rs','222 176 206 194 182 176 192 140'],['ve','196 140 164 164 122 164 116 84'],['ne','196 140 176 158']],pwr:[['rs','186 113 172 128'],['rs-bl','172 128 158 160 124 160 116 84'],['bl','222 170 172 128'],['gi','222 174 160 168 118 168 99 92']],start:[['gi','280 124 210 150 158 164 122 164 88 52'],['ve-ne','104 40 126 158 160 158 206 124'],['rs','186 113 206 124 238 154']],light:[['gr-bl','222 170 160 168 118 168 99 92'],['gi-ne','99 92 104 40 80 46'],['gi-ne','99 92 122 163 210 160 303 118']],blink:[['gi-rs','280 124 210 152 122 164 99 92'],['bl-ne','99 92 104 40'],['ro','104 40 70 96'],['bi-bl','104 40 126 160 210 158 298 136']],horn:[['bi','116 84 104 40'],['gr-ne','104 40 88 104'],['bi-ve','262 112 210 150 126 160 92 29']],oil:[['bi','116 84 126 160 210 152 280 124'],['ar','280 124 210 158 122 166 92 29']],choke:[['gi-ne','99 92 122 164 180 160 218 138']]};
const UEBERSICHT={wege:['light','start','ign'],ohne:['ls','sb','hb','bs','br','hz','ta','bv','bh','ho','ec']};

const BILD={
feld:'0 0 340 232',
text:'Roller von links mit den Teilen des gewählten Systems',
/* rad(x, y) zeichnet ein Rad. L sagt, welches Kabel Strom hat. */
form:wheel=>`<path d="M16 222H330" stroke="var(--ink)" stroke-width="3"/>${wheel(62, 190)}${wheel(262, 190)}
 <path d="M96 60L74 186" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/><path d="M28 178C30 150 58 142 80 152C94 160 98 174 98 184C80 168 50 166 28 178Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>
 <path d="M84 60C80 96 92 140 106 172L196 178C204 196 226 200 236 186C244 170 262 158 296 164C312 150 314 124 304 106L292 98H178C168 118 176 146 160 158H130C120 128 118 90 108 58Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>
 <path d="M168 98C168 82 188 82 206 86C234 92 262 84 286 88C300 90 300 100 292 101H176C170 101 168 100 168 98Z" fill="var(--ink)"/>
 <path d="M66 44C68 28 88 22 106 28C116 32 116 50 108 58H82C72 58 66 52 66 44Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/><path d="M108 36L130 30" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/><path d="M70 34C62 38 62 52 70 56" fill="${L.gine ? '#ffe45c' : 'var(--sky)'}" stroke="var(--ink)" stroke-width="3"/>
 <path d="M178 152h34v-14h34v14l14 10v28l-20 12h-44l-8-22h-10z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="M242 104h44v28h-44z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="M302 110h8v18h-6z" fill="var(--btn)" stroke="var(--ink)" stroke-width="2"/>`};

Object.assign(BUCH,{WEGE,UEBERSICHT,BILD});
})();
