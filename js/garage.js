/* Garage: Fahrzeuge anlegen, ändern, löschen und wechseln. Aufbau der Liste: js/start.js */
const TEILE = ['done', 'chk', 'mv', 'heft', 'km']; // Speicher je Fahrzeug: <id>-<Teil>
let gaOffen = null; // Kennung des Fahrzeugs im Formular, leer bei einem neuen

const gaText = t => ($('ga-txt').textContent = t);
/* Diese Nachricht übersteht das Neuladen */
const nachricht = t => {
  try {
    sessionStorage.setItem('rollapp-meldung', t);
  } catch (e) {}
};
const neuLaden = ansicht => {
  history.pushState(null, '', '#' + ansicht);
  location.reload();
};

function zeigGarage() {
  $('ga').innerHTML = GARAGE.map(f => {
    const b = buchZu(f),
      km = leseSpeicher(f.id).km;
    return `<li><a href="#start" data-fz="${esc(f.id)}"><b>${esc(f.name)}</b>${b ? b.name : 'Noch ohne Reparaturbuch'}${km ? ', ' + deKm(km.km) : ''}</a><button data-fz-aendern="${esc(f.id)}" aria-label="${esc(f.name)} ändern">Ändern</button></li>`;
  }).join('');
  $('ga-leer').hidden = GARAGE.length > 0;
  const f = FZ && GARAGE.find(x => x.id == FZ.id);
  if (f) $('kopf-name').textContent = f.name;
  if (f && !MODELL) $('fz-titel').textContent = f.name;
}

/* Speichert die Liste. Meldet false, wenn es nicht geklappt hat. */
function merkGarage(liste) {
  try {
    localStorage.setItem('rollapp-garage', JSON.stringify(liste));
  } catch (e) {
    return false;
  }
  GARAGE = liste;
  return true;
}

function waehle(id) {
  if (FZ && id == FZ.id) return go('start');
  if (!$('he-form').hidden && !confirm('Dein angefangener Eintrag im Heft ist noch nicht gespeichert. Trotzdem wechseln?')) return;
  try {
    sessionStorage.setItem('rollapp-zuletzt', id);
    localStorage.setItem('rollapp-zuletzt', id);
  } catch (e) {}
  neuLaden('start');
}

function gaFormular(f) {
  gaOffen = f ? f.id : '';
  $('ga-titel').textContent = f ? 'Fahrzeug ändern' : 'Neues Fahrzeug';
  /* Zu einem vorhandenen Buch gehören Haken und Messwerte. Darum lässt es sich nachträglich nicht tauschen. */
  $('ga-modell').disabled = !!buchZu(f);
  $('ga-modell').value = buchZu(f) ? f.modell : f || !MODELLE.length ? '' : MODELLE[0].id;
  $('ga-name').value = f ? f.name : '';
  $('ga-weg').hidden = !f;
  $('ga-fehler').textContent = '';
  gaText('');
  gaHinweis();
  $('ga-form').hidden = false;
  $('ga-neu').hidden = true;
  $('ga-titel').focus({ preventScroll: true });
  $('ga-form').scrollIntoView({ block: 'nearest' });
}
function gaFormularZu() {
  gaOffen = null;
  $('ga-form').hidden = true;
  $('ga-neu').hidden = false;
}
const gaHinweis = () => {
  $('ga-hinweis').hidden = !!$('ga-modell').value;
};

$('ga-modell').innerHTML =
  MODELLE.map(m => `<option value="${m.id}">${m.name}</option>`).join('') + '<option value="">Anderes Fahrzeug</option>';
$('ga-modell').onchange = gaHinweis;
$('ga-neu').onclick = () => gaFormular(null);
$('ga-ab').onclick = () => {
  gaFormularZu();
  $('ga-neu').focus();
};
$('ga-form').onsubmit = ev => {
  ev.preventDefault();
  const name = $('ga-name').value.trim();
  GARAGE = leseGarage();
  const alt = GARAGE.find(f => f.id == gaOffen),
    fehler = t => {
      $('ga-fehler').textContent = t;
      $('ga-name').focus();
    };
  if (gaOffen && !alt) {
    gaFormularZu();
    return zeigGarage();
  }
  if (!name) return fehler('Gib deinem Fahrzeug einen Namen.');
  if (GARAGE.some(f => f != alt && f.name.toLowerCase() == name.toLowerCase())) return fehler('Den Namen gibt es schon in deiner Garage.');
  const neu = { ...alt, id: alt ? alt.id : 'fz-' + neueId(), modell: $('ga-modell').value || (alt && alt.modell) || '', name };
  if (!merkGarage(alt ? GARAGE.map(f => (f == alt ? neu : f)) : [...GARAGE, neu])) return fehler(NICHT_GESPEICHERT);
  gaFormularZu();
  /* Das offene Fahrzeug hat gerade ein Reparaturbuch bekommen */
  if (FZ && neu.id == FZ.id && neu.modell != FZ.modell) {
    nachricht('Gespeichert.');
    return neuLaden('garage');
  }
  zeigGarage();
  gaText(alt ? 'Gespeichert.' : `„${name}“ steht jetzt in deiner Garage.`);
};
$('ga-weg').onclick = () => {
  GARAGE = leseGarage();
  const f = GARAGE.find(x => x.id == gaOffen);
  if (f) {
    const n = leseSpeicher(f.id).heft.length;
    if (
      !confirm(
        `„${f.name}“ wirklich löschen? ${n ? `Der Verlauf mit ${n} ${n == 1 ? 'Eintrag' : 'Einträgen'}, ` : ''}Kilometerstand, Häkchen und Messwerte sind dann weg. Zurückholen geht nur mit einer Sicherung.`,
      )
    )
      return;
    if (!merkGarage(GARAGE.filter(x => x != f))) return void ($('ga-fehler').textContent = NICHT_GESPEICHERT);
    for (const k of TEILE) localStorage.removeItem(schluessel(k, f.id));
  }
  gaFormularZu();
  if (f && FZ && f.id == FZ.id) {
    nachricht(`„${f.name}“ ist gelöscht.`);
    return neuLaden('garage');
  }
  zeigGarage();
  if (f) gaText(`„${f.name}“ ist gelöscht.`);
};

document.addEventListener('click', ev => {
  const q = s => ev.target.closest(s);
  let t;
  if ((t = q('[data-fz]'))) {
    ev.preventDefault();
    waehle(t.dataset.fz);
  } else if ((t = q('[data-fz-aendern]'))) {
    const f = GARAGE.find(x => x.id == t.dataset.fzAendern);
    if (f) gaFormular(f);
  }
});
/* Ein zweiter Tab hat die Garage geändert */
addEventListener('storage', ev => {
  if (ev.key != 'rollapp-garage') return;
  GARAGE = leseGarage();
  const f = FZ && GARAGE.find(x => x.id == FZ.id);
  if (FZ ? !f || f.modell != FZ.modell : GARAGE.length) neuLaden('garage');
  else zeigGarage();
});
