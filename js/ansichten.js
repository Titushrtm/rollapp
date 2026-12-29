/* Ansichten */
function show(top) {
  for (const e of document.querySelectorAll('[data-v]')) e.hidden = e.dataset.v != S.v;
  for (const a of $('nav').children)
    a.hash == '#' + (S.v == 'check' ? 'fehler' : S.v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  if (top) scrollTo(0, 0);
}
function route(first) {
  const h = location.hash.slice(1);
  if (h.startsWith('f-') && $(h)) {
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
  } else if (['start', 'fehler', 'check', 'plan', 'wissen', 'werte', 'heft'].includes(h)) {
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
    S[k] = k == 'bl' || k == 'brake' ? (S[k] + 1) % 3 : +!S[k];
    if (k == 'run' && S.run) S.key = 1;
    clearTimeout(tm);
    all();
    if (L.mot && !S.run && L.sp)
      tm = setTimeout(() => {
        S.run = 1;
        S.start = 0;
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
    Object.assign(S, {
      sys: s,
      f,
      net: '',
      part: '',
      key: 1,
      run: 1,
      bl: 1,
      brake: s == 'start' ? 1 : 0,
      horn: +(s == 'horn'),
      start: +(s == 'start' && f != 'brk'),
      hi: 0,
    });
    if (s == 'start') S.run = 0;
    if (s == 'ign' && !['none', 'nokill'].includes(f)) Object.assign(S, { brake: 1, start: 1, run: 0 });
    if (f == 'nokill') S.key = 0;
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
  const k = SPEICHERN.find(k => schluessel(k) == e.key);
  if (k)
    try {
      S[k] = JSON.parse(e.newValue) || {};
    } catch (e) {}
  ladeHeft();
  zeigDaten();
});

/* Start */
const boot = () => {
  $('gas').value = S.gas;
  $('q').value = S.q;
  all();
  wiz();
  filt();
  zeigDaten();
  mess();
  cap();
  engine();
  route(1);
  if (!still) requestAnimationFrame(tick);
};
boot();
