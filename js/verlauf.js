/* Reparaturverlauf. Ein Eintrag: {id, datum: 'JJJJ-MM-TT', km: Zahl oder null, notiz, wart: [Kennungen aus WARTPLAN]} */
let offen = ''; // Kennung des Eintrags, der gerade geändert wird
const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

$('he-wart').innerHTML = WARTPLAN.map(
  p => `<label for="hw-${p.id}"><input type="checkbox" id="hw-${p.id}" value="${p.id}"><span>${p.t}</span></label>`,
).join('');
$('he-arbeiten').hidden = !WARTPLAN.length;
const gewaehlt = () => [...$('he-wart').querySelectorAll('input')].filter(x => x.checked).map(x => x.value);
const zeigZahl = () => {
  const n = gewaehlt().length;
  $('he-zahl').textContent = n ? `${n} gewählt` : '';
};
$('he-wart').onchange = zeigZahl;

function formular(e, titel) {
  offen = e.id || '';
  $('he-titel').textContent = titel;
  $('he-datum').max = heute();
  $('he-datum').value = e.datum || heute();
  $('he-km').value = e.km ?? '';
  $('he-notiz').value = e.notiz || '';
  for (const x of $('he-wart').querySelectorAll('input')) x.checked = (e.wart || []).includes(x.value);
  $('he-arbeiten').open = !!(e.wart || []).length;
  zeigZahl();
  $('he-fehler').textContent = $('he-txt').textContent = '';
  $('he-form').hidden = false;
  $('he-neu').hidden = true;
  $('he-titel').focus({ preventScroll: true });
  $('he-form').scrollIntoView();
}
function formularZu() {
  offen = '';
  $('he-form').hidden = true;
  $('he-neu').hidden = false;
}
const neuerEintrag = (vorlage = {}) => formular({ km: S.km ? S.km.km : null, ...vorlage }, 'Neuer Eintrag');

$('he-neu').onclick = () => neuerEintrag();
$('he-ab').onclick = () => {
  formularZu();
  $('he-neu').focus();
};
$('he-form').onsubmit = ev => {
  ev.preventDefault();
  const datum = $('he-datum').value,
    km = leseKm($('he-km').value),
    notiz = $('he-notiz').value.trim(),
    wart = gewaehlt(),
    fehler = (feld, text) => {
      $('he-fehler').textContent = text;
      $(feld).focus();
    };
  if (!echterTag(datum)) return fehler('he-datum', 'Bitte ein Datum wählen.');
  if (datum > heute()) return fehler('he-datum', 'Das Datum liegt in der Zukunft.');
  if (Number.isNaN(km)) return fehler('he-km', 'Bitte ganze Kilometer eingeben, zum Beispiel 12345.');
  if (km == null && wart.some(id => WARTPLAN.find(p => p.id == id).alle))
    return fehler('he-km', 'Für die Wartung braucht es den Kilometerstand.');
  if (!notiz && !wart.length) return fehler('he-notiz', 'Schreib kurz auf, was du gemacht hast.');
  ladeHeft();
  /* Kennungen aus neueren Versionen, die diese Version nicht kennt, bleiben erhalten */
  const alt = S.heft.find(x => x.id == offen),
    fremd = ((alt && alt.wart) || []).filter(id => !WARTPLAN.some(p => p.id == id)),
    neu = { ...alt, id: offen || neueId(), datum, km, notiz, wart: [...wart, ...fremd] };
  S.heft = alt ? S.heft.map(x => (x.id == offen ? neu : x)) : [...S.heft, neu];
  if (km != null && (!S.km || km > S.km.km)) S.km = { km, datum };
  if (!merkHeft()) {
    $('he-fehler').textContent = NICHT_GESPEICHERT;
    return ladeHeft();
  }
  formularZu();
  heft();
  stand();
  $('he-txt').textContent = 'Gespeichert.';
  $('verlauf').scrollIntoView();
};

function zeigVerlauf() {
  const l = [...S.heft].sort((a, b) => (a.datum < b.datum ? 1 : a.datum > b.datum ? -1 : (b.km ?? -1) - (a.km ?? -1)));
  $('he-liste').innerHTML = l.length
    ? l
        .map(e => {
          const arbeiten = WARTPLAN.filter(p => (e.wart || []).includes(p.id)).map(p => p.t);
          return `<li><b>${esc(deTag(String(e.datum)))}</b>${Number.isInteger(e.km) ? ` bei ${deKm(e.km)}` : ''}${arbeiten.length ? `<p>Wartung: ${arbeiten.join(', ')}</p>` : ''}${e.notiz ? `<p>${esc(e.notiz)}</p>` : ''}<div class="tg"><button data-aendern="${esc(e.id)}">Ändern</button><button data-loeschen="${esc(e.id)}">Löschen</button></div></li>`;
        })
        .join('')
    : '<li>Noch keine Einträge.</li>';
}
function heft() {
  zeigKm();
  zeigWartung();
  zeigVerlauf();
}

document.addEventListener('click', ev => {
  const q = s => ev.target.closest(s);
  let t;
  if ((t = q('[data-erledigt]'))) neuerEintrag({ wart: [t.dataset.erledigt] });
  else if ((t = q('[data-rep]'))) {
    go('heft');
    /* Erst wenn die Ansicht sichtbar ist, kann dorthin gescrollt werden */
    const vorlage = { notiz: titel(t.dataset.rep) + ': ' };
    setTimeout(() => neuerEintrag(vorlage), 60);
  } else if ((t = q('[data-aendern]'))) {
    const e = S.heft.find(x => x.id == t.dataset.aendern);
    if (e) formular(e, 'Eintrag ändern');
  } else if ((t = q('[data-loeschen]'))) {
    const e = S.heft.find(x => x.id == t.dataset.loeschen);
    if (!e || !confirm(`Eintrag vom ${deTag(e.datum)} wirklich löschen?`)) return;
    ladeHeft();
    S.heft = S.heft.filter(x => x.id != e.id);
    const ok = merkHeft();
    if (!ok) ladeHeft();
    if (offen == e.id) formularZu();
    heft();
    stand();
    $('he-txt').textContent = ok ? 'Gelöscht.' : NICHT_GESPEICHERT;
  }
});
