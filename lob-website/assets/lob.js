/* LOB – gemeinsame Zeichnungen: Wortmarke, technische Flats der Kleidung, Court-Seitenansicht.
   Wird von index.html (Shop) und drop.html (Pre-Launch) genutzt. */
window.LOB = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Wortmarke als Pfad, damit sie ohne geladene Schrift immer gleich aussieht.
     L und B stehen auf der Grundlinie, das O ist um RISE nach oben gesetzt: die drei Buchstaben bilden ein Dreieck,
     das O ist der Ball am höchsten Punkt des Lobs. */
  const RISE = 46;
  const PL = 'M0 0H26V76H86V100H0Z', PB = 'M228 0H274C292 0 302 11 302 25C302 36 296 44 287 48C298 52 304 61 304 74C304 90 292 100 274 100H228Z M254 22H270C276 22 279 25 279 30C279 35 276 38 270 38H254Z M254 59H272C279 59 282 63 282 68C282 74 279 78 272 78H254Z';
  const PO = 'M146 0H166A50 50 0 0 1 166 100H146A50 50 0 0 1 146 0Z M146 26H166A24 24 0 0 1 166 74H146A24 24 0 0 1 146 26Z';
  /* Einzelne Buchstaben für die Kopfzeile: dort laufen L, O und B beim Scrollen auseinander und wieder zusammen */
  const LETTERS = { L: ['0 0 86 100', PL], O: ['96 0 120 100', PO], B: ['228 0 76 100', PB] };
  const letter = k => `<svg class="lt lt-${k}" viewBox="${LETTERS[k][0]}" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="${LETTERS[k][1]}"/></svg>`;
  const wordmark = (label = 'LOB') =>
    `<svg class="wm" viewBox="0 0 304 ${100 + RISE}" role="img" aria-label="${esc(label)}"><g fill="currentColor" fill-rule="evenodd"><g transform="translate(0 ${RISE})"><path class="wl" d="${PL}"/><path class="wb" d="${PB}"/></g><path class="wo" d="${PO}"/></g></svg>`;

  /* Technische Flats (viewBox 0 0 200 220). o = Umriss, d = Nähte/Details vorne,
     b = Details hinten, s = Kontraststreifen, logo = [x, y, Größe], z = Ausschnitt für die Detailansicht */
  const pleats = Array.from({ length: 7 }, (_, i) => { const t = (i + 1) / 8; return `M${58 + 84 * t} 50L${32 + 136 * t} 172`; });
  const ribs = Array.from({ length: 7 }, (_, i) => `M${62 + i * 6} 20V46`);
  const F = {
    tee: { o: 'M78 24Q100 42 122 24L158 36L188 76L166 94L148 80L150 200L50 200L52 80L34 94L12 76L42 36Z',
      d: ['M80 27Q100 50 120 27', 'M16 70L38 88', 'M184 70L162 88', 'M50 191H150', 'M53 32Q50 56 52 80', 'M147 32Q150 56 148 80'],
      b: ['M80 26Q100 34 120 26', 'M50 191H150', 'M53 32Q50 56 52 80', 'M147 32Q150 56 148 80'], logo: [100, 64, 10], back: [100, 96, 28], z: '60 14 80 72' },
    hoodie: { o: 'M70 34C66 4 134 4 130 34L162 44L190 172L170 180L150 92L150 192L50 192L50 92L30 180L10 172L38 44Z',
      d: ['M80 40C80 18 120 18 120 40Q100 56 80 40Z', 'M92 50L90 86', 'M108 50L110 86', 'M66 132H134L144 172H56Z', 'M50 180H150', 'M13 160L33 168', 'M187 160L167 168', 'M64 38L50 92', 'M136 38L150 92'],
      b: ['M100 6V36', 'M50 180H150', 'M13 160L33 168', 'M187 160L167 168', 'M64 38L50 92', 'M136 38L150 92'], logo: [100, 112, 9], back: [100, 98, 28], z: '62 8 76 80' },
    crew: { o: 'M80 30Q100 44 120 30L160 42L190 172L170 180L150 92L150 192L50 192L50 92L30 180L10 172L40 42Z',
      d: ['M78 33Q100 52 122 33', 'M50 180H150', 'M13 160L33 168', 'M187 160L167 168', 'M62 37L50 92', 'M138 37L150 92'],
      b: ['M80 32Q100 38 120 32', 'M50 180H150', 'M62 37L50 92', 'M138 37L150 92'], logo: [100, 74, 10], back: [100, 96, 28], z: '60 18 80 72' },
    jacket: { o: 'M78 20H122L124 34L160 44L190 172L170 180L150 92L150 194L50 194L50 92L30 180L10 172L40 44L76 34Z',
      d: ['M76 34Q100 42 124 34', 'M100 22V194', 'M97 44H103V56H97Z', 'M112 74L138 70', 'M50 184H150', 'M13 160L33 168', 'M187 160L167 168', 'M64 40L50 92', 'M136 40L150 92'],
      b: ['M44 64Q100 74 156 64', 'M50 184H150', 'M64 40L50 92', 'M136 40L150 92'], logo: [72, 74, 8], back: [100, 104, 28], z: '70 16 76 70' },
    /* Signature-Shirt: Raglan ohne Schulternaht, Mesh an den Seiten und im Rücken, Laser-Lochung, reflektierender Lob-Bogen hinten */
    jersey: { o: 'M80 22Q100 38 120 22L156 34L188 74L166 92L148 80L150 198Q100 210 50 198L52 80L34 92L12 74L44 34Z',
      d: ['M82 25Q100 46 118 25', 'M84 27L52 80', 'M116 27L148 80', 'M16 68L38 86', 'M184 68L162 86', 'M50 189Q100 199 150 189', 'M100 40V58'],
      b: ['M82 24Q100 32 118 24', 'M84 26L52 80', 'M116 26L148 80', 'M50 189Q100 201 150 189'],
      m: ['M52 80L66 92L64 196L50 194Z', 'M148 80L134 92L136 196L150 194Z'],
      mb: ['M52 80L66 92L64 196L50 194Z', 'M148 80L134 92L136 196L150 194Z', 'M84 26Q100 34 116 26L136 58Q100 70 64 58Z'],
      pf: [...Array(5)].flatMap((_, r) => [...Array(4)].map((_, c) => [[71 + c * 6 + (r % 2) * 3, 100 + r * 6], [111 + c * 6 + (r % 2) * 3, 100 + r * 6]]).flat()),
      sb: ['M70 160Q100 104 130 160'], dot: [100, 124, 5], logo: [119, 64, 7], back: [100, 176, 12], z: '60 14 80 80' },
    polo: { o: 'M78 24Q100 34 122 24L158 36L184 72L164 88L148 76L150 200L50 200L52 76L36 88L16 72L42 36Z',
      d: ['M80 22L68 42L97 52', 'M120 22L132 42L103 52', 'M96 40V84H104V40', 'M98 58A2 2 0 1 0 102 58A2 2 0 1 0 98 58', 'M98 72A2 2 0 1 0 102 72A2 2 0 1 0 98 72', 'M20 66L39 82', 'M180 66L161 82', 'M50 190H150'],
      b: ['M80 24Q100 30 120 24', 'M76 22L70 34Q100 42 130 34L124 22', 'M50 190H150'], logo: [128, 70, 8], back: [100, 100, 24], z: '62 14 76 80' },
    tank: { o: 'M74 22H90Q100 46 110 22H126Q130 60 152 82L150 200H50L48 82Q70 60 74 22Z',
      d: ['M88 26Q100 52 112 26', 'M78 24Q74 62 54 84', 'M122 24Q126 62 146 84', 'M50 191H150'],
      b: ['M88 24Q100 34 112 24', 'M78 24Q74 62 54 84', 'M122 24Q126 62 146 84', 'M50 191H150'], logo: [100, 84, 9], back: [100, 104, 24], z: '62 16 76 80' },
    shorts: { o: 'M48 36H152L160 168L106 176L100 98L94 176L40 168Z',
      d: ['M47 52H153', 'M96 52L92 74', 'M104 52L108 74', 'M100 52V98', 'M60 52Q66 74 46 92', 'M140 52Q134 74 154 92', 'M41 160L95 168', 'M159 160L105 168'],
      b: ['M47 52H153', 'M100 52V98', 'M114 66H144V94H114Z', 'M114 72H144', 'M41 160L95 168', 'M159 160L105 168'], logo: [66, 150, 8], z: '96 50 66 60' },
    skirt: { o: 'M60 34H140L142 50L168 172H32L58 50Z',
      d: ['M58 50H142', ...pleats, 'M33 164H167'], b: ['M58 50H142', ...pleats, 'M33 164H167'], logo: [118, 44, 7], z: '50 30 90 70' },
    pant: { o: 'M56 20H144L154 202L108 206L100 72L92 206L46 202Z',
      d: ['M57 34H143', 'M96 34L93 54', 'M104 34L107 54', 'M100 34V72', 'M62 38Q72 62 56 82', 'M138 38Q128 62 144 82', 'M47 192L92 196', 'M153 192L108 196'],
      b: ['M57 34H143', 'M100 34V72', 'M66 50H90V64H66Z', 'M47 192L92 196', 'M153 192L108 196'], s: ['M61 36L52 200', 'M139 36L148 200'], logo: [70, 180, 7], z: '40 20 80 70' },
    cap: { o: 'M24 150C24 74 80 54 108 62C138 70 156 102 154 150Z M138 142C160 138 184 146 184 158C184 166 158 166 128 160Z',
      d: ['M92 60C84 90 84 120 88 150', 'M58 68C52 100 54 130 56 150', 'M96 60A4 4 0 1 0 104 60A4 4 0 1 0 96 60', 'M140 152C160 150 176 154 180 158', 'M24 142H154'],
      b: ['M92 60C84 90 84 120 88 150', 'M58 68C52 100 54 130 56 150', 'M96 60A4 4 0 1 0 104 60A4 4 0 1 0 96 60', 'M24 136H60', 'M30 128H52'], logo: [124, 116, 12], z: '90 60 100 80' },
    socks: { o: 'M56 20H104V132C104 148 120 158 140 164C160 170 162 198 140 200H80C62 200 56 186 56 170Z',
      d: ['M56 46H104', ...ribs, 'M56 158C70 158 78 176 76 200', 'M140 164C128 172 126 190 132 200'], b: ['M56 46H104', ...ribs, 'M56 158C70 158 78 176 76 200'],
      s: ['M56 56H104', 'M56 64H104'], logo: [80, 104, 10], z: '50 14 70 60' },
    bag: { o: 'M40 78H160L166 200H34Z M70 78C70 26 130 26 130 78H122C122 36 78 36 78 78Z',
      d: ['M39 90H161', 'M60 120H140L142 176H58Z'], b: ['M39 90H161', 'M52 106H148', 'M56 102V110'], logo: [100, 152, 14], back: [100, 150, 20], z: '40 60 90 70' }
  };

  const lum = hex => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };

  /* view: 'front' | 'back' | 'detail' */
  const flat = (type, hex = '#e9e9e6', view = 'front', label = '') => {
    const f = F[type] || F.tee, dark = lum(hex) < .2;
    const line = dark ? 'rgba(255,255,255,.62)' : 'rgba(12,12,14,.74)';
    const stripe = dark ? '#f4f4f2' : (lum(hex) > .6 ? '#141416' : '#ffffff');
    const det = view === 'back' ? (f.b || []) : (f.d || []);
    const back = view === 'back', mz = back ? f.mb : f.m, st = back ? (f.sb || f.s) : f.s;
    const mesh = mz ? `<g fill="url(#${dark ? 'lobMesh' : 'lobMeshInk'})" stroke="${line}" stroke-width="1" vector-effect="non-scaling-stroke">${mz.map(p => `<path d="${p}" vector-effect="non-scaling-stroke"/>`).join('')}</g>` : '';
    const holes = f.pf && !back ? `<g fill="${line}" opacity=".7">${f.pf.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1"/>`).join('')}</g>` : '';
    const ball = f.dot && back ? `<circle cx="${f.dot[0]}" cy="${f.dot[1]}" r="${f.dot[2]}" fill="${stripe}"/>` : '';
    const lg = view === 'back' ? f.back : f.logo;
    const vb = view === 'detail' ? f.z : '0 0 200 220';
    const txt = lg ? `<text x="${lg[0]}" y="${lg[1]}" font-size="${lg[2]}" text-anchor="middle" dominant-baseline="middle" fill="${line}" style="font-weight:800;font-stretch:125%;letter-spacing:-.02em">LOB</text>` : '';
    return `<svg class="flat" viewBox="${vb}" role="img" aria-label="${esc(label)}"><path d="${f.o}" fill="${hex}"/><path d="${f.o}" fill="url(#lobShade)"/>` +
      mesh + holes +
      (st ? `<g fill="none" stroke="${stripe}" stroke-width="4" stroke-linecap="square">${st.map(p => `<path d="${p}"/>`).join('')}</g>` : '') + ball +
      `<g fill="none" stroke="${line}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke">` +
      det.map(p => `<path d="${p}" vector-effect="non-scaling-stroke"/>`).join('') +
      `<path d="${f.o}" vector-effect="non-scaling-stroke" stroke-width="1.6"/></g>${txt}</svg>`;
  };

  /* Einmal pro Seite: gemeinsame Verläufe und Muster (hell auf Blau und dunkel auf Papier) */
  const defs = () => {
    if (document.getElementById('lobDefs')) return;
    document.body.insertAdjacentHTML('afterbegin', `<svg id="lobDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <linearGradient id="lobShade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
      <pattern id="lobMesh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7M0 0H7" stroke="#fff" stroke-opacity=".22" stroke-width="1"/></pattern>
      <pattern id="lobMeshInk" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7M0 0H7" stroke="#0f0f0f" stroke-opacity=".12" stroke-width="1"/></pattern>
      <linearGradient id="lobGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient>
      <linearGradient id="lobGlassInk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f0f0f" stop-opacity=".07"/><stop offset="1" stop-color="#0f0f0f" stop-opacity=".01"/></linearGradient>
    </defs></svg>`);
  };

  /* Seitenansicht eines Padel-Courts (20 m) mit Lob-Flugbahn.
     opts: t (Ballposition 0..1), past (Bahn bis t durchgezogen), labels [{t, text}], animate, dims (Maßangaben),
     ink (dunkle Linien für helle Flächen), arcs (weitere Bahnen [[x0,h0],[xc,hc],[x1,h1]], gezeichnet über --draw), noBall */
  const LOB_ARC = [[1.6, 1.05], [9.4, 15], [17.7, 0]];
  const court = (svg, opts = {}) => {
    const [P0, P1, P2] = LOB_ARC;
    const at = t => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
    const ink = opts.ink, C = ink ? 'currentColor' : '#fff', mesh = ink ? 'lobMeshInk' : 'lobMesh', glass = ink ? 'lobGlassInk' : 'lobGlass';
    let ball = opts.t ?? .5, raf = 0;
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
      const small = W < 520, padB = small ? 54 : 44, padT = 12, top = opts.arcs ? 10.5 : 8.2;
      const s = Math.min((W - 24) / 21, (H - padB - padT) / top);
      const ox = (W - 20 * s) / 2, gy = H - padB;
      const X = m => ox + m * s, Y = m => gy - m * s, r = n => n.toFixed(1);
      let g = '';
      const panel = (a, b, h, m) => `<rect x="${r(X(a))}" y="${r(Y(h))}" width="${r((b - a) * s)}" height="${r(h * s)}" fill="url(#${m ? mesh : glass})" stroke="${C}" stroke-opacity=".5" stroke-width="1"/>`;
      for (const [a, b] of [[0, 2], [18, 20]]) g += panel(a, b, 3, 0) + `<rect x="${r(X(a))}" y="${r(Y(4))}" width="${r(2 * s)}" height="${r(s)}" fill="url(#${mesh})" stroke="${C}" stroke-opacity=".35"/>`;
      for (const [a, b] of [[2, 4], [16, 18]]) g += panel(a, b, 2, 0) + `<rect x="${r(X(a))}" y="${r(Y(3))}" width="${r(2 * s)}" height="${r(s)}" fill="url(#${mesh})" stroke="${C}" stroke-opacity=".35"/>`;
      g += `<rect x="${r(X(4))}" y="${r(Y(3))}" width="${r(12 * s)}" height="${r(3 * s)}" fill="url(#${mesh})" opacity=".55"/>`;
      for (let m = 4; m <= 16; m += 2) g += `<path d="M${r(X(m))} ${r(gy)}V${r(Y(3))}" stroke="${C}" stroke-opacity=".28"/>`;
      g += `<rect x="${r(X(10) - 1)}" y="${r(Y(.88))}" width="2" height="${r(.88 * s)}" fill="${C}"/><path d="M${r(X(10) - s * .9)} ${r(Y(.9))}H${r(X(10) + s * .9)}" stroke="${C}" stroke-width="2"/>`;
      g += `<path d="M0 ${r(gy)}H${W}" stroke="${C}" stroke-width="1.5"/>`;
      const dy = gy + (small ? 38 : 24);
      g += `<path d="M${r(X(0))} ${r(dy)}H${r(X(20))}M${r(X(0))} ${r(dy - 5)}v10M${r(X(20))} ${r(dy - 5)}v10" stroke="${C}" stroke-opacity=".6"/><text x="${r(X(10))}" y="${r(dy + 1)}" text-anchor="middle" dominant-baseline="middle" class="cl">20 m</text>`;
      if (!small && opts.dims !== false) g += `<text x="${r(X(.15))}" y="${r(Y(3) - 12)}" class="cl">Glas 3 m</text><text x="${r(X(10) + 10)}" y="${r(Y(.88) - 14)}" class="cl">Netz 88 cm</text><text x="${r(X(19.85))}" y="${r(Y(4) - 12)}" text-anchor="end" class="cl">Gitter 4 m</text>`;
      for (const [i, [a, c, e]] of (opts.arcs || []).entries())
        g += `<path class="arc" style="--i:${i}" pathLength="1" d="M${r(X(a[0]))} ${r(Y(a[1]))}Q${r(X(c[0]))} ${r(Y(c[1]))} ${r(X(e[0]))} ${r(Y(e[1]))}" fill="none" stroke="${C}" stroke-width="1.2"/>`;
      if (!opts.noBall) {
        const path = `M${r(X(P0[0]))} ${r(Y(P0[1]))}Q${r(X(P1[0]))} ${r(Y(P1[1]))} ${r(X(P2[0]))} ${r(Y(P2[1]))}`;
        g += `<path d="${path}" fill="none" stroke="${C}" stroke-opacity=".8" stroke-width="1.6" stroke-dasharray="2 7" stroke-linecap="round"/>`;
        if (opts.past) {
          const pts = []; for (let i = 0; i <= 40; i++) { const p = at(ball * i / 40); pts.push(`${r(X(p[0]))} ${r(Y(p[1]))}`); }
          g += `<path d="M${pts.join('L')}" fill="none" stroke="${C}" stroke-width="2.4" stroke-linecap="round"/>`;
        }
        const b = at(ball), bx = X(b[0]), by = Y(b[1]), br = Math.max(6, Math.min(11, s * .17));
        g += `<ellipse cx="${r(bx)}" cy="${r(gy - 1)}" rx="${r(br * 1.4)}" ry="${r(br * .35)}" fill="#000" opacity=".22"/>`;
        g += `<g transform="translate(${r(bx)} ${r(by)})"><circle r="${r(br)}" fill="var(--ball,#d9f43c)"/><path d="M${r(-br * .7)} ${r(-br * .7)}Q0 0 ${r(-br * .7)} ${r(br * .7)}M${r(br * .7)} ${r(-br * .7)}Q0 0 ${r(br * .7)} ${r(br * .7)}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.3"/></g>`;
        for (const l of opts.labels || []) {
          const p = at(l.t), end = l.t > .8, start = l.t < .05;
          if (small && l.small === false) continue;
          // Start und Ziel stehen außerhalb des Courts im freien Feld, der laufende Ball trägt sein Label über sich
          let x = X(p[0]), y = Y(p[1]) - br - 12, a = 'middle';
          if (start) { x = X(0) - 12; y = Y(p[1]); a = 'end'; }
          /* Auf schmalen Karten kreuzt die fallende Bahn alles über dem Gitter: das Ziel steht unter der Grundlinie */
          if (end) { if (small) { x = X(20); y = gy + 17; a = 'end'; } else { x = X(20) + 12; y = Y(.5); a = 'start'; } }
          // Reicht der Platz neben dem Court nicht, steht das Label über der Seitenwand
          const tw = l.text.length * 7.6;
          if (start && x - tw < 4) { x = X(0); y = Y(4) - 12; a = 'start'; }
          if (end && a === 'start' && x + tw > W - 4) { x = X(20); y = Y(4) - 12; a = 'end'; }
          g += `<text x="${r(x)}" y="${r(y)}" text-anchor="${a}" class="cl ${l.strong ? 'cls' : ''}">${esc(l.text)}</text>`;
        }
      }
      svg.innerHTML = g;
    };
    const play = () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      cancelAnimationFrame(raf);
      const end = opts.t ?? .5, t0 = performance.now(), dur = 1600;
      const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - (1 - k) ** 3; ball = end * e; draw(); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    const ro = new ResizeObserver(draw); ro.observe(svg);
    draw();
    if (opts.animate) play();
    return { play, set: t => { opts.t = t; ball = t; draw(); } };
  };
  const fmt = n => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);

  /* Lob-Bahn für Hero und Drop: Start (oder null), Scheitel im O, Landung. Jede Hälfte ist eine quadratische Kurve mit
     dem Kontrollpunkt auf halber Breite in Scheitelhöhe: x läuft gleichmäßig, y quadratisch, also ein echter Wurf.
     frames: Keyframes für stroke-dashoffset (pathLength 1). Die Zeit läuft mit x, der Weg mit der Bogenlänge,
     darum wird die Linie zum Scheitel langsamer und im Fall schneller. */
  const lobArc = (a, b, c) => {
    const P = v => `${v[0].toFixed(1)} ${v[1].toFixed(1)}`;
    const segs = (a ? [[a, [(a[0] + b[0]) / 2, b[1]], b]] : []).concat([[b, [(b[0] + c[0]) / 2, b[1]], c]]);
    const d = 'M' + P(segs[0][0]) + segs.map(([, q, e]) => 'Q' + P(q) + ' ' + P(e)).join('');
    const pts = [];
    segs.forEach(([p0, q, e], k) => { for (let i = k ? 1 : 0; i <= 40; i++) { const u = i / 40, w = 1 - u; pts.push([w * w * p0[0] + 2 * w * u * q[0] + u * u * e[0], w * w * p0[1] + 2 * w * u * q[1] + u * u * e[1]]); } });
    let L = 0, X = 0; const acc = [[0, 0]];
    for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); X += Math.abs(pts[i][0] - pts[i - 1][0]); acc.push([L, X]); }
    const frames = []; let last = -1;
    acc.forEach(([l, x]) => { const o = X ? x / X : 1; if (o > last + 1e-4) { frames.push({ strokeDashoffset: 1 - l / L, offset: Math.min(1, o) }); last = o; } });
    frames[0] = { strokeDashoffset: 1, offset: 0 };
    if (frames[frames.length - 1].offset < 1) frames.push({ strokeDashoffset: 0, offset: 1 }); else frames[frames.length - 1].strokeDashoffset = 0;
    return { d, frames };
  };
  return { esc, wordmark, letter, flat, defs, court, fmt, lobArc, types: Object.keys(F) };
})();
