/* Installieren, offline speichern und automatisch aktualisieren. */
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

  /* Versionen anzeigen */
  const NR = VERSIONEN[0].nr,
    liste = v => `<ul>${v.neu.map(x => `<li>${x}</li>`).join('')}</ul>`;
  $('versionen').innerHTML = VERSIONEN.map(v => `<p><b>Version ${v.nr}</b> vom ${deTag(v.datum)}</p>${liste(v)}`).join('');
  try {
    const zuletzt = localStorage.getItem('rollapp-version');
    if (zuletzt && zuletzt != NR) {
      $('neu-text').innerHTML = `<b>Aktualisiert auf Version ${NR}</b>${liste(VERSIONEN[0])}`;
      $('neu').hidden = false;
    }
    localStorage.setItem('rollapp-version', NR);
  } catch (e) {}
  $('neu-ok').onclick = () => {
    $('neu').hidden = true;
  };

  /* Neue Version: von allein laden, aber nie mitten in der Benutzung.
     Erlaubt ist es direkt nach dem Öffnen, solange nichts angetippt wurde, und sobald die App in den Hintergrund geht. */
  let wartend = null, // fertig geladene neue Version
    aktiv = false, // sie ist schon übernommen, nur diese Seite ist noch alt
    benutzt = false,
    ruhig = false, // Seite ist fertig geladen
    laedt = false;
  for (const art of ['pointerdown', 'keydown', 'wheel'])
    addEventListener(
      art,
      () => {
        benutzt = true;
      },
      { capture: true, passive: true },
    );
  /* Würde beim Neuladen etwas verloren gehen? */
  const eingabeOffen = () =>
    !$('he-form').hidden ||
    !$('ga-form').hidden ||
    !$('si-frage').hidden ||
    !!$('si-datei').dataset.offen ||
    $('km-ein').value != (S.km ? S.km.km : '') ||
    !!document.activeElement?.matches('textarea,input:not([type=checkbox],[type=range])');
  const aktualisiere = () => {
    if (laedt || !ruhig || !(wartend || aktiv) || eingabeOffen() || (benutzt && !document.hidden)) return;
    if (aktiv) {
      laedt = true;
      location.reload();
    } else wartend.postMessage('uebernehmen');
  };
  /* Übernimmt die neue Version, während die alte noch Dateien ausliefert, hängt Chromium: Die Übernahme bleibt aus
     und neue Tabs bleiben leer. Darum erst kurz nach dem Laden. */
  const nachLaden = () =>
    setTimeout(() => {
      ruhig = true;
      aktualisiere();
    }, 1500);
  if (document.readyState == 'complete') nachLaden();
  else addEventListener('load', nachLaden);
  const melde = sw => {
    wartend = sw;
    aktualisiere();
  };

  const zeigVersion = () => {
    const kanal = new MessageChannel();
    kanal.port1.onmessage = e => {
      status(`Version ${NR}. Offline bereit. (${e.data})`);
      /* Hat die neue Version übernommen, während diese Seite noch lud? Dann ist sie veraltet.
         Je Version höchstens einmal neu laden, damit nie eine Schleife entsteht. */
      if (e.data == document.documentElement.dataset.version) return;
      try {
        if (sessionStorage.getItem('rollapp-geholt') == e.data) return;
        sessionStorage.setItem('rollapp-geholt', e.data);
      } catch (e) {
        return;
      }
      aktiv = true;
      aktualisiere();
    };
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
    /* Eine installierte App bleibt oft tagelang offen. Darum beim Zurückkommen und jede Stunde nachsehen. */
    const nachsehen = () => {
      if (!document.hidden) reg.update().catch(() => {});
    };
    document.addEventListener('visibilitychange', () => {
      benutzt = false;
      aktualisiere();
      nachsehen();
    });
    setInterval(nachsehen, 36e5);
  };

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    status('Wird für offline gespeichert …');
    let erster = !navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (erster) {
        erster = false;
        return zeigVersion();
      }
      aktiv = true;
      aktualisiere();
    });
    zeigVersion();
    navigator.serviceWorker
      .register('sw.js', { updateViaCache: 'none' })
      .then(beobachte)
      .catch(() => {
        if (!navigator.serviceWorker.controller) status('Offline geht in diesem Browser gerade nicht.');
      });
  } else status(`Version ${NR}. Offline geht nur über die Internetadresse der App.`);
}
