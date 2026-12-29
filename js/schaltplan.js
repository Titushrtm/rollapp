/* Zeichnet Schaltplan und Rollerbild und zeigt Infos zu Kabeln und Teilen. Die Daten stehen im Modell-Ordner. */
const cn = c =>
    c
      .split('-')
      .map(x => C[x][0])
      .join('/'),
  cs = c =>
    c
      .split('-')
      .map(x => C[x][2])
      .join('/');
const sw = c => {
  const [a, b] = c.split('-');
  return `<span class="sw" style="background:${b ? `linear-gradient(${C[a][1]} 33%,${C[b][1]} 33% 67%,${C[a][1]} 67%)` : C[a][1]}"></span>`;
};
/* Zeichenhilfen. L: stromführende Kabel, O: fertige Zeichnung, W: Kabel zum Antippen, Y: Verschiebung nach unten */
let L, O, W, Y;
const w = (c, p, net, on, o = {}) => {
  const i = W.push([c, net]) - 1,
    a = p.split(' ').map(Number);
  let d = '';
  for (let k = 0; k < a.length; k += 2) d += (k ? 'L' : 'M') + a[k] + ' ' + (a[k + 1] + Y);
  const [m, s] = c.split('-'),
    dim = S.net && S.net != net ? 0.22 : 1,
    t = o.w || 4;
  O.w += `<g opacity="${dim}" fill="none" stroke-linejoin="round"><path d="${d}" stroke="var(--ink)" stroke-width="${t + 3}"/><path d="${d}" stroke="${C[m][1]}" stroke-width="${t}"/>${s ? `<path d="${d}" stroke="${C[s][1]}" stroke-width="1.6"/>` : ''}${on ? `<path d="${d}" class="flow${o.ac ? ' ac' : ''}" stroke="${m == 'rs' || s == 'ne' || m == 'bl' || m == 'ne' || m == 've' ? '#fff' : '#c8141c'}" stroke-width="3.4" stroke-linecap="round"/>` : ''}</g>`;
  if (o.l) O.t += `<text x="${o.l[0]}" y="${o.l[1] + Y}" text-anchor="middle" style="font-size:13px" opacity="${dim}">${cs(c)}</text>`;
  O.h += `<path class="hit" data-w="${i}" d="${d}"/>`;
};
const dot = (x, y) => (O.s += `<circle cx="${x}" cy="${y + Y}" r="4.5" fill="var(--ink)"/>`);
const tx = (x, y, t, a = 'middle', st = '') => {
  t.split('|').forEach((q, i) => (O.t += `<text x="${x}" y="${y + Y + i * 15}" text-anchor="${a}" style="${st}">${q}</text>`));
};
const g = (x, y, v) =>
  (O.s += `<path d="${!v && x < 100 ? `M${x + 6} ${y - 10 + Y}v20M${x + 1} ${y - 6 + Y}v12M${x - 4} ${y - 3 + Y}v6` : v ? `M${x - 10} ${y + Y}h20M${x - 6} ${y + 5 + Y}h12M${x - 3} ${y + 10 + Y}h6` : `M${x} ${y - 10 + Y}v20M${x + 5} ${y - 6 + Y}v12M${x + 10} ${y - 3 + Y}v6`}" stroke="var(--ink)" stroke-width="2.5"/>`);
const cmp = (k, s, id) =>
  (O.s += `<g class="cmp${F[S.f][2] == (id || k) ? ' bad' : ''}" data-k="${k}" data-i="${id || ''}" tabindex="0" role="button" aria-label="${(TEIL[id] || P[k])[0]}">${s}</g>`);
const box = (k, x, y, a, b, t = '', id) =>
  cmp(
    k,
    `<rect x="${x}" y="${y + Y}" width="${a}" height="${b}" rx="5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/>${t
      .split('|')
      .map(
        (q, i, r) =>
          `<text x="${x + a / 2}" y="${y + Y + b / 2 + 5 + (i - (r.length - 1) / 2) * 15}" text-anchor="middle" style="font-weight:700">${q}</text>`,
      )
      .join('')}`,
    id,
  );
const lamp = (k, x, y, on, blk, r = 13, id) =>
  cmp(
    k,
    `${on ? `<circle class="${blk ? 'blk' : ''}" cx="${x}" cy="${y + Y}" r="${r + 8}" fill="#ffe45c" opacity=".75"/>` : ''}<circle cx="${x}" cy="${y + Y}" r="${r}" fill="${on ? '#fff3a6' : 'var(--bg)'}" stroke="var(--ink)" stroke-width="2.5"/><path d="M${x - r * 0.7} ${y + Y - r * 0.7}L${x + r * 0.7} ${y + Y + r * 0.7}M${x + r * 0.7} ${y + Y - r * 0.7}L${x - r * 0.7} ${y + Y + r * 0.7}" stroke="${on ? '#13222a' : 'var(--ink)'}" stroke-width="2"/>`,
    id,
  );
const swi = (k, x, y, on, id) =>
  cmp(
    k,
    `<rect x="${x - 17}" y="${y + Y - 19}" width="34" height="34" rx="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/><circle cx="${x - 11}" cy="${y + Y}" r="3" fill="var(--ink)"/><circle cx="${x + 11}" cy="${y + Y}" r="3" fill="var(--ink)"/><path d="M${x - 11} ${y + Y}L${x + 10} ${y + Y - (on ? 1 : 13)}" stroke="var(--red)" stroke-width="3.5" stroke-linecap="round"/>`,
    id,
  );
const pin = (x, y, n) =>
  (O.s += `<g pointer-events="none"><circle cx="${x}" cy="${y + Y}" r="10" fill="var(--ink)"/><text x="${x}" y="${y + Y + 5}" text-anchor="middle" style="fill:var(--bg);font-weight:700">${n}</text></g>`);

function plan() {
  L = live();
  O = { w: '', s: '', t: '', h: '' };
  W = [];
  const sh = SHOW[S.sys];
  let y = 0,
    at = {},
    bg = '';
  sh.forEach((k, i) => {
    at[k] = y;
    y += B[k][0];
  });
  const rail = (x, c, n, from, to, on, ac) => {
    const e = to.filter(q => q[0] in at).map(q => at[q[0]] + q[1]);
    if (from[0] in at && e.length) {
      Y = 0;
      w(c, `${x} ${at[from[0]] + from[1]} ${x} ${Math.max(...e)}`, n, on, { ac });
    }
  };
  schienen(rail);
  sh.forEach((k, i) => {
    Y = at[k];
    if (i) bg += `<path d="M56 ${Y - 2}H340" stroke="var(--ink)" stroke-width="1" stroke-dasharray="2 5"/>`;
    O.t += `<text x="56" y="${Y + 18}" style="font-size:16px;font-weight:800">${SYS[k]}</text>`;
    B[k][1]();
  });
  /* Treffer der Kabel liegen unter den Bauteilen */
  $('sch').setAttribute('viewBox', `0 0 340 ${y}`);
  $('sch').innerHTML = bg + O.w + O.h + O.s + `<g pointer-events="none">${O.t}</g>`;
}

function bike() {
  const n = S.sys,
    on = Object.entries(P).filter(([k, p]) => (n == 'all' ? !UEBERSICHT.ohne.includes(k) : p[1].split(' ').includes(n)));
  const seen = [];
  const f = S.run ? 'flow' : '';

  const hs = n == 'all' ? UEBERSICHT.wege : [n];
  const ph = (c, p) => {
    const a = p.split(' ');
    let d = 'M' + a[0] + ' ' + a[1];
    for (let i = 2; i < a.length; i += 2) d += 'L' + a[i] + ' ' + a[i + 1];
    const [m, s] = c.split('-');
    return `<g fill="none" stroke-linejoin="round"><path d="${d}" stroke="var(--ink)" stroke-width="5.4"/><path d="${d}" stroke="${C[m][1]}" stroke-width="3"/>${s ? `<path d="${d}" stroke="${C[s][1]}" stroke-width="1.1"/>` : ''}</g>`;
  };
  const wheel = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="29" fill="var(--ink)"/><circle cx="${x}" cy="${y}" r="16" fill="var(--sky)" stroke="var(--bg)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="4" fill="var(--ink)"/>`;
  $('bike').innerHTML = `<path d="M16 222H330" stroke="var(--ink)" stroke-width="3"/>${wheel(62, 190)}${wheel(262, 190)}
 <path d="M96 60L74 186" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/><path d="M28 178C30 150 58 142 80 152C94 160 98 174 98 184C80 168 50 166 28 178Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>
 <path d="M84 60C80 96 92 140 106 172L196 178C204 196 226 200 236 186C244 170 262 158 296 164C312 150 314 124 304 106L292 98H178C168 118 176 146 160 158H130C120 128 118 90 108 58Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>
 <path d="M168 98C168 82 188 82 206 86C234 92 262 84 286 88C300 90 300 100 292 101H176C170 101 168 100 168 98Z" fill="var(--ink)"/>
 <path d="M66 44C68 28 88 22 106 28C116 32 116 50 108 58H82C72 58 66 52 66 44Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/><path d="M108 36L130 30" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/><path d="M70 34C62 38 62 52 70 56" fill="${L.gine ? '#ffe45c' : 'var(--sky)'}" stroke="var(--ink)" stroke-width="3"/>
 <path d="M178 152h34v-14h34v14l14 10v28l-20 12h-44l-8-22h-10z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="M242 104h44v28h-44z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="M302 110h8v18h-6z" fill="var(--btn)" stroke="var(--ink)" stroke-width="2"/>
 ${hs
   .flatMap(h => WEGE[h])
   .map(a => ph(...a))
   .join('')}
 ${on
   .map(([k, p], i) => {
     let [x, y] = p[2];
     while (seen.some(q => Math.hypot(q[0] - x, q[1] - y) < 17)) {
       x += 5;
       y += y < 80 ? -9 : 7;
     }
     seen.push([x, y]);
     return `<g class="cmp" data-k="${k}"><circle cx="${x}" cy="${y}" r="20" fill="transparent"/><circle cx="${x}" cy="${y}" r="10.5" fill="${S.part == k ? 'var(--btn)' : 'var(--ink)'}" stroke="var(--bg)" stroke-width="2"/><text x="${x}" y="${y + 4.8}" text-anchor="middle" style="font-size:13px;font-weight:700;fill:${S.part == k ? '#fff' : 'var(--bg)'}">${i + 1}</text></g>`;
   })
   .join('')}`;
  $('parts').innerHTML = on
    .map(
      ([k, p], i) =>
        `<li><button data-k="${k}"><i>${i + 1}</i><span><b>${p[0]}</b><small>${p[3]}</small></span></button>${S.part == k ? `<div class="more">${p[4]}${mehr(k)}</div>` : ''}</li>`,
    )
    .join('');
}

const erk = k =>
  `<p><b>${k == 'all' ? 'Überblick' : SYS[k]}:</b> ${ERK[k][0]}</p><div>${(k == 'all' ? [] : ERK[k][1]).map(i => `<a class="btn" href="#f-${i}">${FEHLER.find(x => x.id == i).t}</a>`).join('')}</div>`;
/* Knopf „Mehr dazu“ und die ausführliche Erklärung aus MEHR */
function mehr(id) {
  const m = MEHR[id];
  if (!m) return '';
  const teil = (t, x) => (x ? `<p><b>${t}</b><br>${x}</p>` : '');
  return (
    `<button data-mehr aria-expanded="${!!S.mehr}">${S.mehr ? 'Weniger' : 'Mehr dazu'}</button>` +
    (S.mehr
      ? `<div class="lang">${teil('Was ist das?', m.w)}${teil('Wenn es kaputt ist', m.k)}${teil('So prüfst du es', m.p)}${m.m ? `<p><button data-mm="${m.m}">Wie messe ich das?</button></p>` : ''}${m.x ? teil('Wörter', m.x.map(x => `<b>${x}:</b> ${LEX.find(l => l[0] == x)[1]}`).join('<br>')) : ''}${m.f ? `<p><b>Anleitungen dazu</b></p><div class="tg">${m.f.map(f => `<a class="btn" href="#f-${f}">${titel(f)}</a>`).join('')}</div>` : ''}</div>`
      : '')
  );
}
function info() {
  const e = $('info'),
    oben = e.firstElementChild ? e.firstElementChild.scrollTop : 0;
  let h;
  if (S.net) {
    const c = [...new Set(W.filter(q => q[1] == S.net).map(q => q[0]))];
    h = `<b class="h">${c.map(q => sw(q) + cn(q)).join(' ')}</b>${NET[S.net]}<span class="v">Messgerät zeigt jetzt: ${volt(S.net)}</span>${mehr('n-' + S.net)}`;
  } else if (S.part) {
    const [name, ort, text] = TEIL[S.teil] || [P[S.part][0], P[S.part][3], P[S.part][4]];
    h = `<b class="h">${name}</b>${ort}. ${text}${mehr(MEHR[S.teil] ? S.teil : S.part)}`;
  } else h = 'Tipp auf ein Kabel oder ein Teil.';
  e.innerHTML = `<div class="scr">${h}</div>` + (S.net || S.part ? '<button id="clr" aria-label="Auswahl aufheben">×</button>' : '');
  if (S.mehr) e.firstElementChild.scrollTop = oben;
}
function ctl() {
  for (const c of ['chips1', 'chips2']) {
    const x = $(c).scrollLeft;
    $(c).innerHTML = Object.entries(SYS)
      .map(([k, v]) => `<button data-s="${k}" aria-pressed="${S.sys == k}">${v}</button>`)
      .join('');
    $(c).scrollLeft = x;
  }
  $('erk1').innerHTML = erk(S.sys) + `<div style="margin-top:8px"><a class="btn" href="#plan"><b>Im Schaltplan ansehen</b></a></div>`;
  $('erk2').innerHTML = erk(S.sys);
  $('tg').innerHTML =
    [
      ['key', 'Zündung'],
      ['run', 'Motor läuft'],
      ['start', 'Startknopf'],
      ['horn', 'Hupe'],
      ['hi', 'Fernlicht'],
    ]
      .map(([k, v]) => `<button data-t="${k}" aria-pressed="${!!S[k]}">${v}</button>`)
      .join('') +
    `<button data-t="brake" aria-pressed="${!!S.brake}">Bremse: ${['los', 'vorn', 'hinten'][S.brake]}</button><button data-t="bl" aria-pressed="${!!S.bl}">Blinker: ${['aus', 'links', 'rechts'][S.bl]}</button>`;
  $('fault').value = S.f;
  $('eff').textContent = F[S.f][1];
  {
    const b = S.back || F[S.f][3];
    $('fix').innerHTML = b ? `<a class="btn" href="#f-${b}">${S.back ? 'Zurück zur Anleitung' : 'Anleitung zur Reparatur'}</a>` : '';
  }
}
function all() {
  plan();
  bike();
  ctl();
  info();
}

$('fault').innerHTML =
  '<option value="none">Kein Defekt</option>' +
  Object.entries(FG)
    .map(([g, a]) => `<optgroup label="${g}">${a.map(k => `<option value="${k}">${F[k][0]}</option>`).join('')}</optgroup>`)
    .join('');
$('fault').onchange = e => {
  const o = S.f;
  S.f = e.target.value;
  S.back = '';
  if (['cdi', 'kill', 'sup', 'pu', 'plug'].includes(o) || S.f == 'none') S.run = S.key;
  all();
};
$('pins').innerHTML = PINS.map(([n, c, t]) => `<tr><td><b>${n}</b> &nbsp;${c ? sw(c) + ' ' + cn(c) : 'leer'}</td><td>${t}</td></tr>`).join(
  '',
);
$('leg').innerHTML = Object.keys(C)
  .map(k => `<li>${sw(k)}<span>${C[k][0]} (${C[k][3]})</span></li>`)
  .join('');
