/* Gemeinsamer Zustand und Speicher. S ist der gesamte Zustand der App. */
const $ = i => document.getElementById(i);
let S = {
  v: 'start',
  sys: 'all',
  key: 1,
  run: 1,
  brake: 0,
  start: 0,
  bl: 1,
  hi: 0,
  horn: 0,
  f: 'none',
  net: '',
  part: '', // angetipptes Bauteil aus P
  teil: '', // genaue Stelle im Plan aus TEIL
  mehr: 0, // „Mehr dazu“ offen?
  gas: 45,
  wz: ['a'],
  q: '',
  kat: '',
  mm: 'dc',
  back: '',
  von: '', // Ansicht, aus der „Wie messe ich das?“ kam
  done: {},
  chk: {},
  mv: {},
  heft: [],
  km: null,
};
const SPEICHERN = ['done', 'chk', 'mv'],
  schluessel = k => MODELL.id + '-' + k;
for (const k of SPEICHERN)
  try {
    S[k] = JSON.parse(localStorage.getItem(schluessel(k))) || {};
  } catch (e) {}
/* Heft: S.heft sind die Einträge im Verlauf, S.km ist {km, datum}. Vor jeder Änderung neu laden,
   damit ein zweiter Tab nichts überschreibt. */
const ladeHeft = () => {
  try {
    const h = JSON.parse(localStorage.getItem(schluessel('heft')));
    S.heft = Array.isArray(h) ? h.filter(e => e && typeof e == 'object' && e.id && e.datum) : [];
  } catch (e) {}
  try {
    const k = JSON.parse(localStorage.getItem(schluessel('km')));
    S.km = k && Number.isInteger(k.km) ? k : null;
  } catch (e) {}
};
ladeHeft();
/* Speichert Verlauf und Kilometerstand. Meldet false, wenn es nicht geklappt hat. */
const merkHeft = () => {
  try {
    localStorage.setItem(schluessel('heft'), JSON.stringify(S.heft));
    localStorage.setItem(schluessel('km'), JSON.stringify(S.km));
    return true;
  } catch (e) {
    return false;
  }
};
const merk = () => {
  for (const k of SPEICHERN)
    try {
      localStorage.setItem(schluessel(k), JSON.stringify(S[k]));
    } catch (e) {}
  stand();
};

/* Kleine Helfer */
const esc = t => String(t).replace(/[&<>"']/g, z => `&#${z.charCodeAt(0)};`);
const isoTag = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
const heute = () => isoTag(new Date());
const deTag = iso => iso.split('-').reverse().join('.');
const deKm = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.') + ' km';
/* Liest 12345, 12.345 oder 12 345 km. Leer ergibt null, Unsinn ergibt NaN. */
const leseKm = t => {
  t = t.trim().replace(/\s*km$/i, '');
  if (!t) return null;
  return /^(\d{1,6}|\d{1,3}[. ]\d{3})$/.test(t) ? +t.replace(/[. ]/, '') : NaN;
};
/* Gibt es diesen Tag wirklich? */
const echterTag = iso => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso);
  return !!m && m[1] > '1999' && isoTag(new Date(+m[1], m[2] - 1, +m[3])) == iso;
};
