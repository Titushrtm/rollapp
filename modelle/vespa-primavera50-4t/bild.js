(()=>{
/* „Wo sitzt was?“ Teile und Systeme stehen in schaltplan.js. Wo die Kabel im Rahmen liegen, steht nicht im Handbuch, darum sind hier keine gezeichnet. */
const WEGE={};
const UEBERSICHT={wege:[],ohne:['hv','sb','ls','bs','hb','sv','sh','rv','rh','bv','bh','rl','kz','hd','tk','usb','ob','br','ho','reg','zs','rel','ei','pu','tg','gs']};
const BILD={
feld:'0 0 340 232',
text:'Roller von links mit den Teilen des gewählten Systems',
form:rad=>`<path d="M16 222H330" stroke="var(--ink)" stroke-width="3"/>${rad(62,190)}${rad(262,190)}
 <path d="M98 58L74 186" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/><path d="M26 176C30 148 60 138 84 150C98 158 102 172 102 184C82 166 48 164 26 176Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>
 <path d="M86 58C80 94 92 142 108 174L190 180C204 192 224 196 234 184C244 166 264 154 300 162C316 146 314 118 302 102L288 96H184C170 112 178 148 160 160H132C122 128 122 88 110 56Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>
 <path d="M172 96C174 80 196 78 216 83C242 89 268 82 290 88C303 91 302 99 294 100H180C174 100 171 99 172 96Z" fill="var(--ink)"/>
 <path d="M68 46C68 28 88 21 108 27C119 31 119 49 110 58H84C74 58 68 53 68 46Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/><path d="M110 36L134 30" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/><path d="M71 35C63 39 63 53 72 57" fill="var(--sky)" stroke="var(--ink)" stroke-width="3"/>
 <path d="M178 152h34v-14h34v14l14 10v28l-20 12h-44l-8-22h-10z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="M118 160h48v14h-48z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="M302 104h9v20h-7z" fill="var(--btn)" stroke="var(--ink)" stroke-width="2"/>`};

Object.assign(BUCH,{WEGE,UEBERSICHT,BILD});
})();
