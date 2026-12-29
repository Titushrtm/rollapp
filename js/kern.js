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
  part: '',
  gas: 45,
  wz: ['a'],
  q: '',
  kat: '',
  mm: 'dc',
  back: '',
  done: {},
  chk: {},
  mv: {},
};
const SPEICHERN = ['done', 'chk', 'mv'],
  schluessel = k => MODELL.id + '-' + k;
for (const k of SPEICHERN)
  try {
    S[k] = JSON.parse(localStorage.getItem(schluessel(k))) || {};
  } catch (e) {}
const merk = () => {
  for (const k of SPEICHERN)
    try {
      localStorage.setItem(schluessel(k), JSON.stringify(S[k]));
    } catch (e) {}
  stand();
};
