/* Luftgekühlter Zweitakter mit Vergaser, eigener Ölpumpe und Variomatik: Animation und Spritweg.
   Passt nur zu Fahrzeugen, die genau so gebaut sind. Einbinden über „dateien“ in modelle/liste.js. */
(() => {
  const html = `<h2>So fährt der Roller</h2>
<div class="mg">
<figure><svg id="eng" viewBox="0 60 340 230" role="img" aria-label="Zweitaktmotor mit Variomatik in Bewegung"></svg>
<label for="gas"><b>Gas geben</b></label><input type="range" id="gas" min="0" max="100" value="45"><figcaption><span id="engt"></span> Vereinfacht: Zwischen Kupplung und Rad sitzt noch das Getriebe.</figcaption>
<p style="margin-top:12px"><b>Zwei Takte:</b> Der Kolben geht hoch. Oben wird das Gemisch zusammengedrückt, unten strömt neues ins Kurbelgehäuse. Der Funke zündet, der Kolben wird nach unten gedrückt. Dabei gehen die Abgase raus und frisches Gemisch strömt nach.</p></figure>
<figure><svg id="fuel" viewBox="0 0 340 322" role="img" aria-label="Weg von Benzin, Öl und Luft zum Motor"></svg>
<figcaption>Der Benzinhahn öffnet nur, wenn der Motor dreht und Unterdruck zieht. Tropft er im Stand, ist er defekt. Das 2-Takt-Öl mischt die Pumpe selbst dazu, du tankst also normales Benzin.</figcaption></figure>
</div>`;

  function starte() {
    /* Spritweg */
    {
      const b = (x, y, a, t) =>
          `<rect x="${x}" y="${y}" width="${a}" height="38" rx="6" fill="var(--sky)" stroke="var(--ink)" stroke-width="2.5"/><text x="${x + a / 2}" y="${y + 24}" text-anchor="middle" style="font-weight:700">${t}</text>`,
        p = (d, c, x = '') =>
          `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="8"/><path d="${d}" fill="none" stroke="${c}" stroke-width="5"/><path d="${d}" fill="none" class="flow" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
      $('fuel').innerHTML =
        p('M56 40V82', '#e0a800') +
        p('M56 110V172H90', '#e0a800') +
        p('M160 40V82', '#8a5428') +
        p('M160 110V160', '#8a5428') +
        p('M280 40V172H240', '#4aa3d8') +
        p('M170 190V228', '#e0a800') +
        p('M124 258V292', '#e0a800') +
        p('M160 298H232', '#7d8689') +
        `<path d="M80 242H22V116" fill="none" stroke="var(--red)" stroke-width="3" stroke-dasharray="6 5"/><path d="M16 122l6-9 6 9" fill="none" stroke="var(--red)" stroke-width="3"/>` +
        b(8, 6, 98, 'Tank') +
        b(116, 6, 96, 'Öltank') +
        b(226, 6, 106, 'Luftfilter') +
        b(8, 78, 98, 'Benzinhahn') +
        b(116, 78, 96, 'Ölpumpe') +
        b(86, 152, 162, 'Vergaser') +
        b(80, 222, 176, 'Stutzen + Membran') +
        b(80, 280, 88, 'Motor') +
        b(226, 280, 106, 'Auspuff') +
        `<text x="6" y="266" style="fill:var(--red)">Unterdruck</text><text x="288" y="100">Luft</text>`;
    }

    /* Motor-Animation */
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let th = 0.9,
      wa = 0,
      vis = 1,
      last = 0;
    new IntersectionObserver(e => (vis = e[0].isIntersecting)).observe($('eng'));
    function engine(t) {
      const G = S.gas / 100,
        cx = 88,
        cy = 226,
        r = 26,
        l = 78,
        s = -Math.sin(th),
        c = Math.cos(th),
        py = cy - (r * c + Math.sqrt(l * l - r * r * s * s)),
        top = py - 14,
        d = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
        down = d < Math.PI,
        burn = d < 1.5,
        ex = top > 140;
      const r1 = 15 + 15 * G,
        r2 = 34 - 13 * G,
        X1 = 206,
        X2 = 288,
        yy = 200,
        al = Math.asin((r2 - r1) / (X2 - X1)),
        ca = Math.cos(al),
        sa = Math.sin(al),
        drive = G > 0.12;
      const pt = (X, R, k) => `${X - R * sa} ${yy + k * R * ca}`,
        sp = (X, R, a, n = 5) =>
          Array.from({ length: n }, (_, i) => {
            const q = a + (i * 2 * Math.PI) / n;
            return `M${X} ${yy}L${X + R * Math.cos(q)} ${yy + R * Math.sin(q)}`;
          }).join('');
      $('eng').innerHTML =
        `<circle cx="${cx}" cy="${cy}" r="42" fill="#cfe6ee" stroke="var(--ink)" stroke-width="3"/><rect x="58" y="98" width="60" height="100" fill="#cfe6ee"/><rect x="58" y="98" width="60" height="${Math.max(0, top - 98)}" fill="${burn ? '#ff9a3c' : ex ? '#b9c3c6' : '#9fd0de'}"/>
 <path d="M58 200V96H118V138M118 156V200" fill="none" stroke="var(--ink)" stroke-width="5"/><path d="M118 138H152M118 156H152" stroke="var(--ink)" stroke-width="4"/>${ex ? `<path d="M122 147H156" class="flow" stroke="var(--red)" stroke-width="4"/>` : ''}
 <path d="M54 246L14 262M50 232L10 246" stroke="var(--ink)" stroke-width="4"/>${!down ? `<path d="M14 254L50 240" class="flow" stroke="#1f62c9" stroke-width="4"/>` : ''}
 ${[104, 116, 128, 164, 176].map(y => `<path d="M44 ${y}H56" stroke="var(--ink)" stroke-width="4"/>`).join('')}
 <rect x="80" y="70" width="16" height="26" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/>${d < 0.5 || d > 5.95 ? '<circle cx="88" cy="104" r="9" fill="#ffe45c"/>' : ''}
 <path d="M${cx} ${py}L${cx + r * s} ${cy - r * c}" stroke="#13222a" stroke-width="9" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="8" fill="#13222a"/><path d="M${cx} ${cy}L${cx + r * s} ${cy - r * c}" stroke="#13222a" stroke-width="6"/><rect x="61" y="${top}" width="54" height="30" rx="3" fill="#eef2f3" stroke="#13222a" stroke-width="3"/><path d="M61 ${top + 8}H115" stroke="#13222a" stroke-width="2"/>
 <circle cx="${X2}" cy="${yy}" r="44" fill="none" stroke="var(--ink)" stroke-width="9"/><path d="${sp(X2, 41, -wa, 3)}" stroke="var(--ink)" stroke-width="3"/>
 <circle cx="${X1}" cy="${yy}" r="${r1}" fill="var(--sky)"/><circle cx="${X2}" cy="${yy}" r="${r2}" fill="var(--sky)"/><path d="${sp(X1, r1, -th)}${sp(X2, r2, -wa)}" stroke="var(--ink)" stroke-width="1.6"/>
 <path d="M${pt(X1, r1, -1)}L${pt(X2, r2, -1)}A${r2} ${r2} 0 ${r2 > r1 ? 1 : 0} 1 ${pt(X2, r2, 1)}L${pt(X1, r1, 1)}A${r1} ${r1} 0 ${r2 > r1 ? 0 : 1} 1 ${pt(X1, r1, -1)}Z" fill="none" stroke="var(--red)" stroke-width="5"/>
 <text x="104" y="84">Zündkerze</text><text x="126" y="132">Auslass</text><text x="2" y="284">Gemisch</text><text x="124" y="284" text-anchor="middle">Kurbelwelle</text><text x="206" y="156" text-anchor="middle">Variator</text><text x="292" y="136" text-anchor="middle">Kupplung</text><text x="292" y="270" text-anchor="middle">Hinterrad</text>`;
      return drive;
    }
    function cap() {
      const G = S.gas / 100;
      $('engt').textContent =
        G <= 0.12
          ? 'Leerlauf: Der Riemen dreht, aber die Fliehkraftkupplung ist offen. Das Rad steht.'
          : G < 0.6
            ? 'Die Kupplung greift. Kleiner Kreis vorn, großer hinten ist wie ein kleiner Gang.'
            : 'Die Rollen drücken den Variator zusammen. Der Riemen läuft vorn außen, das ist der lange Gang.';
    }
    function tick(t) {
      const dt = Math.min(40, t - last);
      last = t;
      if (vis && dt) {
        const G = S.gas / 100,
          v = (0.0022 + 0.0045 * G) * dt;
        th += v;
        if (engine()) wa += (v * (15 + 15 * G)) / (34 - 13 * G);
      }
      requestAnimationFrame(tick);
    }

    $('gas').value = S.gas;
    cap();
    engine();
    if (!still) requestAnimationFrame(tick);
    $('gas').oninput = e => {
      S.gas = +e.target.value;
      cap();
      if (still) engine();
    };
  }

  Object.assign(BUCH, { MOTOR: { html, starte } });
})();
