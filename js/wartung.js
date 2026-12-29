/* Wartung nach Kilometerstand und Datum. Die Abstände stehen in WARTPLAN im Modell-Ordner. */

/* Ab wann „bald“ gilt. Das ist nur eine Anzeige der App, keine Angabe des Herstellers. */
const BALD_KM = 500,
  BALD_TAGE = 60;

/* Was ist mit einer Arbeit? status: faellig, unbekannt, bald, spaeter oder ohnekm. rest: km oder Tage bis zum Termin.
   Zählt ab dem letzten Eintrag. Ohne Eintrag wird nicht geraten, sondern „unbekannt“ gemeldet. */
function faelligkeit(p, eintraege, km, tag) {
  /* „Alle 10.000 km oder 1 Jahr“: beides rechnen, das Dringendere zählt */
  if (p.alle && p.jahre) {
    const a = faelligkeit({ ...p, jahre: 0 }, eintraege, km, tag),
      b = faelligkeit({ ...p, alle: 0 }, eintraege, km, tag),
      rang = ['faellig', 'unbekannt', 'bald', 'spaeter', 'ohnekm'],
      [v, z] = rang.indexOf(b.status) < rang.indexOf(a.status) ? [b, a] : [a, b];
    return { ...v, text: v.status == 'unbekannt' || !z.text || z.status == 'unbekannt' ? v.text : `${v.text} Außerdem: ${z.text}` };
  }
  const e = eintraege.filter(x => (x.wart || []).includes(p.id));
  if (p.jahre) {
    const letzte = e
      .map(x => x.datum)
      .sort()
      .at(-1);
    if (!letzte)
      return {
        status: 'unbekannt',
        rest: 0,
        text: `Nicht eingetragen. Laut Plan ${p.jahre == 1 ? 'jedes Jahr' : `alle ${p.jahre} Jahre`}.`,
      };
    const [j, m, t] = letzte.split('-'),
      termin = isoTag(new Date(+j + p.jahre, m - 1, +t)),
      rest = Math.round((Date.parse(termin) - Date.parse(tag)) / 864e5);
    if (rest <= 0) return { status: 'faellig', rest, text: rest ? `Fällig seit ${deTag(termin)}` : 'Heute fällig' };
    return { status: rest <= BALD_TAGE ? 'bald' : 'spaeter', rest, text: `Fällig am ${deTag(termin)}` };
  }
  if (km == null) return { status: 'ohnekm', rest: 0, text: '' };
  const letzter = Math.max(-1, ...e.map(x => x.km).filter(Number.isInteger));
  if (letzter < 0 && km >= p.alle)
    return { status: 'unbekannt', rest: 0, text: `Nicht eingetragen. Laut Plan war das bei ${deKm(planStand(p, km))} dran.` };
  const termin = Math.max(0, letzter) + p.alle,
    rest = termin - km,
    ende = p.bis && termin > p.bis ? ` Der Plan endet bei ${deKm(p.bis)}, die App rechnet mit demselben Abstand weiter.` : '';
  if (rest <= 0) return { status: 'faellig', rest, text: (rest ? `Seit ${deKm(-rest)} fällig.` : 'Jetzt fällig.') + ende };
  return { status: rest <= BALD_KM ? 'bald' : 'spaeter', rest, text: `In ${deKm(rest)}, bei ${deKm(termin)}.` + ende };
}
/* Letzter Kilometerstand, an dem die Arbeit laut Plan dran war */
const planStand = (p, km) => Math.min(Math.floor(km / p.alle) * p.alle, p.bis || Infinity);

const wartung = () => WARTPLAN.map(p => ({ ...p, ...faelligkeit(p, S.heft, S.km && S.km.km, heute()) }));

function zeigWartung() {
  const alle = wartung(),
    gruppe = (status, name, hilfe = '') => {
      const l = alle.filter(x => x.status == status).sort((a, b) => a.rest - b.rest);
      return l.length
        ? `<h3>${name}</h3>${hilfe && `<p>${hilfe}</p>`}<ul class="${status}">${l.map(x => `<li><span><b>${x.t}</b><small>${x.text}</small></span><button data-erledigt="${x.id}" aria-label="${x.t}: erledigt">Erledigt</button></li>`).join('')}</ul>`
        : '';
    };
  if (WART.length) $('wa-immer').innerHTML = `<b>${WART[0][0]}:</b> ${WART[0][1]}`;
  $('wa').innerHTML =
    (S.km ? '' : '<p><b>Trag oben deinen Kilometerstand ein.</b> Dann siehst du, was fällig ist.</p>') +
    gruppe('faellig', 'Jetzt fällig') +
    gruppe('unbekannt', 'Unbekannt', 'Weißt du, wann das gemacht wurde? Dann trag es ein. Wenn nicht, schau es dir bald an.') +
    gruppe('bald', 'Bald') +
    gruppe('spaeter', 'Als Nächstes');
}

function zeigKm(hinweis = '') {
  if (document.activeElement != $('km-ein')) $('km-ein').value = S.km ? S.km.km : '';
  $('km-txt').textContent = hinweis || (S.km ? `Stand vom ${deTag(S.km.datum)}` : '');
}
$('km-form').onsubmit = e => {
  e.preventDefault();
  const km = leseKm($('km-ein').value);
  if (km == null || isNaN(km)) return zeigKm('Bitte ganze Kilometer eingeben, zum Beispiel 12345.');
  ladeHeft();
  S.km = { km, datum: heute() };
  const ok = merkHeft(),
    hoch = Math.max(-1, ...S.heft.map(x => x.km).filter(Number.isInteger));
  $('km-ein').blur();
  heft();
  stand();
  zeigKm(!ok ? NICHT_GESPEICHERT : km < hoch ? `Gespeichert. Achtung: Im Verlauf steht schon ${deKm(hoch)}.` : 'Gespeichert.');
};
const NICHT_GESPEICHERT = 'Speichern hat nicht geklappt. Ist der Speicher voll oder bist du im privaten Modus?';
