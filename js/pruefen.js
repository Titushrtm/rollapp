/* Rundum-Check */
const CN = CHECK.reduce((a, g) => a + g[2].length, 0);
$('ck').innerHTML = CHECK.map(
  ([g, h, l]) =>
    `<h3>${g}</h3><p style="margin-bottom:8px">${h}</p><ul class="ck">${l.map(([k, f, t]) => `<li><span id="k-${k}">${f}${t ? `<small>${t}</small>` : ''}</span><span class="jn" role="group" aria-labelledby="k-${k}"><button data-k1="${k}" data-j="1">Ja</button><button data-k1="${k}" data-j="0">Nein</button></span></li>`).join('')}</ul>`,
).join('');
const titel = i => FEHLER.find(f => f.id == i).t;
function check() {
  for (const b of $('ck').querySelectorAll('button')) b.setAttribute('aria-pressed', S.chk[b.dataset.k1] === +b.dataset.j);
  const n = Object.keys(S.chk).length,
    r = diagnose(S.chk);
  $('ckb').style.width = (n / CN) * 100 + '%';
  $('ckn').textContent = `${n} von ${CN} geprüft` + (r.length ? `, ${r.length == 1 ? '1 Verdacht' : r.length + ' Verdachtsfälle'}` : '');
  $('erg').innerHTML = r.length
    ? `<p>${r.length > 1 ? 'Fang oben an. Oft verschwinden andere Fehler danach von allein.' : 'Hier würde ich ansetzen:'}</p><ol>${r.map(x => `<li><b>${x[1]}</b>${x[2]}<br><a class="btn" href="#f-${x[0]}">Anleitung: ${titel(x[0])}</a></li>`).join('')}</ol>`
    : n
      ? n < CN
        ? '<p>Bisher ist alles in Ordnung. Mach die restlichen Tests noch.</p>'
        : '<p><b>Alles in Ordnung.</b> Zeigt sich der Fehler nur beim Fahren, nutze die Fragen unter „Fehler“. ' +
          (TEXTE.checkGut || '') +
          '</p>'
      : '<p>Beantworte oben die ersten Tests, dann erscheint hier das Ergebnis.</p>';
}
function bericht() {
  const z = [MODELL.name + ', Bericht vom ' + new Date().toLocaleDateString('de-DE')],
    all = CHECK.flatMap(g => g[2]),
    no = all.filter(x => S.chk[x[0]] === 0),
    r = diagnose(S.chk);
  z.push('', `Rundum-Check: ${Object.keys(S.chk).length} von ${CN} geprüft`);
  no.length ? no.forEach(x => z.push('- Nein: ' + x[1])) : z.push('- nichts Auffälliges');
  if (r.length) {
    z.push('', 'Verdacht:');
    r.forEach(x => z.push('- ' + x[1]));
  }
  const m = WERTE.map((w, i) => [w, S.mv[i]]).filter(x => x[1] && bewerte(...x));
  if (m.length) {
    z.push('', 'Messwerte:');
    m.forEach(([w, v]) => z.push(`- ${w[0]}: ${v}${/ol/i.test(v) ? '' : ' ' + w[5]} (Soll ${w[2]}). ${bewerte(w, v)[1]}`));
  }
  const d = FEHLER.filter(zahl);
  if (d.length) {
    z.push('', 'Schon geprüft:');
    d.forEach(f => {
      z.push(`${f.t}:`);
      f.s.forEach((s, i) => S.done[`c-${f.id}-${i}`] && z.push('- ' + [s].flat().at(-1)));
    });
  }
  return z.join('\n');
}

/* Messwerte */
/* Bewertet eine Eingabe wie 12,4 oder OL */
function bewerte(w, t) {
  t = t.trim();
  if (!t || w.length < 5) return null;
  /* Viele Messgeräte zeigen „kein Durchgang“ als einzelne 1. Ist 1 Ω selbst ein guter Wert, muss man nachfragen. */
  if (/^1\.?$/.test(t) && w[5] == 'Ω' && w[3] <= 1 && w[4] >= 1)
    return [0, 'Steht nur eine 1 ganz links, heißt das: kein Durchgang. Sind es wirklich 1 Ω, schreib 1,0.'];
  const ol = /^(ol|1\.?|∞)$/i.test(t) && w[5] == 'Ω',
    v = ol ? Infinity : parseFloat(t.replace(',', '.'));
  if (isNaN(v)) return [0, 'Bitte eine Zahl eingeben.'];
  if (v >= w[3] && v <= w[4]) return [1, 'Passt.'];
  const lo = v < w[3],
    g = lo ? w[3] : w[4],
    nah = Math.abs(v - g) <= g * 0.08 && w[5] == 'Ω';
  return [
    0,
    (nah ? 'Knapp daneben. Stecker reinigen und noch mal messen. ' : lo ? 'Zu niedrig. ' : ol ? 'Kein Durchgang. ' : 'Zu hoch. ') +
      (nah ? '' : lo ? w[6] : w[7]),
  ];
}
$('mw').innerHTML = WERTE.map(
  (w, i) =>
    `<div><span><b>${w[0]}</b><br>${w[1]}<br>Soll: <strong>${w[2]}</strong></span>${w.length > 4 ? `<span><span class="in"><input id="mv-${i}" inputmode="text" autocomplete="off" aria-label="${w[0]} in ${w[5]}"> ${w[5]}</span><span class="u" id="mu-${i}" aria-live="polite"></span></span>` : ''}</div>`,
).join('');
function werte() {
  WERTE.forEach((w, i) => {
    if (w.length < 5) return;
    const b = bewerte(w, S.mv[i] || ''),
      u = $('mu-' + i);
    u.className = 'u' + (b && !b[0] ? ' no' : '');
    u.innerHTML = b
      ? b[1] +
        (!b[0] && b[1] != 'Bitte eine Zahl eingeben.' && !b[1].includes('kein Defekt') ? ` <a href="#f-${w[8]}">Zur Anleitung</a>` : '')
      : '';
  });
}
