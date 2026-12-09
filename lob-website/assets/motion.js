/* LOB Motion: Preloader, Smooth-Scroll (Lenis), Wort-Einblendungen, Wortfärbung beim Scrollen und Scroll-Szenen.
   Alles ist zusätzlich: ohne JavaScript oder mit "Bewegung reduzieren" bleibt jeder Text lesbar. */
window.LOBM = (() => {
  const html = document.documentElement, $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

  /* Smooth-Scroll wie auf der Referenz; Overlays stoppen ihn */
  let lenis = null;
  if (!reduced && window.Lenis) {
    try { lenis = new Lenis({ autoRaf: true, lerp: .1, smoothWheel: true }); } catch { lenis = null; }
  }
  const to = (target, opts = {}) => {
    const off = opts.offset ?? -72;
    if (lenis) lenis.scrollTo(target, { offset: off, immediate: !!opts.immediate, duration: 1.4 });
    else if (typeof target === 'number') scrollTo({ top: target, behavior: opts.immediate || reduced ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: opts.immediate || reduced ? 'auto' : 'smooth' });
  };
  let locks = 0;
  const lock = on => {
    locks = Math.max(0, locks + (on ? 1 : -1));
    if (locks) { lenis?.stop(); document.body.style.overflow = 'hidden'; } else { lenis?.start(); document.body.style.overflow = ''; }
  };

  /* Text in Wörter teilen: 'w' = maskiert einblenden, 'fw' = beim Scrollen färben */
  const split = (el, cls) => {
    let i = 0;
    const walk = node => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const part of n.textContent.split(/(\s+)/)) {
            if (!part) continue;
            if (/^\s+$/.test(part)) { frag.append(' '); continue; }
            const w = document.createElement('span');
            w.className = cls; w.style.setProperty('--i', i++);
            if (cls === 'w') { const inner = document.createElement('span'); inner.textContent = part; w.append(inner); } else w.textContent = part;
            frag.append(w);
          }
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.matches('.ic')) { n.classList.add(cls); n.style.setProperty('--i', i++); }
        else if (n.nodeType === 1) walk(n);
      }
    };
    walk(el);
    return i;
  };

  /* Szenen: Funktionen, die bei jedem Scroll-Frame mit der Position ihres Elements laufen */
  const scenes = [];
  let raf = 0;
  const tick = () => {
    raf = 0;
    const vh = innerHeight;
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

  /* Einblenden beim Erscheinen */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  const reveal = root => {
    $$('[data-split]:not([data-done])', root).forEach(el => { el.dataset.done = 1; split(el, 'w'); if (el.dataset.split !== 'manual') io.observe(el); });
    $$('[data-reveal]:not([data-done])', root).forEach(el => { el.dataset.done = 1; io.observe(el); });
  };
  const fill = root => $$('[data-fill]:not([data-done])', root).forEach(el => {
    el.dataset.done = 1;
    const n = split(el, 'fw'), ws = $$('.fw', el);
    scene(el, (r, vh) => {
      const p = clamp((vh * .82 - r.top) / (r.height + vh * .3));
      const k = Math.round(p * n);
      ws.forEach((w, i) => w.classList.toggle('on', i < k));
    });
  });

  /* Preloader: dunkle Fläche, die drei Buchstaben fügen sich zum Dreieck, dann fährt die Fläche nach oben */
  const queue = [];
  let done = false;
  const finish = () => { if (done) return; done = true; html.classList.remove('pre'); queue.splice(0).forEach(f => f()); request(); };
  const ready = f => { done ? f() : queue.push(f); };
  const pre = document.getElementById('pre');
  if (pre && window.LOB) pre.querySelector('.pre-mark').innerHTML = LOB.wordmark('LOB');
  if (!pre || reduced || !html.classList.contains('pre')) finish();
  else {
    requestAnimationFrame(() => requestAnimationFrame(() => pre.classList.add('go')));
    const out = () => { pre.classList.add('out'); setTimeout(finish, 850); };
    const t = setTimeout(out, 1500);
    pre.addEventListener('click', () => { clearTimeout(t); out(); }, { once: true });
  }

  const init = (root = document) => { reveal(root); fill(root); };
  init();
  return { lenis, to, lock, split, scene, sticky, clamp, ease, ready, reveal: init, reduced, request };
})();
