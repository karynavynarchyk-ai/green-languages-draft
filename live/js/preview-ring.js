/* «Нить с кольцом» (preview only: site/preview-ring.html).
   One continuous thin cord (cut from Karyna's reference, toned to the logo green #707D6C), always whole — no cut ends:
   from the very top of the page, behind Dayana's card, out at its right edge, round the front of the card and THROUGH the brass
   eyelet (over its near rim, through the empty hole, under its far rim — as on the 28.11 site), a curl under the card, then a free
   way down the page that sweeps in wide bends through the empty space (never over text, behind the photos and cards), with
   round loops where there is most room, to the bow on the send button.
   Living: scrolling pulls the cord through the eyelet towards the bow (the braid slides along it) and a soft wave runs along it,
   so its bends change shape; the eyelet, the loops and the bow hold it. All of it is a pure function of the scroll position,
   so scrolling back plays it backwards exactly. Reduced motion: still.
   Speed: drawn by the GPU (WebGL) as a ribbon textured with the photographed cord; geometry is built once per layout, scrolling
   changes only three numbers. The page-long layer is a canvas two screens high that scrolls with the page and is moved only when
   the reader leaves it, so the cord never lags behind the content. */
(() => {
  const H = document.documentElement; H.classList.add('ring');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || H.dataset.still === '1';
  /* data-anim=lab (thread lab, Karyna 14.12): her approved line unrolls with the scroll both ways, no wave (her arcs keep their shape),
     the bow ties itself with the scroll after the cord, the ring rides with Dayana's card */
  const LAB = H.dataset.anim === 'lab';   /* data-still: the thread lab (nit-lab.html) shows the cord standing still */
  /* tools/cut_bow_thread.py → img/nit/meta.json (px of the 2000 px reference) */
  const JIN = [104, 148], JOIN = [394, 187];   /* in bow-live.webp (no cord of its own inside): the line goes in under the left loop at JIN and runs on right into the knot, its end hidden under it at JOIN (Karyna 03.12: «до узелка довести») */
  const M = { enter: [0, 158.7], knot: [402, 185], bow: [722, 515], thick: 11.86, stripH: 32 };
  const strip = new Image(); strip.src = 'img/nit/cord.png'; const XF = 96;   /* px of the strip cross-faded so it repeats without a seam */
  const eyeSrc = 'img/kit/eyelet-cut.webp';   /* tools/cut_eyelet.py: cut round, the hole empty */
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = t => t * t * (3 - 2 * t);
  const nz = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const R = el => { const b = el.getBoundingClientRect(), l = b.left + scrollX, t = b.top + scrollY; return { l, t, w: b.width, h: b.height, r: l + b.width, b: t + b.height, cx: l + b.width / 2, cy: t + b.height / 2 }; };
  const U = els => { const rs = els.filter(Boolean).map(R).filter(r => r.w && r.h); if (!rs.length) return null;
    const l = Math.min(...rs.map(r => r.l)), t = Math.min(...rs.map(r => r.t)), r = Math.max(...rs.map(r => r.r)), b = Math.max(...rs.map(r => r.b));
    return { l, t, r, b, w: r - l, h: b - t, cx: (l + r) / 2, cy: (t + b) / 2 }; };

  /* ---- Karyna's own line (03.12): she draws it herself in the editor (preview-ring.html?nit); one smooth cord through her
     points, each stretch under the blocks or over them, any thickness; per layout (phone / tablet / computer), each point tied to
     the section it lies in, so the line moves with its block. Kept in this browser; «Скачать» gives the file to bake in for all. ---- */
  const LKEY = window.GL_RING_LKEY || 'gl-ring-line-v1', EDIT = false   /* not ?edit: that is the site's own old editor */;
  const bpKey = vw => vw < 600 ? 'm' : vw < 1024 ? 't' : 'd';
  /* Karyna 03.12: each phone width gets her own line if she draws one (m360 … m430, the nearest is used); otherwise the 390 line 'm'
     follows the blocks. In the editor a phone always edits its own width, starting from what 'm' looks like there. */
  const PHW = [360, 375, 390, 393, 402, 412, 430], phKey = vw => 'm' + PHW.reduce((a, b) => Math.abs(b - vw) < Math.abs(a - vw) ? b : a);
  /* tablets and computers: a line of her own for each width too (nit-web.html), the nearest one of the same layout (under / from 1024) */
  const WBW = [768, 820, 1024, 1280, 1366, 1440, 1536, 1920], wbKey = vw => 'w' + WBW.filter(w => bpKey(w) === bpKey(vw)).reduce((a, b) => Math.abs(b - vw) < Math.abs(a - vw) ? b : a);
  /* a width she has not drawn yet takes her 1440 line (Karyna 03.12: «на других уже было то что я сделала в 1440») */
  const webBase = vw => LINE && LINE[bpKey(vw) === 't' ? 't' : 'w1440'] ? (bpKey(vw) === 't' ? 't' : 'w1440') : LINE && LINE.w1440 ? 'w1440' : bpKey(vw);
  const lineKey = vw => vw >= 600 ? (EDIT || (LINE && LINE[wbKey(vw)]) ? wbKey(vw) : webBase(vw)) : EDIT || (LINE && LINE[phKey(vw)]) ? phKey(vw) : 'm';
  /* her unsaved draft only in the editor and its previews (iframes of nit-phones / nit-web); a plain visit always shows the baked line
     (Karyna 10.12: an old draft left in her phone's browser hid the line she had just sent) */
  let LINE = null; if (false) try { LINE = JSON.parse(localStorage.getItem(LKEY) || 'null'); } catch (e) { LINE = null; }
  if (!LINE && window.GL_RING_LINE) LINE = JSON.parse(JSON.stringify(window.GL_RING_LINE));
  /* Karyna 09.12 «и на 2 языках чтобы я могла редактировать»: the Ukrainian page may have its own line and tags. ALL keeps the Russian
     widths plus ALL.uk with only the widths she changed in Ukrainian; a width she has not touched there shows the Russian one */
  let ALL = LINE, CUR = H.dataset.lang === 'uk' ? 'uk' : 'ru';
  const ruOf = A => { const o = {}; for (const k in A || {}) if (k !== 'uk') o[k] = A[k]; return o; };
  const pickLang = () => { CUR = H.dataset.lang === 'uk' ? 'uk' : 'ru'; if (!ALL || CUR === 'ru') return ALL; return JSON.parse(JSON.stringify(Object.assign(ruOf(ALL), ALL.uk || {}))); };
  const SAVE = () => { if (!LINE) return ALL; if (CUR === 'uk') { ALL = ALL || {}; const ru = ruOf(ALL), d = {}; for (const k in LINE) if (k !== 'uk' && JSON.stringify(LINE[k]) !== JSON.stringify(ru[k])) d[k] = LINE[k]; ALL.uk = d; }
    else { const uk = ALL && ALL.uk; ALL = LINE; if (uk) ALL.uk = uk; } return ALL; };
  LINE = pickLang();
  const SECS = () => $$('main > section[id]');
  /* Karyna draws the phone line once, at 390 px (03.12). On other phones the text wraps differently and the blocks shift, so a
     point's y (px from its section's top) is carried along with the blocks around it: window.GL_RING_MARKS holds, for 390 px,
     the top and bottom of each block (up to 3 levels deep, keyed by its path) in every section (tools/measure_ring_marks.py);
     here the same blocks are measured again and y follows them piecewise. Blocks missing on either side are skipped. */
  const MK = window.GL_RING_MARKS || {};
  const lay = el => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };   /* layout top: no swing or tilt */
  function marks(sec) {
    const o = {}, s0 = lay(sec), walk = (el, key, d) => { [...el.children].forEach((c, i) => { const k = key + i, h = c.offsetHeight;
      if (h > 0 && c.offsetParent && !/^(SCRIPT|STYLE|svg|CANVAS|TEMPLATE)$/.test(c.tagName)) { const y = lay(c) - s0; o[k] = [Math.round(y), Math.round(y + h)]; }
      if (d < 3) walk(c, k + '.', d + 1); }); };
    walk(sec, '', 1); o._h = sec.offsetHeight; return o;
  }
  /* lines of text of a section, [left, top, right, bottom] from its top-left: the line keeps beside them as at 390 px */
  function texts(sec) {
    const s = sec.getBoundingClientRect(), o = [], w = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT), rg = document.createRange(), op = new Map();
    /* text on a card, a button or a field: the line under the blocks is hidden there anyway */
    const card = el => { for (let e = el; e && e !== sec; e = e.parentElement) { if (!op.has(e)) { const c = getComputedStyle(e); op.set(e, c.backgroundImage !== 'none' || !/^(transparent|rgba\(.*,\s*0\))$/.test(c.backgroundColor)); } if (op.get(e)) return true; } return false; };
    for (let n; (n = w.nextNode());) { if (!n.data.trim() || card(n.parentElement)) continue; rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) if (r.width > 2 && r.height > 2) o.push([r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top].map(Math.round)); }
    return o;
  }
  let mapKey = '', maps = {};
  /* FAST: a redraw inside the animation of a question or the form (Karyna 09.12: the cord must follow the answer frame by frame).
     Then only the sections whose size changed are measured again; the others keep their blocks and text (they are kept relative to
     their own section, so they hold when the section only moves). Every other build measures everything afresh. */
  let FAST = false, SIG = {};
  const sigOf = e => e.offsetWidth + 'x' + e.offsetHeight + '|' + H.dataset.lang;
  /* her own lines run through the last section as fixed offsets from its top, but the form changes height (language, message, a resized
     comment field). [form top, form bottom] from the section's top as she drew each width (04.12): the line is tied to the form's
     edges, its last 260 px and the bow rigidly to the bottom one */
  const BOOK = { m360: [340, 1412], m375: [312, 1388], m390: [272, 1330], m393: [272, 1330], m402: [272, 1330], m412: [272, 1330], m430: [272, 1330],
    w768: [264, 1084], w820: [264, 1084], w1024: [96, 1132], w1280: [96, 932], w1366: [96, 932], w1440: [96, 932], w1536: [96, 932], w1920: [96, 932] };
  const bookNow = () => { const e = document.getElementById('book'), f = document.getElementById('aform'); if (!e || !f) return null; const t = lay(f) - lay(e); return [t, t + f.offsetHeight]; };
  function bookMap(bp) { const r = BOOK[bp], c = r && bookNow(); return c ? [[0, 0], [r[0], c[0]], [r[1] - 260, c[1] - 260], [r[1], c[1]]] : null; }
  /* pairs [y at 390, y here] of one section, both ways increasing */
  function secMap(id, bp) {
    if (id === 'book' && BOOK[bp]) return bookMap(bp);
    const ref = MK[bp] && MK[bp][id], e = document.getElementById(id); if (!ref || !e) return null;
    const k = innerWidth + '|' + innerHeight + '|' + document.documentElement.scrollHeight; if (k !== mapKey) { mapKey = k; if (!FAST) maps = {}; }
    if (maps[bp + id] !== undefined) return maps[bp + id];
    const cur = marks(e), P = [[0, 0], [ref._h, cur._h]];
    for (const q in ref) if (q !== '_h' && cur[q]) { P.push([ref[q][0], cur[q][0]], [ref[q][1], cur[q][1]]); }
    P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const M = [];
    for (const p of P) { const l = M[M.length - 1]; if (!l) { M.push(p); continue; } if (p[1] < l[1]) continue; if (p[0] - l[0] < 1) { l[1] = Math.max(l[1], p[1]); continue; } M.push(p); }
    return (maps[bp + id] = M.length > 1 ? M : null);
  }
  /* x beside the text at the same height: if at 390 px the point was right of every line of text there (or left of it), it keeps
     the same gap from that text here, where the text runs wider or narrower */
  function sideX(id, bp, x, yr, yc, vw) {
    const ref = MK[bp] && MK[bp]['_t'] && MK[bp]['_t'][id], e = document.getElementById(id); if (!ref || !e) return x;
    const k = 't' + bp + id; if (maps[k] === undefined) maps[k] = texts(e); const cur = maps[k], rw = MK[bp]._w || 390, B = 28;
    const band = (T, y) => { let l = 1e9, r = -1e9; for (const q of T) if (q[3] > y - B && q[1] < y + B) { l = Math.min(l, q[0]); r = Math.max(r, q[2]); } return r < l ? null : [l, r]; };
    const a = band(ref, yr), b = band(cur, yc); if (!a || !b) return x; const xr = x / vw * rw;
    if (xr >= a[1]) return Math.min(vw + 6, Math.max(x, b[1] + (xr - a[1])));
    if (xr <= a[0]) return Math.max(-6, Math.min(x, b[0] - (a[0] - xr)));
    return x;
  }
  const lerp = (M, y, a, b) => { const n = M.length; let i = 0; if (y <= M[0][a]) return M[0][b] + y - M[0][a]; if (y >= M[n - 1][a]) return M[n - 1][b] + y - M[n - 1][a]; while (i < n - 2 && M[i + 1][a] < y) i++;
    const p = M[i], q = M[i + 1], d = q[a] - p[a]; return d > 0 ? p[b] + (y - p[a]) * (q[b] - p[b]) / d : p[b] + y - p[a]; };
  /* the whole sampled line keeps beside the text as at 390 px: where at 390 it ran right of the text at its height (or left of it)
     and here the text runs wider, it is pushed out; the push is spread (max over 50 px, then blurred) so the cord stays soft */
  function avoid(pts, i0, i1, vw, bp) {
    if (!MK[bp] || !MK[bp]._t) return; const rw = MK[bp]._w || 390, ss = SECS().map(s => [s.id, R(s).t]), n = pts.length, B = 9, G = 18;
    const band = (T, y) => { let l = 1e9, r = -1e9; for (const q of T) if (q[3] > y - B && q[1] < y + B) { l = Math.min(l, q[0]); r = Math.max(r, q[2]); } return r < l ? null : [l, r]; };
    const pos = new Float32Array(n), neg = new Float32Array(n);
    for (let i = Math.max(0, i0); i < Math.min(n, i1); i++) { const [x, y] = pts[i]; let s = ss[0]; for (const q of ss) if (q[1] <= y) s = q;
      const M = secMap(s[0], bp), ref = MK[bp]._t[s[0]]; if (!M || !ref) continue; const k = 't' + bp + s[0]; if (maps[k] === undefined) maps[k] = texts(document.getElementById(s[0]));
      const yc = y - s[1], a = band(ref, lerp(M, yc, 1, 0)), b = band(maps[k], yc); if (!b) continue; const xr = x / vw * rw;
      if (a) {
      if (xr >= a[1]) pos[i] = Math.max(0, Math.min(vw + 8, b[1] + Math.min(G, xr - a[1])) - x);
      else if (xr <= a[0]) neg[i] = Math.max(0, x - Math.max(-8, b[0] - Math.min(G, a[0] - xr))); }
      /* and never closer than 12 px to a letter, whatever the language (Karyna 03.12: «чтобы на текст нигде не залазила линия») */
      if (x > b[1] - 3 && x < b[1] + 12) pos[i] = Math.max(pos[i], b[1] + 12 - x); else if (x < b[0] + 3 && x > b[0] - 12) neg[i] = Math.max(neg[i], x - b[0] + 12); }
    const soft = A => { const W = 25, o = new Float32Array(n), q = new Float32Array(n); for (let i = 0; i < n; i++) { let m = 0; for (let j = Math.max(0, i - W); j <= Math.min(n - 1, i + W); j++) m = Math.max(m, A[j]); o[i] = m; }
      for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let j = Math.max(0, i - 2 * W); j <= Math.min(n - 1, i + 2 * W); j++) { const g = Math.exp(-((j - i) ** 2) / (2 * 15 * 15)); s += o[j] * g; w += g; } q[i] = s / w; } return q; };
    /* where the line still runs through text here (it may at another width or in the other language), it goes round it on the
       nearer side, the whole run on one side so it never jumps across */
    const out = i => { const [x, y] = pts[i]; let s = ss[0]; for (const q of ss) if (q[1] <= y) s = q; const T = maps['t' + bp + s[0]]; if (!T) return null;
      const b = band(T, y - s[1]); return b && x > b[0] - 12 && x < b[1] + 12 ? b : null; };
    for (let i = Math.max(0, i0); i < Math.min(n, i1); i++) { if (!out(i)) continue; let j = i, r = 0, l = 0;
      for (; j < Math.min(n, i1); j++) { const b = out(j); if (!b) break; r = Math.max(r, b[1] + 12 - pts[j][0]); l = Math.max(l, pts[j][0] - b[0] + 12); }
      const right = r <= l ? pts[i][0] + r <= vw + 10 || l > vw : false;
      for (let q = i; q < j; q++) { const b = out(q); if (right) pos[q] = Math.max(pos[q], b[1] + 12 - pts[q][0]); else neg[q] = Math.max(neg[q], pts[q][0] - b[0] + 12); }
      i = j; }
    const P = soft(pos), Q = soft(neg); for (let i = 0; i < n; i++) if (P[i] || Q[i]) pts[i] = [pts[i][0] + P[i] - Q[i], pts[i][1]];
  }
  const toDoc = (k, vw, bp = lineKey(vw)) => { const e = document.getElementById(k.s), M = secMap(k.s, bp), y = M ? lerp(M, k.y, 0, 1) : k.y; return [M ? sideX(k.s, bp, k.x * vw, k.y, y, vw) : k.x * vw, (e ? R(e).t : 0) + y]; };
  const fromDoc = (x, y, vw, bp = lineKey(vw)) => { const ss = SECS(); let e = ss[0]; for (const q of ss) if (R(q).t <= y) e = q; const M = secMap(e.id, bp), dy = y - R(e).t;
    return { s: e.id, x: +(x / vw).toFixed(5), y: Math.round(M ? lerp(M, dy, 1, 0) : dy) }; };
  /* fewest points that keep a drawn line within tol px (Ramer–Douglas–Peucker) */
  function rdp(P, tol) { if (P.length < 3) return P.slice(); const a = P[0], b = P[P.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let im = 0, dm = 0;
    for (let i = 1; i < P.length - 1; i++) { const d = Math.abs((b[0] - a[0]) * (a[1] - P[i][1]) - (a[0] - P[i][0]) * (b[1] - a[1])) / L; if (d > dm) { dm = d; im = i; } }
    if (dm <= tol) return [a, b]; const l = rdp(P.slice(0, im + 1), tol); return l.slice(0, -1).concat(rdp(P.slice(im), tol)); }

  /* ---- curves ---- */
  /* Catmull-Rom through anchors, resampled every 2 px */
  function curve(P) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
      const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 3));
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
    out.push(P[P.length - 1].slice());
    return resample(out);
  }
  function resample(out, step = 2) {
    const pts = [out[0]]; let prev = out[0], acc = 0;
    for (let i = 1; i < out.length; i++) { const q = out[i]; let d = Math.hypot(q[0] - prev[0], q[1] - prev[1]);
      while (acc + d >= step) { const f = (step - acc) / d; prev = [prev[0] + (q[0] - prev[0]) * f, prev[1] + (q[1] - prev[1]) * f]; pts.push(prev); d = Math.hypot(q[0] - prev[0], q[1] - prev[1]); acc = 0; }
      acc += d; prev = q; }
    if (acc > .5) pts.push(out[out.length - 1]);
    return pts;
  }
  /* the 28.11 site's own spline (hand-set knots with end directions), as it drew the cord round Dayana's card */
  const bez = (p0, p1, p2, p3, t) => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; };
  function spline(K, T0, T3) { const n = K.length, out = [], m = K.map((k, i) => {
      if (i === 0) { const d = Math.hypot(K[1][0] - k[0], K[1][1] - k[1]); return [T0[0] * d, T0[1] * d]; }
      if (i === n - 1) { const d = Math.hypot(k[0] - K[i - 1][0], k[1] - K[i - 1][1]); return [T3[0] * d, T3[1] * d]; }
      return K[i][2] || [(K[i + 1][0] - K[i - 1][0]) / 2, (K[i + 1][1] - K[i - 1][1]) / 2]; });
    for (let i = 0; i < n - 1; i++) { const A = K[i], B = K[i + 1], P1 = [A[0] + m[i][0] / 3, A[1] + m[i][1] / 3], P2 = [B[0] - m[i + 1][0] / 3, B[1] - m[i + 1][1] / 3], s = Math.max(12, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 4));
      for (let j = i ? 1 : 0; j <= s; j++) out.push(bez(A, P1, P2, B, j / s)); }
    return resample(out); }
  /* one hero stretch: through Karyna's knots if she set them (fractions of the screen width, from the card block's corner), else one soft bend */
  function heroCurve(o, P0, T0, P3, T3, k0, k3, Rt) {
    const w = innerWidth;
    if (o && o.w && o.w.length) return spline([P0, ...o.w.map(p => { const q = [Rt.l + p[0] * w, Rt.t + p[1] * w]; if (p.length > 3) q.push([p[2] * w, p[3] * w]); return q; }), P3], T0, T3);
    const P1 = [P0[0] + T0[0] * k0, P0[1] + T0[1] * k0], P2 = [P3[0] - T3[0] * k3, P3[1] - T3[1] * k3], n = Math.max(40, Math.round(Math.hypot(P3[0] - P0[0], P3[1] - P0[1]) / 4)), out = [];
    for (let i = 0; i <= n; i++) out.push(bez(P0, P1, P2, P3, i / n)); return resample(out); }

  /* a loose loop on the way: the cord, travelling `dir` (1 right, −1 left), curls once above its line */
  /* a loose loop on the way: the cord, travelling `dir` (1 right, −1 left), curls once above its line — a trochoid, so the curl is round
     at any size; only the curl is pinned, the way in and out bends freely */
  const loop = (cx, cy, r, dir) => { const a = .45 * r, out = [[cx - dir * r * 2.3, cy + r * .3]];
    for (let k = 0; k <= 12; k++) { const u = Math.PI * (.2 + 1.6 * k / 12), p = [cx + dir * (a * (u - Math.PI) + r * Math.sin(u)), cy - r * (1 - Math.cos(u))]; p.keep = 1; out.push(p); }
    out.push([cx + dir * r * 2.4, cy + r * .35]); return out; };
  function soften(P, sway) {
    let Q = [P[0]];
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      if (!a.keep && !b.keep && L > 420 && Math.abs(dy) > Math.abs(dx) * 2) { const k = Math.floor(L / 280); for (let j = 1; j < k; j++) Q.push([a[0] + dx * j / k + (j % 2 ? sway : -sway), a[1] + dy * j / k]); }
      Q.push(b); }
    Q[0].keep = 1; Q[Q.length - 1].keep = 1;
    for (let it = 0; it < 4; it++) {
      const out = [Q[0]];
      for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1];
        if (!(a.keep && b.keep)) out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]);
        if (b.keep) out.push(b); }
      Q = out; }
    return Q;
  }

  /* ---- the free way ---- */
  /* where the cord must not lie: every line of text and every button that is not inside an opaque card
     (a card hides the cord behind it anyway) */
  const OPAQUE = '.qa, .pbox, .rq, #aform, .tcard, .hang, .rcard, .ptag, .dcard, .pc, .story, header, .hdr, .sticky, dialog, .mnav, .totop';
  function obstacles(m) {
    const out = [], add = q => { if (q.width > 1 && q.height > 1) out.push([q.left + scrollX - m, q.top + scrollY - m, q.right + scrollX + m, q.bottom + scrollY + m]); };
    const tw = document.createTreeWalker($('main') || document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim() && !n.parentElement.closest(OPAQUE) ? 1 : 3 });
    const rg = document.createRange(); let n;
    while ((n = tw.nextNode())) { rg.selectNodeContents(n); for (const q of rg.getClientRects()) add(q); }
    $$('main :is(.btn, .pill, .ltoggle, .lang, button, .vseal, input, select, textarea)').forEach(e => { if (!e.closest(OPAQUE) && e.getClientRects().length) add(e.getBoundingClientRect()); });
    return out;
  }
  /* from S down to Z: chosen row by row on a grid (text is a wall), pulled towards a slow sweep across the whole width so the cord
     crosses the empty space instead of hugging the edges; every step sideways is limited, then the line is relaxed again and again
     (never into text) into wide, even bends; round loops go where there is most room */
  function freeWay(S, Z, W, ph, vh, pins) {
    const HB = obstacles(ph ? 10 : 16), DX = ph ? 6 : 8, DY = 16, x0 = ph ? 8 : 16, nx = Math.max(2, Math.floor((W - 2 * x0) / DX) + 1);
    const y0 = S[1], ny = Math.max(3, Math.ceil((Z[1] - y0) / DY) + 1), C = new Float32Array(nx * ny);
    for (const b of HB) { const r0 = Math.max(0, Math.floor((b[1] - y0) / DY)), r1 = Math.min(ny - 1, Math.ceil((b[3] - y0) / DY)), c0 = Math.max(0, Math.ceil((b[0] - x0) / DX)), c1 = Math.min(nx - 1, Math.floor((b[2] - x0) / DX));   /* only cells inside: on a phone the free strip beside the text is one cell wide */
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) C[r * nx + c] = 1e5; }
    const wall = (x, y) => { const r = Math.round((y - y0) / DY), c = Math.round((x - x0) / DX); return r >= 0 && r < ny && c >= 0 && c < nx && C[r * nx + c] >= 1e5; };
    /* how far each cell is from the nearest text (two-pass distance on the grid): the way is drawn to the middle of empty space */
    const DT = new Float32Array(nx * ny).fill(1e9), K1 = Math.hypot(DX, DY);
    for (let i = 0; i < nx * ny; i++) if (C[i] >= 1e5) DT[i] = 0;
    for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) { const i = r * nx + c; let v = DT[i];
      if (c > 0) v = Math.min(v, DT[i - 1] + DX); if (r > 0) { v = Math.min(v, DT[i - nx] + DY); if (c > 0) v = Math.min(v, DT[i - nx - 1] + K1); if (c < nx - 1) v = Math.min(v, DT[i - nx + 1] + K1); } DT[i] = v; }
    for (let r = ny - 1; r >= 0; r--) for (let c = nx - 1; c >= 0; c--) { const i = r * nx + c; let v = DT[i];
      if (c < nx - 1) v = Math.min(v, DT[i + 1] + DX); if (r < ny - 1) { v = Math.min(v, DT[i + nx] + DY); if (c < nx - 1) v = Math.min(v, DT[i + nx + 1] + K1); if (c > 0) v = Math.min(v, DT[i + nx - 1] + K1); } DT[i] = v; }
    const Dm = ph ? 70 : 220, amp = W * (ph ? .34 : .4), per = vh * (ph ? 1.3 : 1.9), mid = W / 2, phi = Math.asin(clamp((S[0] - mid) / amp, -1, 1));
    for (let r = 0; r < ny; r++) { const tx = mid + amp * Math.sin(2 * Math.PI * r * DY / per + phi);
      for (let c = 0; c < nx; c++) { const i = r * nx + c, x = x0 + c * DX, edge = Math.min(x, W - x); C[i] += 1.2 * Math.abs(x - tx) / DX + 9 * (1 - Math.min(DT[i], edge * 1.5, Dm) / Dm); } }
    const col = x => Math.max(0, Math.min(nx - 1, Math.round((x - x0) / DX))), SP = ph ? 3 : 5, SM = 2, INF = 1e30, Dd = new Float64Array(nx * ny).fill(INF), Pp = new Int16Array(nx * ny);
    Dd[col(S[0])] = 0;
    for (let r = 1; r < ny; r++) for (let c = 0; c < nx; c++) { let bv = INF, bk = c; for (let k = -SP; k <= SP; k++) { const cc = c + k; if (cc < 0 || cc >= nx) continue; const v = Dd[(r - 1) * nx + cc] + k * k * SM; if (v < bv) { bv = v; bk = cc; } }
      Dd[r * nx + c] = bv + C[r * nx + c]; Pp[r * nx + c] = bk; }
    const xs = new Float64Array(ny); let c = col(Z[0]); for (let r = ny - 1; r >= 0; r--) { xs[r] = x0 + c * DX; c = Pp[r * nx + c]; }
    xs[0] = S[0]; xs[ny - 1] = Z[0];
    /* relax into wide bends */
    /* the text itself (without the margin) is the only hard stop; a bend sharper than the turn radius RM is smoothed even into the margin */
    const core = HB.map(q => [q[0] + (ph ? 0 : 6), q[1] + (ph ? 0 : 6), q[2] - (ph ? 0 : 6), q[3] - (ph ? 0 : 6)]), hard = (x, y) => core.some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]);
    const KM = DY * DY / (ph ? 90 : 160);
    for (let it = 0; it < 160; it++) for (let r = 1; r < ny - 1; r++) { const dv = (xs[r - 1] + xs[r + 1]) / 2 - xs[r], t = xs[r] + .6 * dv, y = y0 + r * DY;
      if (hard(t, y) && !hard(xs[r], y)) continue; if (!wall(t, y) || wall(xs[r], y) || Math.abs(dv) * 2 > KM) xs[r] = t; }
    let pts = []; for (let r = 0; r < ny; r++) pts.push([xs[r], y0 + r * DY]); pts[pts.length - 1] = [Z[0], Z[1]];
    /* loops where there is most room (clear of text all round), well apart */
    const SB = $$(OPAQUE.split(', ').filter(q => !/header|hdr|sticky|dialog|mnav|totop/.test(q)).join(', ')).filter(e => e.getClientRects().length).map(e => { const q = e.getBoundingClientRect(); return [q.left + scrollX, q.top + scrollY, q.right + scrollX, q.bottom + scrollY]; });
    const lr = ph ? 22 : 40, need = lr * 3.1, clear = (x, y) => { let m = Math.min(x, W - x); for (const b of HB.concat(SB)) { const dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3]); m = Math.min(m, Math.hypot(dx, dy)); } return m; };
    const cand = []; for (let r = 3; r < ny - 3; r += 2) { const y = y0 + r * DY; if (y < y0 + vh * .6 || y > Z[1] - vh * .5) continue; const cl = clear(xs[r], y); if (cl >= need) cand.push([cl + Math.random() * 0, r]); }
    cand.sort((a, b) => b[0] - a[0]); const picked = [];
    for (const [, r] of cand) { if (picked.length >= Math.max(2, Math.round((Z[1] - y0) / (vh * 1.5)))) break; if (picked.every(q => Math.abs(q - r) * DY > vh * 1.1)) picked.push(r); }
    picked.sort((a, b) => b - a);   /* from the bottom up, so earlier indices stay valid */
    for (const r of picked) { const C0 = pts[r], d = nz([pts[r + 2][0] - pts[r - 2][0], pts[r + 2][1] - pts[r - 2][1]]); let n = [-d[1], d[0]];
      if ((mid - C0[0]) * n[0] < 0) n = [-n[0], -n[1]];   /* curl towards the middle of the page */
      const L = loop(0, 0, lr, 1).map(q => { const p = [C0[0] + q[0] * d[0] - q[1] * n[0], C0[1] + q[0] * d[1] - q[1] * n[1]]; if (q.keep) p.keep = 1; return p; });
      let a = r, z = r; while (a > 0 && Math.hypot(pts[a][0] - C0[0], pts[a][1] - C0[1]) < lr * 2.6) a--; while (z < pts.length - 1 && Math.hypot(pts[z][0] - C0[0], pts[z][1] - C0[1]) < lr * 2.6) z++;
      pts.splice(a + 1, z - a - 1, ...L); pins.push([C0[0] - n[0] * lr, C0[1] - n[1] * lr, .5, lr * 2.5]); }
    return pts.slice(1);
  }

  /* ---- the route ---- */
  function route(vw) {
    mapKey = "";   /* blocks and text measured afresh on every build: the language or the content may have changed the text, not the height */
    if (FAST) SECS().forEach(e => { const g = sigOf(e); if (SIG[e.id] !== g) { SIG[e.id] = g; for (const q in maps) if (q.endsWith(e.id)) delete maps[q]; } });
    else { maps = {}; SIG = {}; SECS().forEach(e => { SIG[e.id] = sigOf(e); }); }
    const thr = $('.hero .thread'), dc = $('.hero .dcard'), dEye = $('.hero .deye'), dA = $('.hero .da-r');
    const btn = $('#aform .btn-lg') || $('#book .btn-lg'), form = $('#aform');
    if (!thr || !dc || !dEye || !dA || !btn || !form) return null;
    const c = R(dc), Rt = R(thr), Ey = R(dEye), Ar = R(dA), E0 = [Ey.cx, Ey.cy], A = [Ar.cx, Ar.cy];
    const ph = c.b <= R($('.hero h1') || $('.hero h2')).t + 4;   /* the card stands above the text (phone, small tablet) */
    const key = lineKey(vw);
    if (EDIT && key !== 'm' && key.startsWith('m') && LINE && LINE.m && !LINE[key]) {   /* her own line for this phone, starting where 'm' runs here */
      const c = JSON.parse(JSON.stringify(LINE.m)), mv = k => { const q = toDoc(k, vw, 'm'); return Object.assign(k, fromDoc(q[0], q[1], vw, key)); };
      c.pts.forEach(mv); (c.pre || []).forEach(mv); if (c.bow) mv(c.bow); LINE[key] = c; }
    if (EDIT && key[0] === 'w' && LINE && LINE[webBase(vw)] && !LINE[key]) {   /* her own line for this screen width, starting as her 1440 line */
      const b = webBase(vw), c = JSON.parse(JSON.stringify(LINE[b])), mv = k => { const q = toDoc(k, vw, b); return Object.assign(k, fromDoc(q[0], q[1], vw, key)); };
      c.pts.forEach(mv); (c.pre || []).forEach(mv); if (c.bow) mv(c.bow); LINE[key] = c; }
    const mine = LINE && LINE[key], th = (mine && mine.w) || (vw < 600 ? 2.5 : 3), wrapL = R($('#langs .eyebrow')).l, ML = Math.max(14, Math.min(68, wrapL - 56));
    const RB = (window.GL_ROUTE || {})[innerWidth < 768 ? 'm' : innerWidth < 1024 ? 't' : 'd'] || {};
    const a = (parseFloat(getComputedStyle(dc).getPropertyValue('--drot')) || -12) * Math.PI / 180;

    /* 0 the start, as on the 28.11 site: from the top edge of the page, behind the card, out at its right edge,
       then in front of the card, curling round into the eyelet */
    const TA = nz([Math.cos(a) - .25 * Math.sin(a), Math.sin(a) + .25 * Math.cos(a)]);
    /* the hand-set front points of 28.11 were for the old, smaller card: the front is the site's own default bend — out of the
       right edge, round outside the card and back into the eyelet */
    const hf = null;
    const A2 = [A[0] + TA[0] * th * 5, A[1] + TA[1] * th * 5], A1 = [A[0] + TA[0] * th * 2, A[1] + TA[1] * th * 2];
    const top = [Math.min(vw - 16, Rt.l + Rt.w * .93), -12];
    const back = heroCurve(RB['hero-back'], top, nz([-.15, 1]), A2, TA, Math.max(60, A2[1]) * .35, Rt.w * .3, Rt);
    const dE = Math.hypot(E0[0] - A1[0], E0[1] - A1[1]);
    const front = heroCurve(hf, A1, TA, E0, nz([-.9, -.45]), dE * .9, dE * .6, Rt);

    /* the cord goes on a little past the eyelet's centre, so its end disappears under the far rim */
    const qE = front[Math.max(0, front.length - 5)], TE = nz([E0[0] - qE[0], E0[1] - qE[1]]), ed = Ey.w * .94;
    front.push([E0[0] + TE[0] * ed * .38, E0[1] + TE[1] * ed * .38]);   /* the hole is empty now: the end goes right across it, under the far rim *

    /* 3 the end: down beside the form, out in front of it and into a bow on the form's edge */
    const Bk = $('#book'), bh = U([$('.eyebrow', Bk), $('h2', Bk)]), f = R(form), b = R(btn), sc = th / M.thick, stacked = f.t > bh.b;
    /* the knot: where she put it (bow = {s, x, y, r: turn in degrees}), otherwise on the form's left edge level with the button.
       img/nit/bow-live.webp has no cord of its own on the left (tools/cut_bow_live.py): the line runs on under the left loop to JOIN,
       where the picture's cord comes out of the loop towards the knot, so there is no seam; turning the bow turns that point too */
    const bw0 = mine && mine.bow, bR = ((bw0 && bw0.r) || 0) * Math.PI / 180, rot = v => [v[0] * Math.cos(bR) - v[1] * Math.sin(bR), v[0] * Math.sin(bR) + v[1] * Math.cos(bR)];
    const XD = k => { const e = document.getElementById(k.s); return [k.x * vw, (e ? R(e).t : 0) + k.y]; }, EX = !!(mine && mine.exact);   /* exact (lab, variant L): the line is the artist's Béziers as given — no block map, no handle clamp, no nudging off the text */
    const K = bw0 ? (EX ? XD(bw0) : toDoc(bw0, vw)) : [Math.max(f.l, M.knot[0] * sc * .55), b.t + b.h / 2 + 4], eo = rot([(JOIN[0] - M.knot[0]) * sc, (JOIN[1] - M.knot[1]) * sc]), Eb = [K[0] + eo[0], K[1] + eo[1]];
    const ei = rot([(JIN[0] - M.knot[0]) * sc, (JIN[1] - M.knot[1]) * sc]), Ej = [K[0] + ei[0], K[1] + ei[1]], Dj = rot(nz([1, .1])), D = rot(nz([48, 9.5]));
    const Z = stacked ? [ML, Eb[1] - 110] : [f.l - 30, Eb[1] - 120];
    const tail = stacked ? [[Math.max(ML + 4, Ej[0] - Dj[0] * 50), Ej[1] - Dj[1] * 50 + 6], Ej, Eb] : [[Ej[0] - Dj[0] * 60, Ej[1] - Dj[1] * 60], Ej, Eb];
    const PINS = [], res = { back, front, th, ph, eye: { E: E0, d: ed, a, T: TE }, bow: { E: Eb, sc, K, r: bR }, frontY: Eb[1] - (stacked ? 70 : 150) };

    /* her line: out of the eyelet through her points into the bow; the spline runs on through the eyelet and the bow (ghost points
       along the cord's own direction there), so it passes through both without a bend */
    if (mine || EDIT) {
      let ln = mine;
      if (!ln) { const am = autoMain(); LINE = LINE || {};
        ln = LINE[key] = { w: th, pts: rdp(am.slice(2, am.length - 30), 9).slice(1).map(q => Object.assign(fromDoc(q[0], q[1], vw), { o: 0 })) }; }
      /* the stretch before the eyelet is hers too (pre): from the top of the page, behind the card, out at its edge and round into
         the ring; until she has drawn it, it is the 28.11 start, the cord coming out exactly at the card's edge */
      if (!ln.pre || !ln.pre.length) { const B = rdp(back, 14).slice(0, -1), F = rdp(front.slice(0, -1), 14).slice(1, -1), f = q => fromDoc(q[0], q[1], vw);
        ln.pre = [...B.map(q => Object.assign(f(q), { o: 0 })), Object.assign(f(A), { o: 1 }), ...F.map(q => Object.assign(f(q), { o: 1 }))]; }
      const TD = k => EX ? XD(k) : toDoc(k, vw), Pre = ln.pre.map(TD), Kd = ln.pts.map(TD), nP = Pre.length, KS = [...ln.pre, ...ln.pts];
      /* each point's two handles lie on one straight line, so the cord never turns a corner: hers if she set them (h = the forward
         handle, l = the length of the back one, in parts of the screen width), otherwise a smooth bend of its own; the bow keeps the
         cord's direction, the eyelet lets it run straight through */
      const P = [...Pre, E0, ...Kd, Ej, Eb], N = P.length, HO = [], HI = [], ds = i => Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      const kOf = i => i < nP ? ln.pre[i] : i > nP && i <= nP + Kd.length ? ln.pts[i - nP - 1] : null;
      for (let i = 0; i < N; i++) { const k = kOf(i);
        let t = i === 0 ? nz([P[1][0] - P[0][0], P[1][1] - P[0][1]]) : i === N - 1 ? D : i === N - 2 ? Dj : nz([P[i + 1][0] - P[i - 1][0], P[i + 1][1] - P[i - 1][1]]), lo = i < N - 1 ? ds(i) / 3 : 0, li = i > 0 ? ds(i - 1) / 3 : 0;
        if (k && k.h) { const hv = [k.h[0] * vw, k.h[1] * vw]; lo = Math.hypot(hv[0], hv[1]) || 1; t = [hv[0] / lo, hv[1] / lo]; if (k.l != null) li = k.l * vw; }
        /* no sharp bends (Karyna 03.12): a handle much shorter than its stretch makes a corner, one much longer makes a hook;
           her direction stays, the length is kept within 0.2 to 0.6 of the stretch (a sharp turn becomes a small soft loop, like a real thread) */
        if (k && !EX) { if (i < N - 1) lo = clamp(lo, ds(i) * .2, ds(i) * .6); if (i > 0) li = clamp(li, ds(i - 1) * .2, ds(i - 1) * .6); }
        HO.push([P[i][0] + t[0] * lo, P[i][1] + t[1] * lo]); HI.push([P[i][0] - t[0] * li, P[i][1] - t[1] * li]); }
      const main = [], at = [];
      for (let i = 0; i < N - 1; i++) { const raw = [], m = Math.max(8, Math.ceil((ds(i) + Math.hypot(HO[i][0] - P[i][0], HO[i][1] - P[i][1]) + Math.hypot(HI[i + 1][0] - P[i + 1][0], HI[i + 1][1] - P[i + 1][1])) / 3));
        for (let k = 0; k <= m; k++) raw.push(bez(P[i], HO[i], HI[i + 1], P[i + 1], k / m));
        const sg = resample(raw); at.push(i ? main.length - 1 : 0); main.push(...(i ? sg.slice(1) : sg)); }
      at.push(main.length - 1);
      if (!EX && !ln.na) avoid(main, at[nP] + 40, at[N - 2] - 30, vw, key);   /* na (lab O5, Karyna 14.12): her hand-built Béziers as drawn, no automatic nudging off the text */
      /* the layer of each stretch: b under the blocks, o over them, h into the ring (over the card and the near rim, under the far rim);
         after the ring it goes under the card; into the bow over the form */
      const seg = []; for (let i = 0; i < N - 1; i++) { const k = kOf(i); seg.push(i === nP - 1 ? 'h' : i === nP ? 'b' : i === N - 2 ? seg[i - 1] : k && k.o ? 'o' : 'b'); }   /* inside the bow: as the stretch before it */
      const iE = at[nP], TT = nz([HO[nP][0] - E0[0], HO[nP][1] - E0[1]]); res.eye.T = TT;
      const ix = i => i < nP ? i : i + 1;   /* her point j → its place in P (the eyelet sits between pre and pts) */
      return Object.assign(res, { back: [], front: [], main, pins: [], user: { bowK: K, at, seg, iE, nP, ln, KS, ref: KS.map((k, j) => j < nP ? ['pre', j] : ['pts', j - nP]),
        K: KS.map((k, j) => P[ix(j)]), HO: KS.map((k, j) => HO[ix(j)]), HI: KS.map((k, j) => HI[ix(j)]) } });
    }
    return Object.assign(res, { main: autoMain(), pins: PINS });

    /* the line found by itself (before she draws her own; also her starting line in the editor) */
    function autoMain() {
    /* 1 through the eyelet it comes out under the card and curls once below it */
    const P0 = [], pins = PINS;
    const E = E0.slice(); E.keep = 1; P0.push(E, [E[0] - 10, c.b + 18]);
    /* the curl is laid along the way down (as the loops further on), so the cord runs into it without a corner */
    const lr = ph ? 20 : 38, sd = ph ? 1 : -1, lx = E[0] + (ph ? 4 : -10), ly = c.b + (ph ? 80 : 130);
    P0.push(...loop(0, 0, lr, 1).map(q => [lx - q[1] * sd, ly + q[0]]));
    pins.push([lx + sd * lr, ly, .5, ph ? 80 : 110]);
    /* 2 between them: the free way through the empty space */
    const way = freeWay(P0[P0.length - 1], Z, vw, ph, innerHeight, pins);
    /* even spacing first: Catmull-Rom through unevenly spaced points makes cusps where the parts meet (loop ends, the turn into the bow) */
    const Q = resample([...P0, ...way, ...tail], 8);
    const fx = Q.map(q => pins.some(([x, y, , r]) => Math.hypot(q[0] - x, q[1] - y) < r * .6));   /* the loops keep their round shape */
    for (let it = 0; it < 10; it++) for (let i = 6; i < Q.length - 3; i++) if (!fx[i]) Q[i] = [0, 1].map(j => Q[i][j] + .5 * ((Q[i - 1][j] + Q[i + 1][j]) / 2 - Q[i][j]));
    return curve(Q);
    }
  }

  /* ---- WebGL ribbon layers ---- */
  const VS = `attribute vec2 aP;attribute vec2 aN;attribute float aS;attribute float aSide;attribute float aW;attribute float aF;varying float vF;
uniform vec2 uO;uniform vec2 uSz;uniform float uHalf;uniform float uAmp;uniform float uPh;uniform float uK;uniform vec2 uOff;uniform float uWide;
varying float vS;varying float vV;
void main(){float s=aS,k=aS*uK;
 float wv=sin(k*.01496-uPh)*.62+sin(k*.0242+uPh*1.37+1.3)*.38;
 float d=uAmp*aW*wv;
 vec2 p=aP+aN*(d+aSide*uHalf*uWide)+uOff-uO;
 vS=s;vV=aSide*.5+.5;vF=aF;
 gl_Position=vec4(p.x/uSz.x*2.-1.,1.-p.y/uSz.y*2.,0.,1.);}`;
  const FS = `precision highp float;uniform sampler2D uT;uniform float uTexLen;uniform float uPull;uniform float uSh;uniform float uRev;uniform float uTip;varying float vS;varying float vV;varying float vF;
void main(){float r=uRev-vS;if(r<0.)discard;float e=abs(vV-.5)*2.,t=clamp(r/uTip,0.,1.),cov=clamp((t-e)*6.+.5,0.,1.);if(cov<=0.)discard;
 if(uSh>.5){float x=(vV-.5)*2.;float a=.15*exp(-x*x*3.)*vF;gl_FragColor=vec4(.275*a,.227*a,.188*a,a)*cov;}
 else{vec2 uv=vec2((vS-uPull)/uTexLen,vV),du=vec2(1./1024.,0.),dv=vec2(0.,1./32.);vec4 c=texture2D(uT,uv,-.8);
  vec4 bl=(texture2D(uT,uv+du,-.8)+texture2D(uT,uv-du,-.8)+texture2D(uT,uv+dv,-.8)+texture2D(uT,uv-dv,-.8))*.25;c.rgb+=(c.rgb-bl.rgb)*.45;
  float xc=(vV*32.-15.75)/6.;c.rgb=(c.rgb*.853+.0324*c.a)*(1.-.2*clamp(xc*xc,0.,1.));
  gl_FragColor=clamp(c,0.,1.)*cov;}}`;   /* like the bow's cord (Karyna 03.12, measured): its own braid at the bow's brightness and contrast (no flat tint), a little sharper, darker towards both edges */
  /* the line and the bow may run past the screen edge (Karyna 03.12); a clipping box keeps the page from getting wider (a phone would zoom out) */
  const edge = z => { let e = document.querySelector('.rg-edge.z' + z); if (!e) { e = document.createElement('div'); e.className = 'rg-edge z' + z; e.style.zIndex = z; document.body.appendChild(e); } return e; };
  function glLayer(host, z) {
    const cv = document.createElement('canvas'); cv.className = 'rg-layer'; cv.setAttribute('aria-hidden', 'true'); cv.style.zIndex = z; host.appendChild(cv);
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true }); if (!gl) return null;
    /* the cord strip stretched to a power-of-two width, so it can repeat with mip levels (crisp at 2–3 px) */
    const SW = strip.naturalWidth, c1 = document.createElement('canvas'), g = document.createElement('canvas'); c1.width = SW - XF; c1.height = g.height = 32; g.width = XF;
    const x1 = c1.getContext('2d'), gx = g.getContext('2d'); x1.drawImage(strip, 0, 0);
    gx.drawImage(strip, SW - XF, 0, XF, 32, 0, 0, XF, 32); gx.globalCompositeOperation = 'destination-in';
    const gr = gx.createLinearGradient(0, 0, XF, 0); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, XF, 32);
    /* the first XF px: the start fading in + the piece after the cut fading out (added, so the two always sum to one) */
    const tmp = document.createElement('canvas'); tmp.width = XF; tmp.height = 32; const tx = tmp.getContext('2d'); tx.drawImage(strip, 0, 0, XF, 32, 0, 0, XF, 32);
    tx.globalCompositeOperation = 'destination-in'; const g2 = tx.createLinearGradient(0, 0, XF, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, '#000'); tx.fillStyle = g2; tx.fillRect(0, 0, XF, 32);
    x1.clearRect(0, 0, XF, 32); x1.globalCompositeOperation = 'lighter'; x1.drawImage(tmp, 0, 0); x1.drawImage(g, 0, 0); x1.globalCompositeOperation = 'source-over';
    const tc = document.createElement('canvas'); tc.width = 1024; tc.height = 32; tc.getContext('2d').drawImage(c1, 0, 0, 1024, 32);
    /* T-01 (08.12): iOS may drop the WebGL of a page in the background or short of memory; then the same canvas gets a new context:
       the program, buffer and texture are made again on it and the line is rebuilt from the same route (nothing of its shape changes) */
    const init = () => {
     const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
     const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
     if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error('ring: ' + gl.getProgramInfoLog(pr) + ' ' + gl.getAttachedShaders(pr).map(s => gl.getShaderInfoLog(s)).join(' ')); return null; }
     gl.useProgram(pr);
     const u = {}; ['uO', 'uSz', 'uHalf', 'uAmp', 'uPh', 'uK', 'uPull', 'uOff', 'uWide', 'uT', 'uTexLen', 'uSh', 'uRev', 'uTip'].forEach(k => u[k] = gl.getUniformLocation(pr, k));
     const at = {}; ['aP', 'aN', 'aS', 'aSide', 'aW', 'aF'].forEach(k => at[k] = gl.getAttribLocation(pr, k));
     const buf = gl.createBuffer(), tex = gl.createTexture();
     gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
     gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc); gl.generateMipmap(gl.TEXTURE_2D);
     gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
     gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
     const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
     gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(u.uT, 0);
     return { gl, u, at, buf };
    };
    const r0 = init(); if (!r0) return null;
    const Ly = Object.assign({ cv, runs: [], o: [0, 0], w: 0, h: 0, dpr: 1, last: '', lost: false }, r0);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); Ly.lost = true; });
    cv.addEventListener('webglcontextrestored', () => { const r = init(); if (!r) return; Object.assign(Ly, r, { lost: false, last: '' }); glRestored(); });
    return Ly;
  }
  /* ribbon vertices for index ranges of the path: two per point (both edges), drawn as one strip per range */
  function fill(Ly, c, ranges) {
    if (Ly.lost) return;
    const { gl, at } = Ly, F = 8, n = ranges.reduce((s, [a, b]) => s + (b - a) * 2, 0), d = new Float32Array(n * F); let k = 0; Ly.runs = [];
    for (const [i0, i1] of ranges) { const first = k / F;
      for (let i = i0; i < i1; i++) { const p = c.pts[i], q = c.pts[Math.min(c.n - 1, i + 1)], o = c.pts[Math.max(0, i - 1)], t = nz([q[0] - o[0], q[1] - o[1]]), N = [-t[1], t[0]];
        const fe = clamp(Math.min(c.cum[i] - c.cum[i0], c.cum[i1 - 1] - c.cum[i]) / 10);
        for (const sd of [-1, 1]) { d[k++] = p[0]; d[k++] = p[1]; d[k++] = N[0]; d[k++] = N[1]; d[k++] = c.cum[i]; d[k++] = sd; d[k++] = c.w[i]; d[k++] = fe; } }
      Ly.runs.push([first, k / F - first]); }
    gl.bindBuffer(gl.ARRAY_BUFFER, Ly.buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    const ptr = (name, size, off) => { gl.enableVertexAttribArray(at[name]); gl.vertexAttribPointer(at[name], size, gl.FLOAT, false, F * 4, off * 4); };
    ptr('aP', 2, 0); ptr('aN', 2, 2); ptr('aS', 1, 4); ptr('aSide', 1, 5); ptr('aW', 1, 6); ptr('aF', 1, 7); Ly.last = '';
  }
  function size(Ly, w, h) { const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(12e6 / Math.max(1, w * h)));
    const bw = Math.round(w * dpr), bh = Math.round(h * dpr); if (Ly.cv.width !== bw || Ly.cv.height !== bh) { Ly.cv.width = bw; Ly.cv.height = bh; }
    Ly.cv.style.width = w + 'px'; Ly.cv.style.height = h + 'px'; Ly.w = w; Ly.h = h; Ly.dpr = dpr; Ly.gl.viewport(0, 0, bw, bh); Ly.last = ''; }
  function draw(Ly, ph, pull, amp) {
    if (Ly.lost) return;
    const key = ph.toFixed(4) + '|' + Ly.o[1] + '|' + REV.toFixed(1) + '|' + TIP.toFixed(3); if (key === Ly.last) return; Ly.last = key;
    const { gl, u } = Ly; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uO, Ly.o[0], Ly.o[1]); gl.uniform2f(u.uSz, Ly.w, Ly.h); gl.uniform1f(u.uHalf, C.half); gl.uniform1f(u.uAmp, amp);
    gl.uniform1f(u.uPh, ph); gl.uniform1f(u.uK, C.k); gl.uniform1f(u.uPull, pull); gl.uniform1f(u.uTexLen, C.texLen); gl.uniform1f(u.uRev, REV); gl.uniform1f(u.uTip, C.th * 8 * TIP + 1e-3);
    for (const [sh, off, wide] of [[1, 1.1, 1.5], [0, 0, 1]]) { gl.uniform1f(u.uSh, sh); gl.uniform2f(u.uOff, 0, off); gl.uniform1f(u.uWide, wide);
      for (const [f, cnt] of Ly.runs) if (cnt > 2) gl.drawArrays(gl.TRIANGLE_STRIP, f, cnt); }
  }

  let C = null, LY = null, ED = null, lastW = 0, lastVH = 0;
  function layers() {
    if (LY) return LY;
    const top = $('.top') || document.body, thr = $('.hero .thread'), ct = $('#contacts') || $('#book');
    const back = glLayer(top, 1), hero = glLayer(thr, 3), end = glLayer(ct, 1), over = glLayer(edge(20), 20); if (!back || !hero || !end || !over) return null;
    /* the brass eyelet, as on the 28.11 site: the whole ring under the cord, then over the cord the far half
       of the ring — so the cord goes over the near rim, sinks into the hole and disappears under the far rim */
    const img = `<img src="${eyeSrc}" alt="" draggable="false">`;
    const ey = document.createElement('span'); ey.className = 'rg-eye'; ey.setAttribute('aria-hidden', 'true'); ey.innerHTML = img; thr.appendChild(ey);
    const et = document.createElement('span'); et.className = 'rg-eye-top'; et.setAttribute('aria-hidden', 'true'); et.innerHTML = `<span class="rg-far">${img}</span>`; thr.appendChild(et);
    const bow = document.createElement('div'); bow.className = 'rg-bow rg-wait'; bow.setAttribute('aria-hidden', 'true'); /* the bow is drawn by its own cord (Karyna 03.12: «заходит, ведёт дугу одну, потом поворачивается в другую, потом хвостик, потом другой»):
       the picture shows through thick strokes along each part's centre line (traced on bow-live.webp, 722×515, knot 402,185),
       which grow one after another (css); then the whole picture takes over */
    const BP = ['M402 185 C370 165 320 130 260 100 C200 72 130 70 105 105 C85 150 120 215 190 230 C270 240 340 215 400 188',   /* left loop */
      'M402 185 C430 150 480 90 530 45 C575 10 640 5 655 45 C670 90 640 130 580 152 C520 170 450 178 404 186',   /* right loop */
      'M395 192 C370 200 345 220 330 240 C305 280 285 330 270 380 C255 440 200 495 95 505',   /* long tail (measured on the picture, row by row) */
      'M410 192 C440 205 465 220 480 238 C505 270 525 310 533 340 C538 360 538 375 537 385',   /* short tail */
      'M410 190 C450 205 500 220 540 240 C580 262 610 288 650 302 C680 308 700 302 712 297'];   /* right tail */
    bow.innerHTML = '<img class="b0" src="img/nit/bow-live.webp?v=3" alt="" draggable="false"><svg class="bs" viewBox="0 0 722 515" preserveAspectRatio="none"><defs><mask id="rg-bm" maskUnits="userSpaceOnUse" x="-40" y="-40" width="802" height="595">'
      + BP.map((d, i) => `<path class="p${i}" pathLength="1" d="${d}"/>`).join('') + '</mask></defs><image href="img/nit/bow-live.webp?v=3" width="722" height="515" mask="url(#rg-bm)"/></svg>'; edge(21).appendChild(bow);   /* over the line (its end hides under the left loop) */
    return LY = { back, hero, end, over, ey, et, bow };
  }
  /* place an absolute layer at document coords (l, t): set, then correct by where it really is (grid hosts, transforms) */
  function place(el, l, t) { el.style.left = '0px'; el.style.top = '0px'; el.style.transform = ''; const r = el.getBoundingClientRect(), x0 = r.left + scrollX, y0 = r.top + scrollY;
    el.style.left = (l - x0) + 'px'; el.style.top = (t - y0) + 'px'; return [l, t]; }

  /* «Направления» (Karyna 03.12, «убрать пустоту между блоками»): the box of the hanging cards keeps a fixed height, ~150 px of it
     empty under «Не знаете уровень?»; on a computer it is pulled up by that much (measured, so every width ends 24 px under the line) */
  function trimLangs() { const l = $('#langs .line'), t = l && $('.ltests', l); if (!l || !t) return;
    if (innerWidth < 1024) { l.style.marginBottom = ''; return; }
    const gap = l.getBoundingClientRect().bottom - t.getBoundingClientRect().bottom - 24; l.style.marginBottom = gap > 0 ? -Math.round(gap) + 'px' : ''; }
  function build() {
    trimLangs();
    if (!strip.complete || !strip.naturalWidth) return;
    /* Karyna 09.12: data-nit="off" on <html> (tools/make_footer_preview.py NIT_OFF) — no cord, tags or bow while the home page's geometry
       is settled; everything else (appearances, trimLangs) runs as usual. The editor (?nit) always draws it */
    const L = H.dataset.nit === 'off' && !EDIT ? null : layers(); if (!L) { H.classList.add('ring-nogl'); return; }
    const vw = document.documentElement.clientWidth, vh = innerHeight;
    /* the eyelet is measured on the card where it will stand, not where its intro flight has it this frame: the flight is lifted off the
       card for the measuring (detached, not stopped, so its timing goes on) and put back before anything is drawn */
    const fly = LAB && $('.hero .dcard') ? $('.hero .dcard').getAnimations().filter(x => x.effect && x.effect.target) : [], tg = fly.map(x => x.effect.target);
    fly.forEach(x => { x.effect.target = null; }); let rt; try { rt = route(vw); } finally { fly.forEach((x, i) => { x.effect.target = tg[i]; }); } if (!rt) return;
    const pts = [...rt.back, ...rt.front, ...rt.main], n = pts.length, nB = rt.back.length, nF = rt.front.length, iEye = rt.user ? rt.user.iE : nB + nF;
    const cum = new Float64Array(n); for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const sc = rt.bow.sc;
    /* how much each point moves: 1 free, 0 held (the eyelet, the bow, the card edge it comes out from, the loops) */
    const w = new Float32Array(n).fill(1), hold = (i, k, ramp) => { for (let j = 0; j < n; j++) { const dd = Math.abs(cum[j] - cum[i]); if (dd < ramp) w[j] = Math.min(w[j], k + (1 - k) * sm(dd / ramp)); } };
    const nearest = (x, y, from) => { let bi = from, bd = 1e18; for (let i = from; i < n; i++) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - y) ** 2; if (d < bd) { bd = d; bi = i; } } return bi; };
    hold(iEye - 1, 0, 160); hold(n - 1, 0, 200); if (!rt.user) hold(nB, .15, 90);
    rt.pins.forEach(([x, y, k, r]) => hold(nearest(x, y, iEye), k, r));
    let cut = pts.findIndex((p, i) => i > iEye && p[1] >= rt.frontY); if (cut < 1) cut = n - 2;
    C = { knots: rt.user && rt.user.at, pts, n, cum, w, iEye, eyeExt: rt.eye.d * .19, nB, half: rt.th * M.stripH / M.thick / 2, texLen: (strip.naturalWidth - XF) * rt.th / M.thick, amp: rt.ph ? 5 : 4, k: rt.ph ? 1 : .3,   /* computer: one long soft wave (~1300 px), not short ones that bend her curves (Karyna 04.12) */ th: rt.th, user: rt.user, vw };
    /* the bottom of the clipped page box (.top): nothing of the cord may reach past it, or .top becomes scrollable inside and a menu link
       or scrollIntoView shifts the whole page up in it (04.12: −121 px at 1440, and the jump on УКР → РУС in Safari) */
    { const tp = $('.top'); C.topB = tp ? tp.getBoundingClientRect().top + scrollY + tp.offsetHeight : Infinity; if (tp) tp.scrollTop = 0; }
    /* which parts of the path go to which layer: her line by her choice (under / over the blocks), the found line cut before the form */
    let backR = [], overR = [], endR = [], heroR = [];
    if (rt.user) { const { seg } = rt.user, ext = Math.round(rt.eye.d * .38 / 2);   /* into the ring the cord runs on past the centre, under the far rim */
      /* where she switches from under to over (or back) on Dayana's tilted card, the switch moves along the line to the card's edge,
         so the cord comes out from under the card there instead of starting on top of it with a cut end (Karyna 03.12) */
      const at = rt.user.at.slice(), dc = $('.hero .dcard');
      if (dc) { const c = R(dc), m = new DOMMatrix(getComputedStyle(dc).transform), g = -Math.atan2(m.b, m.a), co = Math.cos(g), si = Math.sin(g), hw = dc.offsetWidth / 2 + 1, hh = dc.offsetHeight / 2 + 1;
        const on = q => { const dx = q[0] - c.cx, dy = q[1] - c.cy; return Math.abs(dx * co - dy * si) < hw && Math.abs(dx * si + dy * co) < hh; };
        for (let j = 1; j < seg.length; j++) {
          if (seg[j] === 'o' && seg[j - 1] === 'b') while (at[j] < at[j + 1] - 2 && on(pts[at[j]])) at[j]++;
          if (seg[j] === 'b' && seg[j - 1] === 'o') while (at[j] > at[j - 1] + 2 && on(pts[at[j]])) at[j]--; } }
      for (let j = 0; j < seg.length; j++) { const R2 = seg[j] === 'o' ? overR : seg[j] === 'h' ? heroR : backR, OV = seg[j] === 'b' ? 20 : 0,
          a0 = Math.max(0, at[j] - (seg[j - 1] === 'o' ? OV : 0)), a1 = Math.min(n, at[j + 1] + 1 + (seg[j] === 'h' ? ext : 0) + (seg[j + 1] === 'o' ? OV : 0)), l = R2[R2.length - 1];
        /* where the cord comes out from under a block and goes over (or back), the under part runs on 40 px beneath the over part,
           so the over part's cut end lies on the same cord and does not show (Karyna 03.12: «чтобы линия заходила под карточку») */
        if (l && l[1] >= a0) l[1] = Math.max(l[1], a1); else R2.push([a0, a1]); } }
    else { backR = [[0, nB + 2], [iEye, cut + 1]]; endR = [[cut, n]]; heroR = [[nB - 1, iEye]]; }
    /* back: everything behind the blocks (the cards and photos cover it); a window 2 screens high that scrolls with the page; over: the same above the blocks */
    C.rng = { b: backR, o: overR, h: heroR };
    fill(L.back, C, backR); C.win = { h: Math.round(vh * 2), m: Math.round(vh * .5), y: -1e9 }; L.back.base = L.over.base = null; size(L.back, vw, C.win.h);
    fill(L.over, C, overR); L.over.on = overR.length > 0; size(L.over, L.over.on ? vw : 1, L.over.on ? C.win.h : 1);
    /* hero front: round the front of the card into the eyelet */
    const hs = heroR.flatMap(([a0, a1]) => pts.slice(a0, a1)), hsx = hs.length ? hs : [rt.eye.E];
    const hp = 60, hx = Math.min(...hsx.map(p => p[0])) - hp, hy = Math.min(...hsx.map(p => p[1])) - hp, hw = Math.max(...hsx.map(p => p[0])) + hp - hx, hh = Math.max(...hsx.map(p => p[1])) + hp - hy;
    fill(L.hero, C, heroR); size(L.hero, Math.ceil(hw), Math.ceil(hh)); L.hero.o = place(L.hero.cv, hx, hy);
    /* end front: in front of the form, into the bow */
    L.end.on = endR.length > 0; if (!L.end.on) { fill(L.end, C, []); size(L.end, 1, 1); } else {
    const ep = 40, seg = pts.slice(cut - 1), ex = Math.max(0, Math.min(...seg.map(p => p[0])) - ep), ey0 = Math.min(...seg.map(p => p[1]), rt.bow.E[1] - M.enter[1] * sc) - ep;
    const ex1 = Math.min(vw, Math.max(...seg.map(p => p[0])) + ep), ey1 = Math.max(...seg.map(p => p[1]), rt.bow.E[1] + (M.bow[1] - M.enter[1]) * sc) + ep;
    fill(L.end, C, endR); size(L.end, Math.ceil(ex1 - ex), Math.ceil(ey1 - ey0)); L.end.o = place(L.end.cv, ex, ey0); }
    /* the eyelet: the ring turns with the card; the far half is the half the cord is heading into */
    const { E, d: ed, a, T } = rt.eye, aT = Math.atan2(T[1], T[0]); C.eyeAt = E;
    for (const el of [L.ey, L.et]) { Object.assign(el.style, { width: ed + 'px', height: ed + 'px' }); place(el, E[0] - ed / 2, E[1] - ed / 2); }
    L.ey.style.transform = `rotate(${a}rad)`;
    /* a real hole in the card inside the eyelet (Karyna 03.12: «вырезать прям внутри кружочка этот фон»): the eyelet picture's hole is
       81 of its 136 px (tools/cut_eyelet.py); the card is masked there in its own (turned) coordinates, at the centre of .deye */
    { const dcd = $('.hero .dcard'), de = $('.hero .deye'); if (dcd && de) { const m = new DOMMatrix(getComputedStyle(de).transform);
      dcd.style.setProperty('--rg-hx', (de.offsetLeft + de.offsetWidth / 2 + m.e) + 'px'); dcd.style.setProperty('--rg-hy', (de.offsetTop + de.offsetHeight / 2 + m.f) + 'px');
      dcd.style.setProperty('--rg-hole', Math.max(0, ed * 81 / 136 / 2 + 1).toFixed(1) + 'px'); } }
    const far = L.et.querySelector('.rg-far'); far.style.transform = `rotate(${aT}rad)`; far.querySelector('img').style.transform = `rotate(${a - aT}rad)`;
    const bw = M.bow[0] * sc, bh = M.bow[1] * sc, kx = M.knot[0] * sc, ky = M.knot[1] * sc; Object.assign(L.bow.style, { width: bw + 'px', height: bh + 'px' });
    place(L.bow, rt.bow.K[0] - kx, rt.bow.K[1] - ky); L.bow.style.transformOrigin = `${kx}px ${ky}px`; L.bow.style.setProperty('--kx', kx + 'px'); L.bow.style.setProperty('--ky', ky + 'px'); L.bow.style.transform = rt.bow.r ? `rotate(${rt.bow.r}rad)` : '';
    tags();
    if (!T0) { T0 = performance.now(); enter(); } H.classList.add('ring-on'); labFollow(); frame(); if (ED) ED.paint();
  }

  /* ---- level tags 0 → C2 hanging on the cord (as on the live site, Karyna 04.12): the school leads you by the thread from zero to C2.
     Placed by her in the editor (drag a tag along the line → lv: fractions of the cord after the ring), otherwise in the freest spots ---- */
  const LEVELS = ['0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'], LVBLOCK = '.pc,.rq,.pbox,.pick,h1,h2,.sub,.hint,.btn,.eyebrow,.qa,.more,.pnote,.contacts,.ltoggle,.knot,.dcard,.rnote,.sig,.vseal,.ptag,.story,.rg-bow,.tcard,.rcard,.hang,.rv,.rq,p,a,h3,h4,li,summary,label,input,textarea,button,img:not(.lvl img),.pbox-wrap,.pc-c,.pitem,#aform,form';
  let LVB = null, LV = [], LVU = null, LVT = null;
  /* Karyna 10.12 «над линией / под линией»: a tag she set under the cord lives in a box below its back layer, one set over it in a box
     above the front layer (z 22); the rest stay in LVB between the two, as before. lvz: 'u' / 'o' per tag */
  const lvBox = (host, z) => { const b = document.createElement('div'); b.className = 'rg-lvls'; b.setAttribute('aria-hidden', 'true'); b.style.zIndex = z; host.appendChild(b); return b; };
  /* a free tag shows when the drawing cord reaches the point of the line nearest to it (dataset.at, as for a hung tag) */
  /* a tag stays where Karyna put it; if the page under it moved apart from the cord (longer Ukrainian lines reflow a section), its knot is
     put back on the cord at the nearest spot, 3 px above it, as all tags hang (Karyna 14.12). Within 6 px it is left exactly as placed */
  const onCord = q => { let bd = 1e18, bp = q; for (let k = Math.max(1, C.iEye); k < C.n; k++) { const a = C.pts[k - 1], b = C.pts[k], vx = b[0] - a[0], vy = b[1] - a[1],
      u = Math.max(0, Math.min(1, ((q[0] - a[0]) * vx + (q[1] - a[1]) * vy) / (vx * vx + vy * vy || 1))), px = a[0] + u * vx, py = a[1] + u * vy, dd = (px - q[0]) ** 2 + (py - q[1]) ** 2;
      if (dd < bd) { bd = dd; bp = [px, py]; } } return bd > 36 ? [bp[0], bp[1] - 3] : q; };
  const nearAt = q => { let bi = C.iEye, bd = 1e18; for (let k = C.iEye; k < C.n; k++) { const dd = (C.pts[k][0] - q[0]) ** 2 + (C.pts[k][1] - q[1]) ** 2; if (dd < bd) { bd = dd; bi = k; } } return C.cum[bi]; };
  function lvLayer() { const vw = document.documentElement.clientWidth, L = LINE && LINE[lineKey(vw)], z = (L && L.lvz) || [], h = Math.min(document.documentElement.scrollHeight, C.topB) + 'px';
    if (!LVU) { LVU = lvBox($('#top') || document.body, 0); LVT = lvBox(edge(22), 22); }
    for (const b of [LVU, LVT]) { place(b, 0, 0); b.style.height = h; }
    LV.forEach((d, i) => { const t = z[i] === 'u' ? LVU : z[i] === 'o' ? LVT : LVB; if (d.parentNode !== t) t.appendChild(d); d.dataset.z = z[i] || ''; }); }
  function tags() {
    if (FAST && LV.length && LV.every(d => d.dataset.seg != null) && C.knots) {
      const K = C.knots, FL = LINE && LINE[lineKey(document.documentElement.clientWidth)]; LV.forEach((d, i) => { const fp = FL && FL.lvp && FL.lvp[i]; if (fp) { const q = onCord(toDoc(fp, document.documentElement.clientWidth)); d.dataset.at = nearAt(q); d.style.left = q[0] + 'px'; d.style.top = q[1] + 'px'; return; } const j = +d.dataset.seg; if (!K[j + 1]) return; const L = C.cum[K[j]] + +d.dataset.t * (C.cum[K[j + 1]] - C.cum[K[j]]); let k = K[j]; while (k < K[j + 1] && C.cum[k] < L) k++;
        const p = C.pts[k]; d.dataset.at = C.cum[k]; d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; }); lvLayer(); return; }
    if (!LVB) { LVB = document.createElement('div'); LVB.className = 'rg-lvls'; LVB.setAttribute('aria-hidden', 'true'); ($('#top') || document.body).appendChild(LVB);   /* with the cord, under the fixed header */
      LV = LEVELS.map((t, i) => { const d = document.createElement('div'); d.className = 'lvl'; d.style.setProperty('--a', [-6, 5, -4, 6, -5, 4, -5][i] + 'deg');
        d.innerHTML = '<span class="lvl-p"><span class="lvl-t"><img src="img/kit/tag-s.webp" alt=""><b>' + t + '</b></span><img class="lvl-bow" src="img/bow.webp" alt=""></span>'; LVB.appendChild(d); return d; });
      /* Karyna 10.12 «отсоединить от нити»: in the editor a tag goes wherever she drops it (lvp: her spot, like a point of the line) */
      if (EDIT) LV.forEach((d, i) => d.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); d.setPointerCapture(e.pointerId);
        const ox = e.pageX - parseFloat(d.style.left), oy = e.pageY - parseFloat(d.style.top), sx = e.pageX, sy = e.pageY; let moved = false;
        const mv = ev => { const vw = document.documentElement.clientWidth, L = LINE && LINE[lineKey(vw)]; if (!L) return;
          if (!moved && Math.hypot(ev.pageX - sx, ev.pageY - sy) < 5) return; moved = true;
          L.lvp = (L.lvp || []).slice(); while (L.lvp.length < LV.length) L.lvp.push(null); L.lvp[i] = fromDoc(ev.pageX - ox, ev.pageY - oy, vw);
          try { localStorage.setItem(LKEY, JSON.stringify(SAVE())); } catch (er) { /* private mode */ } tags(); };
        const up = () => { d.removeEventListener('pointermove', mv); d.removeEventListener('pointerup', up);
          if (moved) return; const L = LINE && LINE[lineKey(document.documentElement.clientWidth)]; if (!L) return;   /* a click: over the line ⇄ under it */
          L.lvz = (L.lvz || []).slice(); while (L.lvz.length < LV.length) L.lvz.push(null); L.lvz[i] = L.lvz[i] === 'o' ? 'u' : 'o';
          try { localStorage.setItem(LKEY, JSON.stringify(SAVE())); } catch (er) { /* private mode */ } lvLayer(); };
        d.addEventListener('pointermove', mv); d.addEventListener('pointerup', up); })); }
    place(LVB, 0, 0); LVB.style.height = Math.min(document.documentElement.scrollHeight, C.topB) + 'px';
    const c0 = C.cum[C.iEye], len = C.cum[C.n - 1] - c0, frac = k => (C.cum[k] - c0) / (len || 1);
    const at = f => { const L = c0 + len * f; let i = C.iEye; while (i < C.n - 1 && C.cum[i] < L) i++; return i; };
    const own = LINE && LINE[lineKey(document.documentElement.clientWidth)] && LINE[lineKey(document.documentElement.clientWidth)].lv;
    const blocks = [...document.querySelectorAll(LVBLOCK)].map(e => { const r = e.getBoundingClientRect(); return r.width && r.height ? [r.left + scrollX - 8, r.top + scrollY - 8, r.right + scrollX + 8, r.bottom + scrollY + 8] : null; }).filter(Boolean);
    const lettering = [];
    const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (walker.nextNode()) {
      const node = walker.currentNode, el = node.parentElement;
      if (!node.textContent.trim() || el.closest('script,style,[aria-hidden="true"],.back,.lvl,dialog,select,option') ||
          (el.closest('details:not([open])') && !el.closest('summary'))) continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) if (r.width && r.height && r.right > 0 && r.left < innerWidth)
        lettering.push([r.left + scrollX, r.top + scrollY, r.right + scrollX, r.bottom + scrollY]);
    }
    const solid = lettering.concat([...document.querySelectorAll('main :is(a,button,input,textarea,select,label,summary):not(.hang,.tcard,.rcard,.rq,.pick)')].map(e => e.getBoundingClientRect())
      .filter(r => r.width && r.height).map(r => [r.left + scrollX, r.top + scrollY, r.right + scrollX, r.bottom + scrollY]));
    const vw = document.documentElement.clientWidth, s = vw < 768 ? 38 / 48 : 1;
    /* how badly a tag at p would cover things (0 = a free spot) */
    const cost = (p, placed) => { const t = [p[0] - 40 * s, p[1] - 28 * s, p[0] + 40 * s, p[1] + 100 * s]; let c = 0; if (t[0] < 4 || t[2] > vw - 4) c += 1e7;
      for (const b of lettering) if (t[0] < b[2] && t[2] > b[0] && t[1] < b[3] && t[3] > b[1]) c += 1e9;
      for (const b of blocks) { const w = Math.min(t[2], b[2]) - Math.max(t[0], b[0]), h = Math.min(t[3], b[3]) - Math.max(t[1], b[1]); if (w > 0 && h > 0) c += w * h; }
      for (const q of placed) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < 220) c += (220 - d) * 100; } return c; };
    const placed = []; let prev = -1;
    const ownL = LINE && LINE[lineKey(document.documentElement.clientWidth)], free = ownL && ownL.lvp;
    LV.forEach((d, i) => { if (free && free[i]) { const q = onCord(toDoc(free[i], document.documentElement.clientWidth)); placed.push(q); d.dataset.at = nearAt(q); d.style.left = q[0] + 'px'; d.style.top = q[1] + 'px'; return; }
      let f = own && own[i] != null ? own[i] : .07 + i * .14;
      const saved = own && own[i] != null;
      if (!saved) {   /* where she hung a tag, it stays (Karyna 04.12) */ let best = Math.max(f, prev + .02), bc = 1e18; const st = [0]; for (let k = 1; k <= 75; k++) st.push(k * .004, -k * .004);
        /* the levels keep their order along the cord */
        for (const v of st) { const g = f + v; if (g < .02 || g > .98 - (LEVELS.length - 1 - i) * .02 || g < prev + .02) continue; const c = cost(C.pts[at(g)], placed) + Math.abs(v) * 2000; if (c < bc) { bc = c; best = g; } if (c < 1) break; } f = best; }
      prev = f; let k = at(f);
      /* a block grew under the visitor's finger (a question, the form): the tag stays on its own stretch of her line, between the same
         two points, instead of sliding along as the whole cord gets longer */
      const K = C.knots; if (K && PIN && d.dataset.seg) { const j = +d.dataset.seg, L = C.cum[K[j]] + +d.dataset.t * (C.cum[K[j + 1]] - C.cum[K[j]]); k = K[j]; while (k < K[j + 1] && C.cum[k] < L) k++; }
      else if (K) { let j = 0; while (j < K.length - 2 && K[j + 1] <= k) j++; d.dataset.seg = j; d.dataset.t = (C.cum[k] - C.cum[K[j]]) / ((C.cum[K[j + 1]] - C.cum[K[j]]) || 1); }
      const p = C.pts[k]; placed.push(p); d.dataset.f = f; d.dataset.at = C.cum[k]; d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px';
      /* the same share of the cord lands elsewhere in the other language (the line is longer or shorter): a tag that would hang past
         the screen edge slides along its cord to the nearest place where it is whole (04.12: B2 at 375, РУС) */
      const box = d.querySelector('.lvl-t'), q0 = box && box.getBoundingClientRect(), W0 = document.documentElement.clientWidth;
      if (q0 && (q0.left < 0 || q0.right > W0 - 2)) for (let j = 1; j < 200; j++) { const n = [k - j, k + j].find(i => i >= C.iEye && i < C.n && q0.left + C.pts[i][0] - p[0] >= 0 && q0.right + C.pts[i][0] - p[0] <= W0 - 2);
        if (n != null) { d.dataset.at = C.cum[n]; d.style.left = C.pts[n][0] + 'px'; d.style.top = C.pts[n][1] + 'px'; break; } }
      /* a tag beside the send button that only clips its edge (320 px) steps those few px aside */
      const sb = $('#aform .btn-lg'), t = d.querySelector('.lvl-t'); if (sb && t) { const r = sb.getBoundingClientRect(), q = t.getBoundingClientRect(), o = q.right - r.left + 2;
        if (o > 0 && o < 16 && q.top < r.bottom && q.bottom > r.top) d.style.left = (p[0] - o) + 'px'; }
      /* no tag and no bow over any text, link, button or field (Karyna 09.12: C2 over «Не знаете уровень?», C1 over the price notes):
         the tag slides along its cord to the nearest free place, wherever it was hung */
      const x0 = parseFloat(d.style.left), y0 = parseFloat(d.style.top), rel = [...d.querySelectorAll('.lvl-t,.lvl-bow')].map(e => e.getBoundingClientRect()).filter(q => q.width)
        .map(q => [q.left + scrollX - x0, q.top + scrollY - y0, q.right + scrollX - x0, q.bottom + scrollY - y0]);
      const busy = (x, y) => rel.some(q => x + q[0] < 2 || x + q[2] > W0 - 2 || solid.some(b => x + q[0] < b[2] + 4 && x + q[2] > b[0] - 4 && y + q[1] < b[3] + 4 && y + q[3] > b[1] - 4));
      if (rel.length && busy(x0, y0)) { let k0 = C.iEye, bd = 1e18; for (let i = C.iEye; i < C.n; i++) { const dd = (C.pts[i][0] - x0) ** 2 + (C.pts[i][1] - y0) ** 2; if (dd < bd) { bd = dd; k0 = i; } }
        for (let j = 2; j < 1200; j += 2) { const n = [k0 - j, k0 + j].find(i => i >= C.iEye && i < C.n && !busy(C.pts[i][0], C.pts[i][1]));
          if (n != null) { d.dataset.at = C.cum[n]; d.style.left = C.pts[n][0] + 'px'; d.style.top = C.pts[n][1] + 'px'; break; } } } });
    lvLayer();
  }
  /* first showing, phone and computer (Karyna 07.12): the card comes in from the right, fading in, as the other polaroids; the cord waits and then
     draws to the ring. The eyelet rides with the card. With the opening curtain the curtain moves the card itself (make_footer_preview.py) */
  function enter() {
    if (RM || EDIT || H.classList.contains('intro-fly')) return;
    const f = [{ translate: '48px 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], o = { duration: 1100, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' };
    [$('.hero .dcard'), LY.ey, LY.et].forEach(e => e && e.animate && e.animate(f, o)); T0 += 700; }
  const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > -40 && r.top < innerHeight + 40; };
  let REV = 0, revT = 0, T0 = 0, TIP = 1, tAt = 0, HI = 0;   /* TIP: the sharp tip, it melts away once the cord is tied (Karyna 03.12) */   /* T0: when the cord was first shown; it starts drawing from the top a moment later */
  function tipTarget() {
    /* the button comes onto the screen (at its very bottom): the cord reaches it and the bow is already tied (Karyna 03.12) */
    const tot = C.cum[C.n - 1], sy = scrollY, bt = document.querySelector('#aform .btn-lg') || document.querySelector('#book .btn-lg');
    if (RM || EDIT || C.pts[C.n - 1][1] < sy + innerHeight * .8 || (bt && bt.getBoundingClientRect().top < innerHeight - 40)) return tot;
    const thr = sy + innerHeight * .72, P = C.pts; for (let i = 1; i < C.n; i++) if (P[i][1] > thr) { const a = P[i - 1][1], f = a < thr ? (thr - a) / (P[i][1] - a) : 0; return C.cum[i - 1] + f * (C.cum[i] - C.cum[i - 1]); }
    return tot; }
  /* lab: where the tip of the cord is for this scroll. Each point of the cord gets a key that never falls and grows at least KF px per px of
     cord, so stretches that run sideways or back up unroll gradually instead of appearing at once; past the end the keys run on for C.bx
     px more — that is the bow being tied. Near the page bottom the line the tip follows moves down a little faster, so at the very bottom
     the bow is always finished. Keys are made once per layout. */
  function tipAt(L) { const c = C.cum; let lo = 0, hi = C.n - 1; if (L >= c[hi]) return C.pts[hi][1]; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] > L) hi = m; else lo = m; } return C.pts[lo][1]; }
  function labKeys() {
    if (C.key) return; const P = C.pts, n = C.n, k = new Float32Array(n), KF = innerWidth < 768 ? .4 : .5; k[0] = P[0][1];
    if (innerWidth < 768) for (let i = 1; i < n; i++) k[i] = Math.max(P[i][1], k[i - 1] + KF * (C.cum[i] - C.cum[i - 1]));   /* phones: approved on iPhone, unchanged */
    else {   /* wide: the cord sweeps across the page many times, so a lag per sweep added up to 1-2 screens behind (Karyna 14.12). A blend of
               the highest point reached so far and an even share of the length: still rising everywhere (sideways and upward stretches draw
               on, never appear at once), but the gap to the scroll stays bounded instead of growing down the page */
      const A = .3, y0 = P[0][1], y1 = P[n - 1][1], tot = C.cum[n - 1]; let hi = y0;
      for (let i = 1; i < n; i++) { hi = Math.max(hi, P[i][1]); k[i] = (1 - A) * hi + A * (y0 + (y1 - y0) * C.cum[i] / tot); } }
    C.key = k; C.bx = Math.round(Math.max(220, innerHeight * .3)); }
  /* the send button decides the end (Karyna 14.12): the cord has reached the bow the moment the button's top comes onto the screen, and
     the bow is tied by the time the whole button is in view; before that the line the tip follows speeds up smoothly so it arrives in time.
     Measured each frame (one read, before any write), so a taller form, a phone toolbar or another screen height are followed at once. */
  function labTip() {
    const k = C.key, n = C.n, tot = C.cum[n - 1], vh = innerHeight, sy = scrollY, maxS = Math.max(1, document.documentElement.scrollHeight - vh);
    const bt = document.querySelector('#aform .btn-lg') || document.querySelector('#book .btn-lg'), r = bt && bt.getBoundingClientRect();
    let sB = r ? Math.min(maxS, Math.max(sy + r.bottom - vh, sy + r.top - vh + vh * .3)) : maxS,   /* the bow ties over at least 0.3 of a screen (Karyna 14.12: «чуть меньше скорость»), still done by the page bottom */ sA = r ? Math.min(sB - 1, sy + r.top - vh) : maxS - vh * .3;
    if (sy >= sA) return tot + C.bx * sm(clamp((sy - sA) / Math.max(1, sB - sA)));
    const RW = vh * .8, need = Math.max(0, k[n - 1] - (sA + vh * .72)), thr = sy + vh * .72 + need * sm(clamp((sy - (sA - RW)) / RW));
    if (thr >= k[n - 1]) return tot;
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (k[m] > thr) hi = m; else lo = m; }
    const a = k[lo], b = k[hi]; return C.cum[lo] + (b > a ? clamp((thr - a) / (b - a)) : 0) * (C.cum[hi] - C.cum[lo]); }
  /* lab: the bow ties with the scroll — its cord draws the left loop, then the right one, then the tails one after another (the same
     strokes as the timed version), then the whole picture takes over; scrolling back unties it the same way */
  let BWP = null, BWL = -1;
  function labBow(bp) {
    if (bp === BWL) return; BWL = bp; const bw = LY.bow; if (!BWP) { BWP = [...bw.querySelectorAll('.bs path'), bw.querySelector('img.b0')]; bw.classList.remove('rg-wait', 'rg-tied'); bw.classList.add('rg-lab'); }
    const WN = [[0, .3], [.27, .57], [.55, .73], [.69, .84], [.8, .95], [.93, 1]];
    BWP.forEach((e, i) => { if (!e) return; const q = clamp((bp - WN[i][0]) / (WN[i][1] - WN[i][0])), v = sm(q);
      if (e.tagName === 'IMG') e.style.opacity = v; else { e.style.strokeDashoffset = 1 - v; e.style.strokeOpacity = q > 0 ? 1 : 0; } }); }
  /* lab: the ring is part of Dayana's card — whatever moves the card (the opening curtain, its first showing) moves the ring the same
     way, about the card's own centre, at the same moment */
  function labFollow() {
    const card = $('.hero .dcard'); if (!LAB || !card || !card.getAnimations || !LY) return;
    const off = e => { let x = 0, y = 0; for (let q = e; q; q = q.offsetParent) { x += q.offsetLeft; y += q.offsetTop; } return [x, y]; };
    const c0 = off(card), cc = [c0[0] + card.offsetWidth / 2, c0[1] + card.offsetHeight / 2];
    const len = (v, ax) => { v = String(v).trim(); const n = parseFloat(v) || 0; return v.endsWith('vh') ? n * innerHeight / 100 : v.endsWith('vw') ? n * innerWidth / 100 : v.endsWith('%') ? n * (ax ? card.offsetHeight : card.offsetWidth) / 100 : n; };
    for (const a of card.getAnimations()) { if (a.playState === 'finished' || FOLLOWED.has(a)) continue; FOLLOWED.add(a);
      const kf = a.effect.getKeyframes(), tm = a.effect.getTiming();
      for (const el of [LY.ey, LY.et]) { const o = off(el), d = [o[0] + el.offsetWidth / 2 - cc[0], o[1] + el.offsetHeight / 2 - cc[1]];   /* the ring's centre from the card's */
        /* the card turns about its centre: the ring is carried round it (a shift) and turns by the same angle about its own centre, so its two
           halves stay one ring (its own turn and transform-origin are left as they are) */
        const out = kf.map(f => { const q = { offset: f.offset, easing: f.easing }; if (f.opacity != null) q.opacity = f.opacity;
          if (f.translate == null && f.rotate == null) return q;
          const tr = String(f.translate || '0 0').split(/\s+/), th = (parseFloat(f.rotate) || 0) * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
          q.translate = (len(tr[0], 0) + c * d[0] - s * d[1] - d[0]).toFixed(2) + 'px ' + (len(tr[1] || '0', 1) + s * d[0] + c * d[1] - d[1]).toFixed(2) + 'px'; q.rotate = (th * 180 / Math.PI) + 'deg'; return q; });
        el.style.transformOrigin = ''; const b = el.animate(out, tm); b.currentTime = a.currentTime;
        a.ready.then(() => { if (a.startTime != null) b.startTime = a.startTime; }, () => {}); }   /* Chromium starts a new animation a frame later: one clock for both */ } }
  const FOLLOWED = new WeakSet();
  if (LAB) { const poll = () => { labFollow(); if (H.classList.contains('intro-lock') || H.classList.contains('intro-fly') || !LY) requestAnimationFrame(poll); else landed(); }; requestAnimationFrame(poll); }
  /* the eyelet and the cord's way into it are measured from the card where it stands: if that was measured while the card was still in
     flight (Chromium builds earlier than Safari), it is measured again once the card has landed */
  function landed() { const card = $('.hero .dcard'), a = card ? card.getAnimations() : []; Promise.all(a.map(x => x.finished)).then(() => {
    if (!C || !LY) return; const e = $('.hero .deye'), r = e && e.getBoundingClientRect(), E = C.eyeAt;
    if (!r || !E || Math.hypot(r.left + r.width / 2 + scrollX - E[0], r.top + r.height / 2 + scrollY - E[1]) > .5) redo(); }, () => {}); }   /* while the curtain is up the card's flight may start at any frame: the ring joins it the same frame */
  function frame() {
    raf = 0; if (!C || !LY) return;
    /* a card, the gallery, a video or the menu is open: the page pins the body (scrollY reads 0 meanwhile), so the cord stays exactly as it is;
       redrawing it for «the top of the page» hid it behind the card and cost a frame on open and close (Karyna 04.12) */
    if (document.body.style.position === 'fixed') return;
    if (innerWidth < 768 && H.classList.contains('intro-fly')) T0 = performance.now();   /* phone: the cord starts only after the curtain's card has landed */
    const wait = !RM && !EDIT && performance.now() - T0 < 450, tot = C.cum[C.n - 1];
    /* when the page opens the cord draws itself from the top into the ring and waits there; from the first scroll on it goes with the page
       (Karyna 03.12: «как только страница открывалась, линия дошла до кольца, и когда начинается скролл, линия ведёт по сайту») */
    const ring = Math.min(tot, C.cum[Math.min(C.n - 1, C.iEye)] + C.eyeExt);
    if (LAB) {   /* pure function of the scroll: the same place gives the same frame, scrolling up plays it back */
      labKeys(); const T = RM || EDIT ? tot + C.bx : wait ? 0 : scrollY < 8 ? ring : Math.max(ring, labTip()); revT = T; if (wait) kick();
      const dv = revT - REV; REV = RM || EDIT || Math.abs(dv) < .5 ? revT : REV + dv * .2; if (REV !== revT) kick();
      if (window.GL_RING_DBG) window.GL_RING_DBG = { rev: REV, revT, tipY: tipAt(REV), tot, live: LEN };
      const bp = clamp((REV - tot) / C.bx); LV.forEach(d => d.classList.toggle('shown', +d.dataset.at <= REV + 1));
      TIP = 1 - clamp(bp * 3); labBow(bp);
    } else {
    const t = RM || EDIT ? tot : wait ? 0 : scrollY < 8 ? ring : Math.max(ring, tipTarget()); if (!wait) HI = Math.max(HI, t / tot); revT = RM || EDIT || wait ? t : Math.max(t, HI * tot); if (wait) kick();   /* HI: the farthest it was drawn (share of the cord); scrolling back up never unties it (Karyna 04.12) */   /* RM/editor: the whole cord at once; the target must say so too, or at the top REV ≠ revT re-kicks every frame forever (04.12) */
    const dv = revT - REV; REV = RM || EDIT ? tot : Math.abs(dv) < .5 ? revT : REV + Math.sign(dv) * Math.min(Math.abs(dv), Math.max(9, Math.abs(dv) * .035)); if (REV !== revT) kick();
    const at = REV >= tot - 2, bw = LY.bow; if (at && !tAt) tAt = performance.now(); if (!at) tAt = 0;
    LV.forEach(d => d.classList.toggle('shown', +d.dataset.at <= REV + 1));
    TIP = at ? Math.max(0, 1 - (performance.now() - tAt) / 350) : 1; if (at && TIP > 0) kick();
     if (at !== bw.classList.contains('rg-tied')) { bw.classList.toggle('rg-tied', at); bw.classList.toggle('rg-wait', !at); }
    }
    const still = RM || EDIT, sy = scrollY, on = LAB && !still && H.dataset.live !== '0', live = on ? liveStep() : 0, ph0 = innerWidth < 768;
    const ph = still ? 0 : LAB ? LPH : sy * (C.k < 1 ? .003 : .006), pull = still ? 0 : sy * .45, amp = still ? 0 : LAB ? (on ? (ph0 ? 1.2 : 1.7) + (ph0 ? .6 : .9) * sm(live) : 0) : C.amp;   /* still while she edits */
    if (LAB) liveTags(on ? .5 + .5 * live : 0, ph, amp);
    const W = C.win, ny = Math.max(0, Math.min(Math.round(sy - W.m), Math.floor(C.topB - W.h))); if ((sy < W.y + W.m * .25 || sy + innerHeight > W.y + W.h - W.m * .25 || LY.back.o[1] !== W.y) && (ny !== W.y || LY.back.o[1] !== W.y)) { W.y = ny; for (const Ly of [LY.back, LY.over]) { Ly.o = [0, W.y];   /* moved by transform after the first placing: no layout per move and no layout shift (04.12: CLS 0.25–1 per move) */
      if (Ly.base == null) { place(Ly.cv, 0, W.y); Ly.base = W.y; } else Ly.cv.style.transform = 'translate3d(0,' + (W.y - Ly.base) + 'px,0)'; } }
    draw(LY.back, ph, pull, amp); if (LY.over.on) draw(LY.over, ph, pull, amp);
    if (inView(LY.hero.cv)) draw(LY.hero, ph, pull, amp);
    if (LY.end.on && inView(LY.end.cv)) draw(LY.end, ph, pull, amp);
  }
  let raf = 0; const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  /* the living cord (Karyna 14.12, «subtle organic motion»; ?live=0 turns it off to compare): scrolling the cord breathes all the time, very slowly
     (~1.7 px on a computer, 1.2 on a phone — «чуть больше», one breath in ~6 s: «мини покачивание», Karyna 14.12); scrolling adds up to 0.9 / 0.6 px more, across the cord, along long soft waves), and after the scroll it calms back to
     the breathing in about a second. Only two numbers go to the GPU each frame; nothing is measured or rebuilt. The eyelet, the bow and the card edges keep their weight 0 (C.w), so they do not move */
  let LEN = 0, LPH = 0, LSY = scrollY, LT = 0;
  function liveStep() { const now = performance.now(), dt = LT && now - LT < 200 ? now - LT : 16; LT = now;
    const v = Math.abs(scrollY - LSY) / dt; LSY = scrollY; const tg = clamp(v / 2.2);
    LEN = tg > LEN ? LEN + (tg - LEN) * (1 - Math.exp(-dt / 160)) : LEN * Math.exp(-dt / 600); if (LEN < .02 && tg < .02) LEN = 0;
    kick();   /* the breathing goes on while the page is open (the browser stops it in a hidden tab) */
    LPH += dt * .00105 * (1 + LEN * .8);   /* one slow breath every ~6 s, a little quicker while scrolling */ if (window.GL_RING_DBG) window.GL_RING_DBG.live = LEN; return LEN; }
  /* the tags ride on the cord: each knot moves exactly as the cord under it (the shader's own wave, at its spot), the paper swings about half
     a degree about the knot, a little out of step from tag to tag */
  const TSW = new WeakMap();
  function liveTags(e, ph, amp) { LV.forEach((d, i) => { const o = TSW.get(d) || '', t = d.querySelector('.lvl-t'); if (!e) { if (o) { d.style.translate = ''; if (t) t.style.rotate = ''; TSW.set(d, ''); } return; }
    const s0 = +d.dataset.at, c = C.cum; let lo = 0, hi = C.n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] > s0) hi = m; else lo = m; }
    const P = C.pts, q = P[Math.min(C.n - 1, lo + 1)], r = P[Math.max(0, lo - 1)], L = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, k = s0 * C.k;
    const dd = amp * C.w[lo] * (Math.sin(k * .01496 - ph) * .62 + Math.sin(k * .0242 + ph * 1.37 + 1.3) * .38);
    const tr = (-(q[1] - r[1]) / L * dd).toFixed(2) + 'px ' + ((q[0] - r[0]) / L * dd).toFixed(2) + 'px', ro = (e * 1.5 * Math.sin(ph * 1.9 + i * 1.7)).toFixed(2) + 'deg';
    if (o !== tr + ro) { d.style.translate = tr; if (t) t.style.rotate = ro; TSW.set(d, tr + ro); } }); }
  let PIN = false;   /* tags held on their stretches until the width or the language changes */
  /* while a card, a video or the menu is open the body is pinned and scrollY reads 0: anything measured then is off by the whole
     scroll, so nothing is rebuilt until the page is let go (04.12: after closing a card the cord stood a screen or more away) */
  const locked = () => document.body.style.position === 'fixed';
  let stale = false, acted = false;   /* acted: the visitor has touched the form or the questions */
  let rb = 0; const redo = () => { clearTimeout(rb); if (locked()) { stale = true; return; } stale = false; lastW = document.documentElement.clientWidth; lastVH = innerHeight;
    const old = C, tied = old && REV >= old.cum[old.n - 1] - 2; build();
    if (C !== old && (tied || PIN)) { if (tied) REV = C.cum[C.n - 1]; frame(); REV = revT; frame(); } };   /* a tied bow stays tied and the tip stays put when the cord's length changes */
  const rebuild = () => { clearTimeout(rb); rb = setTimeout(redo, 120); };
  /* a WebGL layer got its context back (T-01): its vertices are filled again by build(), then one frame draws it */
  function glRestored() { rebuild(); setTimeout(() => { if (LY) ['back', 'hero', 'end', 'over'].forEach(k => { LY[k].last = ''; }); kick(); }, 200); }


  /* ---- the editor (preview-ring.html?nit): the blocks are locked, only the line moves ---- */
  function editor() {
    H.classList.add('rg-edit');
    const NS = 'http://www.w3.org/2000/svg', mk = (t, c) => { const e = document.createElementNS(NS, t); if (c) e.setAttribute('class', c); return e; };
    const sv = mk('svg', 'rg-ed'), guide = mk('path', 'rg-guide'), hit = mk('path', 'rg-hit'), dots = mk('g'), hd = mk('g', 'rg-hd');
    const hl = mk('path', 'rg-hl'), hA = mk('circle', 'rg-h'), hB = mk('circle', 'rg-h'); hA.dataset.h = 'o'; hB.dataset.h = 'i'; hd.append(hl, hA, hB);
    const bk = mk('circle', 'rg-bk'), br = mk('circle', 'rg-br'), bl = mk('path', 'rg-hl'); sv.setAttribute('aria-hidden', 'true'); sv.append(guide, hit, hd, dots, bl, bk, br); document.body.appendChild(sv);
    const pan = document.createElement('div'); pan.className = 'rg-pan'; pan.setAttribute('role', 'region'); pan.setAttribute('aria-label', 'Редактор нити');
    pan.innerHTML = `<div class="rg-pan-h"><b>Нить: редактор</b><button type="button" data-a="fold" aria-expanded="true" title="Свернуть">—</button></div>
<div class="rg-pan-b"><p class="rg-bp"></p>
<p class="rg-help">Тяните точки. Нажмите на линию — новая точка. Двойной щелчок по точке — удалить. У выбранной точки две ручки: тяните их, чтобы изменить изгиб (дальше — шире дуга, поворот — направление). Белая точка — дальше нить под блоками, зелёная — поверх. Пунктир показывает нить под блоками. Бант двигается за тёмную точку на узле, крутится за круглую ручку над ним. Бирки уровней тяните куда угодно; щелчок по бирке — над линией (зелёная рамка) / под линией (пунктир).</p>
<div class="rg-sel"><p>Участок после выбранной точки:</p><div class="rg-row"><button type="button" data-a="under">Под блоками</button><button type="button" data-a="over">Поверх блоков</button></div>
<div class="rg-row"><button type="button" data-a="auto">Изгиб: авто</button><button type="button" data-a="del">Удалить точку</button></div>
<div class="rg-row"><button type="button" data-a="smooth1">Сгладить участок</button></div></div>
<div class="rg-row"><button type="button" data-a="smooth">Сгладить линию</button></div>
<label class="rg-th">Толщина <input type="range" min="1.5" max="6" step="0.25"> <output></output> px</label>
<div class="rg-row"><button type="button" data-a="undo">Отменить</button><button type="button" data-a="reset">Начать заново</button></div>
<div class="rg-row"><button type="button" data-a="bow">Бант: на место</button></div>
<div class="rg-row"><button type="button" data-a="clear">Убрать все точки</button><button type="button" data-a="file">${window.GL_RING_SAVE_URL ? 'Отправить Claude' : 'Скачать файл'}</button></div>
<div class="rg-row"><button type="button" data-a="view" class="rg-main">Посмотреть</button></div></div>`;
    document.body.appendChild(pan);
    if (innerWidth < 600) { pan.querySelector('.rg-pan-b').hidden = true; const f = pan.querySelector('[data-a=fold]'); f.setAttribute('aria-expanded', 'false'); f.textContent = '+'; }   /* on a phone it starts folded, out of the way */
    const vw = () => document.documentElement.clientWidth, ln = () => LINE && LINE[lineKey(vw())], undo = [];
    let sel = -1, drag = null, q = 0, thSnap = true;
    const save = () => { try { localStorage.setItem(LKEY, JSON.stringify(SAVE())); } catch (e) { /* private mode: it still works on this page */ } };
    const snap = () => { undo.push(JSON.stringify(LINE)); if (undo.length > 100) undo.shift(); };
    const redo = () => { if (!q) q = requestAnimationFrame(() => { q = 0; build(); }); };
    const ref = j => C && C.user && C.user.ref[j], kget = j => { const r = ref(j); return r && ln()[r[0]][r[1]]; }, kset = (j, v) => { const r = ref(j); ln()[r[0]][r[1]] = v; };
    function paint() {
      if (!C || !C.user) return; const { pts } = C, u = C.user, iEye = 0;
      sv.style.height = '0px'; const hgt = document.documentElement.scrollHeight; place(sv, 0, 0); sv.style.width = vw() + 'px'; sv.style.height = hgt + 'px';
      let g = ''; for (let j = 0; j < u.seg.length; j++) if (u.seg[j] === 'b') { const a = iEye + u.at[j], b = iEye + u.at[j + 1]; for (let i = a; i <= b; i += 2) g += (i === a ? 'M' : 'L') + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1); }
      guide.setAttribute('d', g);
      let h = ''; for (let i = iEye; i < pts.length; i += 3) h += (i === iEye ? 'M' : 'L') + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1); hit.setAttribute('d', h);
      const r = vw() < 600 ? 10 : 7;
      while (dots.childNodes.length > u.K.length) dots.lastChild.remove();
      while (dots.childNodes.length < u.K.length) dots.appendChild(mk('circle'));
      u.K.forEach((k, j) => { const c = dots.childNodes[j]; c.setAttribute('cx', k[0].toFixed(1)); c.setAttribute('cy', k[1].toFixed(1)); c.setAttribute('r', j === sel ? r + 3 : r); c.dataset.j = j;
        c.setAttribute('class', (u.KS[j].o ? 'o' : '') + (j === sel ? ' sel' : '')); });
      const okH = sel >= 0 && sel < u.K.length; hd.style.display = okH ? '' : 'none';
      if (okH) { const k = u.K[sel], a = u.HO[sel], b = u.HI[sel], hr = vw() < 600 ? 8 : 6;
        hl.setAttribute('d', `M${b[0].toFixed(1)} ${b[1].toFixed(1)}L${k[0].toFixed(1)} ${k[1].toFixed(1)}L${a[0].toFixed(1)} ${a[1].toFixed(1)}`);
        for (const [c, q] of [[hA, a], [hB, b]]) { c.setAttribute('cx', q[0].toFixed(1)); c.setAttribute('cy', q[1].toFixed(1)); c.setAttribute('r', hr); } }
      bk.setAttribute('cx', u.bowK[0].toFixed(1)); bk.setAttribute('cy', u.bowK[1].toFixed(1)); bk.setAttribute('r', vw() < 600 ? 12 : 9);
      const ra = (((ln() && ln().bow && ln().bow.r) || 0) - 90) * Math.PI / 180, RL = vw() < 600 ? 56 : 72, rp = [u.bowK[0] + Math.cos(ra) * RL, u.bowK[1] + Math.sin(ra) * RL];
      br.setAttribute('cx', rp[0].toFixed(1)); br.setAttribute('cy', rp[1].toFixed(1)); br.setAttribute('r', vw() < 600 ? 10 : 7);
      bl.setAttribute('d', `M${u.bowK[0].toFixed(1)} ${u.bowK[1].toFixed(1)}L${rp[0].toFixed(1)} ${rp[1].toFixed(1)}`);
      const L = ln(); pan.querySelector('.rg-bp').textContent = 'Сейчас: ' + (vw() < 600 ? 'телефон ' : vw() < 1024 ? 'планшет ' : 'компьютер ') + lineKey(vw()).slice(1) + ' px, ' + (CUR === 'uk' ? 'украинский' : 'русский') + '. У каждого размера и языка своя линия.';
      const rg = pan.querySelector('input'), th = C.th; if (document.activeElement !== rg) rg.value = th; pan.querySelector('output').textContent = (+th).toFixed(2).replace(/\.?0+$/, '');
      const ok = sel >= 0 && L && sel < u.KS.length; pan.querySelector('.rg-sel').hidden = !ok;
      if (ok) { const k = u.KS[sel], ring = sel === u.nP - 1;   /* the stretch into the ring always lies over the card */
        pan.querySelector('[data-a=auto]').disabled = !k.h; pan.querySelector('[data-a=del]').disabled = sel === 0 && u.nP === 1;
        for (const [w, on] of [['under', !k.o && !ring], ['over', !!k.o || ring]]) { const b = pan.querySelector(`[data-a=${w}]`); b.setAttribute('aria-pressed', on); b.disabled = ring; } }
      pan.querySelector('[data-a=undo]').disabled = !undo.length; pan.querySelector('[data-a=bow]').disabled = !(L && L.bow);
    }
    /* drag a point (it keeps to the section it is dropped in); near the screen edge the page scrolls along */
    dots.addEventListener('pointerdown', e => { const j = +e.target.dataset.j; if (!(j >= 0)) return; e.preventDefault(); snap(); sel = j; drag = { j }; e.target.setPointerCapture(e.pointerId); paint(); });
    dots.addEventListener('pointermove', e => { if (!drag) return; const k0 = kget(drag.j); kset(drag.j, Object.assign(fromDoc(clamp(e.pageX, 0, vw()), e.pageY, vw()), { o: k0.o }, k0.h ? { h: k0.h, l: k0.l } : {}));
      if (e.clientY < 70) scrollBy(0, -14); else if (e.clientY > innerHeight - 70) scrollBy(0, 14); redo(); });
    const end = () => { if (drag) { drag = null; save(); } }; dots.addEventListener('pointerup', end); dots.addEventListener('pointercancel', end);
    let hdrag = null;
    hd.addEventListener('pointerdown', e => { const w = e.target.dataset && e.target.dataset.h; if (!w || !(sel >= 0)) return; e.preventDefault(); snap(); hdrag = w; e.target.setPointerCapture(e.pointerId); });
    hd.addEventListener('pointermove', e => { if (!hdrag || !C || !C.user) return; const u = C.user, k = u.K[sel], W = vw(), q = kget(sel);
      const v = [e.pageX - k[0], e.pageY - k[1]], d = Math.max(4, Math.hypot(v[0], v[1])), a = u.HO[sel], b = u.HI[sel];
      const lo = Math.hypot(a[0] - k[0], a[1] - k[1]), li = Math.hypot(b[0] - k[0], b[1] - k[1]);
      if (hdrag === 'o') { q.h = [+(v[0] / W).toFixed(5), +(v[1] / W).toFixed(5)]; q.l = +(li / W).toFixed(5); }
      else { q.h = [+(-v[0] / d * lo / W).toFixed(5), +(-v[1] / d * lo / W).toFixed(5)]; q.l = +(d / W).toFixed(5); }
      if (e.clientY < 70) scrollBy(0, -14); else if (e.clientY > innerHeight - 70) scrollBy(0, 14); redo(); });
    const hend = () => { if (hdrag) { hdrag = null; save(); } }; hd.addEventListener('pointerup', hend); hd.addEventListener('pointercancel', hend);
    /* the bow: drag the square-ish handle on its knot anywhere; «Бант: на место» puts it back */
    let bdrag = false;
    bk.addEventListener('pointerdown', e => { e.preventDefault(); snap(); bdrag = true; sel = -1; bk.setPointerCapture(e.pointerId); });
    bk.addEventListener('pointermove', e => { if (!bdrag) return; const r0 = ln().bow && ln().bow.r; ln().bow = Object.assign(fromDoc(clamp(e.pageX, 0, vw()), e.pageY, vw()), r0 ? { r: r0 } : {});
      if (e.clientY < 70) scrollBy(0, -14); else if (e.clientY > innerHeight - 70) scrollBy(0, 14); redo(); });
    const bend = () => { if (bdrag) { bdrag = false; save(); } }; bk.addEventListener('pointerup', bend); bk.addEventListener('pointercancel', bend);
    /* turn the bow: the round handle above the knot goes round it */
    let rdrag = false;
    br.addEventListener('pointerdown', e => { e.preventDefault(); snap(); rdrag = true; sel = -1; br.setPointerCapture(e.pointerId); });
    br.addEventListener('pointermove', e => { if (!rdrag || !C || !C.user) return; const k = C.user.bowK, L = ln();
      if (!L.bow) L.bow = fromDoc(k[0], k[1], vw());
      let r = Math.round(Math.atan2(e.pageY - k[1], e.pageX - k[0]) * 180 / Math.PI + 90); if (r > 180) r -= 360; L.bow.r = r; redo(); });
    const rend = () => { if (rdrag) { rdrag = false; save(); } }; br.addEventListener('pointerup', rend); br.addEventListener('pointercancel', rend);
    dots.addEventListener('dblclick', e => { const j = +e.target.dataset.j; if (j >= 0) del(j); });
    /* a tap on the line (not a swipe to scroll) adds a point there, between its neighbours */
    let down = null; hit.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, e.timeStamp]; });
    hit.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || e.timeStamp - down[2] > 500) return; down = null;
      const { pts } = C, u = C.user; let bi = 0, bd = 1e18; for (let i = 0; i < pts.length; i++) { const d = (pts[i][0] - e.pageX) ** 2 + (pts[i][1] - e.pageY) ** 2; if (d < bd) { bd = d; bi = i; } }
      let j = 0; while (j < u.at.length - 2 && u.at[j + 1] <= bi) j++;
      /* stretch j runs from her point j (before the ring) or from the ring / her point j−nP−1 (after it) */
      const L = ln(), nk = Object.assign(fromDoc(pts[bi][0], pts[bi][1], vw()), { o: u.seg[j] === 'b' ? 0 : 1 }); snap();
      if (j < u.nP) { L.pre.splice(j + 1, 0, nk); sel = j + 1; } else { const at = Math.min(j - u.nP, L.pts.length); L.pts.splice(at, 0, nk); sel = L.pre.length + at; }
      save(); build(); });
    /* «Сгладить»: her points stay where they are; only the bends at them change, so the cord bends as little as it can between them
       (least bending energy, like a springy wire threaded through her points). «Сгладить участок» does this at the chosen point and its neighbours */
    function smooth(js) {
      const u = C.user, n = u.K.length, W = vw(), K = u.K, HO = u.HO.map(a => a.slice()), HI = u.HI.map(a => a.slice());
      const inner = j => j >= 0 && j < n - 1 && j !== u.nP - 1, dd = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);   /* the eyelet sits between pre and pts */
      const seg = j => { const a = K[j], b = HO[j], c = HI[j + 1], d = K[j + 1]; let e = 0;   /* ∫ curvature² ds of one cubic stretch */
        for (let s = 0; s < 24; s++) { const t = (s + .5) / 24, m = 1 - t;
          const dx = 3 * (m * m * (b[0] - a[0]) + 2 * m * t * (c[0] - b[0]) + t * t * (d[0] - c[0])), dy = 3 * (m * m * (b[1] - a[1]) + 2 * m * t * (c[1] - b[1]) + t * t * (d[1] - c[1]));
          const ex = 6 * (m * (c[0] - 2 * b[0] + a[0]) + t * (d[0] - 2 * c[0] + b[0])), ey = 6 * (m * (c[1] - 2 * b[1] + a[1]) + t * (d[1] - 2 * c[1] + b[1]));
          const v = Math.hypot(dx, dy) || 1e-6, k = (dx * ey - dy * ex) / (v * v * v); e += k * k * v / 24; }
        return e; };
      const cost = j => (inner(j - 1) ? seg(j - 1) : 0) + (inner(j) ? seg(j) : 0);
      const set = (j, th, lo, li) => { const c = Math.cos(th), s = Math.sin(th); HO[j] = [K[j][0] + c * lo, K[j][1] + s * lo]; HI[j] = [K[j][0] - c * li, K[j][1] - s * li]; };
      const ok = js.filter(j => j >= 0 && j < n && kget(j) && (inner(j - 1) || inner(j)));
      for (let sw = 0; sw < 12; sw++) for (const j of ok) {
        const lmx = inner(j) ? dd(K[j], K[j + 1]) : 0, lmi = inner(j - 1) ? dd(K[j], K[j - 1]) : 0;
        let th = Math.atan2(HO[j][1] - K[j][1], HO[j][0] - K[j][0]), lo = dd(K[j], HO[j]), li = dd(K[j], HI[j]), best = cost(j);
        const turn = inner(j - 1) && inner(j);   /* next to the eyelet or the bow only the length on her side may change, the direction stays */
        for (const st of [.12, .05, .02]) for (const [a, f, g] of [[st, 1, 1], [-st, 1, 1], [0, 1 + st * 2, 1], [0, 1 - st * 2, 1], [0, 1, 1 + st * 2], [0, 1, 1 - st * 2]]) { if (a && !turn) continue;
          const lo2 = lmx ? clamp(lo * f, lmx * .2, lmx * .6) : lo, li2 = lmi ? clamp(li * g, lmi * .2, lmi * .6) : li;   /* the same limits the line keeps */
          set(j, th + a, lo2, li2); const e = cost(j); if (e < best - 1e-9) { best = e; th += a; lo = lo2; li = li2; } else set(j, th, lo, li); }
      }
      for (const j of ok) { const q = kget(j), lo = dd(K[j], HO[j]); q.h = [+((HO[j][0] - K[j][0]) / W).toFixed(5), +((HO[j][1] - K[j][1]) / W).toFixed(5)]; q.l = +(dd(K[j], HI[j]) / W).toFixed(5); if (!lo) delete q.h; }
    }
    function del(j) { const r = ref(j), L = ln(); if (!r || (r[0] === 'pre' && L.pre.length <= 1)) return; snap(); L[r[0]].splice(r[1], 1); sel = -1; save(); build(); }
    addEventListener('keydown', e => { if ((e.key === 'Delete' || e.key === 'Backspace') && sel >= 0 && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); del(sel); }
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') { e.preventDefault(); act('undo'); } });
    const rg = pan.querySelector('input');
    rg.addEventListener('input', () => { if (thSnap) { snap(); thSnap = false; } ln().w = +rg.value; redo(); });
    rg.addEventListener('change', () => { thSnap = true; save(); });
    function act(a) {
      const L = ln();
      if (a === 'fold') { const b = pan.querySelector('.rg-pan-b'), f = pan.querySelector('[data-a=fold]'); b.hidden = !b.hidden; f.setAttribute('aria-expanded', !b.hidden); f.textContent = b.hidden ? '+' : '—'; return; }
      if ((a === 'under' || a === 'over') && L && sel >= 0) { snap(); kget(sel).o = a === 'over' ? 1 : 0; }
      else if (a === 'del') return del(sel);
      else if (a === 'auto' && L && sel >= 0) { snap(); const k = kget(sel); delete k.h; delete k.l; }
      else if ((a === 'smooth' || a === 'smooth1') && L && C && C.user) { snap(); smooth(a === 'smooth' ? C.user.K.map((k, j) => j) : [sel - 1, sel, sel + 1]); }
      else if (a === 'bow' && L) { snap(); delete L.bow; }
      else if (a === 'undo') { if (!undo.length) return; LINE = JSON.parse(undo.pop()); sel = -1; }
      else if (a === 'reset') { if (!confirm('Начать заново? Линия для этого размера экрана вернётся к исходной.')) return; snap(); const rk = lineKey(vw()); if (window.GL_RING_LINE && GL_RING_LINE[rk]) LINE[rk] = JSON.parse(JSON.stringify(GL_RING_LINE[rk])); else delete LINE[rk]; sel = -1; }
      else if (a === 'clear') { if (!confirm('Убрать все точки после кольца? Останется нить от кольца прямо к банту.')) return; snap(); L.pts = []; sel = -1; }
      else if (a === 'file' && window.GL_RING_SAVE_URL) { save(); fetch(GL_RING_SAVE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(SAVE()) }).then(r => alert(r.ok ? 'Отправлено на компьютер' : 'Не отправилось: ' + r.status), () => alert('Не отправилось: нет связи с компьютером')); return; }
      else if (a === 'file') { const bl = new Blob([JSON.stringify(SAVE(), null, 1)], { type: 'application/json' }), u = URL.createObjectURL(bl), el = document.createElement('a');
        el.href = u; el.download = 'nit-liniya.json'; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); return; }
      else if (a === 'view') { save(); location.href = location.pathname; return; }
      save(); build();
    }
    pan.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) act(b.dataset.a); });
    return { paint };
  }

  /* ---- everything else: a quiet appearance (fade and 12 px rise), once, as it comes into view ---- */
  function appear() {
    const sel = 'main section:not(.hero) :is(.eyebrow, h2, .hint, .sub), #tline, #rline, .rq-grid, .stories, .pbox-wrap, .qa, #aform, .contacts, .picks';
    const els = $$(sel).filter(e => !e.closest('.hero') && getComputedStyle(e).transform === 'none' && getComputedStyle(e).animationName === 'none');
    if (RM || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight) return; e.classList.add('rg-ap'); io.observe(e); });
  }

  function init() {
    if (EDIT) ED = editor(); else appear();
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', () => { const w = document.documentElement.clientWidth; if (w !== lastW) PIN = acted = false; if (w !== lastW || Math.abs(innerHeight - lastVH) > 140) rebuild(); else kick(); });
    /* the text can get wider without the page getting taller (the other language, the web fonts arriving): the line keeps off it */
    new MutationObserver(() => { SAVE(); LINE = pickLang(); PIN = acted = false; rebuild(); if (typeof ED !== 'undefined' && ED && ED.paint) ED.paint(); }).observe(H, { attributes: true, attributeFilter: ['data-lang'] }); if (document.fonts) document.fonts.ready.then(() => rebuild());
    if ('ResizeObserver' in window) { let h0 = 0; new ResizeObserver(() => { const h = document.body.scrollHeight; if (!locked() && Math.abs(h - h0) > 4) { h0 = h; rebuild(); } }).observe(document.body); }
    new MutationObserver(() => { if (stale && !locked()) rebuild(); }).observe(document.body, { attributes: true, attributeFilter: ['style'] });
    document.fonts && document.fonts.ready.then(rebuild); addEventListener('load', rebuild);
    strip.complete ? rebuild() : strip.addEventListener('load', rebuild);
    /* the form or the questions changed size (a switch, a message, an answer opening): redrawn right in the observer, before the frame is
       painted, so the cord never lags behind. Redrawing resizes neither, so no loop */
    const box = [$('#aform'), $('#faq')].filter(Boolean); if ('ResizeObserver' in window) { let was = ''; const size = () => box.map(e => e.offsetHeight).join() + (bookNow() || '');
      const ro = new ResizeObserver(() => { const k = size(); if (was && k !== was && C) { PIN = acted; FAST = true; try { redo(); } finally { FAST = false; } } if (!locked()) was = k; }); box.forEach(e => { ro.observe(e); for (const t of ['pointerdown', 'keydown']) e.addEventListener(t, () => { acted = true; }, true); }); }
    window.GL_ring = { redo: f => { FAST = !!f; try { redo(); } finally { FAST = false; } },
      /* the thread lab (nit-lab.html) hands over a line it rebuilt from today's blocks */ setLine: o => { ALL = JSON.parse(JSON.stringify(o)); LINE = pickLang(); mapKey = ''; maps = {}; redo(); }, line: () => C && { pts: C.pts, rng: C.rng, eye: C.iEye, lv: LV.map(d => [+d.dataset.f, parseFloat(d.style.left), parseFloat(d.style.top)]) }, marks: () => Object.assign(Object.fromEntries(SECS().map(s => [s.id, marks(s)])), { _t: Object.fromEntries(SECS().map(s => [s.id, texts(s)])), _w: innerWidth }), c: () => C && { n: C.n, L: Math.round(C.cum[C.n - 1]), iEye: C.iEye, win: C.win, rev: REV, tip: C.pts[Math.max(0, C.cum.findIndex(v => v >= REV))] }, at: L => C && C.pts[Math.max(0, C.cum.findIndex(v => v >= L))], frame };
  }
  /* «Направления» is pulled up while the page is still hidden, not after Dayana's card has landed and the cord's picture arrived
     (06.12, L1: on a computer everything under it jumped 125 px some 0.2-0.6 s after the page was shown); the margin changes
     neither observed box's size, so the observer does not loop */
  const trimEarly = () => { trimLangs(); document.addEventListener('gl-content', trimLangs); if (document.fonts) document.fonts.ready.then(trimLangs);
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(trimLangs); document.querySelectorAll('#langs .line, #langs .ltests').forEach(e => ro.observe(e)); } };
  /* Dayana's card on a computer (Karyna 10.12): under the cursor it sways a little round its eyelet, so the cord does not move;
     when the cursor leaves, the swing dies down to rest. --sw turns the card in css/gl-system.css */
  { const dc = $('.hero .dcard'), fine = matchMedia('(hover:hover) and (pointer:fine)');
    if (dc && !RM && !EDIT && H.dataset.edit !== '1') { let on = false, amp = 0, t0 = 0, id = 0;
      const step = now => { amp += ((on ? .7 : 0) - amp) * (on ? .03 : .045);
        if (!on && amp < .01) { dc.style.removeProperty('--sw'); id = 0; return; }
        dc.style.setProperty('--sw', (amp * Math.sin((now - t0) / 2600 * 2 * Math.PI)).toFixed(3) + 'deg'); id = requestAnimationFrame(step); };
      dc.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || !fine.matches) return; on = true; if (!id) { t0 = performance.now(); id = requestAnimationFrame(step); } });
      dc.addEventListener('pointerleave', () => { on = false; }); } }
  /* measure only once Dayana's card has landed (it flies in) and the content has been laid */
  const go = (k = 0) => { const thr = $('.hero .thread');
    if (H.classList.contains('gl-wait') || (!RM && thr && !thr.classList.contains('landed') && k < 40)) return setTimeout(() => go(k + 1), 80); init(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { trimEarly(); go(); }); else { trimEarly(); go(); }
})();
