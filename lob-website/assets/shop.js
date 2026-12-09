/* LOB Shop-Prototyp: Kollektion, Filter, Produktseite (#p-…), Bag, Suche, Dialoge */
{
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { esc, flat, fmt, wordmark, court, defs } = LOB;
  const P = LOB_PRODUCTS, C = LOB_COLORS, G = LOB_GROUPS, LOOKS = LOB_LOOKS;
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  const LINES = { court: 'Court', club: 'Club', acc: 'Accessoires' };
  const TYPES = { hoodie: 'Hoodie Kapuzenpullover', tee: 'T-Shirt Tee', crew: 'Sweatshirt Pullover Crewneck', jacket: 'Jacke Windbreaker', polo: 'Polo Shirt', tank: 'Top Tank', shorts: 'Shorts kurze Hose', skirt: 'Rock Skort', pant: 'Hose Jogger Track', cap: 'Kappe Mütze Cap', socks: 'Socken', bag: 'Tasche Bag Tote' };
  const FREE = 120, SHIP = 4.9, KEY = 'lob-bag-v1';
  const VIEWS = [
    { k: 'front', n: 'Vorderseite', note: 'Vorderseite, Studio, grauer Hintergrund' },
    { k: 'back', n: 'Rückseite', note: 'Rückseite, Studio' },
    { k: 'detail', n: 'Detail', note: 'Detail, Nahaufnahme von Stoff und Naht' },
    { k: 'body', n: 'Am Körper', note: 'am Körper auf dem Court, Tageslicht' }
  ];
  const ICON = {
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>'
  };

  defs();
  $$('[data-wm]').forEach(el => { el.innerHTML = wordmark('LOB'); });

  /* ---------- Zustand ---------- */
  const st = { line: 'all', color: '', sort: 'rec' };
  const chosen = {};
  let cur = { id: '', color: '', size: '' };
  const load = () => { try { const b = JSON.parse(localStorage.getItem(KEY)) || []; return b.filter(i => byId[i.id] && C[i.color] && i.qty > 0); } catch { return []; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch { /* Speicher nicht verfügbar */ } };
  let bag = load();

  /* ---------- Bausteine ---------- */
  const courtPlan = () => `<svg viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width=".6" opacity=".75"><rect x="20" y="-8" width="60" height="140"/><path d="M20 62.5H80" stroke-width="1.4"/><path d="M20 20.8H80M20 104.2H80M50 20.8V104.2"/></g></svg>`;
  const media = (p, color, view, note, tag) => {
    const i = VIEWS.findIndex(v => v.k === view), src = p.photos && p.photos[i];
    const label = `${p.name} in ${C[color].n}, ${VIEWS[i].n}`;
    let inner;
    if (src) inner = `<img src="${esc(src)}" alt="${esc(label)}" loading="lazy">`;
    else if (view === 'body') inner = courtPlan();
    else inner = flat(p.type, C[color].h, view, label);
    return inner + (note && !src ? `<span class="note">${ICON.cam}<span>${esc(note)}</span></span>` : '') + (tag ? `<span class="tag">${esc(tag)}</span>` : '');
  };
  const pick = p => {
    if (st.color) { const c = p.colors.find(k => G[st.color].includes(k)); if (c) return c; }
    return chosen[p.id] || p.colors[0];
  };
  const swatches = (p, col, cls) => p.colors.map(k => `<button type="button" class="sw ${cls}" style="--c:${C[k].h}" data-c="${k}" aria-label="${esc(C[k].n)}" aria-pressed="${k === col}"><i></i></button>`).join('');
  const card = p => {
    const col = pick(p);
    return `<article class="card" data-id="${p.id}">
      <a class="ph" href="#p-${p.id}" tabindex="-1" aria-hidden="true">${media(p, col, 'front', '', p.badge)}</a>
      <div class="row"><h3><a href="#p-${p.id}">${esc(p.name)}</a></h3><span class="price">${fmt(p.price)}</span></div>
      <div class="row sub"><span class="mute">${LINES[p.line]}</span><span class="cw" role="group" aria-label="Farben von ${esc(p.name)}">${swatches(p, col, 's')}</span></div>
    </article>`;
  };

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
    $('#grid').innerHTML = l.length ? l.map(card).join('') : `<div class="empty"><p>Keine Teile in dieser Kombination.</p><button type="button" class="btn ghost" data-reset>Filter zurücksetzen</button></div>`;
    $('#count').textContent = `${l.length} ${l.length === 1 ? 'Teil' : 'Teile'}`;
    $$('.chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === st.line));
    $$('#colorF .sw').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === st.color));
    $$('[data-n]').forEach(n => { const k = n.dataset.n; n.textContent = P.filter(p => (k === 'all' || p.line === k) && (!st.color || p.colors.some(c => G[st.color].includes(c)))).length; });
  };
  const setLine = l => { st.line = LINES[l] ? l : 'all'; renderGrid(); };

  $('.chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setLine(b.dataset.f); });
  $('#colorF').addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b) return; st.color = st.color === b.dataset.g ? '' : b.dataset.g; renderGrid(); });
  $('#sort').addEventListener('change', e => { st.sort = e.target.value; renderGrid(); });

  /* ---------- Hero, Kacheln, Lookbook, Story ---------- */
  const hero = court($('#heroCourt'), { t: .5, animate: true });
  $('.hero-fig').addEventListener('click', () => hero.play());
  $('#artCourt').innerHTML = flat('polo', C.weiss.h, 'front', '') + flat('skirt', C.weiss.h, 'front', '');
  $('#artClub').innerHTML = flat('hoodie', C.black.h, 'front', '') + flat('crew', C.gelb.h, 'front', '');
  const LOOKCOL = [['grau', 'blau'], ['weiss', 'schwarz'], ['weiss', 'weiss'], ['gelb', 'weiss'], ['blau', 'grau'], ['weiss', 'weiss']];
  $('#looks').innerHTML = LOOKS.map((l, i) => {
    const [a, b] = l.ids.map(id => byId[id]), cols = LOOKCOL[i] || [a.colors[0], b.colors[0]];
    const inner = l.src ? `<img src="${esc(l.src)}" alt="Look ${i + 1}: ${esc(a.name)} und ${esc(b.name)}" loading="lazy">`
      : flat(a.type, C[cols[0]].h, 'front', a.name) + flat(b.type, C[cols[1]].h, 'front', b.name) + `<span class="note">${ICON.cam}<span>Foto folgt: ${esc(l.shot)}</span></span>`;
    return `<figure class="lk"><div class="ph dark duo">${inner}<span class="tag">Look ${i + 1}</span></div><figcaption><a href="#p-${a.id}">${esc(a.name)}</a>, <a href="#p-${b.id}">${esc(b.name)}</a></figcaption></figure>`;
  }).join('');
  const lk = $('#looks'), lkStep = d => { const c = lk.querySelector('.lk'); lk.scrollBy({ left: d * (c ? c.offsetWidth + 16 : 300), behavior: 'smooth' }); };
  $('#lkPrev').addEventListener('click', () => lkStep(-1));
  $('#lkNext').addEventListener('click', () => lkStep(1));
  lk.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); lkStep(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); lkStep(-1); } });
  const fabrics = [['#1b3fa6', 'Polyamid recycelt', -7], ['#d9f43c', 'Fleece gebürstet', 4], ['#c9c9c5', 'Loopback 420 g/m²', -2], ['#1c1c1e', 'Piqué technisch', 6]];
  $('#storyPh').innerHTML = `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${fabrics.map(([c, t, r], i) => {
    const x = 60 + (i % 2) * 150, y = 50 + Math.floor(i / 2) * 200, dk = c === '#1c1c1e' || c === '#1b3fa6';
    return `<g transform="rotate(${r} ${x + 70} ${y + 90})"><rect x="${x + 4}" y="${y + 6}" width="140" height="180" fill="#000" opacity=".08"/><rect x="${x}" y="${y}" width="140" height="180" fill="${c}"/><rect x="${x}" y="${y}" width="140" height="180" fill="url(#lobShade)"/><rect x="${x}" y="${y + 146}" width="140" height="34" fill="#fff"/><text x="${x + 10}" y="${y + 167}" font-size="13" fill="#111" style="font-weight:600">${t}</text><circle cx="${x + 70}" cy="${y + 14}" r="5" fill="${dk ? '#fff' : '#111'}" opacity=".8"/></g>`;
  }).join('')}</svg><span class="note">${ICON.cam}<span>Foto folgt: Atelier in Porto, Zuschnitt des Court Hoodie, Hände und Stoff im Tageslicht.</span></span>`;

  /* ---------- Produktseite ---------- */
  const related = p => P.filter(x => x.id !== p.id).sort((a, b) => (b.line === p.line) - (a.line === p.line) || a.price - b.price).slice(0, 4);
  const buyLabel = p => cur.size ? `In die Bag, ${fmt(p.price)}` : 'In die Bag';
  const renderPDP = p => {
    if (cur.id !== p.id) cur = { id: p.id, color: chosen[p.id] || p.colors[0], size: p.sizes.length === 1 ? p.sizes[0] : '' };
    const c = cur.color, one = p.sizes.length === 1;
    $('#pdp').innerHTML = `
    <nav class="crumbs" aria-label="Brotkrumen"><a href="#kollektion" data-line="all">Kollektion</a><span aria-hidden="true">/</span><a href="#kollektion" data-line="${p.line}">${LINES[p.line]}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <div class="pdp-in">
      <div class="gal" aria-label="Bilder">${VIEWS.map(v => `<div class="ph${v.k === 'body' && !(p.photos && p.photos[3]) ? ' court-ph' : ''}">${media(p, c, v.k, 'Foto folgt: ' + v.note)}</div>`).join('')}</div>
      <div class="info">
        <div>${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}<h1>${esc(p.name)}</h1><p class="price">${fmt(p.price)}</p><p class="vat">inkl. MwSt., zzgl. Versand</p></div>
        <p>${esc(p.desc)}</p>
        <div><div class="opt-h"><span>Farbe: <b>${esc(C[c].n)}</b></span></div><div class="sws" role="group" aria-label="Farbe">${p.colors.map(k => `<button type="button" class="sw" data-pc="${k}" style="--c:${C[k].h}" aria-label="${esc(C[k].n)}" aria-pressed="${k === c}"><i></i></button>`).join('')}</div></div>
        <div><div class="opt-h"><span>Größe${cur.size ? `: <b>${esc(cur.size)}</b>` : ''}</span>${one ? '' : '<button type="button" class="linkbtn" data-guide>Größentabelle</button>'}</div>
          <div class="sizes" role="group" aria-label="Größe">${p.sizes.map(s => { const out = p.out.includes(s); return `<button type="button" class="size" data-s="${esc(s)}" aria-pressed="${s === cur.size}" ${out ? `disabled aria-label="${esc(s)}, ausverkauft"` : ''}>${esc(s)}</button>`; }).join('')}</div>
          <p class="stock" id="stock" aria-live="polite"></p></div>
        <button type="button" class="btn full" id="add">${buyLabel(p)}</button>
        <ul class="perks"><li>${ICON.truck}Versand in 1–3 Werktagen, ab 120 € kostenlos</li><li>${ICON.ret}30 Tage kostenlose Rückgabe</li><li>${ICON.pin}Genäht in Porto, Portugal</li></ul>
        <div class="acc">
          <details open><summary>Passform</summary><p>${esc(p.fit)}</p></details>
          <details><summary>Material und Pflege</summary><p>${esc(p.mat)} ${esc(p.care)}</p></details>
          <details><summary>Versand und Rückgabe</summary><p>Deutschland 1–3 Werktage, 4,90 €, ab 120 € kostenlos. Österreich und EU 3–6 Werktage, 9,90 €. Rückgabe innerhalb von 30 Tagen mit beiliegendem Etikett.</p></details>
        </div>
      </div>
    </div>
    <section class="rel" aria-labelledby="relT"><h2 id="relT">Dazu passt</h2><div class="grid">${related(p).map(card).join('')}</div></section>
    <div class="buybar" id="buybar"><div><b>${esc(p.name)}</b><span>${esc(C[c].n)}${cur.size ? ', ' + esc(cur.size) : ''}, ${fmt(p.price)}</span></div><button type="button" class="btn" data-buy>${cur.size ? 'In die Bag' : 'Größe wählen'}</button></div>`;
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
      s.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => s.classList.remove('warn'), 1600); return;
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

  /* Farbtupfer auf Karten färben die Zeichnung um */
  document.addEventListener('click', e => {
    const b = e.target.closest('.card .sw'); if (!b) return;
    const cardEl = b.closest('.card'), p = byId[cardEl.dataset.id];
    chosen[p.id] = b.dataset.c;
    cardEl.querySelector('.ph').innerHTML = media(p, b.dataset.c, 'front', '', p.badge);
    $$('.sw', cardEl).forEach(x => x.setAttribute('aria-pressed', x === b));
  });

  /* ---------- Bag ---------- */
  const totals = () => { const sub = bag.reduce((s, i) => s + byId[i.id].price * i.qty, 0); const ship = !sub || sub >= FREE ? 0 : SHIP; return { sub, ship, tot: sub + ship }; };
  const renderBag = () => {
    const n = bag.reduce((s, i) => s + i.qty, 0), { sub, ship, tot } = totals();
    $('#bagCount').textContent = n;
    $('#bagBtn').setAttribute('aria-label', `Bag öffnen, ${n} ${n === 1 ? 'Artikel' : 'Artikel'}`);
    $('#bagT').textContent = n ? `Bag (${n})` : 'Bag';
    $('#ship').innerHTML = `<span>${sub >= FREE ? 'Dein Versand ist kostenlos.' : `Noch <b class="nw">${fmt(FREE - sub)}</b> bis zum kostenlosen Versand.`}</span><div class="meter" aria-hidden="true"><i style="width:${Math.min(100, sub / FREE * 100).toFixed(1)}%"></i></div>`;
    $('#items').innerHTML = bag.length ? bag.map((i, k) => {
      const p = byId[i.id];
      return `<div class="it"><a class="ph" href="#p-${p.id}" aria-hidden="true" tabindex="-1">${flat(p.type, C[i.color].h, 'front', '')}</a>
        <div><h3><a href="#p-${p.id}">${esc(p.name)}</a></h3><p class="v">${esc(C[i.color].n)}, ${esc(i.size)}</p>
        <div class="qty"><button type="button" data-q="${k}" data-d="-1" aria-label="Eins weniger">−</button><span aria-label="Menge">${i.qty}</span><button type="button" data-q="${k}" data-d="1" aria-label="Eins mehr">+</button></div>
        <button type="button" class="linkbtn rm" data-rm="${k}">Entfernen</button></div>
        <span class="p">${fmt(p.price * i.qty)}</span></div>`;
    }).join('') : `<div class="dempty"><p>Deine Bag ist leer.</p><a class="btn" href="#kollektion" data-line="all" data-close>Zur Kollektion</a></div>`;
    $('#df').innerHTML = bag.length ? `<div class="sum"><span>Zwischensumme</span><span>${fmt(sub)}</span></div><div class="sum"><span>Versand</span><span>${ship ? fmt(ship) : 'kostenlos'}</span></div><div class="sum tot"><span>Gesamt</span><span>${fmt(tot)}</span></div><button type="button" class="btn full" id="checkout">Zur Kasse</button><div class="pay" aria-label="Zahlarten"><span>PayPal</span><span>Klarna</span><span>Apple Pay</span><span>Karte</span></div><p class="proto" id="proto" hidden>Prototyp: Hier startet später der Checkout, zum Beispiel über Shopify. Deine Bag bleibt in diesem Browser gespeichert.</p>` : '';
  };
  const addToBag = (id, color, size) => {
    const f = bag.find(i => i.id === id && i.color === color && i.size === size);
    if (f) f.qty = Math.min(9, f.qty + 1); else bag.push({ id, color, size, qty: 1 });
    save(); renderBag(); openBag();
    const c = $('#bagCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  };
  let lastFocus = null;
  const openBag = () => { lastFocus = document.activeElement; $('#bag').classList.add('open'); $('#bag').inert = false; $('#scrim').hidden = false; document.body.style.overflow = 'hidden'; $('#bagClose').focus(); };
  const closeBag = () => { if (!$('#bag').classList.contains('open')) return; $('#bag').classList.remove('open'); $('#bag').inert = true; $('#scrim').hidden = true; document.body.style.overflow = ''; lastFocus?.focus?.(); };
  $('#bagBtn').addEventListener('click', openBag);
  $('#bagClose').addEventListener('click', closeBag);
  $('#scrim').addEventListener('click', closeBag);
  $('#bag').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const i = bag[+q.dataset.q]; i.qty = Math.max(0, Math.min(9, i.qty + +q.dataset.d)); if (!i.qty) bag.splice(+q.dataset.q, 1); save(); renderBag(); }
    else if (rm) { bag.splice(+rm.dataset.rm, 1); save(); renderBag(); $('#bagClose').focus(); }
    else if (e.target.closest('#checkout')) { $('#proto').hidden = false; }
    else if (e.target.closest('a[href^="#"]')) closeBag();
  });

  /* ---------- Suche und Menü ---------- */
  const popular = ['court-hoodie', 'glass-short', 'club-crew', 'smash-windbreaker'];
  const renderSearch = () => {
    const q = $('#q').value.trim().toLowerCase();
    const hits = q ? P.filter(p => [p.name, TYPES[p.type], LINES[p.line], ...p.colors.map(c => C[c].n)].join(' ').toLowerCase().includes(q)) : popular.map(id => byId[id]);
    $('#shint').textContent = q ? (hits.length ? `${hits.length} ${hits.length === 1 ? 'Treffer' : 'Treffer'}` : `Nichts gefunden für „${$('#q').value.trim()}“. Versuch es mit Hoodie, Short oder Court-Blau.`) : 'Beliebt in Drop 01';
    $('#sres').innerHTML = hits.slice(0, 8).map(p => `<a href="#p-${p.id}"><span class="ph">${media(p, pick(p), 'front', '')}</span><span>${esc(p.name)}</span><span class="pr">${fmt(p.price)}</span></a>`).join('');
  };
  const toggle = (id, btn, open) => {
    const el = $(id), show = open ?? el.hidden;
    el.hidden = !show; btn.setAttribute('aria-expanded', show);
    return show;
  };
  $('#searchBtn').addEventListener('click', () => { toggle('#mnav', $('#menuBtn'), false); if (toggle('#search', $('#searchBtn'))) { renderSearch(); $('#q').focus(); } });
  $('#q').addEventListener('input', renderSearch);
  $('#menuBtn').addEventListener('click', () => { toggle('#search', $('#searchBtn'), false); toggle('#mnav', $('#menuBtn')); });
  const closeHeader = () => { toggle('#search', $('#searchBtn'), false); toggle('#mnav', $('#menuBtn'), false); };

  /* ---------- Dialoge: Größen, Versand, Kontakt, Rechtliches ---------- */
  const SIZE_T = `<p>Körpermaße in Zentimetern. Liegst du zwischen zwei Größen, nimm bei Club-Teilen die kleinere, bei Court-Teilen die größere.</p>
    <div class="scroll"><table class="tbl"><thead><tr><th>Größe</th><th>Brust</th><th>Taille</th><th>Hüfte</th></tr></thead><tbody>
    ${[['XS', '82–86', '66–70', '88–92'], ['S', '86–92', '70–76', '92–96'], ['M', '92–98', '76–82', '96–102'], ['L', '98–104', '82–88', '102–108'], ['XL', '104–110', '88–94', '108–114'], ['XXL', '110–116', '94–100', '114–120']].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <h3>Socken</h3><p>35–38, 39–42 und 43–46 entsprechen der EU-Schuhgröße.</p>`;
  const INFO = {
    versand: ['Versand und Rückgabe', `<h3>Versand</h3><ul><li>Deutschland: 1–3 Werktage, 4,90 €, ab 120 € kostenlos</li><li>Österreich und EU: 3–6 Werktage, 9,90 €</li><li>Schweiz: 4–7 Werktage, 14,90 €, zzgl. Zoll</li></ul><h3>Rückgabe</h3><p>30 Tage ab Lieferung. Ein Rücksendeetikett liegt jedem Paket in Deutschland bei. Getragene Socken sind aus hygienischen Gründen ausgenommen.</p>`],
    kontakt: ['Kontakt', `<p>Schreib uns an <b>hallo@lob.example</b>. Wir antworten an Werktagen innerhalb von 24 Stunden.</p><p class="mute small" style="margin-top:12px">Beispieladresse für den Prototyp.</p>`],
    recht: ['Rechtliches', `<p>Diese Seiten müssen vor dem Launch mit euren echten Angaben gefüllt werden, am besten mit anwaltlicher Prüfung oder einem Rechtstexte-Dienst:</p><ul><li>Impressum nach § 5 DDG: Name, Anschrift, E-Mail, Telefon, Handelsregister, USt-IdNr.</li><li>Datenschutzerklärung nach DSGVO, inklusive Newsletter-Tool und Zahlungsanbietern</li><li>AGB und Widerrufsbelehrung mit Muster-Widerrufsformular (gesetzlich 14 Tage, freiwillig 30 Tage Rückgabe)</li><li>Angaben zu Versandkosten und Lieferzeiten</li><li>Cookie-Einwilligung, sobald Tracking oder Marketing-Pixel genutzt werden</li></ul>`]
  };
  let mFocus = null;
  const openModal = (title, html) => { mFocus = document.activeElement; $('#mT').textContent = title; $('#mBody').innerHTML = html; $('#modal').hidden = false; $('#mClose').focus(); };
  const closeModal = () => { if ($('#modal').hidden) return; $('#modal').hidden = true; mFocus?.focus?.(); };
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

  /* ---------- Globale Klicks, Tasten, Routing ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a,button'); if (!a) return;
    if (a.matches('[data-reset]')) { st.line = 'all'; st.color = ''; st.sort = 'rec'; $('#sort').value = 'rec'; renderGrid(); return; }
    if (a.matches('[data-guide]')) { e.preventDefault(); openModal('Größentabelle', SIZE_T); return; }
    if (a.matches('[data-info]')) { e.preventDefault(); const [t, h] = INFO[a.dataset.info]; openModal(t, h); return; }
    if (a.dataset.line) setLine(a.dataset.line);
    const href = a.getAttribute('href');
    if (href && href.startsWith('#')) {
      closeHeader();
      if (href === location.hash || (href === '#top' && !location.hash)) { e.preventDefault(); show(href.slice(1)); }
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeBag(); closeHeader(); } });

  const show = h => {
    const p = h.startsWith('p-') && byId[h.slice(2)];
    $('#home').hidden = !!p; $('#pdp').hidden = !p;
    if (p) { renderPDP(p); document.title = `${p.name} | LOB`; window.scrollTo(0, 0); return; }
    document.title = 'LOB Padel Shop';
    const t = h && document.getElementById(h);
    if (t) requestAnimationFrame(() => t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  };
  addEventListener('hashchange', () => { closeBag(); closeModal(); show(location.hash.slice(1)); });

  renderGrid();
  renderBag();
  show(location.hash.slice(1));
}
