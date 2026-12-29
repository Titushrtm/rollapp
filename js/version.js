/* Versionen der App, die neueste zuerst. Große Änderung: nächste ganze Zahl (5). Kleine Änderung: Stelle dahinter (4.1).
   Der erste Eintrag ist die aktuelle Version. Er steht auf der Startseite und nach einem Update im Hinweis. */
const VERSIONEN = [
  {
    nr: '7',
    datum: '2026-12-29',
    neu: [
      'Vespa Primavera 50: Schaltplan zum Ausprobieren, mit Kabeln, Schaltern und Defekten.',
      'Vespa Primavera 50: genauer Wartungsplan, Stecker, Kabelfarben und neue Messwerte.',
    ],
  },
  {
    nr: '6',
    datum: '2026-12-29',
    neu: [
      'Neues Reparaturbuch: Vespa Primavera 50, 4-Takt, Euro 5 (Modell 2022).',
      'Dort fehlen noch Schaltplan und der genaue Wartungsplan.',
    ],
  },
  {
    nr: '5',
    datum: '2026-12-29',
    neu: [
      'Garage: mehrere Fahrzeuge, jedes mit eigenem Heft.',
      'Du kannst auch Fahrzeuge eintragen, für die es noch kein Reparaturbuch gibt.',
      'Eine Sicherung enthält jetzt alle Fahrzeuge.',
      'Das automatische Update bleibt nicht mehr hängen.',
    ],
  },
  { nr: '4', datum: '2026-12-29', neu: ['Die App aktualisiert sich von allein.', 'Jede Version hat jetzt eine Nummer.'] },
  {
    nr: '3',
    datum: '2026-12-29',
    neu: ['„Mehr dazu“ bei allen Teilen und Kabeln.', 'Jede Spule und jede Lampe im Plan hat ihren eigenen Text.'],
  },
  { nr: '2', datum: '2026-12-29', neu: ['Heft mit Wartung, Reparaturverlauf und Sicherung.'] },
  { nr: '1', datum: '2026-12-29', neu: ['Das Reparaturbuch als App, auch ohne Internet.'] },
];
