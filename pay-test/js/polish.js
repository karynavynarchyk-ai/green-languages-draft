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
  /* a choice set from a script (input.checked = true: «Записаться» on a German card, the page's own language) fires no change event, so the plate
     stayed under the old side while the colours followed the real choice (Karyna 12.12, iPhone: green side with dark text). Every such setter in one place */
  const ck = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'checked');
  if (ck && ck.set) Object.defineProperty(HTMLInputElement.prototype, 'checked', { ...ck, set(v) { ck.set.call(this, v); const c = this.closest && this.closest(SEG); if (c && seen.has(c)) place(c); } });
  /* Safari brings back the last choice on reload and on «back» without an event: the plates are measured again once the page is shown */
  addEventListener('pageshow', () => document.querySelectorAll(SEG).forEach(c => { if (seen.has(c)) place(c); }));
  /* a sum and its € never part at a line end, wherever the text comes from (the page or the app) */
  const glue = root => {
    if (document.documentElement.dataset.edit) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (/[ \t\r\n]+€/.test(n.nodeValue) && !n.parentElement.closest('script,style,textarea')) n.nodeValue = n.nodeValue.replace(/[ \t\r\n]+€/g, '\u00a0€');
  };
  /* the arrow at the end of a text link moves a little to the right and back, with a pause (Karyna 10.12); the words stay still.
     Only links that look like text (no fill, no border): buttons and the carousels' round buttons keep still arrows */
  const ARR = /\s*→\s*$/;
  const arrows = root => {
    root.querySelectorAll('a').forEach(a => {
      if (a.closest('.rq-nav,.btn') || a.matches('.btn,.fr-btn,.hang,.tcard,.rcard')) return;   /* cards are not text links */
      const st = getComputedStyle(a); if (st.backgroundColor !== 'rgba(0, 0, 0, 0)' || st.backgroundImage !== 'none' || parseFloat(st.borderTopWidth) > 0 && st.borderTopStyle !== 'none' && parseFloat(st.borderBottomWidth) > 0) return;
      a.querySelectorAll('.tl-arr').forEach(e => e.classList.add('gl-arr'));
      const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT); const hit = []; let n;
      while ((n = w.nextNode())) if (n.nodeValue.includes('→') && ARR.test(n.nodeValue) && !n.parentElement.closest('.gl-arr')) hit.push(n);
      hit.forEach(n => { const i = n.nodeValue.lastIndexOf('→'), tail = n.splitText(i); tail.splitText(1); const sp = document.createElement('span'); sp.className = 'gl-arr'; sp.setAttribute('aria-hidden', 'true'); tail.replaceWith(sp); sp.textContent = '→'; });
    });
  };
  let due = 0;
  const all = () => { due = 0; glue(document.body); segs(); arrows(document.body); };
  all();
  new MutationObserver(() => { if (!due) due = requestAnimationFrame(all); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-selected', 'data-lang', 'open'] });
  document.addEventListener('click', () => requestAnimationFrame(() => document.querySelectorAll('.seg').forEach(place)));   /* radios set by a script fire no change */
  document.fonts && document.fonts.ready.then(all);
  /* a two-way switch (Karyna 10.12): a tap anywhere on it — the chosen half, the other half or the edge — moves it to the other side.
     Only taps and clicks (detail > 0): the keyboard keeps the usual radio and button behaviour */
  document.addEventListener('click', e => {
    if (!e.detail || e.button) return;
    if (e.target.matches && e.target.matches('input')) return;   /* a label's own follow-up click on its radio: already checked by then, flipping it would undo the choice */
    const c = e.target.closest && e.target.closest('.lang,.ltoggle,.seg'); if (!c || c.closest('[contenteditable]')) return;
    const opts = [...c.children].filter(o => o.matches('button,label') && !o.hidden && o.getClientRects().length);
    if (opts.length !== 2) return;
    const on = o => o.matches('[aria-pressed=true],[aria-selected=true]') || !!o.querySelector('input:checked');
    const hit = opts.find(o => o.contains(e.target));
    if (hit && !on(hit)) return;   /* the other half: its own click does it */
    const other = opts.find(o => !on(o)); if (!other) return;
    e.preventDefault(); e.stopPropagation();
    (other.matches('label') ? other.querySelector('input') || other : other).click();
  }, true);

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  addEventListener('load', () => {
    /* inner pages (Karyna 10.12): the cards fly in from the side, from where the card has no text beside it — a card on the left comes from
       the left, on the right from the right; a full-width one from alternate sides. A card is a block with a fill or a picture and round
       corners (16 px or more), at least 160 × 100, not a button; polaroids too. Only what is still below the screen, so nothing seen blinks */
    if (document.documentElement.dataset.x) {
      const main = document.querySelector('main'); if (!main) return;
      const NOT = 'button,a.btn,.btn,input,select,textarea,label,.chip,.seg,.ltoggle,.lang,dialog,.x-lvt,.x-hrow,.x-fan,.pg-hero,.x-ihero,.x-hero';
      const isCard = e => {
        if (e.matches('.pc') ) return !e.closest('.pg-hero,.x-ihero,.x-hero,.x-hrow,.x-lvt');
        if (e.closest(NOT)) return false;
        const st = getComputedStyle(e), r = e.getBoundingClientRect();
        if (r.width < 160 || r.height < 100 || r.width >= document.documentElement.clientWidth - 1) return false;
        const fill = !/rgba\(0, 0, 0, 0\)|transparent/.test(st.backgroundColor) || st.backgroundImage !== 'none' || e.tagName === 'VIDEO';
        return fill && parseFloat(st.borderTopLeftRadius) >= 16;
      };
      const free = e => { const st = getComputedStyle(e); return st.translate === 'none' && st.animationName === 'none'; };   /* «translate» composes with a tilt (transform, rotate) */
      const seen = new WeakSet(); let alt = 0;
      const io = new IntersectionObserver(es => es.filter(x => x.isIntersecting || x.boundingClientRect.top < 0).forEach((x, i) => {
        const t = x.target; io.unobserve(t); t.style.transitionDelay = Math.min(i, 3) * 90 + 'ms'; t.classList.add('gl-in');
        setTimeout(() => { t.classList.remove('gl-sd', 'gl-in'); t.style.transitionDelay = ''; t.style.removeProperty('--sd'); }, 1600);
      }), { rootMargin: '0px 0px -8% 0px' });
      /* again after the app draws its blocks (groups, intensives, clubs): only cards not met before */
      const scan = () => {
        const picked = [];
        main.querySelectorAll('*').forEach(e => { if (!e.getClientRects().length || picked.some(p => p.contains(e))) return; if (isCard(e) && free(e)) picked.push(e); });
        const W = document.documentElement.clientWidth;
        picked.forEach(e => { if (seen.has(e)) return; seen.add(e); const r = e.getBoundingClientRect(); if (r.top <= innerHeight) return;
          const cx = (r.left + r.right) / 2; e.style.setProperty('--sd', cx < W * .42 ? -1 : cx > W * .58 ? 1 : (alt++ % 2 ? 1 : -1)); e.classList.add('gl-sd'); io.observe(e); });
      };
      scan(); document.addEventListener('gl-content', () => requestAnimationFrame(scan));
      return;
    }
    /* not the polaroids: they have their own movement. Only cards still below the screen are hidden, so nothing seen ever blinks */
    const els = [...document.querySelectorAll('main :is(.card,.pbox-wrap,.qa>details,.lv-row)')].filter(e => e.getClientRects().length && e.getBoundingClientRect().top > innerHeight);
    const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting || e.boundingClientRect.top < 0).forEach((e, i) => {
      const t = e.target; io.unobserve(t); t.style.transitionDelay = Math.min(i, 3) * 70 + 'ms'; t.classList.add('gl-in');
      setTimeout(() => { t.classList.remove('gl-rv', 'gl-in'); t.style.transitionDelay = ''; }, 1200);
    }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach(e => { e.classList.add('gl-rv'); io.observe(e); });
  });
})();
/* menu and other in-page links glide to their block instead of jumping (Karyna 04.12): own easing, so Safari is as soft as Chrome.
   The visitor's finger or wheel stops it. Keyboard activation keeps the browser's own jump (it also moves the focus there), as does «Reduce motion» */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || !e.detail || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.hash.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t = document.getElementById(a.hash.slice(1)); if (!t) return;
  e.preventDefault(); history.pushState(null, '', a.hash);
  const R = document.documentElement, gapTop = (parseFloat(getComputedStyle(R).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(t).scrollMarginTop) || 0);
  const goal = () => Math.max(0, Math.min(t.getBoundingClientRect().top + scrollY - gapTop, R.scrollHeight - innerHeight));   /* asked every frame: the page may still grow */
  const from = scrollY, ms = Math.min(1300, 700 + Math.abs(goal() - from) * .1), t0 = performance.now(), stop = new AbortController();
  for (const v of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(v, () => stop.abort(), { passive: true, signal: stop.signal });
  requestAnimationFrame(function step(now) {
    if (stop.signal.aborted) return; const k = Math.min(1, Math.max(0, now - t0) / ms), s = k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2;
    scrollTo({ top: from + (goal() - from) * s, behavior: 'instant' });
    if (k < 1) requestAnimationFrame(step); else stop.abort();
  });
});

/* FINAL §10 (iPhone, 09.12): the opened card showed its back 120 ms after the tap, before the turn had even started. Safari does not always
   honour backface-visibility inside the zoom (a transformed, transitioning parent), so the face is no longer left to it: the face shown is
   chosen by the real angle of the turn, read from the element while it turns (so a stopped, reversed or interrupted turn is still right),
   and the hidden face gets visibility:hidden (polish.css). backface-visibility stays as the first line of defence. */
(() => {
  const SEL = '.zoom-flip';
  const face = f => {
    const m = getComputedStyle(f).transform, v = m === 'none' ? null : m.match(/^matrix(?:3d)?\(([^,]+)/);
    f.classList.toggle('gl-bk', !!v && +v[1] < 0);   // cos of the turn: below zero = past 90°, the back faces the reader
  };
  const run = new Set(); let raf = 0;
  const tick = () => { run.forEach(face); raf = run.size ? requestAnimationFrame(tick) : 0; };
  addEventListener('transitionrun', e => { const f = e.target;
    if (e.propertyName === 'transform' && f.matches && f.matches(SEL)) { run.add(f); face(f); if (!raf) raf = requestAnimationFrame(tick); } }, true);
  const end = e => { if (run.delete(e.target)) face(e.target); };
  addEventListener('transitionend', end, true); addEventListener('transitioncancel', end, true);
  // no transition (reduced motion, or the class set while hidden): settle the face as soon as the card's class changes
  new MutationObserver(ms => { for (const m of ms) if (m.target.classList.contains('zoom-card')) m.target.querySelectorAll(SEL).forEach(f => requestAnimationFrame(() => face(f))); })
    .observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'] });
})();

/* FINAL §24: the phone menu (#mnav, opened by #burger) keeps keyboard focus — it moves into the menu when it opens, Tab and Shift+Tab
   cycle through the menu and the burger (not the page behind it), and when it closes with focus inside (Escape) focus returns to the burger */
(() => {
  const bg = document.getElementById('burger'), mn = document.getElementById('mnav'); if (!bg || !mn) return;
  /* the menu's own controls in their order (a closed «Направления» hides its links), then the burger: the menu stands before the burger in
     the page, so the cycle is driven by hand while the menu is open */
  const items = () => [...mn.querySelectorAll('a[href], button, input, select, summary, [tabindex]:not([tabindex="-1"])')].filter(e => e.getClientRects().length && !e.closest('[hidden]') && getComputedStyle(e).visibility !== 'hidden').concat(bg);
  const open = () => bg.getAttribute('aria-expanded') === 'true';
  new MutationObserver(ms => { const was = ms[0].oldValue === 'true', now = open(); if (was === now) return;   /* menu(false) also runs on every Escape: act on real changes only */
    if (now) requestAnimationFrame(() => { const f = items()[0]; if (f && f !== bg) f.focus({ preventScroll: true }); });
    else if (mn.contains(document.activeElement) || document.activeElement === document.body) bg.focus({ preventScroll: true }); })
    .observe(bg, { attributes: true, attributeFilter: ['aria-expanded'], attributeOldValue: true });
  document.addEventListener('keydown', e => { if (e.key !== 'Tab' || !open()) return; const it = items(), i = it.indexOf(document.activeElement);
    e.preventDefault(); it[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + it.length) % it.length].focus(); });
})();
