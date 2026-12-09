/* LOB Shop-Prototyp: Szenen, Kollektion, Produktseite (#p-…), Bag, Suche, Menü, Dialoge */
{
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { esc, flat, fmt, wordmark, court, defs } = LOB;
  const M = LOBM, { clamp, ease, sticky } = M;
  const P = LOB_PRODUCTS, C = LOB_COLORS, G = LOB_GROUPS, LOOKS = LOB_LOOKS;
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  const LINES = { court: 'Court', club: 'Club', acc: 'Accessoires' };
  const TYPES = { hoodie: 'Hoodie Kapuzenpullover', tee: 'T-Shirt Tee', crew: 'Sweatshirt Pullover Crewneck', jacket: 'Jacke Windbreaker', polo: 'Polo Shirt', tank: 'Top Tank', shorts: 'Shorts kurze Hose', skirt: 'Rock Skort', pant: 'Hose Jogger Track', cap: 'Kappe Mütze Cap', socks: 'Socken', bag: 'Tasche Bag Tote' };
  const FREE = 120, SHIP = 4.9, KEY = 'lob-bag-v1';
  const VIEWS = [
    { k: 'front', n: 'Vorderseite', note: 'Vorderseite, Studio' },
    { k: 'back', n: 'Rückseite', note: 'Rückseite, Studio' },
    { k: 'detail', n: 'Detail', note: 'Detail, Stoff und Naht' },
    { k: 'body', n: 'Am Körper', note: 'Am Körper auf dem Court' }
  ];
  const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">${d}</svg>`;
  const ICON = {
    cam: sv('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    truck: sv('<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
    ret: sv('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
    pin: sv('<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
    ball: sv('<circle cx="12" cy="12" r="8"/><path d="M6.3 6.3Q12 12 6.3 17.7M17.7 6.3Q12 12 17.7 17.7"/>'),
    stretch: sv('<path d="M3 12h18M6 9l-3 3 3 3M18 9l3 3-3 3M12 3v18M9 6l3-3 3 3M9 18l3 3 3-3"/>'),
    sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'),
    layers: sv('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>')
  };

  defs();
  $$('[data-wm]').forEach(el => { el.innerHTML = wordmark('LOB'); });
  const hd = $('#hd');

  /* ---------- Zustand ---------- */
  const st = { line: 'all', color: '', sort: 'rec' };
  const chosen = {};
  let cur = { id: '', color: '', size: '' };
  const load = () => { try { const b = JSON.parse(localStorage.getItem(KEY)) || []; return b.filter(i => byId[i.id] && C[i.color] && i.qty > 0); } catch { return []; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch { /* Speicher nicht verfügbar */ } };
  let bag = load();

  /* ---------- Bausteine ---------- */
  const courtPlan = () => `<svg viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width=".6" opacity=".75"><rect x="20" y="-8" width="60" height="140"/><path d="M20 62.5H80" stroke-width="1.4"/><path d="M20 20.8H80M20 104.2H80M50 20.8V104.2"/></g></svg>`;
  const note = t => `<span class="note">${ICON.cam}<span>${esc(t)}</span></span>`;
  const media = (p, color, view, txt, tag) => {
    const i = VIEWS.findIndex(v => v.k === view), src = p.photos && p.photos[i];
    const label = `${p.name} in ${C[color].n}, ${VIEWS[i].n}`;
    const inner = src ? `<img src="${esc(src)}" alt="${esc(label)}" loading="lazy">` : view === 'body' ? courtPlan() : flat(p.type, C[color].h, view, label);
    return inner + (txt && !src ? note(txt) : '') + (tag ? `<span class="tag">${esc(tag)}</span>` : '');
  };
  const cardMedia = (p, col) => {
    const [f, b] = p.photos || [];
    const front = f ? `<img class="front" src="${esc(f)}" alt="${esc(p.name)}" loading="lazy">` : flat(p.type, C[col].h, 'front', `${p.name} in ${C[col].n}`).replace('class="flat"', 'class="flat front"');
    const back = b ? `<img class="back" src="${esc(b)}" alt="" loading="lazy">` : flat(p.type, C[col].h, 'back', '').replace('class="flat"', 'class="flat back"');
    return front + back + (p.badge ? `<span class="tag">${esc(p.badge)}</span>` : '');
  };
  const pick = p => {
    if (st.color) { const c = p.colors.find(k => G[st.color].includes(k)); if (c) return c; }
    return chosen[p.id] || p.colors[0];
  };
  const card = p => {
    const col = pick(p);
    return `<article class="card" data-id="${p.id}">
      <a class="ph" href="#p-${p.id}" tabindex="-1" aria-hidden="true">${cardMedia(p, col)}</a>
      <div class="row"><h3 class="lbl"><a href="#p-${p.id}">${esc(p.name)}</a>${p.line !== 'acc' ? '<span class="tg">Unisex</span>' : ''}</h3><span class="lbl price">${fmt(p.price)}</span></div>
      <div class="row sub"><span class="lbl mute">${p.colors.length} ${p.colors.length === 1 ? 'Farbe' : 'Farben'}</span><span class="cw" role="group" aria-label="Farben von ${esc(p.name)}">${p.colors.map(k => `<button type="button" class="sw s" style="--c:${C[k].h}" data-c="${k}" aria-label="${esc(C[k].n)}" aria-pressed="${k === col}"><i></i></button>`).join('')}</span></div>
    </article>`;
  };

  /* ---------- Hero: Rahmen öffnet sich, Court wächst ---------- */
  const hero = $('#top');
  const heroCourt = court($('#heroCourt'), { t: .5 });
  M.scene(hero, r => {
    const e = ease(clamp(sticky(r) / .75));
    hero.style.setProperty('--e', e.toFixed(4));
    if ($('#pdp').hidden) hd.classList.toggle('logo-on', r.bottom < 140);
  });
  M.ready(() => { heroCourt.play(); $$('#heroT,.hero-copy [data-reveal]').forEach(el => el.classList.add('in')); });

  /* ---------- Ein Tag in LOB ---------- */
  const MOM = [
    { t: 'Frühes Match', ids: ['glass-short', 'bandeja-polo'], cols: ['schwarz', 'weiss'], until: 540 },
    { t: 'Kaffee danach', ids: ['court-hoodie', 'por-tres-pant'], cols: ['grau', 'blau'], until: 780 },
    { t: 'Zurück in der Stadt', ids: ['club-crew', 'lob-tee'], cols: ['gelb', 'weiss'], until: 1050 },
    { t: 'Club-Abend', ids: ['smash-windbreaker', 'netz-cap'], cols: ['schwarz', 'weiss'], until: 1441 }
  ];
  const dial = $('#dialSvg'), dialC = $('#dialC');
  dialC.innerHTML = `<p class="time" id="dTime">06:00</p><div class="m" id="dM"></div>`;
  let dGeom = null, dIdx = -1, dP = 0;
  const hhmm = m => { const k = Math.floor(m / 5) * 5; return `${String(Math.floor(k / 60) % 24).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}`; };
  const drawDial = () => {
    const W = dial.clientWidth; if (!W) return;
    const c = W / 2, R = c - 30, pt = (deg, rr) => [c + rr * Math.cos(deg * Math.PI / 180), c + rr * Math.sin(deg * Math.PI / 180)];
    dial.setAttribute('viewBox', `0 0 ${W} ${W}`);
    let g = `<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="#efeee9" stroke-opacity=".12"/>`;
    for (let i = 0; i < 72; i++) {
      const a = -90 + i * 5, mj = i % 12 === 0, [x1, y1] = pt(a, R - (mj ? 14 : 6)), [x2, y2] = pt(a, R);
      g += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#efeee9" stroke-opacity="${mj ? .75 : .28}"/>`;
      if (mj) { const [lx, ly] = pt(a, R + 17); g += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="#8e8e8e" style="font:500 11px var(--sans);letter-spacing:.06em">${String(6 + i / 4).padStart(2, '0')}</text>`; }
    }
    for (const m of [450, 600, 840, 1170]) { const [x, y] = pt(-90 + (m - 360) / 1080 * 360, R); g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.5" fill="#efeee9" opacity=".5"/>`; }
    g += `<path id="dTrail" fill="none" stroke="#efeee9" stroke-width="1.5"/><circle id="dDot" r="5" fill="#efeee9"/>`;
    dial.innerHTML = g;
    dGeom = { c, R, pt };
    setDay(dP);
  };
  const setDay = p => {
    dP = p;
    const m = 360 + p * 1080;
    $('#dTime').textContent = hhmm(Math.min(m, 1435));
    const i = MOM.findIndex(x => m < x.until);
    if (i !== dIdx) {
      const el = $('#dM'), mo = MOM[i], first = dIdx < 0;
      dIdx = i;
      const put = () => {
        const [a, b] = mo.ids.map(id => byId[id]);
        el.innerHTML = `<div class="duo">${flat(a.type, C[mo.cols[0]].h, 'front', a.name)}${flat(b.type, C[mo.cols[1]].h, 'front', b.name)}</div><p class="mt">${esc(mo.t)}</p><p class="lbl items"><a href="#p-${a.id}">${esc(a.name)}</a>, <a href="#p-${b.id}">${esc(b.name)}</a></p>`;
        el.classList.remove('sw');
      };
      if (first || M.reduced) put(); else { el.classList.add('sw'); setTimeout(put, 220); }
    }
    if (!dGeom) return;
    const { c, R, pt } = dGeom, f = Math.min(p, .9999), [x, y] = pt(-90 + f * 360, R);
    $('#dDot').setAttribute('cx', x.toFixed(1)); $('#dDot').setAttribute('cy', y.toFixed(1));
    $('#dTrail').setAttribute('d', f > .001 ? `M${c} ${c - R}A${R} ${R} 0 ${f > .5 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}` : '');
  };
  const dialRO = new ResizeObserver(drawDial); dialRO.observe(dial);
  M.scene($('#tag'), r => setDay(sticky(r)));

  /* ---------- Gebaut für das Spiel: großer Flat + Konfigurator ---------- */
  const CFG = { 'court-hoodie': 'Hoodie', 'club-crew': 'Crewneck', 'lob-tee': 'Tee' };
  const cfg = { id: 'court-hoodie', color: 'black', size: '' };
  const renderCfg = () => {
    const p = byId[cfg.id];
    $('#buildFig').innerHTML = flat(p.type, C[cfg.color].h, 'front', `${p.name} in ${C[cfg.color].n}`);
    $('#cfg').innerHTML = `
      <div class="cg"><span class="lbl">Modell</span><div class="opts">${Object.keys(CFG).map(id => `<button type="button" class="opt" data-cid="${id}" aria-pressed="${id === cfg.id}">${CFG[id]}</button>`).join('')}</div></div>
      <div class="cg"><span class="lbl">Farbe: ${esc(C[cfg.color].n)}</span><div class="opts">${p.colors.map(k => `<button type="button" class="opt swo" data-cc="${k}" style="--c:${C[k].h}" aria-label="${esc(C[k].n)}" aria-pressed="${k === cfg.color}"><i></i></button>`).join('')}</div></div>
      <div class="cg"><span class="lbl">Größe</span><div class="opts">${p.sizes.map(s => `<button type="button" class="opt" data-cs="${esc(s)}" aria-pressed="${s === cfg.size}" ${p.out.includes(s) ? `disabled aria-label="${esc(s)}, ausverkauft"` : ''}>${esc(s)}</button>`).join('')}</div></div>
      <button type="button" class="btn dark" id="cfgAdd">In die Bag, ${fmt(p.price)}</button>
      <p class="cfg-msg" id="cfgMsg" aria-live="polite"></p>`;
  };
  $('#cfg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const p = byId[cfg.id];
    if (b.dataset.cid) { cfg.id = b.dataset.cid; const n = byId[cfg.id]; if (!n.colors.includes(cfg.color)) cfg.color = n.colors[0]; if (n.out.includes(cfg.size)) cfg.size = ''; }
    else if (b.dataset.cc) cfg.color = b.dataset.cc;
    else if (b.dataset.cs) cfg.size = b.dataset.cs;
    else if (b.id === 'cfgAdd') { if (!cfg.size) { $('#cfgMsg').textContent = 'Bitte wähle eine Größe.'; return; } addToBag(p.id, cfg.color, cfg.size); return; }
    const key = Object.entries(b.dataset)[0]; renderCfg();
    if (key) $(`#cfg [data-${key[0].replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${CSS.escape(key[1])}"]`)?.focus();
  });
  M.scene($('#buildFig'), (r, vh) => { const p = clamp((vh - r.top) / (vh + r.height)); $('#buildFig').style.transform = `translateY(${((.5 - p) * 70).toFixed(1)}px) rotate(${((.5 - p) * 7).toFixed(2)}deg)`; });

  /* ---------- Kollektion ---------- */
  $('#colorF').innerHTML = Object.keys(G).map(g => `<button type="button" class="sw" data-g="${g}" style="--c:${C[G[g][0]].h}" aria-label="Farbe ${esc(C[G[g][0]].n)}" aria-pressed="false"><i></i></button>`).join('');
  const list = () => {
    let l = P.filter(p => (st.line === 'all' || p.line === st.line) && (!st.color || p.colors.some(c => G[st.color].includes(c))));
    if (st.sort === 'asc') l = [...l].sort((a, b) => a.price - b.price);
    if (st.sort === 'desc') l = [...l].sort((a, b) => b.price - a.price);
    return l;
  };
  const renderGrid = () => {
    const l = list();
    $('#grid').innerHTML = l.length ? l.map(card).join('') : `<div class="empty"><p>Keine Teile in dieser Kombination.</p><button type="button" class="btn" data-reset>Filter zurücksetzen</button></div>`;
    $('#count').textContent = `${l.length} ${l.length === 1 ? 'Teil' : 'Teile'}`;
    $$('.chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === st.line));
    $$('#colorF .sw').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === st.color));
  };
  const setLine = l => { st.line = LINES[l] ? l : 'all'; renderGrid(); };
  $('.chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setLine(b.dataset.f); });
  $('#colorF').addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b) return; st.color = st.color === b.dataset.g ? '' : b.dataset.g; renderGrid(); });
  $('#sort').addEventListener('change', e => { st.sort = e.target.value; renderGrid(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('.card .sw'); if (!b) return;
    const cardEl = b.closest('.card'), p = byId[cardEl.dataset.id];
    chosen[p.id] = b.dataset.c;
    cardEl.querySelector('.ph').innerHTML = cardMedia(p, b.dataset.c);
    $$('.sw', cardEl).forEach(x => x.setAttribute('aria-pressed', x === b));
  });

  /* ---------- Story: Lob-Bahnen zeichnen sich ---------- */
  court($('#arcs'), { ink: true, noBall: true, arcs: [[[1.2, 1], [8, 13], [17.5, 0]], [[2, 1.1], [10, 16], [18.6, 0]], [[1.5, .9], [9, 11], [16.2, 0]], [[3, 1.2], [11, 14.5], [19, 0]], [[18.5, 1], [11, 14], [2.5, 0]], [[17.8, 1.1], [10, 12], [3.6, 0]], [[19, 1], [9.5, 16], [1.4, 0]], [[2.5, 1], [9.6, 9.5], [15, 0]]] });
  M.scene($('#arcs'), (r, vh) => $('#arcs').style.setProperty('--draw', (M.reduced ? 1 : clamp((vh * .95 - r.top) / (vh * .8))).toFixed(3)));

  /* ---------- Was dich erwartet: Liste bleibt, Bilder laufen ---------- */
  const LM = [
    { f: [['polo', 'weiss', 8, 10, 54], ['skirt', 'weiss', 46, 40, 48]], n: 'Foto folgt: Court-Linie im Spiel, Seitenwand im Gegenlicht' },
    { f: [['hoodie', 'black', 6, 8, 56], ['crew', 'gelb', 42, 36, 52]], n: 'Foto folgt: Club-Linie auf der Clubhaus-Terrasse' },
    { f: [['cap', 'schwarz', 6, 10, 50], ['bag', 'grau', 44, 34, 50]], n: 'Foto folgt: Cap und Racket Tote auf dem Weg zum Court' }
  ];
  $('#lsMedia').innerHTML = LM.map((m, k) => `<div class="lm k${k}" data-k="${k}">${m.f.map(([t, c, x, y, w]) => flat(t, C[c].h, 'front', '').replace('class="flat"', `class="flat" style="left:${x}%;top:${y}%;width:${w}%"`)).join('')}${note(m.n)}</div>`).join('');
  const lsIO = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) $$('#lsList li').forEach(li => li.classList.toggle('on', li.dataset.k === en.target.dataset.k)); }), { rootMargin: '-45% 0px -45% 0px' });
  $$('.lm').forEach(el => lsIO.observe(el));

  /* ---------- Details: seitlicher Lauf ---------- */
  const HC = [
    ['ball', 'Balltasche', 'Hinten rechts an der Short, groß genug für den zweiten Ball. Nichts mehr unter dem Bund.'],
    ['stretch', '4-Way-Stretch', 'Recyceltes Polyamid, das jede Bandeja mitgeht und nach dem Match nicht ausbeult.'],
    ['sun', 'UPF 50+', 'Alle Court-Teile schützen vor Sonne, auch beim Mittagsmatch im August.'],
    ['layers', '420 g/m²', 'Schwere Loopback-Baumwolle im Hoodie. Fällt gerade und hält die Form, Wäsche für Wäsche.'],
    ['pin', 'Genäht in Porto', 'Eine kleine Familienmanufaktur schneidet und näht jedes Teil.'],
    ['ret', '30 Tage Rückgabe', 'Passt nicht? Das Etikett liegt bei, die Rücksendung in Deutschland ist kostenlos.']
  ];
  const hsec = $('#details'), track = $('#htrack');
  track.innerHTML = HC.map(([i, t, d]) => `<article class="hc"><div class="hic">${ICON[i]}</div><h3 class="lbl">${esc(t)}</h3><p>${esc(d)}</p></article>`).join('');
  let over = 0;
  const sizeH = () => {
    hsec.classList.add('on');
    over = Math.max(0, track.scrollWidth - innerWidth);
    if (!over) { hsec.classList.remove('on'); hsec.style.height = ''; track.style.transform = ''; return; }
    hsec.style.height = `${Math.round(innerHeight + over)}px`;
    M.request();
  };
  addEventListener('resize', sizeH);
  M.scene(hsec, r => { if (over) track.style.transform = `translate3d(${(-sticky(r) * over).toFixed(1)}px,0,0)`; });

  /* ---------- Lookbook ---------- */
  const LOOKCOL = [['grau', 'blau'], ['weiss', 'schwarz'], ['weiss', 'weiss'], ['gelb', 'weiss'], ['blau', 'grau'], ['weiss', 'weiss']];
  $('#looks').innerHTML = LOOKS.map((l, i) => {
    const [a, b] = l.ids.map(id => byId[id]), cols = LOOKCOL[i] || [a.colors[0], b.colors[0]];
    const inner = l.src ? `<img src="${esc(l.src)}" alt="Look ${i + 1}: ${esc(a.name)} und ${esc(b.name)}" loading="lazy">`
      : flat(a.type, C[cols[0]].h, 'front', a.name) + flat(b.type, C[cols[1]].h, 'front', b.name) + note('Foto folgt: ' + l.shot);
    return `<figure class="lk"><div class="ph duo">${inner}<span class="tag">Look ${i + 1}</span></div><figcaption><a href="#p-${a.id}">${esc(a.name)}</a>, <a href="#p-${b.id}"><em>${esc(b.name)}</em></a></figcaption></figure>`;
  }).join('');
  const lk = $('#looks'), lkStep = d => { const c = lk.querySelector('.lk'); lk.scrollBy({ left: d * (c ? c.offsetWidth + 12 : 300), behavior: M.reduced ? 'auto' : 'smooth' }); };
  $('#lkPrev').addEventListener('click', () => lkStep(-1));
  $('#lkNext').addEventListener('click', () => lkStep(1));
  lk.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); lkStep(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); lkStep(-1); } });

  /* ---------- Produktseite ---------- */
  const related = p => P.filter(x => x.id !== p.id).sort((a, b) => (b.line === p.line) - (a.line === p.line) || a.price - b.price).slice(0, 4);
  const renderPDP = p => {
    if (cur.id !== p.id) cur = { id: p.id, color: chosen[p.id] || p.colors[0], size: p.sizes.length === 1 ? p.sizes[0] : '' };
    const c = cur.color, one = p.sizes.length === 1;
    $('#pdp').innerHTML = `
    <nav class="crumbs lbl" aria-label="Brotkrumen"><a href="#kollektion" data-line="all">Kollektion</a><span aria-hidden="true">/</span><a href="#kollektion" data-line="${p.line}">${LINES[p.line]}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <div class="pdp-in">
      <div class="gal" aria-label="Bilder">${VIEWS.map(v => `<div class="ph${v.k === 'body' && !(p.photos && p.photos[3]) ? ' court-ph' : ''}">${media(p, c, v.k, 'Foto folgt: ' + v.note)}</div>`).join('')}</div>
      <div class="info">
        <div>${p.badge ? `<span class="tg">${esc(p.badge)}</span>` : ''}${p.line !== 'acc' ? ' <span class="tg">Unisex</span>' : ''}<h1>${esc(p.name)}</h1><p class="price">${fmt(p.price)}</p><p class="lbl mute">inkl. MwSt., zzgl. Versand</p></div>
        <p>${esc(p.desc)}</p>
        <div><div class="opt-h"><span class="lbl mute">Farbe: <b>${esc(C[c].n)}</b></span></div><div class="opts" role="group" aria-label="Farbe">${p.colors.map(k => `<button type="button" class="opt swo" data-pc="${k}" style="--c:${C[k].h}" aria-label="${esc(C[k].n)}" aria-pressed="${k === c}"><i></i></button>`).join('')}</div></div>
        <div><div class="opt-h"><span class="lbl mute">Größe${cur.size ? `: <b>${esc(cur.size)}</b>` : ''}</span>${one ? '' : '<button type="button" class="linkbtn lbl" data-guide>Größentabelle</button>'}</div>
          <div class="opts sizes" role="group" aria-label="Größe">${p.sizes.map(s => { const out = p.out.includes(s); return `<button type="button" class="opt size" data-s="${esc(s)}" aria-pressed="${s === cur.size}" ${out ? `disabled aria-label="${esc(s)}, ausverkauft"` : ''}>${esc(s)}</button>`; }).join('')}</div>
          <p class="stock" id="stock" aria-live="polite"></p></div>
        <button type="button" class="btn dark full" id="add">${cur.size ? `In die Bag, ${fmt(p.price)}` : 'In die Bag'}</button>
        <ul class="perks"><li>${ICON.truck}Versand in 1–3 Werktagen, ab 120 € kostenlos</li><li>${ICON.ret}30 Tage kostenlose Rückgabe</li><li>${ICON.pin}Genäht in Porto, Portugal</li></ul>
        <div class="acc">
          <details open><summary>Passform</summary><p>${esc(p.fit)}</p></details>
          <details><summary>Material und Pflege</summary><p>${esc(p.mat)} ${esc(p.care)}</p></details>
          <details><summary>Versand und Rückgabe</summary><p>Deutschland 1–3 Werktage, 4,90 €, ab 120 € kostenlos. Österreich und EU 3–6 Werktage, 9,90 €. Rückgabe innerhalb von 30 Tagen mit beiliegendem Etikett.</p></details>
        </div>
      </div>
    </div>
    <section class="rel" aria-labelledby="relT"><h2 class="h-l" id="relT">Dazu <em>passt</em></h2><div class="grid">${related(p).map(card).join('')}</div></section>
    <div class="buybar" id="buybar"><div><b>${esc(p.name)}</b><span class="lbl">${esc(C[c].n)}${cur.size ? ', ' + esc(cur.size) : ''}, ${fmt(p.price)}</span></div><button type="button" class="btn dark" data-buy>${cur.size ? 'In die Bag' : 'Größe wählen'}</button></div>`;
    stock(p);
    watchBuy();
  };
  const stock = p => {
    const el = $('#stock'); if (!el) return;
    const n = p.low[cur.size];
    el.className = 'stock' + (n ? ' low' : '');
    el.textContent = !cur.size ? '' : n ? `Nur noch ${n} in ${cur.size}.` : 'Auf Lager, Versand in 1–3 Werktagen.';
  };
  /* Kaufleiste am Handy: erscheint, sobald der Bag-Button nach oben aus dem Bild gescrollt ist */
  const watchBuy = () => {
    const add = $('#add'), bar = $('#buybar'); if (!add || !bar || $('#pdp').hidden) return;
    bar.classList.toggle('show', add.getBoundingClientRect().bottom < 0);
  };
  addEventListener('scroll', watchBuy, { passive: true });
  const tryAdd = () => {
    const p = byId[cur.id]; if (!p) return;
    if (!cur.size) {
      const s = $('.sizes'); s.classList.add('warn'); $('#stock').className = 'stock low'; $('#stock').textContent = 'Bitte wähle zuerst eine Größe.';
      M.to(s, { offset: -200 }); setTimeout(() => s.classList.remove('warn'), 1600); return;
    }
    addToBag(p.id, cur.color, cur.size);
  };
  $('#pdp').addEventListener('click', e => {
    const p = byId[cur.id]; if (!p) return;
    const sw = e.target.closest('[data-pc]'), sz = e.target.closest('.size');
    if (sw) { cur.color = chosen[p.id] = sw.dataset.pc; renderPDP(p); $(`[data-pc="${sw.dataset.pc}"]`)?.focus(); }
    else if (sz && !sz.disabled) { cur.size = sz.dataset.s; renderPDP(p); $(`.size[data-s="${CSS.escape(cur.size)}"]`)?.focus(); }
    else if (e.target.closest('#add,[data-buy]')) tryAdd();
  });

  /* ---------- Bag ---------- */
  const totals = () => { const sub = bag.reduce((s, i) => s + byId[i.id].price * i.qty, 0); const ship = !sub || sub >= FREE ? 0 : SHIP; return { sub, ship, tot: sub + ship }; };
  const renderBag = () => {
    const n = bag.reduce((s, i) => s + i.qty, 0), { sub, ship, tot } = totals();
    $('#bagCount').textContent = n;
    $('#bagBtn').setAttribute('aria-label', `Bag öffnen, ${n} Artikel`);
    $('#bagT').textContent = n ? `Bag (${n})` : 'Bag';
    $('#ship').innerHTML = `<span>${sub >= FREE ? 'Dein Versand ist kostenlos.' : `Noch <span class="nw">${fmt(FREE - sub)}</span> bis zum kostenlosen Versand.`}</span><div class="meter" aria-hidden="true"><i style="width:${Math.min(100, sub / FREE * 100).toFixed(1)}%"></i></div>`;
    $('#items').innerHTML = bag.length ? bag.map((i, k) => {
      const p = byId[i.id];
      return `<div class="it"><a class="ph" href="#p-${p.id}" aria-hidden="true" tabindex="-1">${flat(p.type, C[i.color].h, 'front', '')}</a>
        <div><h3><a href="#p-${p.id}">${esc(p.name)}</a></h3><p class="lbl mute">${esc(C[i.color].n)}, ${esc(i.size)}</p>
        <div class="qty"><button type="button" data-q="${k}" data-d="-1" aria-label="Eins weniger">−</button><span aria-label="Menge">${i.qty}</span><button type="button" data-q="${k}" data-d="1" aria-label="Eins mehr">+</button></div>
        <button type="button" class="linkbtn rm" data-rm="${k}">Entfernen</button></div>
        <span class="p">${fmt(p.price * i.qty)}</span></div>`;
    }).join('') : `<div class="dempty"><p>Deine Bag ist <em>leer.</em></p><a class="btn dark" href="#kollektion" data-line="all">Zur Kollektion</a></div>`;
    $('#df').innerHTML = bag.length ? `<div class="sum"><span>Zwischensumme</span><span>${fmt(sub)}</span></div><div class="sum"><span>Versand</span><span>${ship ? fmt(ship) : 'kostenlos'}</span></div><div class="sum tot"><span>Gesamt</span><span>${fmt(tot)}</span></div><button type="button" class="btn dark full" id="checkout">Zur Kasse</button><div class="pay" aria-label="Zahlarten"><span>PayPal</span><span>Klarna</span><span>Apple Pay</span><span>Karte</span></div><p class="proto" id="proto" hidden>Prototyp: Hier startet später der Checkout, zum Beispiel über Shopify. Deine Bag bleibt in diesem Browser gespeichert.</p>` : '';
  };
  const addToBag = (id, color, size) => {
    const f = bag.find(i => i.id === id && i.color === color && i.size === size);
    if (f) f.qty = Math.min(9, f.qty + 1); else bag.push({ id, color, size, qty: 1 });
    save(); renderBag(); openBag();
  };
  let lastFocus = null, bagOpen = false;
  const openBag = () => { if (bagOpen) return; bagOpen = true; closeHeader(); lastFocus = document.activeElement; $('#bag').classList.add('open'); $('#bag').inert = false; $('#scrim').hidden = false; M.lock(true); $('#bagClose').focus(); };
  const closeBag = () => { if (!bagOpen) return; bagOpen = false; $('#bag').classList.remove('open'); $('#bag').inert = true; $('#scrim').hidden = true; M.lock(false); lastFocus?.focus?.(); };
  $('#bagBtn').addEventListener('click', openBag);
  $('#bagClose').addEventListener('click', closeBag);
  $('#scrim').addEventListener('click', closeBag);
  $('#bag').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const i = bag[+q.dataset.q]; i.qty = Math.max(0, Math.min(9, i.qty + +q.dataset.d)); if (!i.qty) bag.splice(+q.dataset.q, 1); save(); renderBag(); }
    else if (rm) { bag.splice(+rm.dataset.rm, 1); save(); renderBag(); $('#bagClose').focus(); }
    else if (e.target.closest('#checkout')) $('#proto').hidden = false;
    else if (e.target.closest('a[href^="#"]')) closeBag();
  });

  /* ---------- Menü und Suche ---------- */
  const popular = ['court-hoodie', 'glass-short', 'club-crew', 'smash-windbreaker'];
  const renderSearch = () => {
    const raw = $('#q').value.trim(), q = raw.toLowerCase();
    const hits = q ? P.filter(p => [p.name, TYPES[p.type], LINES[p.line], ...p.colors.map(c => C[c].n)].join(' ').toLowerCase().includes(q)) : popular.map(id => byId[id]);
    $('#shint').textContent = q ? (hits.length ? `${hits.length} Treffer` : `Nichts gefunden für „${raw}“. Versuch es mit Hoodie, Short oder Court-Blau.`) : 'Beliebt in Drop 01';
    $('#sres').innerHTML = hits.slice(0, 8).map(p => `<a href="#p-${p.id}"><span class="ph">${media(p, pick(p), 'front', '')}</span><span>${esc(p.name)}</span><span class="lbl mute">${fmt(p.price)}</span></a>`).join('');
  };
  $$('#menu li').forEach((li, i) => li.style.setProperty('--i', i));
  const panels = { menu: false, search: false };
  const setPanel = (name, open) => {
    if (panels[name] === open) return;
    panels[name] = open;
    const el = $('#' + name), btn = $(name === 'menu' ? '#menuBtn' : '#searchBtn');
    btn.setAttribute('aria-expanded', open);
    if (name === 'menu') $('#menuL').textContent = open ? 'Schließen' : 'Menü';
    if (open) { el.hidden = false; requestAnimationFrame(() => el.classList.add('open')); M.lock(true); }
    else { el.classList.remove('open'); el.hidden = true; M.lock(false); }
  };
  const closeHeader = () => { setPanel('menu', false); setPanel('search', false); };
  $('#menuBtn').addEventListener('click', () => { setPanel('search', false); setPanel('menu', !panels.menu); });
  $('#searchBtn').addEventListener('click', () => { setPanel('menu', false); setPanel('search', !panels.search); if (panels.search) { renderSearch(); $('#q').focus(); } });
  $('#q').addEventListener('input', renderSearch);

  /* ---------- Dialoge ---------- */
  const SIZE_T = `<p>Körpermaße in Zentimetern. Liegst du zwischen zwei Größen, nimm bei Club-Teilen die kleinere, bei Court-Teilen die größere.</p>
    <div class="scroll"><table class="tbl"><thead><tr><th>Größe</th><th>Brust</th><th>Taille</th><th>Hüfte</th></tr></thead><tbody>
    ${[['XS', '82–86', '66–70', '88–92'], ['S', '86–92', '70–76', '92–96'], ['M', '92–98', '76–82', '96–102'], ['L', '98–104', '82–88', '102–108'], ['XL', '104–110', '88–94', '108–114'], ['XXL', '110–116', '94–100', '114–120']].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <h3>Socken</h3><p>35–38, 39–42 und 43–46 entsprechen der EU-Schuhgröße.</p>`;
  const INFO = {
    versand: ['Versand und Rückgabe', `<h3>Versand</h3><ul><li>Deutschland: 1–3 Werktage, 4,90 €, ab 120 € kostenlos</li><li>Österreich und EU: 3–6 Werktage, 9,90 €</li><li>Schweiz: 4–7 Werktage, 14,90 €, zzgl. Zoll</li></ul><h3>Rückgabe</h3><p>30 Tage ab Lieferung. Ein Rücksendeetikett liegt jedem Paket in Deutschland bei. Getragene Socken sind aus hygienischen Gründen ausgenommen.</p>`],
    kontakt: ['Kontakt', `<p>Schreib uns an <b>hallo@lob.example</b>. Wir antworten an Werktagen innerhalb von 24 Stunden.</p><p class="lbl mute" style="margin-top:12px">Beispieladresse für den Prototyp</p>`],
    recht: ['Rechtliches', `<p>Diese Seiten müssen vor dem Launch mit euren echten Angaben gefüllt werden, am besten mit anwaltlicher Prüfung oder einem Rechtstexte-Dienst:</p><ul><li>Impressum nach § 5 DDG: Name, Anschrift, E-Mail, Telefon, Handelsregister, USt-IdNr.</li><li>Datenschutzerklärung nach DSGVO, inklusive Newsletter-Tool und Zahlungsanbietern</li><li>AGB und Widerrufsbelehrung mit Muster-Widerrufsformular (gesetzlich 14 Tage, freiwillig 30 Tage Rückgabe)</li><li>Angaben zu Versandkosten und Lieferzeiten</li><li>Cookie-Einwilligung, sobald Tracking oder Marketing-Pixel genutzt werden</li></ul>`]
  };
  let mFocus = null, mOpen = false;
  const openModal = (title, html) => { closeHeader(); mFocus = document.activeElement; $('#mT').textContent = title; $('#mBody').innerHTML = html; $('#modal').hidden = false; if (!mOpen) M.lock(true); mOpen = true; $('#mClose').focus(); };
  const closeModal = () => { if (!mOpen) return; mOpen = false; $('#modal').hidden = true; M.lock(false); mFocus?.focus?.(); };
  $('#mClose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

  /* ---------- Newsletter ---------- */
  $('#nl').addEventListener('submit', e => {
    e.preventDefault();
    const mail = $('#nlMail').value.trim(), m = $('#nlMsg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { m.textContent = 'Bitte gib eine gültige E-Mail-Adresse ein.'; $('#nlMail').focus(); return; }
    if (!$('#nlOk').checked) { m.textContent = 'Bitte bestätige die Einwilligung.'; return; }
    m.textContent = 'Danke. Im Live-Shop kommt jetzt eine Bestätigungsmail (Double-Opt-in). Prototyp: Die Adresse wird noch nicht gespeichert.';
    e.target.reset();
  });

  /* ---------- Klicks, Tasten, Routing ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a,button'); if (!a) return;
    if (a.matches('[data-reset]')) { st.line = 'all'; st.color = ''; st.sort = 'rec'; $('#sort').value = 'rec'; renderGrid(); return; }
    if (a.matches('[data-guide]')) { e.preventDefault(); openModal('Größentabelle', SIZE_T); return; }
    if (a.matches('[data-info]')) { e.preventDefault(); const [t, h] = INFO[a.dataset.info]; openModal(t, h); return; }
    if (a.dataset.line) setLine(a.dataset.line);
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    closeHeader(); closeBag();
    const id = href.slice(1), t = document.getElementById(id);
    if (!$('#home').hidden && t && !id.startsWith('p-')) { e.preventDefault(); M.to(id === 'top' ? 0 : t, { offset: id === 'top' ? 0 : -72 }); return; }
    if (href === location.hash) { e.preventDefault(); show(id); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeBag(); closeHeader(); } });

  const show = h => {
    const p = h.startsWith('p-') && byId[h.slice(2)];
    $('#home').hidden = !!p; $('#pdp').hidden = !p;
    hd.classList.toggle('logo-on', !!p);
    M.lenis?.resize?.();
    if (p) { renderPDP(p); document.title = `${p.name} | LOB`; M.to(0, { immediate: true, offset: 0 }); return; }
    document.title = 'LOB Padel Shop';
    sizeH();
    const t = h && h !== 'top' && document.getElementById(h);
    requestAnimationFrame(() => { if (t) M.to(t, { immediate: true }); else if (h === 'top') M.to(0, { immediate: true, offset: 0 }); M.request(); });
  };
  addEventListener('hashchange', () => { closeBag(); closeModal(); closeHeader(); show(location.hash.slice(1)); });

  renderCfg();
  renderGrid();
  renderBag();
  show(location.hash.slice(1));
}
