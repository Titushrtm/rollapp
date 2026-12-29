/* Ansichten. Ein Abschnitt mit data-b erscheint nur, wenn das Reparaturbuch diesen Bereich hat. */
const ANSICHTEN = ['garage', 'start', 'fehler', 'check', 'plan', 'wissen', 'werte', 'heft'];
function show(top) {
  for (const e of document.querySelectorAll('[data-v]')) e.hidden = e.dataset.v != S.v || !hat(e.dataset.b);
  $('kopf').hidden = $('nav').hidden = S.v == 'garage';
  for (const a of $('nav').children)
    a.hash == '#' + (S.v == 'check' ? 'fehler' : S.v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  if (top) scrollTo(0, 0);
}
function route(first) {
  const h = location.hash.slice(1);
  if (!FZ || !h) {
    S.v = 'garage';
    show(1);
  } else if (h.startsWith('f-') && $(h)) {
    S.v = 'fehler';
    S.q = $('q').value = '';
    S.kat = '';
    filt();
    show();
    const d = $(h);
    d.open = true;
    requestAnimationFrame(() => d.scrollIntoView());
    setTimeout(() => {
      if (first) d.scrollIntoView();
    }, 250);
  } else if (ANSICHTEN.includes(h)) {
    S.v = h;
    show(1);
  } else show(!first);
}
addEventListener('hashchange', () => route());
try {
  history.scrollRestoration = 'manual';
} catch (e) {}
const go = h => {
  if (location.hash == '#' + h) route();
  else location.hash = h;
};

let tm;
document.addEventListener('click', e => {
  const q = s => e.target.closest(s);
  let t;
  if (q('[data-fz]')) return; // js/garage.js
  if ((t = q('a[href^="#"]'))) {
    if (t.hash == location.hash) {
      e.preventDefault();
      route();
    }
  } else if ((t = q('[data-s]'))) {
    const c = t.parentNode.id;
    S.sys = t.dataset.s;
    S.net = S.part = '';
    all();
    $(c).querySelector(`[data-s=${S.sys}]`).focus({ preventScroll: true });
  } else if ((t = q('[data-t]'))) {
    const k = t.dataset.t;
    const stellungen = SCHALTER.liste.find(x => x[0] == k)[2];
    S[k] = stellungen ? (S[k] + 1) % stellungen.length : +!S[k];
    SCHALTER.umgelegt?.(k);
    clearTimeout(tm);
    all();
    if (SCHALTER.startet?.())
      tm = setTimeout(() => {
        Object.assign(S, SCHALTER.danach);
        all();
      }, 1600);
    $('tg').querySelector(`[data-t=${k}]`).focus({ preventScroll: true });
  } else if ((t = q('[data-mehr]'))) {
    const c = t.closest('#info,#parts');
    S.mehr = +!S.mehr;
    if (c.id == 'parts') bike();
    info();
    c.querySelector('[data-mehr]').focus({ preventScroll: true });
  } else if ((t = q('[data-w]'))) {
    S.net = W[t.dataset.w][1];
    S.part = '';
    S.mehr = 0;
    plan();
    info();
  } else if ((t = q('[data-k]'))) {
    const hero = t.closest('#bike'),
      h = t.closest('#bike,#parts');
    S.part = h && S.part == t.dataset.k ? '' : t.dataset.k;
    S.teil = t.dataset.i || '';
    S.mehr = 0;
    S.net = '';
    plan();
    bike();
    info();
    const b = $('parts').querySelector(`[data-k="${S.part}"]`);
    if (h && b) {
      if (hero) b.scrollIntoView({ block: 'nearest' });
      else b.focus({ preventScroll: true });
    }
  } else if (q('#clr')) {
    S.net = S.part = '';
    plan();
    bike();
    info();
  } else if ((t = q('[data-go]'))) {
    S.back = t.closest('details').id.slice(2);
    const [s, f] = t.dataset.go.split(',');
    Object.assign(S, { sys: s, f, net: '', part: '' }, SCHALTER.zeige(s, f));
    all();
    go('plan');
  } else if ((t = q('[data-mm]'))) {
    S.mm = t.dataset.mm;
    const d = t.closest('details'),
      m = t.closest('.lang');
    if (d) S.back = d.id.slice(2);
    if (d || m) S.von = m ? S.v : '';
    mess();
    if (d || m) go('wissen');
    else $('mms').querySelector(`[data-mm=${S.mm}]`).focus({ preventScroll: true });
  } else if ((t = q('[data-w1]'))) {
    S.wz.push(t.dataset.w1);
    wiz();
    $('wz').querySelector('button,a').focus({ preventScroll: true });
  } else if (q('[data-wb]')) {
    S.wz.pop();
    wiz();
  } else if (q('[data-wr]')) {
    S.wz = ['a'];
    wiz();
  } else if ((t = q('[data-k1]'))) {
    const k = t.dataset.k1,
      j = +t.dataset.j;
    if (S.chk[k] === j) delete S.chk[k];
    else S.chk[k] = j;
    check();
    merk();
  } else if (q('#ckr')) {
    S.chk = {};
    check();
    merk();
    $('rep').hidden = true;
    $('bkt').textContent = '';
    scrollTo(0, 0);
  } else if (q('#bk')) {
    const x = bericht(),
      zeig = () => {
        $('rep').value = x;
        $('rep').hidden = false;
        $('bkt').textContent = 'Markier den Text und kopier ihn.';
      };
    try {
      navigator.clipboard.writeText(x).then(() => ($('bkt').textContent = 'Kopiert. Du kannst ihn jetzt einfügen.'), zeig);
    } catch (e) {
      zeig();
    }
  } else if ((t = q('[data-c1]'))) {
    S.kat = t.dataset.c1;
    filt();
  } else if ((t = q('[data-un]'))) {
    for (const k in S.done) if (k.startsWith('c-' + t.dataset.un + '-')) delete S.done[k];
    haken();
    merk();
  }
});
document.addEventListener('change', e => {
  if (e.target.matches('.st input')) {
    if (e.target.checked) S.done[e.target.id] = 1;
    else delete S.done[e.target.id];
    merk();
  }
});
document.addEventListener('input', e => {
  const i = e.target.id;
  if (i.startsWith('mv-')) {
    const v = e.target.value;
    if (v) S.mv[i.slice(3)] = v;
    else delete S.mv[i.slice(3)];
    werte();
    merk();
  }
});
document.addEventListener('keydown', e => {
  if ((e.key == 'Enter' || e.key == ' ') && e.target.matches('g.cmp')) {
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
});
$('q').oninput = e => {
  S.q = e.target.value;
  filt();
};

/* Alles anzeigen, was gespeichert ist */
const zeigDaten = () => {
  haken();
  stand();
  check();
  WERTE.forEach((w, i) => {
    if ($('mv-' + i)) $('mv-' + i).value = S.mv[i] || '';
  });
  werte();
  heft();
};
/* Ein zweiter Tab hat etwas gespeichert */
addEventListener('storage', e => {
  if (!FZ) return;
  const k = SPEICHERN.find(k => schluessel(k) == e.key);
  if (k)
    try {
      S[k] = JSON.parse(e.newValue) || {};
    } catch (e) {}
  ladeHeft();
  zeigDaten();
  zeigGarage();
});

/* Texte aus dem Reparaturbuch und Hinweise auf das, was noch fehlt */
function fuelle() {
  if (FZ) {
    $('fz-titel').innerHTML = MODELL ? MODELL.titel : esc(FZ.name);
    $('fz-text').textContent = MODELL
      ? MODELL.text
      : 'Für dieses Fahrzeug gibt es noch kein Reparaturbuch. Kilometerstand und Reparaturen kannst du schon ins Heft eintragen.';
  }
  for (const e of document.querySelectorAll('[data-text]')) e.innerHTML = TEXTE[e.dataset.text] || '';
  for (const e of document.querySelectorAll('[data-nur]')) e.hidden = !hat(e.dataset.nur);
  for (const e of document.querySelectorAll('[data-wort]')) {
    const w = WORT[+(e.dataset.wort != 'am')];
    e.textContent = e.dataset.wort == 'Ganz' ? w[0].toUpperCase() + w.slice(1) : w;
  }
  const entfaellt = (MODELL && MODELL.entfaellt) || [];
  for (const v of ANSICHTEN) {
    const teile = [...document.querySelectorAll(`[data-v=${v}][data-b]`)],
      fehlt = [...new Set(teile.map(e => e.dataset.b))].filter(b => !hat(b) && !entfaellt.includes(b));
    if (!fehlt.length || (v == 'start' && !MODELL)) continue;
    const s = document.createElement('section');
    s.dataset.v = v;
    s.className = 'fehlt';
    s.innerHTML = `<h2>Fehlt noch</h2><p>Dafür fehlen noch geprüfte Angaben zu diesem Fahrzeug: <b>${fehlt.map(b => BEREICHE[b][0]).join(', ')}</b>.</p>`;
    teile.at(-1).after(s);
  }
}

/* Start */
const boot = () => {
  $('q').value = S.q;
  fuelle();
  all();
  wiz();
  filt();
  zeigDaten();
  mess();
  zeigGarage();
  try {
    gaText(sessionStorage.getItem('rollapp-meldung') || '');
    sessionStorage.removeItem('rollapp-meldung');
  } catch (e) {}
  document.querySelector('main').hidden = false;
  route(1);
};
boot();
