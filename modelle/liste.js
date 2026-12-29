/* Alle Fahrzeuge, für die es ein Reparaturbuch gibt. Wie ein neues dazukommt: modelle/ANLEITUNG.md
   id       nie ändern, gespeicherte Fahrzeuge verweisen darauf
   name     steht in der Auswahl und im Bericht
   titel    Überschrift auf der Startseite, text steht darunter
   art      roller, moped, motorrad oder auto (bestimmt Wörter wie „am Roller“)
   entfaellt  Bereiche, die es bei diesem Fahrzeug nicht gibt. Alles andere, was fehlt, meldet die App als „fehlt noch“.
   dateien  relativ zu modelle/ */
const MODELLE = [
  {
    id: 'vespa-lx50',
    name: 'Vespa LX 50 2-Takt',
    titel: 'Vespa LX 50, 2&#8209;Takt',
    text: 'Dein Reparaturbuch für das Vergaser-Modell, Baujahr 2005 bis 2009. Du brauchst kein Vorwissen.',
    art: 'roller',
    dateien: [
      'vespa-lx50/inhalte.js',
      'vespa-lx50/diagnose.js',
      'vespa-lx50/schaltplan.js',
      'vespa-lx50/bild.js',
      'vespa-lx50/mehr.js',
      'gemeinsam/motor-2takt-vario.js',
    ],
  },
  {
    id: 'vespa-primavera50-4t',
    name: 'Vespa Primavera 50 4-Takt, Euro 5',
    titel: 'Vespa Primavera 50, 4&#8209;Takt',
    text: 'Dein Reparaturbuch für das Modell 2022 mit i-get-Motor, Einspritzung und Euro 5. Du brauchst kein Vorwissen.',
    art: 'roller',
    dateien: [
      'vespa-primavera50-4t/inhalte.js',
      'vespa-primavera50-4t/diagnose.js',
      'vespa-primavera50-4t/schaltplan.js',
      'vespa-primavera50-4t/bild.js',
      'vespa-primavera50-4t/mehr.js',
    ],
  },
];
