/* LOB Shop-Prototyp: Kopfzeile mit schrumpfendem Logo, Kapitel-Slider, Auswahl, Kollektion, Signature-Shirt mit Hotspots,
   Parallax-Flächen, Lookbook zum Ziehen, Produktseite (#p-…), Bag, Suche, Menü, Dialoge */
{
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { esc, flat, fmt, wordmark, letter, court, defs } = LOB;
  const M = LOBM, { clamp } = M;
  const P = LOB_PRODUCTS, C = LOB_COLORS, G = LOB_GROUPS, LOOKS = LOB_LOOKS;
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  const LINES = { court: 'Court', club: 'Club', acc: 'Accessoires' };
  const TYPES = { hoodie: 'Hoodie Kapuzenpullover', tee: 'T-Shirt Tee', jersey: 'Shirt T-Shirt Trikot Funktionsshirt Signature', crew: 'Sweatshirt Pullover Crewneck', jacket: 'Jacke Windbreaker', polo: 'Polo Shirt', tank: 'Top Tank', shorts: 'Shorts kurze Hose', skirt: 'Rock Skort', pant: 'Hose Jogger Track', cap: 'Kappe Mütze Cap', socks: 'Socken', bag: 'Tasche Bag Tote' };
  const FREE = 120, SHIP = 4.9, KEY = 'lob-bag-v1';
  const VIEWS = [
    { k: 'front', n: 'Vorderseite', note: 'Vorderseite, Studio' },
    { k: 'back', n: 'Rückseite', note: 'Rückseite, Studio' },
    { k: 'detail', n: 'Detail', note: 'Detail, Stoff und Naht' },
    { k: 'body', n: 'Am Körper', note: 'Am Körper auf dem Court' }
  ];
  const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">${d}</svg>`;
  const ICON = {
    cam: sv('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    plus: sv('<path d="M12 4v16M4 12h16"/>')
  };
  const note = t => `<span class="note">${ICON.cam}<span>${esc(t)}</span></span>`;
  /* Foto i (0 vorn, 1 hinten, 2 Detail, 3 am Körper) eines Produkts, nur wenn es zur Farbe passt (photoColor) */
  const shot = (p, color, i) => { const s = p.photos && p.photos[i]; return s && (!p.photoColor || !color || p.photoColor === color) ? s : ''; };
  const img = (src, alt = '', cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  /* Freigestelltes Foto (cut) in dieser Farbe, sonst die Zeichnung: für Kapitel, Lookbook und Deko */
  const art = (p, color, alt = '', view = 'front') => { const c = p.cut && p.cut[view === 'back' ? 1 : 0]; return c && (!p.photoColor || p.photoColor === color) ? img(c, alt, 'cut') : flat(p.type, C[color].h, view, alt); };

  defs();
  $$('[data-wm]').forEach(el => { el.innerHTML = wordmark('LOB'); });
  $$('[data-letters]').forEach(el => { el.insertAdjacentHTML('afterbegin', letter('L') + letter('O') + letter('B')); });
  const hero = $('#top');
  const onPDP = () => !$('#pdp').hidden;

  /* ---------- Zustand ---------- */
  const st = { line: 'all', color: '', sort: 'rec', view: 4 };
  const chosen = {};
  let cur = { id: '', color: '', size: '' };
  const load = () => { try { const b = JSON.parse(localStorage.getItem(KEY)) || []; return b.filter(i => byId[i.id] && C[i.color] && i.qty > 0); } catch { return []; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch { /* Speicher nicht verfügbar */ } };
  let bag = load();

  /* ---------- Kopfzeile: großes Logo schrumpft in die Leiste, auf der Produktseite immer klein ---------- */
  const onHead = M.header(hero, onPDP, null, .5);

  /* ---------- Hero: das Signature-Shirt über dem Court, eine Lob-Bahn hat ihren Scheitel genau im O des großen Logos ---------- */
  const sig = byId['bandeja-shirt'];
  const heroArt = $('#heroArt'), heroCut = (sig.cut || [])[0];
  heroArt.innerHTML = `<svg class="hero-arc" aria-hidden="true"><mask id="heroArcM" maskUnits="userSpaceOnUse"><path class="rv" id="heroArcR" pathLength="1"/><ellipse id="heroArcO" fill="#000"/></mask><path class="dot" id="heroArc" mask="url(#heroArcM)"/></svg>` +
    (heroCut ? `<img class="hero-shirt" src="${esc(heroCut)}" alt="" decoding="async" fetchpriority="high">` : `<div class="hero-shirt">${flat(sig.type, C.weiss.h, 'front', '')}</div>`) + '<i class="hero-floor"></i>';
  /* Die Lob-Bahn startet am Label „Drop 01“, hat ihren Scheitel im O des großen Logos (Lage wie in LOBM.header)
     und landet auf der Kaufen-Karte. Sie zeichnet sich nach dem Intro einmal, die Karte federt bei der Landung. */
  const hcard = $('.hcard', hero), hLabel = $('.hero-foot .sq', hero);
  let arcFrames = null;
  const heroArc = () => {
    const W = innerWidth, H = hero.offsetHeight, g = clamp(W * .0156, 16, 40), sm = W < 768;
    const lh = Math.max(sm ? 20 : 24, Math.min(W * (sm ? .2 : .13), 230, innerHeight * .26));
    const gap = (W - 2 * g - 2.82 * lh) / 2, ox = g + .86 * lh + gap + .6 * lh, oy = g + lh / 2;
    const h = hero.getBoundingClientRect(), l = hLabel.getBoundingClientRect(), c = hcard.getBoundingClientRect();
    const a = [l.left + 5, l.top - h.top - 12], land = [c.left + c.width * (sm ? .82 : .5), c.top - h.top - 10];
    const { d, frames } = LOB.lobArc(a, [ox, oy], land); arcFrames = frames;
    $('.hero-arc', heroArt).setAttribute('viewBox', `0 0 ${W} ${H}`);
    $('#heroArc').setAttribute('d', d); $('#heroArcR').setAttribute('d', d);
    /* Rund um das O bleibt die Bahn ausgespart: der Ball ist das O */
    const e = $('#heroArcO'); e.setAttribute('cx', ox.toFixed(1)); e.setAttribute('cy', oy.toFixed(1)); e.setAttribute('rx', (.6 * lh + 14).toFixed(1)); e.setAttribute('ry', (.5 * lh + 14).toFixed(1));
  };
  $('#heroArcR').style.strokeDashoffset = 1;
  heroArc();
  addEventListener('resize', () => requestAnimationFrame(heroArc));
  document.fonts?.ready?.then(heroArc);
  const heroDraw = () => {
    const rv = $('#heroArcR');
    if (M.reduced) { rv.style.strokeDashoffset = 0; return; }
    rv.animate(arcFrames, { duration: 1700, easing: 'linear', fill: 'forwards' }).finished.then(() => {
      rv.style.strokeDashoffset = 0;
      hcard.animate([{ transform: 'none' }, { transform: 'scale(1.03,.93)', offset: .28 }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    });
  };
  /* Der Fuß des Heros steht schon im Bild: nicht auf das Scrollen warten */
  M.ready(() => { $$('[data-fade]', hero).forEach(el => el.classList.add('in')); setTimeout(heroDraw, 450); });
  $('#hcardTh').innerHTML = shot(sig, 'weiss', 0) ? img(shot(sig, 'weiss', 0)) : flat(sig.type, C.weiss.h, 'front', '');
  $('#hcardPr').textContent = fmt(sig.price);
  /* Tiefe: das Shirt bleibt beim Scrollen etwas zurück. Die Bahn scrollt mit der Karte, auf der sie landet */
  const hShirt = $('.hero-shirt', heroArt);
  M.scene(hero, r => { const y = Math.max(0, -r.top); hShirt.style.transform = `translate3d(0,${(y * .18).toFixed(1)}px,0)`; });

  /* ---------- Kapitel-Slider ---------- */
  const CH = [
    ['Kapitel Eins', 'Der Anfang', 'Padel-Kleidung sah nach Tennisclub oder Fitnessstudio aus. LOB sollte nach keinem von beiden aussehen.', [['lob-tee', 'weiss'], ['court-hoodie', 'blau']]],
    ['Kapitel Zwei', 'Der Stoff', 'Recyceltes Polyamid für das Match, 420 Gramm Bio-Baumwolle für danach. Jeder Stoff muss beides können.', [['glass-short', 'schwarz'], ['club-crew', 'gelb']]],
    ['Kapitel Drei', 'Die Naht', 'Zugeschnitten und genäht in einer Familienmanufaktur in Porto. 300 Stück pro Farbe, dann ist Schluss.', [['bandeja-shirt', 'weiss'], ['smash-windbreaker', 'schwarz']]],
    ['Kapitel Vier', 'Der Test', 'Jeder Schnitt geht durch echte Matches. Was bei der Bandeja hochrutscht, kommt nicht in den Drop.', [['vibora-skort', 'weiss'], ['chiquita-tank', 'schwarz']]],
    ['Kapitel Fünf', 'Der Drop', 'Drop 01 heißt Court Club: zwölf Teile, sechs Farben und ein Logo, das steigt wie ein Lob.', [['netz-cap', 'blau'], ['racket-tote', 'grau']]]
  ];
  /* Render und Zeichnung nie im selben Bild: eine Folie zeigt nur Renders, wenn es für jedes Teil einen gibt */
  const hasCut = (p, c) => !!(p.cut && p.cut[0] && (!p.photoColor || p.photoColor === c));
  const renders = l => l.every(([id, c]) => hasCut(byId[id], c));
  const track = $('#chTrack');
  track.innerHTML = CH.map(([k, n, t, imgs], i) => {
    const pos = i % 2 ? ['tl', 'br'] : ['bl', 'tr'];
    return `<div class="ch-slide" role="group" aria-roledescription="Folie" aria-label="${i + 1} von ${CH.length}">
      ${imgs.map(([id, c], j) => `<div class="ch-img ${pos[j]}">${renders(imgs) ? art(byId[id], c) : flat(byId[id].type, C[c].h, 'front', '')}</div>`).join('')}
      <div class="ch-txt"><p class="t3" data-lines="manual">${esc(t)}</p></div>
      <div class="ch-meta"><span class="m14" data-lines="manual">${esc(k)}</span><h3 class="m14 mute" data-lines="manual">${esc(n)}</h3></div></div>`;
  }).join('');
  M.reveal(track);
  const slides = $$('.ch-slide', track), txt = s => $$('[data-lines]', s);
  let ci = 0, chOn = false;
  const goCh = (i, first) => {
    const n = slides.length; i = (i + n) % n;
    if (!first && i === ci) return;
    const prev = slides[ci];
    if (!first) { txt(prev).forEach(el => { el.classList.remove('in'); el.classList.add('out'); }); prev.classList.remove('on'); }
    ci = i;
    const s = slides[i];
    track.style.transform = `translate3d(${-i * 100}%,0,0)`;
    txt(s).forEach(el => { el.classList.add('snap'); el.classList.remove('out', 'in'); void el.offsetWidth; el.classList.remove('snap'); });
    requestAnimationFrame(() => requestAnimationFrame(() => { txt(s).forEach(el => el.classList.add('in')); s.classList.add('on'); }));
    $('#chProg').style.width = `${(i + 1) / n * 100}%`;
    slides.forEach((x, k) => { x.inert = k !== i; x.setAttribute('aria-hidden', k !== i); });
  };
  slides.forEach((x, k) => { x.inert = k !== 0; });
  $('#chProg').style.width = `${100 / slides.length}%`;
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting && !chOn) { chOn = true; goCh(0, true); o.disconnect(); } }), { rootMargin: '0px 0px -25% 0px' }).observe($('#ch'));
  const step = d => { if (!chOn) { chOn = true; goCh(0, true); } goCh(ci + d); };
  $('#chHit').addEventListener('click', () => step(1));
  $('#chNext').addEventListener('click', () => step(1));
  $('#chPrev').addEventListener('click', () => step(-1));
  const ch = $('#ch'), chCur = $('#chCur');
  /* Über dem Text zieht sich die Pille auf den Pfeil zusammen, damit sie keine Zeile verdeckt */
  ch.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = ch.getBoundingClientRect(), t = $('.ch-slide.on .ch-txt p', ch)?.getBoundingClientRect();
    const over = t && e.clientX > t.left - 24 && e.clientX < t.right + 8 && e.clientY > t.top - 24 && e.clientY < t.bottom + 8;
    chCur.style.transform = `translate3d(${(e.clientX - r.left).toFixed(0)}px,${(e.clientY - r.top).toFixed(0)}px,0)`;
    chCur.classList.add('on'); chCur.classList.toggle('min', !!over);
  });
  ch.addEventListener('pointerleave', () => chCur.classList.remove('on'));
  $('#story').addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  let sx = null;
  $('.ch-view').addEventListener('pointerdown', e => { sx = e.clientX; });
  addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });

  /* ---------- Auswahl: Hover tauscht das Bild ---------- */
  const SEL = [['court-hoodie', 'blau'], ['bandeja-shirt', 'weiss'], ['glass-short', 'schwarz'], ['club-crew', 'gelb'], ['smash-windbreaker', 'schwarz']];
  $('#selMedia').innerHTML = SEL.map(([id, c], k) => { const p = byId[id], f = shot(p, c, 0); return `<div class="ph${k ? '' : ' on'}" data-k="${k}">${f ? img(f) : flat(p.type, C[c].h, 'front', '')}</div>`; }).join('');
  const setSel = k => $$('#selMedia .ph').forEach(el => el.classList.toggle('on', el.dataset.k === k));
  for (const ev of ['pointerover', 'focusin']) $('#selList').addEventListener(ev, e => { const a = e.target.closest('a[data-k]'); if (a) setSel(a.dataset.k); });

  /* ---------- Kollektion ---------- */
  const cardMedia = (p, col) => {
    const tag = p.badge ? `<span class="tag">${esc(p.badge)}</span>` : '';
    /* Freigestellt auf Pfirsich: gleicher Rand wie die Zeichnungen, egal wie eng der Render gerahmt ist */
    if (p.cut && (!p.photoColor || p.photoColor === col)) return img(p.cut[0], `${p.name} in ${C[col].n}`, 'cut front') + (p.cut[1] ? img(p.cut[1], '', 'cut back') : '') + tag;
    const f = shot(p, col, 0), b = shot(p, col, 1);
    const front = f ? img(f, `${p.name} in ${C[col].n}`, 'front') : flat(p.type, C[col].h, 'front', `${p.name} in ${C[col].n}`).replace('class="flat"', 'class="flat front"');
    /* Ohne Rückenfoto bleibt das Foto stehen und zoomt beim Hover leicht, statt auf eine Zeichnung zu springen */
    const back = b ? img(b, '', 'back') : f ? '' : flat(p.type, C[col].h, 'back', '').replace('class="flat"', 'class="flat back"');
    return front + back + (p.badge ? `<span class="tag">${esc(p.badge)}</span>` : '');
  };
  const media = (p, color, view, txt) => {
    const i = VIEWS.findIndex(v => v.k === view), src = shot(p, color, i);
    const label = `${p.name} in ${C[color].n}, ${VIEWS[i].n}`;
    if (src) return img(src, label);
    return (view === 'body' ? flat(p.type, C[color].h, 'front', label).replace('class="flat"', 'class="flat body"') : flat(p.type, C[color].h, view, label)) + (txt ? note(txt) : '');
  };
  /* Galerie: erst alle Fotos in dieser Farbe, dann die Zeichnungen für Ansichten ohne Foto. "Am Körper" gibt es nur als Foto */
  const gallery = (p, c) => {
    const ph = [], dr = [];
    VIEWS.forEach((v, i) => { const src = shot(p, c, i), label = `${p.name} in ${C[c].n}, ${v.n}`; if (src) ph.push(img(src, label)); else if (v.k !== 'body') dr.push(flat(p.type, C[c].h, v.k, label)); });
    return [...ph, ...dr].map(x => `<div class="ph">${x}</div>`).join('');
  };
  const pick = p => {
    if (st.color) { const c = p.colors.find(k => G[st.color].includes(k)); if (c) return c; }
    return chosen[p.id] || p.colors[0];
  };
  const card = p => {
    const col = pick(p);
    return `<article class="card" data-id="${p.id}">
      <a class="ph" href="#p-${p.id}" tabindex="-1" aria-hidden="true">${cardMedia(p, col)}</a>
      <div class="card-t"><h3 class="t7"><a href="#p-${p.id}">${esc(p.name)}</a></h3><span class="m14 price">${fmt(p.price)}</span></div>
      <div class="sqs" role="group" aria-label="Farben von ${esc(p.name)}">${p.colors.map(k => `<button type="button" style="--c:${C[k].h}" data-c="${k}" aria-label="${esc(C[k].n)}" aria-pressed="${k === col}"></button>`).join('')}</div>
    </article>`;
  };
  $('#colorF').innerHTML = Object.keys(G).map(g => `<button type="button" data-g="${g}" style="--c:${C[G[g][0]].h}" aria-label="Farbe ${esc(C[G[g][0]].n)}" aria-pressed="false"></button>`).join('');
  const list = () => {
    let l = P.filter(p => (st.line === 'all' || p.line === st.line) && (!st.color || p.colors.some(c => G[st.color].includes(c))));
    if (st.sort === 'asc') l = [...l].sort((a, b) => a.price - b.price);
    if (st.sort === 'desc') l = [...l].sort((a, b) => b.price - a.price);
    return l;
  };
  const renderGrid = () => {
    const l = list(), n = (st.line !== 'all') + !!st.color + (st.sort !== 'rec');
    $('#grid').innerHTML = l.length ? l.map(card).join('') : `<div class="empty"><p>Keine Teile in dieser Kombination.</p><button type="button" class="btn" data-reset>Filter zurücksetzen</button></div>`;
    $('#count').textContent = `${l.length} ${l.length === 1 ? 'Teil' : 'Teile'}`;
    $('#fBtn').textContent = n ? `Filter (${n})` : 'Filter';
    $$('.chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === st.line));
    $$('#colorF button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === st.color));
    $('#grid').className = `grid v${st.view}`;
    $('#v2').setAttribute('aria-pressed', st.view === 2); $('#v4').setAttribute('aria-pressed', st.view === 4);
  };
  const setLine = l => { st.line = LINES[l] ? l : 'all'; renderGrid(); };
  const setFilter = open => { $('#fPanel').classList.toggle('open', open); $('#fBtn').setAttribute('aria-expanded', open); };
  $('#fBtn').addEventListener('click', () => setFilter(!$('#fPanel').classList.contains('open')));
  $('.chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setLine(b.dataset.f); });
  $('#colorF').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.color = st.color === b.dataset.g ? '' : b.dataset.g; renderGrid(); });
  $('#sort').addEventListener('change', e => { st.sort = e.target.value; renderGrid(); });
  $('#v2').addEventListener('click', () => { st.view = 2; renderGrid(); });
  $('#v4').addEventListener('click', () => { st.view = 4; renderGrid(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('.card .sqs button'); if (!b) return;
    const cardEl = b.closest('.card'), p = byId[cardEl.dataset.id];
    chosen[p.id] = b.dataset.c;
    cardEl.querySelector('.ph').innerHTML = cardMedia(p, b.dataset.c);
    $$('.sqs button', cardEl).forEach(x => x.setAttribute('aria-pressed', x === b));
  });

  /* ---------- Parallax-Flächen ---------- */
  court($('#plxCourt'), { ink: true, noBall: true, dims: false, arcs: [[[1.2, 1], [8, 13], [17.5, 0]], [[2, 1.1], [10, 16], [18.6, 0]], [[18.5, 1], [11, 14], [2.5, 0]], [[17.8, 1.1], [10, 12], [3.6, 0]], [[2.5, 1], [9.6, 9.5], [15, 0]]] });
  const ARCH = ['jersey', 'hoodie', 'shorts', 'crew', 'cap', 'jacket', 'tee', 'skirt', 'pant', 'tank', 'bag', 'socks', 'polo', 'hoodie', 'jersey', 'tee', 'crew', 'shorts'];
  const ARC_C = ['#3a3a3c', '#c9c9c5', '#f6f6f3', '#1b3fa6', '#8e8e8a'];
  $('#arch').innerHTML = ARCH.map((t, i) => flat(t, ARC_C[i % ARC_C.length], i % 3 ? 'front' : 'back', '')).join('');
  $$('.plx').forEach(sec => {
    const l = $('.plx-l', sec), cv = $('#plxCourt', sec);
    M.scene(sec, (r, vh) => {
      const p = clamp((vh - r.top) / (vh + r.height));
      l.style.transform = `translate3d(0,${((-.1 + .3 * p) * r.height).toFixed(1)}px,0)`;
      if (cv) cv.style.setProperty('--draw', (M.reduced ? 1 : clamp((vh - r.top) / (vh * .9))).toFixed(3));
    });
  });

  /* ---------- Signature-Shirt mit Hotspots ---------- */
  /* Ansicht, x/y auf der Zeichnung, Titel, Text, x/y auf dem Foto, Seite der Beschriftung am Foto (l/r) */
  const PINS = [
    ['front', 33, 22, 'Raglan ohne Schulternaht', 'Die Naht läuft vom Kragen schräg unter den Arm. Nichts zieht auf der Schulter, wenn du zur Bandeja ausholst.', 63, 36, 'l'],
    ['front', 50, 62, 'Laser-Lochung', 'Lasergeschnittene Löcher auf der Brust lassen Wärme raus, bevor sie sich staut. Ohne Naht, ohne Kante.', 57, 51, 'r'],
    ['front', 70, 82, '98 Gramm', 'Leichter als zwei Padelbälle. Du merkst das Shirt erst, wenn du es ausziehst.', 44, 63, 'l'],
    ['back', 50, 20, 'Wabenmesh im Rücken', 'Offene Mesh-Passe über den Schulterblättern und an beiden Seiten, genau dort, wo beim Padel am meisten Hitze entsteht.', 31, 26, 'l'],
    ['back', 50, 67, 'Reflektierender Lob', 'Bogen und Ball auf dem Rücken sind mit Reflexfarbe gedruckt und blitzen unter Flutlicht auf.', 33, 62, 'l'],
    ['back', 34, 89, 'Längerer Rücken', 'Hinten vier Zentimeter länger. Beim Smash bleibt das Shirt in der Hose.', 48, 80, 'r']
  ];
  const cut = sig.cut || [], cutOn = cut.length === 2;
  $('#sigArt').classList.toggle('photo', cutOn);
  $('#sigArt').innerHTML = ['front', 'back'].map((v, j) => { const alt = `Bandeja Shirt, ${v === 'front' ? 'Vorderseite' : 'Rückseite'}`; return `<figure class="sig-fig">${cutOn ? img(cut[j], alt, 'cut') : flat(sig.type, C.weiss.h, v, alt)}<figcaption class="m12">${v === 'front' ? 'Vorne' : 'Hinten'}</figcaption>
    ${PINS.map((p, i) => p[0] !== v ? '' : `<div class="pin${cutOn && p[7] ? ' ' + p[7] : ''}" style="--x:${cutOn && p[5] != null ? p[5] : p[1]}%;--y:${cutOn && p[6] != null ? p[6] : p[2]}%;--i:${i}"><button type="button" aria-expanded="false" aria-controls="pop${i}"><span class="pl">${esc(p[3])}</span><span class="plus">${ICON.plus}</span></button><div class="pop" id="pop${i}" hidden><b class="m12">${esc(p[3])}</b><p>${esc(p[4])}</p></div></div>`).join('')}</figure>`; }).join('');
  $('#sigBuy').textContent = `Shirt ansehen, ${fmt(sig.price)}`;
  const closePins = except => $$('.pin.open').forEach(pn => { if (pn === except) return; pn.classList.remove('open'); $('button', pn).setAttribute('aria-expanded', 'false'); $('.pop', pn).hidden = true; });
  $('#sigArt').addEventListener('click', e => {
    const b = e.target.closest('.pin>button'); if (!b) return;
    const pn = b.parentElement, open = !pn.classList.contains('open');
    closePins(pn);
    pn.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
    const pop = $('.pop', pn); pop.hidden = !open;
    if (open) { pop.style.setProperty('--dx', '0px'); const r = pop.getBoundingClientRect(), m = 12; let dx = 0; if (r.left < m) dx = m - r.left; if (r.right > innerWidth - m) dx = innerWidth - m - r.right; pop.style.setProperty('--dx', dx.toFixed(0) + 'px'); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.pin')) closePins(); });
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.disconnect(); } }), { rootMargin: '0px 0px -20% 0px' }).observe($('#sig'));

  /* ---------- Ziehen mit Cursor-Pille (Lookbook, Galerie, Empfehlungen) ---------- */
  const dcur = $('#dcur'), fine = matchMedia('(pointer: fine)').matches;
  let dragEl = null, dsx = 0, dsl = 0;
  const dragger = el => {
    if (!el || el.dataset.drag) return; el.dataset.drag = 1;
    if (fine) el.classList.add('hascur');
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; dragEl = el; dsx = e.clientX; dsl = el.scrollLeft; el.classList.add('down'); });
    el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; dcur.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; dcur.classList.add('on'); });
    el.addEventListener('pointerleave', () => { if (dragEl !== el) dcur.classList.remove('on'); });
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); el.scrollBy({ left: k * el.clientWidth * .6, behavior: M.reduced ? 'auto' : 'smooth' }); });
  };
  addEventListener('pointermove', e => { if (!dragEl) return; const dx = e.clientX - dsx; if (Math.abs(dx) > 4) dragEl.classList.add('moved'); dragEl.scrollLeft = dsl - dx; dcur.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; });
  addEventListener('pointerup', e => {
    if (!dragEl) return; const el = dragEl; dragEl = null; el.classList.remove('down');
    setTimeout(() => el.classList.remove('moved'), 0);
    const r = el.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom) dcur.classList.remove('on');
  });

  /* ---------- Lookbook ---------- */
  const LOOKCOL = [['blau', 'schwarz'], ['weiss', 'schwarz'], ['weiss', 'schwarz'], ['gelb', 'blau'], ['schwarz', 'grau'], ['weiss', 'weiss']];
  $('#looks').innerHTML = LOOKS.map((l, i) => {
    const [a, b] = l.ids.map(id => byId[id]), cols = LOOKCOL[i] || [a.colors[0], b.colors[0]];
    const inner = l.src ? `<img src="${esc(l.src)}" alt="Look ${i + 1}: ${esc(a.name)} und ${esc(b.name)}" loading="lazy">`
      : art(a, cols[0], a.name) + art(b, cols[1], b.name);
    return `<figure class="lk"><div class="ph">${inner}<span class="tag">Look ${String(i + 1).padStart(2, '0')}</span></div><figcaption class="m14"><span><a href="#p-${a.id}">${esc(a.name)}</a>, <a href="#p-${b.id}">${esc(b.name)}</a></span><span class="mute">${fmt(a.price + b.price)}</span></figcaption></figure>`;
  }).join('');
  dragger($('#looks'));

  /* ---------- Als Nächstes, Fuß ---------- */
  $('#nxImg0').innerHTML = art(sig, 'weiss', '', 'back');
  $('#nxImg1').innerHTML = art(byId['club-crew'], 'gelb');
  const ff = $('#ftFloat'); ff.innerHTML = art(byId['netz-cap'], 'blau'); ff.dataset.fade = '';
  $('#toTop').addEventListener('click', () => { if (onPDP()) location.hash = 'top'; else M.to(0, { offset: 0 }); });

  /* ---------- Produktseite ---------- */
  const SIZE_T = `<p>Körpermaße in Zentimetern. Liegst du zwischen zwei Größen, nimm bei Club-Teilen die kleinere, bei Court-Teilen die größere.</p>
    <div class="scroll"><table class="tbl"><thead><tr><th>Größe</th><th>Brust</th><th>Taille</th><th>Hüfte</th></tr></thead><tbody>
    ${[['XS', '82–86', '66–70', '88–92'], ['S', '86–92', '70–76', '92–96'], ['M', '92–98', '76–82', '96–102'], ['L', '98–104', '82–88', '102–108'], ['XL', '104–110', '88–94', '108–114'], ['XXL', '110–116', '94–100', '114–120']].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <h3 class="m14">Socken</h3><p>35–38, 39–42 und 43–46 entsprechen der EU-Schuhgröße.</p>`;
  const related = p => P.filter(x => x.id !== p.id).sort((a, b) => (b.line === p.line) - (a.line === p.line) || a.price - b.price).slice(0, 6);
  const renderPDP = p => {
    if (cur.id !== p.id) cur = { id: p.id, color: chosen[p.id] || p.colors[0], size: p.sizes.length === 1 ? p.sizes[0] : '' };
    const c = cur.color, one = p.sizes.length === 1;
    $('#pdp').innerHTML = `
    <nav class="crumbs m12" aria-label="Brotkrumen"><a href="#kollektion" data-line="all">Kollektion</a><span aria-hidden="true">/</span><a href="#kollektion" data-line="${p.line}">${LINES[p.line]}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <div class="drag pg" id="pg" tabindex="0" aria-label="Bilder, ziehen oder mit Pfeiltasten blättern" data-lenis-prevent-horizontal>${gallery(p, c)}</div>
    <div class="pi">
      <div class="pi-h">
        ${p.badge ? `<span class="m12 sq">${esc(p.badge)}</span>` : ''}
        <h1 class="t7" tabindex="-1">${esc(p.name)}</h1>
        <p class="m14">${fmt(p.price)} <span class="mute">inkl. MwSt., zzgl. Versand</span></p>
        <p class="d">${esc(p.desc)}</p>
        <div class="buy" id="buy">
          <div class="buy-n"><b class="t7">${esc(p.name)}</b><span class="m14">${fmt(p.price)}</span></div>
          <div class="buy-o"><span class="lab m12 mute">Farbe: ${esc(C[c].n)}</span><div class="csq" role="group" aria-label="Farbe">${p.colors.map(k => `<button type="button" data-pc="${k}" style="--c:${C[k].h}" aria-label="${esc(C[k].n)}" aria-pressed="${k === c}"></button>`).join('')}</div></div>
          <div class="buy-o"><span class="lab m12 mute" aria-live="polite">Größe${cur.size ? ': ' + esc(cur.size) : ''}</span><div class="buy-o sizes" role="group" aria-label="Größe">${p.sizes.map(s => { const out = p.out.includes(s); return `<button type="button" class="sz size" data-s="${esc(s)}" aria-pressed="${s === cur.size}" ${out ? `disabled aria-label="${esc(s)}, ausverkauft"` : ''}>${esc(s)}</button>`; }).join('')}</div>${one ? '' : '<button type="button" class="linkbtn m12" data-guide>Größentabelle</button>'}</div>
          <button type="button" class="btn solid" id="add"><span>${addLabel(p)}</span></button>
          <p class="stock m12" id="stock" aria-live="polite"></p>
        </div>
      </div>
      <div class="acc m14">
        <details open><summary>Beschreibung und Details</summary><div class="a-in"><p>${esc(p.fit)}</p><p>Genäht in Porto, Portugal. ${p.line !== 'acc' ? 'Unisex geschnitten.' : ''}</p></div></details>
        <details><summary>Material und Pflege</summary><div class="a-in"><p>${esc(p.mat)}</p><p>${esc(p.care)}</p></div></details>
        <details><summary>Versand und Rückgabe</summary><div class="a-in"><p>Deutschland 1–3 Werktage, 4,90 €, ab 120 € kostenlos. Österreich und EU 3–6 Werktage, 9,90 €.</p><p>Rückgabe innerhalb von 30 Tagen mit beiliegendem Etikett.</p></div></details>
        ${one ? '' : `<details><summary>Größentabelle</summary><div class="a-in">${SIZE_T}</div></details>`}
      </div>
    </div>
    <div class="mbar" id="mbar" inert><span class="mb-n"><b class="t7">${esc(p.name)}</b><span class="m14">${fmt(p.price)}</span></span><button type="button" class="btn solid" id="mbarAdd"><span>In die Bag</span></button></div>
    <section class="rel" aria-labelledby="relT"><h2 class="t3" id="relT" data-lines>Dazu passt</h2><div class="drag" id="relS" tabindex="0" aria-label="Weitere Teile, ziehen oder mit Pfeiltasten blättern" data-lenis-prevent-horizontal>${related(p).map(card).join('')}</div></section>`;
    stock(p);
    dragger($('#pg')); dragger($('#relS'));
    M.reveal($('#pdp'));
    mbarWatch();
  };
  /* Handy und Tablet: liegt der Kaufen-Knopf außer Sicht, läuft eine schmale Kaufleiste unten mit.
     Vor Newsletter und Footer tritt sie zurück, damit sie kein Feld verdeckt. */
  const mbarSeen = new Map();
  const mbarIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
    es.forEach(e => mbarSeen.set(e.target, e.isIntersecting));
    const bar = $('#mbar'); if (!bar) return;
    const on = ![...mbarSeen.values()].some(Boolean);
    bar.classList.toggle('on', on); bar.inert = !on;
  }) : null;
  const mbarWatch = () => {
    if (!mbarIO) return;
    mbarIO.disconnect(); mbarSeen.clear();
    [$('#add'), $('.nl form'), $('.ft')].forEach(el => { if (el) { mbarSeen.set(el, true); mbarIO.observe(el); } });
  };
  const addLabel = p => cur.size ? `In die Bag, ${fmt(p.price)}` : 'In die Bag';
  const stock = p => {
    const el = $('#stock'); if (!el) return;
    const n = p.low[cur.size];
    el.className = 'stock m12' + (n ? ' low' : '');
    el.textContent = !cur.size ? '' : n ? `Nur noch ${n} in ${cur.size}.` : 'Auf Lager, Versand in 1–3 Werktagen.';
  };
  const tryAdd = fromBar => {
    const p = byId[cur.id]; if (!p) return;
    if (!cur.size) {
      if (fromBar) $('#add').focus({ preventScroll: true });
      /* Der Hinweis steht dort, wo die Antwort liegt: im Label direkt vor den Größen */
      const s = $('.sizes'), lab = s.previousElementSibling;
      lab.textContent = 'Bitte wähle eine Größe'; lab.classList.add('warn'); s.classList.add('warn');
      if (innerWidth < 1024) M.to(s, { offset: -200 });
      setTimeout(() => s.classList.remove('warn'), 1600); return;
    }
    if ($((fromBar ? '#mbarAdd' : '#add')).dataset.added) { openBag(); return; }
    addToBag(p.id, cur.color, cur.size, $('#pg .ph'), fromBar ? $('#mbarAdd') : $('#add'));
  };
  $('#pdp').addEventListener('click', e => {
    const p = byId[cur.id]; if (!p) return;
    const sw = e.target.closest('[data-pc]'), sz = e.target.closest('.size');
    if (sw) { cur.color = chosen[p.id] = sw.dataset.pc; const y = scrollY; renderPDP(p); M.to(y, { immediate: true }); $(`[data-pc="${sw.dataset.pc}"]`)?.focus({ preventScroll: true }); }
    else if (sz && !sz.disabled) { cur.size = sz.dataset.s; const y = scrollY; renderPDP(p); M.to(y, { immediate: true }); $(`.size[data-s="${CSS.escape(cur.size)}"]`)?.focus({ preventScroll: true }); }
    else if (e.target.closest('#add, #mbarAdd')) tryAdd(!!e.target.closest('#mbarAdd'));
  });

  /* ---------- Bag ---------- */
  const totals = () => { const sub = bag.reduce((s, i) => s + byId[i.id].price * i.qty, 0); const ship = !sub || sub >= FREE ? 0 : SHIP; return { sub, ship, tot: sub + ship }; };
  const renderBag = () => {
    const n = bag.reduce((s, i) => s + i.qty, 0), { sub, ship, tot } = totals();
    roll($('#bagCount'), n);
    $('#bagBtn').setAttribute('aria-label', `Bag öffnen, ${n} Artikel`);
    $('#bagT').textContent = `Bag [${n}]`;
    $('#ship').innerHTML = `<span>${sub >= FREE ? 'Dein Versand ist kostenlos.' : `Noch <span class="nw">${fmt(FREE - sub)}</span> bis zum kostenlosen Versand.`}</span><div class="meter" aria-hidden="true"><i style="width:${Math.min(100, sub / FREE * 100).toFixed(1)}%"></i></div>`;
    $('#items').innerHTML = bag.length ? bag.map((i, k) => {
      const p = byId[i.id];
      return `<div class="it"><a class="ph" href="#p-${p.id}" aria-hidden="true" tabindex="-1">${shot(p, i.color, 0) ? img(shot(p, i.color, 0)) : flat(p.type, C[i.color].h, 'front', '')}</a>
        <div><h3 class="t7"><a href="#p-${p.id}">${esc(p.name)}</a></h3><p class="m12 mute">${esc(C[i.color].n)}, ${esc(i.size)}</p>
        <div class="qty"><button type="button" data-q="${k}" data-d="-1" aria-label="Eins weniger">−</button><span aria-label="Menge">${i.qty}</span><button type="button" data-q="${k}" data-d="1" aria-label="Eins mehr">+</button></div>
        <button type="button" class="linkbtn rm m12" data-rm="${k}">Entfernen</button></div>
        <span class="m14">${fmt(p.price * i.qty)}</span></div>`;
    }).join('') : `<div class="dempty"><p class="t4">Deine Bag ist leer.</p><a class="btn solid" href="#kollektion" data-line="all">Zur Kollektion</a></div>`;
    $('#df').innerHTML = bag.length ? `<div class="sum m14"><span>Zwischensumme</span><span>${fmt(sub)}</span></div><div class="sum m14"><span>Versand</span><span>${ship ? fmt(ship) : 'kostenlos'}</span></div><div class="sum tot m14"><span>Gesamt</span><span>${fmt(tot)}</span></div><button type="button" class="btn solid full" id="checkout">Zur Kasse</button><div class="pay" aria-label="Zahlarten"><span>PayPal</span><span>Klarna</span><span>Apple Pay</span><span>Karte</span></div><p class="proto" id="proto" hidden>Prototyp: Hier startet später der Checkout, zum Beispiel über Shopify. Deine Bag bleibt in diesem Browser gespeichert.</p>` : '';
  };
  /* Signature-Moment: Das Teil fliegt als Lob zum Bag-Knopf. Quadratische Kurve mit gleichmäßigem t = echte Wurfparabel
     (Disney: Arcs, Timing), unterwegs wird es kleiner, dann zählt die Bag hoch und der Knopf federt nach (Follow-through). */
  const flyToBag = (from, p, color, done, via = $('#add')) => {
    const btn = $('#bagBtn'), tgt = $('#bagCount');
    if (M.reduced || !from || !tgt.getClientRects().length) { done(); return; }
    /* Start am Foto, wenn es im Bild ist; sonst (auf dem Handy oft weggescrollt) am Knopf, auf den getippt wurde */
    let a = from.getBoundingClientRect(); const b = tgt.getBoundingClientRect();
    const vt = Math.max(a.top, 0), vb = Math.min(a.bottom, innerHeight);
    if (vb - vt < 120) { const r = via.getBoundingClientRect(), s = Math.min(160, innerWidth * .36); a = { left: r.left + r.width / 2 - s / 2, width: s, vy: r.top + r.height / 2 }; }
    const c = p.cut && p.cut[0] && (!p.photoColor || p.photoColor === color) ? p.cut[0] : '';
    const w = Math.min(a.width * .8, 220), h = w * 4 / 3;
    const g = document.createElement('div');
    g.className = 'fly'; g.setAttribute('aria-hidden', 'true'); g.style.width = w + 'px'; g.style.height = h + 'px';
    g.innerHTML = c ? `<img src="${esc(c)}" alt="">` : flat(p.type, C[color].h, 'front', '');
    document.body.append(g);
    const x0 = a.left + a.width / 2, y0 = a.vy ?? (Math.max(a.top, 0) + Math.min(a.bottom, innerHeight)) / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    /* Die Bag sitzt oben am Rand: der Scheitel liegt knapp über ihr (A), damit das Teil im Bild bleibt und zum Schluss
       hineinfällt. Kontrollpunkt so gewählt, dass die Kurve genau A erreicht: cy = A - sqrt((A - y0)(A - y1)). */
    const lo = Math.min(y0, y1), A = Math.min(Math.max(14, lo - 18), lo - 1), cx = (x0 + x1) / 2, cy = A - Math.sqrt(Math.max(0, (A - y0) * (A - y1)));
    const end = 30 / w, N = 30, k = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      const sc = 1 + (end - 1) * t;
      k.push({ transform: `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${(-10 * t).toFixed(1)}deg)`, opacity: t > .92 ? (1 - t) / .08 : 1 });
    }
    g.animate(k, { duration: 640, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).onfinish = () => {
      g.remove(); done();
      btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    };
  };
  /* Zahl in der Bag rollt: alte Ziffer steigt weg, neue kommt von unten, beide kurz unscharf */
  const roll = (el, n) => {
    const old = el.dataset.n; el.dataset.n = n;
    if (old === undefined || +old === n || M.reduced) { el.textContent = n; return; }
    const dir = n > +old ? 1 : -1, o = { duration: 340, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'both' };
    el.innerHTML = `<span>${old}</span><span>${n}</span>`;
    el.firstChild.animate([{ transform: 'none', filter: 'blur(0)', opacity: 1 }, { transform: `translateY(${-.6 * dir}em)`, filter: 'blur(3px)', opacity: 0 }], o);
    el.lastChild.animate([{ transform: `translateY(${.6 * dir}em)`, filter: 'blur(3px)', opacity: 0 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }], o).onfinish = () => { if (+el.dataset.n === n) el.textContent = n; };
  };
  const addToBag = (id, color, size, from, via) => {
    const f = bag.find(i => i.id === id && i.color === color && i.size === size);
    if (f) f.qty = Math.min(9, f.qty + 1); else bag.push({ id, color, size, qty: 1 });
    save();
    flyToBag(from, byId[id], color, () => { renderBag(); added(); }, via);
  };
  /* Bestätigung im Knopf statt einer Bag, die von selbst aufgeht: der Ball ist gelandet, die Zahl rollt,
     der Knopf sagt es und führt hin. Nach ein paar Sekunden kann er wieder hinzufügen. */
  let addT = 0;
  const swapText = (b, t) => {
    const sp = b.firstElementChild; if (!sp) return;
    if (M.reduced) { sp.textContent = t; return; }
    sp.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-.5em)', opacity: 0 }], { duration: 140, easing: 'cubic-bezier(.4,0,1,1)' }).onfinish = () => {
      sp.textContent = t; sp.animate([{ transform: 'translateY(.5em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
    };
  };
  const added = () => {
    const bs = $$('#add, #mbarAdd'), p = byId[cur.id]; if (!bs.length || !p) return;
    /* Die Leiste zeigt den Preis schon: ihr Knopf bleibt kurz, damit der Name stehen bleibt */
    const bar = b => b.id === 'mbarAdd';
    bs.forEach(b => { b.dataset.added = '1'; b.setAttribute('aria-label', 'In der Bag. Bag ansehen'); swapText(b, bar(b) ? 'Bag ansehen' : 'In der Bag · Ansehen'); });
    clearTimeout(addT);
    addT = setTimeout(() => bs.forEach(b => { if (!b.isConnected || !b.dataset.added) return; delete b.dataset.added; b.removeAttribute('aria-label'); swapText(b, bar(b) ? 'In die Bag' : addLabel(p)); }), 4500);
  };
  let lastFocus = null, bagOpen = false;
  const openBag = () => { if (bagOpen) return; bagOpen = true; closeHeader(); lastFocus = document.activeElement; $('#bag').classList.add('open'); $('#bag').inert = false; $('#scrim').classList.add('on'); M.lock(true); $('#bagClose').focus(); };
  const closeBag = () => { if (!bagOpen) return; bagOpen = false; $('#bag').classList.remove('open'); $('#bag').inert = true; $('#scrim').classList.remove('on'); M.lock(false); lastFocus?.focus?.({ preventScroll: true }); };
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
  const popular = ['bandeja-shirt', 'court-hoodie', 'glass-short', 'club-crew'];
  const renderSearch = () => {
    const raw = $('#q').value.trim(), q = raw.toLowerCase(), toks = q.split(/\s+/).filter(Boolean);
    /* Jedes Wort muss passen („hoodie blau“). Nennt die Suche eine Farbe, zeigt der Treffer genau diese Farbe */
    const tone = (p, c) => [c, C[c].n, ...Object.keys(G).filter(g => G[g].includes(c))].join(' ').toLowerCase();
    const hay = p => [p.name, TYPES[p.type], LINES[p.line], ...p.colors.map(c => tone(p, c))].join(' ').toLowerCase();
    const hits = q ? P.filter(p => toks.every(t => hay(p).includes(t))) : popular.map(id => byId[id]);
    const colOf = p => (q && p.colors.find(c => toks.some(t => t.length > 2 && tone(p, c).includes(t)))) || pick(p);
    $('#shint').textContent = q ? (hits.length ? `${hits.length} Treffer` : `Nichts gefunden für „${raw}“. Versuch es mit Hoodie, Shirt oder Court-Blau.`) : 'Beliebt in Drop 01';
    $('#sres').innerHTML = hits.slice(0, 8).map(p => { const c = colOf(p); return `<a href="#p-${p.id}" data-col="${c}"><span class="ph">${media(p, c, 'front', '')}</span><span class="t7">${esc(p.name)}</span><span class="m14 mute">${fmt(p.price)}</span></a>`; }).join('');
  };
  /* Der Treffer öffnet die Produktseite in der Farbe, die er zeigt */
  $('#sres').addEventListener('click', e => { const a = e.target.closest('a[data-col]'); if (a) chosen[a.getAttribute('href').slice(3)] = a.dataset.col; }, true);
  $$('#menu li').forEach((li, i) => li.style.setProperty('--i', i));
  const panels = { menu: false, search: false };
  const setPanel = (name, open) => {
    if (panels[name] === open) return;
    panels[name] = open;
    const el = $('#' + name), btn = $(name === 'menu' ? '#menuBtn' : '#searchBtn');
    btn.setAttribute('aria-expanded', open);
    /* Fokus erst setzen, wenn das Panel sichtbar ist: an einem visibility:hidden-Element prallt focus() ab */
    if (open) { el.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('open'); if (panels[name]) $(name === 'menu' ? '#menuClose' : '#q').focus({ preventScroll: true }); })); M.lock(true); }
    else { el.classList.remove('open'); el.hidden = true; M.lock(false); if (el.contains(document.activeElement) || document.activeElement === document.body) btn.focus({ preventScroll: true }); }
  };
  const closeHeader = () => { setPanel('menu', false); setPanel('search', false); };
  $('#menuBtn').addEventListener('click', () => { setPanel('search', false); setPanel('menu', !panels.menu); });
  $('#menuClose').addEventListener('click', () => setPanel('menu', false));
  $('#searchBtn').addEventListener('click', () => { setPanel('menu', false); renderSearch(); setPanel('search', !panels.search); });
  $('#searchClose').addEventListener('click', () => setPanel('search', false));
  $('#q').addEventListener('input', renderSearch);

  /* ---------- Dialoge ---------- */
  const INFO = {
    versand: ['Versand und Rückgabe', `<h3 class="m14">Versand</h3><ul><li>Deutschland: 1–3 Werktage, 4,90 €, ab 120 € kostenlos</li><li>Österreich und EU: 3–6 Werktage, 9,90 €</li><li>Schweiz: 4–7 Werktage, 14,90 €, zzgl. Zoll</li></ul><h3 class="m14">Rückgabe</h3><p>30 Tage ab Lieferung. Ein Rücksendeetikett liegt jedem Paket in Deutschland bei. Getragene Socken sind aus hygienischen Gründen ausgenommen.</p>`],
    kontakt: ['Kontakt', `<p>Schreib uns an <b>hallo@lob.example</b>. Wir antworten an Werktagen innerhalb von 24 Stunden.</p><p class="m12 mute" style="margin-top:12px">Beispieladresse für den Prototyp</p>`],
    recht: ['Rechtliches', `<p>Diese Seiten müssen vor dem Launch mit euren echten Angaben gefüllt werden, am besten mit anwaltlicher Prüfung oder einem Rechtstexte-Dienst:</p><ul><li>Impressum nach § 5 DDG: Name, Anschrift, E-Mail, Telefon, Handelsregister, USt-IdNr.</li><li>Datenschutzerklärung nach DSGVO, inklusive Newsletter-Tool und Zahlungsanbietern</li><li>AGB und Widerrufsbelehrung mit Muster-Widerrufsformular (gesetzlich 14 Tage, freiwillig 30 Tage Rückgabe)</li><li>Angaben zu Versandkosten und Lieferzeiten</li><li>Cookie-Einwilligung, sobald Tracking oder Marketing-Pixel genutzt werden</li></ul>`]
  };
  let mFocus = null, mOpen = false;
  const openModal = (title, html) => { closeHeader(); mFocus = document.activeElement; $('#mT').textContent = title; $('#mBody').innerHTML = html; $('#modal').hidden = false; if (!mOpen) M.lock(true); mOpen = true; $('#mClose').focus(); };
  const closeModal = () => { if (!mOpen) return; mOpen = false; $('#modal').hidden = true; M.lock(false); mFocus?.focus?.({ preventScroll: true }); };
  $('#mClose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

  /* ---------- Newsletter ---------- */
  $('#nl').addEventListener('submit', e => {
    e.preventDefault();
    const mail = $('#nlMail').value.trim(), m = $('#nlMsg');
    /* Beide Felder auf einmal prüfen: wer abschickt, sieht alles, was fehlt, in einer Meldung */
    const badMail = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail), badOk = !$('#nlOk').checked;
    M.invalid($('#nlMail'), badMail); M.invalid($('#nlOk'), badOk);
    if (badMail || badOk) {
      m.textContent = badMail && badOk ? 'Bitte gib eine gültige E-Mail-Adresse ein und bestätige die Einwilligung.' : badMail ? 'Bitte gib eine gültige E-Mail-Adresse ein.' : 'Bitte bestätige die Einwilligung.';
      (badMail ? $('#nlMail') : $('#nlOk')).focus(); return;
    }
    m.textContent = 'Danke. Im Live-Shop kommt jetzt eine Bestätigungsmail. Prototyp: Die Adresse wird noch nicht gespeichert.';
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
    if (!href) return;
    if (/\.html$/.test(href) && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); closeHeader(); closeBag(); M.cover(href); return; }
    if (!href.startsWith('#')) return;
    closeHeader(); closeBag();
    const id = href.slice(1), t = document.getElementById(id);
    if (!onPDP() && t && !id.startsWith('p-')) { e.preventDefault(); M.to(id === 'top' ? 0 : t, { offset: 0 }); return; }
    if (href === location.hash) { e.preventDefault(); show(id); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePins(); closeModal(); closeBag(); closeHeader(); } });

  const show = h => {
    const p = h.startsWith('p-') && byId[h.slice(2)];
    $('#home').hidden = !!p; $('#pdp').hidden = !p;
    M.lenis?.resize?.();
    if (p) { renderPDP(p); document.title = `${p.name} | LOB`; M.to(0, { immediate: true, offset: 0 }); }
    else {
      document.title = 'LOB Padel Shop';
      const t = h && h !== 'top' && document.getElementById(h);
      requestAnimationFrame(() => { if (t) M.to(t, { immediate: true, offset: 0 }); else if (h === 'top') M.to(0, { immediate: true, offset: 0 }); M.request(); });
    }
    requestAnimationFrame(() => { onHead(); M.tone(); });
  };
  /* Beim Wechsel auf eine Produktseite verschwindet der angeklickte Link: Fokus auf den Produktnamen, damit Tastatur und Screenreader nicht im Leeren landen */
  addEventListener('hashchange', () => { closeBag(); closeModal(); closeHeader(); show(location.hash.slice(1)); if (onPDP()) $('#pdp h1')?.focus({ preventScroll: true }); });

  renderGrid();
  renderBag();
  show(location.hash.slice(1));
  /* Von der Drop-Seite: index.html#info-recht öffnet direkt Impressum und Datenschutz */
  const ih = location.hash.match(/^#info-(\w+)$/);
  if (ih && INFO[ih[1]]) { history.replaceState(null, '', location.pathname + location.search); openModal(...INFO[ih[1]]); }
  onHead();
  M.reveal();
}
