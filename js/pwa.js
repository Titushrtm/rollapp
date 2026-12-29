/* Installieren, offline speichern und Hinweis auf eine neue Version. */
{
  const $ = id => document.getElementById(id);
  const status = text => {
    $('offl').textContent = text;
  };

  /* Anleitung zum Installieren. navigator.standalone gibt es nur auf iPhone und iPad. */
  const ios = 'standalone' in navigator;
  const alsApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const zeigAnleitung = () => {
    $('inst').hidden = alsApp();
  };
  zeigAnleitung();
  if (ios) $('inst-ios').open = true;
  else if (/android/i.test(navigator.userAgent)) $('inst-android').open = true;
  if (alsApp()) navigator.storage?.persist?.().catch(() => {});

  /* Chrome und Edge bieten einen eigenen Dialog an. */
  let dialog;
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    dialog = e;
    $('inst-knopf').hidden = false;
  });
  addEventListener('appinstalled', () => {
    $('inst').hidden = true;
  });
  $('inst-knopf').onclick = () => {
    dialog?.prompt();
    dialog = null;
    $('inst-knopf').hidden = true;
  };

  /* Neue Version: nur melden. Neu geladen wird erst nach dem Tippen. */
  let wartend,
    gewollt = false;
  const melde = sw => {
    wartend = sw;
    $('neu').hidden = false;
  };
  $('neu-ja').onclick = () => {
    /* Schon aktiv, wenn in einem zweiten Tab getippt wurde. */
    if (wartend.state == 'activated') return location.reload();
    gewollt = true;
    wartend.postMessage('uebernehmen');
  };
  $('neu-nein').onclick = () => {
    $('neu').hidden = true;
  };

  const zeigVersion = () => {
    const kanal = new MessageChannel();
    kanal.port1.onmessage = e => status(`Offline bereit. Version ${e.data}`);
    navigator.serviceWorker.controller?.postMessage('version', [kanal.port2]);
  };

  const beobachte = reg => {
    const pruefe = sw =>
      sw.addEventListener('statechange', () => {
        if (sw.state == 'installed' && reg.active) melde(sw);
        if (sw.state == 'redundant' && !reg.active)
          status('Speichern für offline hat nicht geklappt. Öffne die Seite noch mal mit Internet.');
      });
    if (reg.waiting && reg.active) melde(reg.waiting);
    if (reg.installing) pruefe(reg.installing);
    reg.addEventListener('updatefound', () => pruefe(reg.installing));
    /* Eine installierte App bleibt oft tagelang offen. Darum beim Zurückkommen nachsehen. */
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) reg.update().catch(() => {});
    });
  };

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    status('Wird für offline gespeichert …');
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (gewollt) location.reload();
      else zeigVersion();
    });
    zeigVersion();
    navigator.serviceWorker
      .register('sw.js', { updateViaCache: 'none' })
      .then(beobachte)
      .catch(() => {
        if (!navigator.serviceWorker.controller) status('Offline geht in diesem Browser gerade nicht.');
      });
  } else status('Offline geht nur über die Internetadresse der App.');
}
