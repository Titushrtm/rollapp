/* Läuft zuerst: Welches Fahrzeug ist gewählt? Danach kommen dessen Reparaturbuch und die App.
   Es ist immer nur ein Reparaturbuch geladen. Beim Wechsel lädt die Seite neu. */
for (const e of document.querySelectorAll('main,#kopf,#nav')) e.hidden = true; // bis boot() fertig ist

/* Hier trägt jede Datei des Modells ihren Teil ein, js/buch.js verteilt ihn */
const BUCH = {};

/* Garage: Liste von {id, modell, name}. id trennt den Speicher der Fahrzeuge. modell ist eine Kennung aus MODELLE
   oder leer, wenn es noch kein Reparaturbuch gibt. Ohne gespeicherte Garage gilt der Stand vor Version 5: eine Vespa. */
const leseGarage = () => {
  try {
    const g = JSON.parse(localStorage.getItem('rollapp-garage'));
    if (Array.isArray(g)) return g.filter(f => f && typeof f.id == 'string' && typeof f.name == 'string');
  } catch (e) {}
  return [{ id: 'vespa-lx50', modell: 'vespa-lx50', name: 'Vespa LX 50' }];
};
let GARAGE = leseGarage();

/* Gewählt wird je Tab. Neue Tabs nehmen das zuletzt genutzte Fahrzeug. */
const FZ = (() => {
  const suche = s => {
    try {
      return GARAGE.find(f => f.id == s().getItem('rollapp-zuletzt'));
    } catch (e) {}
  };
  return suche(() => sessionStorage) || suche(() => localStorage) || GARAGE[0] || null;
})();
const buchZu = f => (f && MODELLE.find(m => m.id == f.modell)) || null;
const MODELL = buchZu(FZ);

/* async = false: Die Dateien laufen genau in dieser Reihenfolge */
for (const datei of [
  ...(MODELL ? MODELL.dateien.map(d => 'modelle/' + d) : []),
  ...'buch kern schaltplan fehlersuche pruefen wissen wartung verlauf garage sicherung ansichten version pwa'
    .split(' ')
    .map(d => `js/${d}.js`),
]) {
  const s = document.createElement('script');
  s.src = datei;
  s.async = false;
  document.body.append(s);
}
