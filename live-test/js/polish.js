/* final polish (Karyna 04.12), styles in css/polish.css */
(() => {
  document.addEventListener('touchstart', () => {}, { passive: true });   /* iOS Safari shows :active only with a touch listener */
  const segs = document.querySelectorAll('.lang');
  segs.forEach(l => l.classList.add('gl-seg'));
  requestAnimationFrame(() => requestAnimationFrame(() => segs.forEach(l => l.classList.add('gl-go'))));   /* no roll on the first paint */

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
