/* Alle Daten als Datei speichern und wieder einlesen. */
const FORMAT = 1;
const siText = t => ($('si-txt').textContent = t);

const sicherung = () => {
  ladeHeft();
  const { done, chk, mv, heft, km } = S;
  return JSON.stringify(
    { app: 'rollapp', format: FORMAT, modell: MODELL.id, erstellt: new Date().toISOString(), daten: { done, chk, mv, heft, km } },
    null,
    1,
  );
};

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

/* Prüft eine Datei und übernimmt nur, was bekannt und gültig ist. Wirft einen Fehler mit verständlichem Text. */
function leseSicherung(text) {
  let d;
  try {
    d = JSON.parse(text);
  } catch (e) {}
  const obj = x => !!x && typeof x == 'object' && !Array.isArray(x);
  if (!obj(d) || d.app != 'rollapp' || !obj(d.daten)) throw new Error('Das ist keine Sicherung von Rollapp.');
  if (!(d.format <= FORMAT)) throw new Error('Diese Sicherung ist neuer als deine App. Lade zuerst die neue Version der App.');
  if (d.modell != MODELL.id) throw new Error('Diese Sicherung gehört zu einem anderen Rollermodell.');
  const nur = (o, ok) => Object.fromEntries(Object.entries(obj(o) ? o : {}).filter(([k, v]) => ok(k, v))),
    kmOk = x => Number.isInteger(x) && x >= 0 && x <= 999999,
    roh = Array.isArray(d.daten.heft) ? d.daten.heft : [],
    ids = new Set(),
    heft = roh
      .filter(e => obj(e) && echterTag(String(e.datum)) && (e.km == null || kmOk(e.km)))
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
    erstellt: typeof d.erstellt == 'string' && !isNaN(Date.parse(d.erstellt)) ? isoTag(new Date(d.erstellt)) : '',
    kaputt: roh.length - heft.length,
    daten: {
      done: nur(d.daten.done, (k, v) => /^c-[a-z0-9]+-\d+$/.test(k) && v === 1),
      chk: nur(d.daten.chk, (k, v) => v === 0 || v === 1),
      mv: nur(d.daten.mv, (k, v) => /^\d+$/.test(k) && typeof v == 'string'),
      heft,
      km:
        obj(d.daten.km) && kmOk(d.daten.km.km) && echterTag(String(d.daten.km.datum))
          ? { km: d.daten.km.km, datum: d.daten.km.datum }
          : null,
    },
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
  ladeHeft();
  $('si-frage').innerHTML =
    `<p><b>Alles auf diesem Gerät ersetzen?</b></p><p><b>Sicherung${neu.erstellt ? ' vom ' + deTag(neu.erstellt) : ''}:</b> ${inhalt(neu.daten)}.</p><p><b>Jetzt auf dem Gerät:</b> ${inhalt(S)}. Das geht dabei verloren.</p>` +
    (neu.kaputt ? `<p class="m">Unlesbar und nicht übernommen: ${neu.kaputt} vom Verlauf.</p>` : '') +
    '<div class="tg"><button id="si-ja" class="go">Ersetzen</button><button id="si-nein">Abbrechen</button></div>';
  $('si-frage').hidden = false;
  $('si-frage').focus();
  $('si-nein').onclick = () => {
    $('si-frage').hidden = true;
    siText('Abgebrochen. Es wurde nichts geändert.');
  };
  $('si-ja').onclick = () => {
    $('si-frage').hidden = true;
    siText(ersetze(neu.daten) ? 'Eingelesen.' : NICHT_GESPEICHERT + ' Es wurde nichts geändert.');
  };
};
/* Ganz oder gar nicht: Scheitert ein Teil, kommt der alte Stand zurück. */
function ersetze(daten) {
  const alt = Object.keys(daten).map(k => [schluessel(k), localStorage.getItem(schluessel(k))]);
  try {
    for (const k in daten) localStorage.setItem(schluessel(k), JSON.stringify(daten[k]));
  } catch (e) {
    for (const [k] of alt) localStorage.removeItem(k);
    for (const [k, v] of alt) if (v != null) localStorage.setItem(k, v);
    return false;
  }
  Object.assign(S, daten);
  formularZu();
  zeigDaten();
  return true;
}
