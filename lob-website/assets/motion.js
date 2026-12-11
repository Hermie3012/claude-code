/* LOB Bewegung: weiches Scrollen (Lenis), Intro-Blende aus schrägen Lamellen, Zeilen, die aus einer Maske steigen,
   Hintergrundfarbe pro Abschnitt und Scroll-Szenen. Bei "Bewegung reduzieren" bleibt alles still und sofort sichtbar. */
window.LOBM = (() => {
  const html = document.documentElement, $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

  let lenis = null;
  if (!reduced && window.Lenis) { try { lenis = new Lenis({ autoRaf: true, lerp: .1, smoothWheel: true }); } catch { lenis = null; } }
  const to = (target, opts = {}) => {
    const off = opts.offset ?? 0;
    if (lenis) return lenis.scrollTo(target, { offset: off, immediate: !!opts.immediate, duration: 1.3, force: true });
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY + off;
    scrollTo({ top: y, behavior: opts.immediate || reduced ? 'auto' : 'smooth' });
  };
  let locks = 0;
  const lock = on => {
    locks = Math.max(0, locks + (on ? 1 : -1));
    if (locks) { lenis?.stop(); document.body.style.overflow = 'hidden'; } else { lenis?.start(); document.body.style.overflow = ''; }
  };

  /* Text in Wörter teilen. Jedes Wort steckt in einer Maske, Wörter einer Zeile steigen gemeinsam (--l = Zeile) */
  const split = el => {
    const walk = node => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const p of n.textContent.split(/(\s+)/)) {
            if (!p) continue;
            if (/^\s+$/.test(p)) { frag.append(' '); continue; }
            const w = document.createElement('span'), i = document.createElement('span');
            w.className = 'w'; i.textContent = p; w.append(i); frag.append(w);
          }
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches('svg,img,br,.keep')) walk(n);
      }
    };
    walk(el);
  };
  const lines = el => {
    let top = null, l = -1;
    for (const w of $$('.w', el)) { const t = Math.round(w.offsetTop); if (top === null || Math.abs(t - top) > 4) { top = t; l++; } w.style.setProperty('--l', l); }
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  const reveal = (root = document) => {
    $$('[data-lines]:not([data-done])', root).forEach(el => { el.dataset.done = 1; split(el); lines(el); if (el.dataset.lines !== 'manual') io.observe(el); });
    $$('[data-fade]:not([data-done])', root).forEach(el => { el.dataset.done = 1; io.observe(el); });
  };
  const relines = () => $$('[data-lines][data-done]').forEach(el => { if (el.getClientRects().length) lines(el); });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(relines, 150); });
  document.fonts?.ready?.then(relines);

  /* Scroll-Szenen: fn(rect, viewportHeight) läuft pro Frame, solange der Abschnitt in der Nähe ist */
  const scenes = []; let raf = 0;
  const tick = () => {
    raf = 0; const vh = innerHeight;
    for (const s of scenes) {
      if (!s.el.isConnected || !s.el.getClientRects().length) continue;
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -vh * .5 || r.top > vh * 1.5) { if (!s.out) { s.out = true; s.fn(r, vh, true); } continue; }
      s.out = false; s.fn(r, vh, false);
    }
  };
  const request = () => { raf ||= requestAnimationFrame(tick); };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  const scene = (el, fn) => { if (el) { scenes.push({ el, fn }); request(); } };
  const sticky = r => clamp(-r.top / Math.max(1, r.height - innerHeight));

  /* Hintergrundfarbe: der Abschnitt in der Bildmitte bestimmt die Fläche hinter der Seite */
  let cur = '';
  const pick = () => {
    const layers = $$('.bgl i'); if (!layers.length) return;
    const mid = innerHeight / 2;
    const s = $$('[data-bg]').find(el => { if (!el.getClientRects().length) return false; const r = el.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
    const c = s ? s.dataset.bg : 'cream';
    if (c === cur) return; cur = c;
    layers.forEach(l => l.classList.toggle('on', l.dataset.c === c));
    html.dataset.tone = c;
  };
  addEventListener('scroll', () => requestAnimationFrame(pick), { passive: true });
  addEventListener('resize', pick);

  /* Intro-Blende: schräge Lamellen klappen nacheinander weg. cover(url) schließt sie vor einem Seitenwechsel */
  const queue = []; let done = false;
  const finish = () => { if (done) return; done = true; html.classList.remove('pre'); queue.splice(0).forEach(f => f()); request(); };
  const ready = f => { done ? f() : queue.push(f); };
  const splash = document.getElementById('splash');
  if (splash) $$('.sp-row', splash).forEach(r => [...r.children].forEach((b, i) => b.style.setProperty('--k', i)));
  if (!splash || reduced || !html.classList.contains('pre')) { splash?.classList.add('go'); finish(); }
  else {
    splash.classList.add('run');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      splash.classList.add('go');
      setTimeout(finish, 450);
      setTimeout(() => splash.classList.remove('run'), 1150);
    }));
  }
  const cover = url => {
    if (!splash || reduced) { location.href = url; return; }
    lenis?.stop();
    try { sessionStorage.setItem('lob-cover', '1'); } catch { /* ohne Speicher */ }
    splash.classList.add('go', 'run');
    requestAnimationFrame(() => requestAnimationFrame(() => { splash.classList.remove('go'); setTimeout(() => { location.href = url; }, 1000); }));
  };
  addEventListener('pageshow', e => { if (e.persisted && splash) { splash.classList.add('go'); splash.classList.remove('run'); lenis?.start(); } });

  /* Kopfzeile: Logo über die volle Breite, schrumpft bis 70 % des Heros in die Leiste, die Navigation wandert mit.
     small() = true hält sie klein (z. B. auf der Produktseite). Gibt eine Funktion zum Neuberechnen zurück. */
  const header = (hero, small = () => false, guard = null, share = .7) => {
    const hd = document.getElementById('hd'), nav = hd && hd.querySelector('.hd-nav');
    if (!hd) return () => {};
    const set = p => {
      const W = innerWidth, g = clamp(W * .0156, 16, 40), sm = W < 768, bar = sm ? 60 : 74;
      const lhC = sm ? 20 : 24, lhE = Math.max(lhC, Math.min(W * (sm ? .2 : .13), 230, innerHeight * .26));
      const nh = nav ? nav.offsetHeight || 34 : 34;
      const v = { lh: lerp(lhE, lhC, p), lw: lerp(W - 2 * g, lhC * 3.04, p), ly: lerp(g, (bar - lhC * 1.46) / 2, p), ny: lerp(g + lhE * 1.46 + g * .6, (bar - nh) / 2, p) };
      for (const k in v) hd.style.setProperty('--' + k, v[k].toFixed(1) + 'px');
      html.style.setProperty('--bar', bar + 'px');
      hd.classList.toggle('compact', p > .999);
    };
    const upd = () => {
      if (small() || !hero || !hero.getClientRects().length) { set(1); return; }
      const r = hero.getBoundingClientRect();
      /* Strecke fürs Schrumpfen: höchstens share der Hero-Höhe, und so kurz, dass Logo und Navigation den ersten
         Text darunter (guard) nie berühren. Beide Kanten laufen linear, also reicht die Prüfung am Ende der Strecke. */
      let D = r.height * share;
      if (guard && guard.getClientRects().length) {
        const sm = innerWidth < 768, bar = sm ? 60 : 74, lhC = sm ? 20 : 24, nh = nav ? nav.offsetHeight || 34 : 34;
        const end = Math.max((bar - lhC * 1.46) / 2 + lhC * 1.46, (bar - nh) / 2 + nh);
        D = Math.min(D, Math.max(60, guard.getBoundingClientRect().top - r.top - end - 16));
      }
      set(clamp(-r.top / D));
    };
    let q = 0;
    const qu = () => { q ||= requestAnimationFrame(() => { q = 0; upd(); }); };
    addEventListener('scroll', qu, { passive: true });
    addEventListener('resize', qu);
    upd();
    return upd;
  };

  reveal();
  requestAnimationFrame(pick);
  /* Formularfeld als fehlerhaft markieren (Rahmen am Feld oder am Kästchen), bei der nächsten Eingabe wieder frei */
  const invalid = (el, bad) => {
    if (!el) return;
    const box = el.closest('.field, .check') || el;
    if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    box.classList.toggle('bad', bad);
    if (bad) el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => { el.removeAttribute('aria-invalid'); box.classList.remove('bad'); }, { once: true });
  };
  return { lenis, to, lock, split, lines, scene, sticky, clamp, lerp, ease, ready, reveal, tone: pick, cover, header, reduced, request, invalid };
})();
