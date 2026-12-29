/* Die ganze Garage als Datei speichern und wieder einlesen.
   Format 1 (bis Version 4) enthielt nur ein Fahrzeug: {modell, daten}. Format 2: {fahrzeuge: [{id, modell, name, daten}]}. */
const FORMAT = 2;
const siText = t => ($('si-txt').textContent = t);

const sicherung = () =>
  JSON.stringify(
    {
      app: 'rollapp',
      format: FORMAT,
      erstellt: new Date().toISOString(),
      fahrzeuge: leseGarage().map(f => ({ ...f, daten: leseSpeicher(f.id) })),
    },
    null,
    1,
  );

$('si-ex').onclick = async () => {
  const datei = new File([sicherung()], `rollapp-sicherung-${heute()}.json`, { type: 'application/json' });
  /* iPhone und iPad: Teilen-Menü mit „In Dateien sichern“. Ein normaler Download klappt in installierten Apps nicht zuverlässig. */
  if ('standalone' in navigator && navigator.canShare?.({ files: [datei] }))
    try {
      await navigator.share({ files: [datei] });
      return siText('Fertig. Schau nach, ob die Datei angekommen ist.');
    } catch (e) {
      if (e.name == 'AbortError') return siText('Abgebrochen. Es wurde nichts gesichert.');
    }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(datei);
  a.download = datei.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  siText(`Die Datei ${datei.name} liegt bei deinen Downloads.`);
};

const istObj = x => !!x && typeof x == 'object' && !Array.isArray(x);
/* Übernimmt von einem Fahrzeug nur, was bekannt und gültig ist */
function pruefeDaten(d) {
  const nur = (o, ok) => Object.fromEntries(Object.entries(istObj(o) ? o : {}).filter(([k, v]) => ok(k, v))),
    kmOk = x => Number.isInteger(x) && x >= 0 && x <= 999999,
    roh = Array.isArray(d.heft) ? d.heft : [],
    ids = new Set(),
    heft = roh
      .filter(e => istObj(e) && echterTag(String(e.datum)) && (e.km == null || kmOk(e.km)))
      .map(e => {
        const id = typeof e.id == 'string' && /^[a-z0-9]{1,40}$/.test(e.id) && !ids.has(e.id) ? e.id : neueId();
        ids.add(id);
        return {
          id,
          datum: e.datum,
          km: e.km ?? null,
          notiz: typeof e.notiz == 'string' ? e.notiz : '',
          wart: Array.isArray(e.wart) ? e.wart.filter(x => typeof x == 'string') : [],
        };
      });
  return {
    kaputt: roh.length - heft.length,
    daten: {
      done: nur(d.done, (k, v) => /^c-[a-z0-9]+-\d+$/.test(k) && v === 1),
      chk: nur(d.chk, (k, v) => v === 0 || v === 1),
      mv: nur(d.mv, (k, v) => /^\d+$/.test(k) && typeof v == 'string'),
      heft,
      km: istObj(d.km) && kmOk(d.km.km) && echterTag(String(d.km.datum)) ? { km: d.km.km, datum: d.km.datum } : null,
    },
  };
}
/* Prüft eine Datei. Ergebnis: {erstellt, alles, kaputt, fahrzeuge}. alles = ersetzt die ganze Garage.
   Wirft einen Fehler mit verständlichem Text. */
function leseSicherung(text) {
  let d;
  try {
    d = JSON.parse(text);
  } catch (e) {}
  const alles = istObj(d) && Array.isArray(d.fahrzeuge);
  if (!istObj(d) || d.app != 'rollapp' || !(alles || istObj(d.daten))) throw new Error('Das ist keine Sicherung von Rollapp.');
  if (!(d.format <= FORMAT)) throw new Error('Diese Sicherung ist neuer als deine App. Lade zuerst die neue Version der App.');
  /* Format 1: Damals war die Kennung des Modells auch die des Fahrzeugs */
  const m = MODELLE.find(x => x.id == d.modell);
  if (!alles && !m) throw new Error('Das Fahrzeug aus dieser Sicherung kennt die App nicht.');
  const da = !alles && GARAGE.find(f => f.id == m.id),
    roh = alles ? d.fahrzeuge : [{ id: m.id, modell: m.id, name: da ? da.name : m.name, daten: d.daten }],
    ids = new Set(),
    fahrzeuge = [];
  let kaputt = 0;
  for (const f of roh) {
    if (!istObj(f) || !/^[a-z0-9-]{1,40}$/.test(f.id) || ids.has(f.id) || typeof f.name != 'string' || !f.name.trim() || !istObj(f.daten)) {
      kaputt++;
      continue;
    }
    ids.add(f.id);
    const p = pruefeDaten(f.daten);
    kaputt += p.kaputt;
    fahrzeuge.push({ id: f.id, modell: typeof f.modell == 'string' ? f.modell : '', name: f.name.trim().slice(0, 40), daten: p.daten });
  }
  if (roh.length && !fahrzeuge.length) throw new Error('In dieser Sicherung ist kein Fahrzeug lesbar.');
  return {
    erstellt: typeof d.erstellt == 'string' && !isNaN(Date.parse(d.erstellt)) ? isoTag(new Date(d.erstellt)) : '',
    alles,
    kaputt,
    fahrzeuge,
  };
}
const inhalt = d =>
  [
    d.km ? deKm(d.km.km) : 'kein Kilometerstand',
    `${d.heft.length} ${d.heft.length == 1 ? 'Eintrag' : 'Einträge'} im Verlauf`,
    `${Object.keys(d.done).length} Häkchen`,
    `${Object.keys(d.chk).length} Antworten im Rundum-Check`,
    `${Object.keys(d.mv).length} Messwerte`,
  ].join(', ');

/* Solange die Dateiauswahl offen ist, darf kein Update die Seite neu laden */
$('si-im').onclick = () => {
  $('si-datei').dataset.offen = '1';
  $('si-datei').click();
};
$('si-datei').addEventListener('cancel', () => delete $('si-datei').dataset.offen);
$('si-datei').onchange = async e => {
  const datei = e.target.files[0];
  e.target.value = '';
  if (!datei) return void delete $('si-datei').dataset.offen;
  siText('');
  $('si-frage').hidden = true;
  let neu;
  try {
    neu = leseSicherung(await datei.text());
  } catch (f) {
    return siText(f.message + ' Es wurde nichts geändert.');
  } finally {
    delete $('si-datei').dataset.offen;
  }
  const zeile = (name, d) => `<li><b>${esc(name)}:</b> ${inhalt(d)}</li>`,
    jetzt = leseGarage().filter(f => neu.alles || f.id == neu.fahrzeuge[0].id);
  $('si-frage').innerHTML =
    `<p><b>${neu.alles ? 'Die ganze Garage auf diesem Gerät ersetzen?' : `Daten von „${esc(neu.fahrzeuge[0].name)}“ ersetzen? Andere Fahrzeuge bleiben, wie sie sind.`}</b></p>` +
    `<p>In der Sicherung${neu.erstellt ? ' vom ' + deTag(neu.erstellt) : ''}:</p><ul>${neu.fahrzeuge.map(f => zeile(f.name, f.daten)).join('') || '<li>Kein Fahrzeug</li>'}</ul>` +
    `<p>Jetzt auf dem Gerät. Das geht dabei verloren:</p><ul>${jetzt.map(f => zeile(f.name, leseSpeicher(f.id))).join('') || '<li>Nichts</li>'}</ul>` +
    (neu.kaputt ? `<p class="m">Unlesbar und nicht übernommen: ${neu.kaputt}</p>` : '') +
    '<div class="tg"><button id="si-ja" class="go">Ersetzen</button><button id="si-nein">Abbrechen</button></div>';
  $('si-frage').hidden = false;
  $('si-frage').focus();
  $('si-nein').onclick = () => {
    $('si-frage').hidden = true;
    siText('Abgebrochen. Es wurde nichts geändert.');
  };
  $('si-ja').onclick = () => {
    $('si-frage').hidden = true;
    siText(ersetze(neu) ? 'Eingelesen.' : NICHT_GESPEICHERT + ' Es wurde nichts geändert.');
  };
};
/* Ganz oder gar nicht: Scheitert ein Teil, kommt der alte Stand zurück. */
function ersetze(neu) {
  const vorher = leseGarage(),
    ids = new Set(neu.fahrzeuge.map(f => f.id)),
    liste = neu.fahrzeuge.map(({ daten, ...f }) => f),
    garage = neu.alles ? liste : vorher.some(f => ids.has(f.id)) ? vorher : [...vorher, ...liste],
    ziel = new Map();
  if (neu.alles) for (const f of vorher) for (const k of TEILE) ziel.set(schluessel(k, f.id), null);
  for (const f of neu.fahrzeuge) for (const k of TEILE) ziel.set(schluessel(k, f.id), JSON.stringify(f.daten[k]));
  ziel.set('rollapp-garage', JSON.stringify(garage));
  const alt = [...ziel.keys()].map(k => [k, localStorage.getItem(k)]);
  try {
    for (const [k, v] of ziel) v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
  } catch (e) {
    for (const [k] of alt) localStorage.removeItem(k);
    for (const [k, v] of alt) if (v != null) localStorage.setItem(k, v);
    return false;
  }
  GARAGE = garage;
  gaFormularZu();
  formularZu();
  /* Ist das offene Fahrzeug noch dasselbe? Sonst muss die Seite ein anderes Reparaturbuch laden. */
  const f = FZ && garage.find(x => x.id == FZ.id);
  if (!f || f.modell != FZ.modell) {
    nachricht('Sicherung eingelesen.');
    neuLaden('garage');
    return true;
  }
  Object.assign(S, leseSpeicher(FZ.id));
  zeigDaten();
  zeigGarage();
  return true;
}
