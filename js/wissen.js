/* Multimeter */
function mess() {
  if (!S.mm) return;
  const m = MESS[S.mm],
    A = { dc: -60, volt: -60, ac: -110, ohm: 60, cont: 110 }[S.mm],
    lab = [
      [-110, 'V~ 200'],
      [-60, 'V⎓ 20'],
      [0, 'AUS'],
      [60, 'Ω 2000'],
      [110, '·)))'],
    ];
  $('mms').innerHTML = Object.entries(MESS)
    .map(([k, v]) => `<button data-mm="${k}" aria-pressed="${S.mm == k}">${v[0]}</button>`)
    .join('');
  $('mm').innerHTML =
    `<rect x="40" y="4" width="220" height="242" rx="18" fill="#ffd21f" stroke="var(--ink)" stroke-width="3"/><rect x="60" y="18" width="180" height="52" rx="6" fill="#dfe8d8" stroke="#13222a" stroke-width="3"/><text x="230" y="56" text-anchor="end" style="font-size:36px;font-weight:700;fill:#13222a">${m[2].replace('.', ',')}</text>
 ${lab
   .map(([a, t]) => {
     const q = ((a - 90) * Math.PI) / 180;
     return `<text x="${150 + 74 * Math.cos(q)}" y="${154 + 58 * Math.sin(q) + 5}" text-anchor="middle" style="fill:#13222a;font-weight:${a == A ? 800 : 500}">${t}</text>`;
   })
   .join('')}
 <circle cx="150" cy="154" r="38" fill="#13222a"/><path id="dial" d="M150 154V122" stroke="#fff" stroke-width="6" stroke-linecap="round" style="transform-origin:150px 154px;transform:rotate(${A}deg)"/>
 <circle cx="112" cy="226" r="9" fill="#13222a"/><circle cx="188" cy="226" r="9" fill="#c8141c" stroke="#13222a" stroke-width="2"/><text x="96" y="231" text-anchor="end" style="fill:#13222a">COM</text><text x="204" y="231" style="fill:#13222a">V/Ω</text>`;
  $('mmt').innerHTML =
    `<h3 style="margin-top:0">${m[0]}</h3><p>Stell den Drehschalter auf <b>${m[1].replace(' ', '&nbsp;')}</b>.</p><ol>${m[3].map(x => `<li>${x}</li>`).join('')}</ol><table><tbody>${m[4].map(x => `<tr><td><b>${x[0]}</b></td><td>${x[1]}</td></tr>`).join('')}</tbody></table>${S.von || S.back ? `<p style="margin-top:14px"><a class="btn" href="#${S.von || 'f-' + S.back}">${S.von == 'plan' ? 'Zurück zum Schaltplan' : S.von ? 'Zurück zu den Teilen' : 'Zurück zur Anleitung'}</a></p>` : ''}`;
}
$('mm-zahl').textContent = ['', 'eine Messung', 'zwei Messungen', 'drei Messungen', 'vier Messungen', 'fünf Messungen'][
  Object.keys(MESS).length
];
$('laden').innerHTML = LADEN.map(x => `<li>${x}</li>`).join('');
$('vor').innerHTML = VOR.map(x => `<li>${x}</li>`).join('');
$('werk').innerHTML = WERK.map(x => `<li>${x}</li>`).join('');
$('lex').innerHTML = LEX.sort((a, b) => a[0].localeCompare(b[0], 'de'))
  .map(x => `<div><b>${x[0]}</b>${x[1]}</div>`)
  .join('');
$('wart').innerHTML = WART.map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');

$('mech').innerHTML = MECH.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');

/* Motor-Animation, wenn das Modell eine hat */
if (MOTOR) {
  $('motor').innerHTML = MOTOR.html;
  MOTOR.starte();
}
