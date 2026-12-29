/* Fragen */
function wiz() {
  if (!BAUM) return;
  const n = S.wz.at(-1),
    b = S.wz.length > 1 ? '<button data-wb>Zurück</button><button data-wr>Von vorn</button>' : '';
  let h = '';
  if (n[0] == '!') {
    const [i, t] = n.slice(1).split('|'),
      f = FEHLER.find(x => x.id == i);
    h = `<h3>Wahrscheinlich: ${t}</h3><p>Schritt für Schritt geht es weiter in der Anleitung „${f.t}“.</p>${f.stop ? '<p class="m">Bis das repariert ist, nicht fahren.</p>' : ''}<div class="b"><a class="btn go" href="#f-${i}">Anleitung öffnen</a>${b}</div>`;
  } else {
    const [q, p, a] = BAUM[n];
    h = `<h3>${q}</h3>${p ? `<p style="margin:0">${p}</p>` : ''}<div class="a">${a.map(([t, z]) => `<button data-w1="${z}">${t}</button>`).join('')}</div>${b ? `<div class="b">${b}</div>` : ''}`;
  }
  $('wz').innerHTML = h;
}

/* Fehlerbilder */
const LV = ['', 'Selbst', 'Geübt', 'Werkstatt'];
$('fl').innerHTML = Object.entries(KAT)
  .map(
    ([k, n]) =>
      `<div data-c="${k}"><h3>${n}</h3>${FEHLER.filter(f => f.c == k)
        .map(
          f =>
            `<details id="f-${f.id}"><summary>${f.t}${f.stop ? ' <span class="stop">Nicht fahren</span>' : ''} <span class="n"></span></summary><p>${f.w}</p><ol class="st">${f.s
              .map((s, i) => {
                const m = Array.isArray(s);
                return `<li><label for="c-${f.id}-${i}"><input type="checkbox" id="c-${f.id}-${i}"><span><b>${i + 1}.</b> ${m ? '<span class="m">Messen:</span> ' + s[1] : s}</span></label>${m ? `<button class="how" data-mm="${s[0]}">Wie messe ich das?</button>` : ''}</li>`;
              })
              .join(
                '',
              )}</ol><table class="urs"><thead><tr><th>Mögliche Ursache</th><th>Abhilfe</th><th>Wer</th></tr></thead><tbody>${f.u.map(u => `<tr><td><b>${u[0]}</b></td><td>${u[1]}</td><td class="lv lv${u[2]}">${LV[u[2]]}</td></tr>`).join('')}</tbody></table><div class="tg">${f.go && B ? `<button data-go="${f.go}">Im Schaltplan zeigen</button>` : ''}<button data-rep="${f.id}">Reparatur eintragen</button><button data-un="${f.id}">Häkchen löschen</button></div></details>`,
        )
        .join('')}</div>`,
  )
  .join('');
const txt = Object.fromEntries(
  FEHLER.map(f => [
    f.id,
    (f.t + ' ' + KAT[f.c] + ' ' + f.w + ' ' + f.u.map(u => u[0]).join(' ') + ' ' + f.s.flat().join(' ')).toLowerCase(),
  ]),
);
function filt() {
  const q = S.q.toLowerCase().trim();
  let n = 0;
  for (const f of FEHLER) {
    const h = f.t.toLowerCase().includes(q) || txt[f.id].includes(q),
      o = (!S.kat || S.kat == f.c) && h;
    $('f-' + f.id).hidden = !o;
    n += o;
  }
  for (const d of $('fl').children) d.hidden = ![...d.querySelectorAll('details')].some(x => !x.hidden);
  $('leer').hidden = !!n;
  const x = $('kats').scrollLeft;
  $('kats').innerHTML = [['', 'Alle'], ...Object.entries(KAT)]
    .map(([k, v]) => `<button data-c1="${k}" aria-pressed="${S.kat == k}">${v}</button>`)
    .join('');
  $('kats').scrollLeft = x;
}
function haken() {
  for (const e of document.querySelectorAll('.st input')) e.checked = !!S.done[e.id];
}
/* Fortschritt je Anleitung und Einstieg auf der Startseite */
const zahl = f => f.s.filter((_, i) => S.done[`c-${f.id}-${i}`]).length;
function stand() {
  let h = '';
  for (const f of FEHLER) {
    const n = zahl(f);
    $('f-' + f.id).querySelector('.n').textContent = n ? `${n} von ${f.s.length}` : '';
    if (n && n < f.s.length) h += `<a class="btn" href="#f-${f.id}">${f.t}: ${n} von ${f.s.length}</a>`;
  }
  const c = Object.keys(S.chk).length;
  if (c) h += `<a class="btn" href="#check">Rundum-Check: ${c} von ${CN}</a>`;
  const w = wartung().filter(x => x.status == 'faellig').length;
  if (w) h += `<a class="btn" href="#heft">Wartung: ${w} fällig</a>`;
  $('weiter').innerHTML = h ? `<p style="margin:14px 0 6px"><b>Weitermachen</b></p><div class="tg">${h}</div>` : '';
}
