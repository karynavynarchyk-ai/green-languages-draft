/* final polish (Karyna 04.12), styles in css/polish.css */
(() => {
  document.addEventListener('touchstart', () => {}, { passive: true });   /* iOS Safari shows :active only with a touch listener */
  /* the plate of every switcher sits under (or in) the chosen button; its place is measured, so wrapped rows and both languages work */
  const SEG = '.lang,.ltoggle,.seg,.pc-c .fm,.flt', seen = new WeakSet();
  const place = c => {
    const on = c.querySelector('[aria-pressed=true],[aria-selected=true]') || c.querySelector('input:checked');
    const el = on && (on.tagName === 'INPUT' ? on.closest('label') : on);
    if (!el || !el.offsetWidth) { c.style.setProperty('--pw', '0px'); return; }
    for (const [k, v] of [['--px', el.offsetLeft], ['--py', el.offsetTop], ['--pw', el.offsetWidth], ['--ph', el.offsetHeight]]) c.style.setProperty(k, v + 'px');
    if (!c.classList.contains('gl-go')) requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('gl-go')));   /* no roll on the first paint */
  };
  const ro = 'ResizeObserver' in window && new ResizeObserver(es => es.forEach(e => { const c = e.target.closest(SEG); if (c) place(c); }));
  const segs = () => document.querySelectorAll(SEG).forEach(c => {
    if (!seen.has(c)) { seen.add(c); c.classList.add('gl-seg'); c.addEventListener('change', () => place(c)); if (ro) ro.observe(c); }
    if (ro) for (const k of c.children) ro.observe(k);
    place(c);
  });
  /* a sum and its € never part at a line end, wherever the text comes from (the page or the app) */
  const glue = root => {
    if (document.documentElement.dataset.edit) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (/[ \t\r\n]+€/.test(n.nodeValue) && !n.parentElement.closest('script,style,textarea')) n.nodeValue = n.nodeValue.replace(/[ \t\r\n]+€/g, '\u00a0€');
  };
  let due = 0;
  const all = () => { due = 0; glue(document.body); segs(); };
  all();
  new MutationObserver(() => { if (!due) due = requestAnimationFrame(all); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-selected', 'data-lang', 'open'] });
  document.addEventListener('click', () => requestAnimationFrame(() => document.querySelectorAll('.seg').forEach(place)));   /* radios set by a script fire no change */
  document.fonts && document.fonts.ready.then(all);

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  addEventListener('load', () => {
    /* not the polaroids: they have their own movement. Only cards still below the screen are hidden, so nothing seen ever blinks */
    const els = [...document.querySelectorAll('main :is(.card,.pbox-wrap,.qa>details,.lv-row)')].filter(e => e.getClientRects().length && e.getBoundingClientRect().top > innerHeight);
    const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting || e.boundingClientRect.top < 0).forEach((e, i) => {
      const t = e.target; io.unobserve(t); t.style.transitionDelay = Math.min(i, 3) * 70 + 'ms'; t.classList.add('gl-in');
      setTimeout(() => { t.classList.remove('gl-rv', 'gl-in'); t.style.transitionDelay = ''; }, 1200);
    }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach(e => { e.classList.add('gl-rv'); io.observe(e); });
  });
})();
