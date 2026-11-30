/* Green Languages: the site content comes from Dayana's app.
   data/content.json is the starting content; rows saved in the app (Supabase, table content) go over it.
   Each block on a page is rebuilt only if that page has it, so every page loads the same file. */
(() => {
  const SB_URL = 'https://oogwxvcbjpyspoiuxkyd.supabase.co';
  const SB_KEY = 'sb_publishable_ROraU3g_C8onjVmDRIplSA_1uhGPH7X'; // public key: reading only, writing needs Dayana's login
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const L = (o, fb) => { o = o || {}; return '<span data-l="ru">' + esc(o.ru || fb || '') + '</span><span data-l="uk">' + esc(o.uk || o.ru || fb || '') + '</span>'; };
  const eur = n => (n == null || n === '' ? '' : n + ' €');
  const FROM = n => L({ ru: 'от ' + eur(n), uk: 'від ' + eur(n) });
  /* pictures saved in the app before the lossless WebP versions existed still name the PNG: the PNG stays in the repository, the lighter WebP is shown */
  const WEBP = { 'img/intensive-de.png': 'img/intensive-de.webp' };
  const img = s => (/^https?:/.test(s) ? s : (WEBP[s] || s)); // uploaded photos are full URLs, the starting ones are relative
  /* a link written in the app may only lead to a web page, a file of the site, mail or phone — never «javascript:» or other schemes */
  const safeUrl = u => { u = String(u == null ? '' : u).trim(); return /^(https?:|mailto:|tel:)/i.test(u) || (u && !/^[a-z][\w+.-]*:/i.test(u) && !/^\/\//.test(u)) ? u : '#'; };

  /* the requests were started in <head> (window.GL_EARLY); pages without that snippet ask here */
  async function load() {
    const E = window.GL_EARLY || {
      base: fetch('data/content.json', { cache: 'no-cache', priority: 'high' }).then(r => r.json()).catch(() => ({})),
      rows: fetch(SB_URL + '/rest/v1/content?select=key,data&key=neq.trash&apikey=' + SB_KEY, { cache: 'no-store', priority: 'high' }).then(r => r.ok ? r.json() : null).catch(() => null) };
    let base = (await E.base) || {};
    const rows = await E.rows;
    try {
      if (rows) rows.forEach(row => { if (!row || !row.key || row.data == null) return; const b = base[row.key], d = row.data;
        if (Array.isArray(b) && Array.isArray(d)) { const byId = {}; b.forEach(x => { if (x && x.id) byId[x.id] = x; }); base[row.key] = d.map(x => (x && x.id && byId[x.id]) ? Object.assign({}, byId[x.id], x) : x); return; }
        base[row.key] = (b && d && typeof b === 'object' && typeof d === 'object' && !Array.isArray(b) && !Array.isArray(d)) ? Object.assign({}, b, d) : d; });
    } catch (e) { /* a broken row: the starting content stays */ }
    return { c: base, live: !!rows };
  }

  const visible = a => (a || []).filter(x => !x.hidden);
  /* a list Dayana emptied in the app (everything deleted or hidden) takes its section away, with the menu links to it,
     instead of leaving the old cards written in the page; filling it again brings the section back */
  const toggle = (el, off) => { if (el) el.style.display = off ? 'none' : ''; };
  function emptySection(id, list) {
    const off = Array.isArray(list) && !visible(list).length;
    toggle($('#' + id), off);
    $$('a[href="#' + id + '"],a[href$="index.html#' + id + '"]').forEach(a => toggle(a.closest('li') || a, off));
    return off;
  }

  /* ---------- teachers ---------- */
  function teacherCard(t, i) {
    const lang = t.lang || {};
    return '<button class="tcard t' + i + '" type="button" aria-pressed="false" data-id="' + esc(t.id) + '"><span class="swing"><span class="flip"><span class="front"><span class="pc">'
      + '<img class="pc-ph"' + (t.img ? ' src="' + esc(img(t.img)) + '"' : '') + ' alt="' + esc((t.name || {}).ru) + ', преподаватель" loading="lazy"><img class="pc-fr" src="img/kit/frame.webp" alt="" aria-hidden="true" loading="lazy">'
      + '<span class="pc-nm">' + L(t.name) + '</span></span></span><span class="back"><span><b>' + L(t.name) + '</b><i>' + L(lang) + '</i>' + L(t.short) + '</span></span></span></span></button>';
  }
  function renderTeachers(c) {
    if (emptySection('team', c.teachers)) { $$('.team-row[data-lang],#tg').forEach(r => toggle(r.closest('section') || r, true)); return; }
    const T = visible(c.teachers); if (!T.length) return;
    const tl = $('#tline');
    if (tl) { $$('.tcard', tl).forEach(n => n.remove()); tl.insertAdjacentHTML('beforeend', T.map(teacherCard).join('')); window.GL_decorate && window.GL_decorate(); }
    const tg = $('#tg');
    if (tg) tg.innerHTML = T.map(t => '<a href="prepodavatel.html?id=' + encodeURIComponent(t.id) + '" data-langs="' + esc((t.langs || []).join(' ')) + '"><span class="pc"><img class="pc-ph"' + (t.img ? ' src="' + esc(img(t.img)) + '"' : '') + ' alt="' + esc(t.name.ru) + '" loading="lazy"><img class="pc-fr" src="img/kit/frame.webp" alt="" aria-hidden="true" loading="lazy"><span class="pc-nm">' + L(t.name) + '</span></span><small>' + L(t.lang) + '</small></a>').join('');
    $$('.team-row[data-lang]').forEach(row => {
      const lg = row.dataset.lang, list = T.filter(t => (t.langs || []).includes(lg)); toggle(row.closest('section') || row, !list.length); if (!list.length) return;
      row.innerHTML = list.map(t => '<figure><a href="prepodavatel.html?id=' + encodeURIComponent(t.id) + '"><span class="pc"><img class="pc-ph"' + (t.img ? ' src="' + esc(img(t.img)) + '"' : '') + ' alt="' + esc(t.name.ru) + '" loading="lazy"><img class="pc-fr" src="img/kit/frame.webp" alt="" aria-hidden="true" loading="lazy"><span class="pc-nm">' + L(t.name) + '</span></span></a><figcaption>' + L(t.short) + '</figcaption></figure>').join('');
    });
    const pd = $('#pf-data');
    if (pd) {
      const D = {}; T.forEach(t => D[t.id] = { img: img(t.img).replace(/^img\//, ''), abs: /^https?:/.test(t.img) ? t.img : '', name: [t.name.ru, t.name.uk], lang: [t.lang.ru, t.lang.uk], lv: t.lv || '', langs: t.langs || ['en'],
        exp: [t.exp.ru, t.exp.uk], spec: [t.spec.ru, t.spec.uk], bio: [t.bio.ru, t.bio.uk], certs: t.certs || [], video: t.video || '' });
      window.GL_profile && window.GL_profile(D);
    }
  }

  /* ---------- prices ---------- */
  function renderPrices(c) {
    const P = c.prices; if (!P) return;
    const keys = ['group', 'pair', 'ind', 'club', 'exam'];
    // main page: five price cards, each has an en and a de sum
    $$('#pline .pitem').forEach((it, i) => { const k = keys[i]; if (!k) return; ['en', 'de'].forEach(lg => { const s = $('.sum [data-p="' + lg + '"]', it); if (s && P[lg] && P[lg][k] != null) s.innerHTML = FROM(P[lg][k]); }); });
    // prices page rows
    $$('.prow').forEach(row => { const a = $('[data-go-fmt]', row); if (!a) return; const k = keys[+a.dataset.goFmt]; ['en', 'de'].forEach(lg => { const s = $('.sum [data-p="' + lg + '"]', row); if (s && P[lg] && P[lg][k] != null) s.innerHTML = FROM(P[lg][k]); }); });
    // language page cards: «Выбрать» buttons carry the format
    $$('.card [data-go-lang][data-go-fmt]').forEach(a => { const lg = a.dataset.goLang, k = keys[+a.dataset.goFmt], card = a.closest('.card'), s = card && $('.sum', card);
      if (s && !card.dataset.club && P[lg] && P[lg][k] != null && k !== 'club') s.innerHTML = FROM(P[lg][k]); });
    // the language polaroids on the main page: «от 15 €»
    if (P.cardFrom) {
      $$('.lback').forEach(b => { const lg = (b.id || '').replace('lb-', ''); const bb = $('p b', b); if (bb && P.cardFrom[lg] != null) bb.innerHTML = L({ ru: 'от ' + eur(P.cardFrom[lg]) + ' за урок', uk: 'від ' + eur(P.cardFrom[lg]) + ' за урок' }); });
      $$('#line .hang').forEach(h => { const lg = h.classList.contains('de') ? 'de' : 'en', n = $('.rnote-t', h); if (n && P.cardFrom[lg] != null) n.innerHTML = L({ ru: 'от ' + eur(P.cardFrom[lg]) + ' · курсы →', uk: 'від ' + eur(P.cardFrom[lg]) + ' · курси →' }); });
    }
    // clubs (club pages)
    $$('[data-clubs]').forEach(box => { const lg = box.dataset.clubs, list = (P.clubs || {})[lg]; if (!list || !list.length) return;
      box.innerHTML = list.map(cl => '<div class="card" data-club="1"><span class="num">' + esc(cl.lv) + '</span><h3>' + L(cl.name) + '</h3><p>' + L(cl.when) + '</p><span class="sum">' + eur(cl.price) + '</span><span class="per">' + L({ ru: 'за занятие', uk: 'за заняття' }) + '</span>'
        + (cl.pack ? '<p>' + L({ ru: 'Абонемент: ' + eur(cl.pack) + ' за 4 занятия', uk: 'Абонемент: ' + eur(cl.pack) + ' за 4 заняття' }) + '</p>' : '')
        + '<a class="btn btn-ghost" href="#book" data-go-lang="' + lg + '" data-go-fmt="3">' + L({ ru: 'Записаться в клуб', uk: 'Записатися в клуб' }) + '</a></div>').join(''); });
  }

  /* ---------- reviews ---------- */
  function renderReviews(c) {
    if (emptySection('reviews', c.reviews)) return;
    const R = visible(c.reviews); if (!R.length) return;
    const g = $('.rq-grid');
    if (g) {
      const star = R.filter(r => r.star && r.q);
      toggle(g, !star.length); toggle($('.rq-nav[data-row=".rq-grid"]'), !star.length);   /* no quote marked ★: no strip, «Все отзывы» stays */
      if (star.length) g.innerHTML = star.map((r, i) => '<button class="rq" type="button" data-shot="' + esc(img(r.shot)) + '" data-alt="' + esc(r.alt || 'Отзыв') + '"><img class="tape" src="img/kit/tape-' + (i % 2 ? 1 : 2) + '.png" alt="" aria-hidden="true"><span class="rq-mark" aria-hidden="true">“</span><span class="rq-q">' + esc(r.q) + '</span><span class="rq-by"><i>' + L(r.by) + '</i></span><span class="rq-see">' + L({ ru: 'переписка ↗', uk: 'листування ↗' }) + '</span></button>').join('');
    }
    const gg = $('#gallery .gallery-grid');
    if (gg) {
      const shots = R.filter(r => r.shot);
      gg.innerHTML = shots.map(r => '<figure class="rv-print gl" data-lg="' + esc(r.lang || '') + '"><img class="shot" src="' + esc(img(r.shot)) + '" alt="' + esc(r.alt || 'Отзыв') + '" loading="lazy" width="512" height="640"></figure>').join('');
      $$('.rv-n').forEach(n => n.textContent = shots.length);
      window.GL_decorate && window.GL_decorate();
    }
  }

  /* ---------- FAQ (main page) ---------- */
  function renderFaq(c) {
    if (emptySection('faq', c.faq)) return;
    const F = visible(c.faq); const box = $('#faq .qa'); if (!box || !F.length) return;
    box.innerHTML = F.map(f => '<details><summary><span>' + L(f.q) + '</span><i aria-hidden="true"></i></summary><p>' + L(f.a) + '</p></details>').join('');
  }

  /* ---------- contacts: every Telegram / WhatsApp / Instagram link on the page ---------- */
  function renderContacts(c) {
    const C = c.contacts; if (!C) return;
    const tg = (C.telegram || '').replace(/^@/, '').replace(/[^\w.]/g, ''), wa = (C.whatsapp || '').replace(/\D/g, ''), ig = (C.instagram || '').replace(/^@/, '').replace(/[^\w.]/g, '');
    $$('a[href*="t.me/"],a[href*="telegram.me/"]').forEach(a => { if (tg) a.href = 'https://t.me/' + tg; });
    $$('a[href*="wa.me/"]').forEach(a => { if (wa) a.href = 'https://wa.me/' + wa; else a.hidden = true; });
    $$('a[href*="instagram.com/"]').forEach(a => { if (ig) a.href = 'https://www.instagram.com/' + ig + '/'; });
    window.GL_CONTACTS = { tg, wa };
    /* no WhatsApp number in the app: the second way of sending a request disappears, Telegram stays */
    $$('input[name=via][value=wa]').forEach(r => { const l = r.closest('label'); if (l) l.hidden = !wa; });
  }

  /* ---------- intensives list ---------- */
  function renderIntensives(c) {
    const box = $('[data-intensives]'); if (!box) return;
    const I = visible(c.intensives).filter(i => i.status !== 'finished'); if (!I.length) { box.innerHTML = '<p class="lead">' + L({ ru: 'Новые интенсивы появятся здесь.', uk: 'Нові інтенсиви з’являться тут.' }) + '</p>'; return; }
    box.innerHTML = I.map(i => '<div class="card icard" style="margin-top:24px">' + (i.img ? '<img src="' + esc(img(i.img)) + '" alt="" loading="lazy">' : '') + '<div><span class="badge">' + L(i.status === 'record' ? { ru: 'Запись', uk: 'Запис' } : { ru: 'Скоро старт', uk: 'Незабаром старт' }) + '</span><h3 style="margin-top:12px">' + L(i.title) + '</h3><p>' + L(i.desc) + '</p>'
      + '<span class="sum">' + esc(eur(i.price)) + '</span>' + (i.url ? '<a class="btn btn-lg" href="' + esc(safeUrl(i.url)) + '">' + L({ ru: 'Подробнее', uk: 'Докладніше' }) + '</a>' : '') + '</div></div>').join('');
  }

  /* ---------- the intensive's own page: price comes from the app (the page was written with 39 €) ---------- */
  function renderIntensivePage(c) {
    const file = (location.pathname.split('/').pop() || '').toLowerCase();
    const it = (c.intensives || []).find(i => i && i.url && String(i.url).toLowerCase() === file); if (!it) return;
    window.GL_INTENSIVE = it;
    if (it.price == null || it.price === '' || isNaN(+it.price)) return;
    const price = (+it.price) + ' €';
    $$('[data-buy] [data-l], .card .sum, .pg-hero .sub [data-l]').forEach(n => { n.textContent = n.textContent.replace(/\d+(?:[.,]\d+)?\s*€/, price); });
  }

  /* ---------- first screen: line above, title, text, number of students, photo and video of Dayana ---------- */
  const br = o => { o = o || {}; const f = x => esc(x).replace(/\n/g, '<br>'); return '<span data-l="ru">' + f(o.ru) + '</span><span data-l="uk">' + f(o.uk || o.ru) + '</span>'; };
  function renderAbout(c) {
    const A = c.about; if (!A) return;
    const n = String(A.students || '').replace(/\D/g, '');   /* a number only */
    if (n) $$('.note [data-l]').forEach(s => { s.innerHTML = s.innerHTML.replace(/\d+\+ (учеников|учнів)/, n + '+ $1'); });
    const hero = $('#hero'); if (!hero) return;
    if (A.eyebrow && A.eyebrow.ru) { const e = $('.copy .eyebrow', hero); if (e) e.innerHTML = L(A.eyebrow); }
    if (A.title && A.title.ru) { const h = $('#hero-h'); if (h) h.innerHTML = br(A.title); }
    if (A.sub && A.sub.ru) { const s = $('.copy .sub', hero); if (s) s.innerHTML = L(A.sub); }
    if (A.photo) { const ph = $('.dphoto', hero); if (ph && ph.getAttribute('src') !== A.photo) ph.src = img(A.photo); }
    if (A.video) { const v = $('#video'); if (v && v.getAttribute('src') !== A.video) v.src = img(A.video); }
  }

  /* ---------- results of students (main page: cards and «Было / Стало») ---------- */
  function renderResults(c) {
    if (emptySection('results', c.results)) return;
    const R = visible(c.results), line = $('#rline'), box = $('.stories'); if (!R.length || !line || !box) return;
    $$('.rcard', line).forEach(n => line.removeChild(n));
    line.insertAdjacentHTML('beforeend', R.map((r, i) => '<div class="rcard r' + i + '" role="button" tabindex="0" data-id="' + esc(r.id) + '"><span class="swing"><span class="pc"><img class="pc-ph"' + (r.img ? ' src="' + esc(img(r.img)) + '"' : '') + ' alt="' + esc((r.name || {}).ru) + ', ученица Green Languages" loading="lazy"><img class="pc-fr" src="img/kit/frame.webp" alt="" aria-hidden="true" loading="lazy"><span class="pc-nm">' + L(r.name) + '</span></span></span></div>').join(''));
    box.innerHTML = R.map((r, i) => '<div class="story s' + i + '"><h3>' + L(r.title) + '</h3><span class="who">' + L(r.who) + '</span><p><b>' + L({ ru: 'Было:', uk: 'Було:' }) + '</b> ' + L(r.before) + '</p><p><b>' + L({ ru: 'Стало:', uk: 'Стало:' }) + '</b> ' + L(r.after) + '</p>'
      + (r.video ? '<p><a href="' + esc(safeUrl(img(r.video))) + '" target="_blank" rel="noopener">' + L({ ru: '▶ Видео-история', uk: '▶ Відеоісторія' }) + '</a></p>' : '') + '</div>').join('');
    window.GL_decorate && window.GL_decorate(); window.GL_storiesShown && window.GL_storiesShown();
  }

  /* ---------- course texts on the language pages ---------- */
  function renderCourses(c) {
    const K = c.courses; if (!K) return;
    $$('[data-course]').forEach(el => { const [lg, k] = el.dataset.course.split('.'), v = K[lg] && K[lg][k]; if (v && v.ru) el.innerHTML = L(v); });
  }

  /* ---------- groups being formed (language pages) ---------- */
  const TIMES = { morning: { ru: 'утро', uk: 'ранок' }, day: { ru: 'день', uk: 'день' }, evening: { ru: 'вечер', uk: 'вечір' } };
  function renderGroups(c) {
    const G = visible(c.groups);
    $$('[data-groups]').forEach(box => { const list = G.filter(g => g.lang === box.dataset.groups); if (!list.length) return;
      box.innerHTML = list.map(g => '<span class="chip">' + esc(g.level || '') + ' · ' + (g.times || []).map(t => L(TIMES[t] || { ru: t, uk: t })).join(', ') + (g.note && g.note.ru ? ' · ' + L(g.note) : '') + '</span>').join(''); });
  }

  /* ---------- level tests: questions edited in the app ---------- */
  function renderTests(c) {
    const T = c.tests; if (!T || !window.GL_testData) return;
    const lg = /test-de/.test(location.pathname) ? 'de' : 'en'; if (Array.isArray(T[lg]) && T[lg].length) window.GL_testData(T[lg]);
  }

  /* a name written on a polaroid stays on one line: a name too long for the card gets a smaller hand, never a cut
     (measured on a canvas, so cards that are not on screen yet are fitted too) */
  function fitNames() {
    const cx = document.createElement('canvas').getContext('2d');
    $$('.pc-nm').forEach(nm => {
      const cs = getComputedStyle(nm), card = nm.closest('.pc'), w = card ? card.clientWidth : 0;
      const share = w ? parseFloat(cs.fontSize) / w : 0.13;   /* font size as a share of the card width (13cqw by design) */
      cx.font = '100px ' + cs.fontFamily;
      const parts = $$(':scope > [data-l]', nm);
      (parts.length ? parts : [nm]).forEach(el => {
        el.style.fontSize = '';
        const k = cx.measureText(el.textContent.trim()).width / 100, room = 0.86;   /* the name may take 86% of the card */
        if (k * share > room) el.style.fontSize = (room / (k * share)).toFixed(3) + 'em';
      });
    });
  }
  const fonts = () => (document.fonts ? document.fonts.ready : Promise.resolve());
  fonts().then(fitNames);
  document.addEventListener('gl-content', () => fonts().then(fitNames));

  /* draw only when the content differs from what is on screen */
  let drawn = '';
  function apply(c) {
    const s = JSON.stringify(c); if (s === drawn) return; drawn = s;
    window.GL_CONTENT = c;
    [renderTeachers, renderPrices, renderReviews, renderFaq, renderContacts, renderIntensives, renderIntensivePage, renderAbout, renderResults, renderCourses, renderGroups, renderTests].forEach(f => { try { f(c); } catch (e) { console.warn('content', f.name, e); } });
    document.dispatchEvent(new CustomEvent('gl-content', { detail: c }));
  }
  /* shown once the content and the fonts are in, so no text re-wraps in front of the reader (the timer in <head> still caps the wait) */
  const show = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => document.documentElement.classList.remove('gl-wait'));
  /* the page waits for the fresh content; only if it is late (1.4 s after the start, slow network or the database asleep)
     the copy remembered on the last visit is drawn instead, or the content written into the page stays */
  const CACHE = 'gl-content-v1';
  let fresh = false;
  setTimeout(() => {
    if (fresh) return;
    try { const c = JSON.parse(localStorage.getItem(CACHE) || 'null'); if (c) apply(c); } catch (e) {}
    show();
  }, Math.max(0, (window.GL_PARSED || 0) + 1300 - performance.now()));   /* 1.3 s after the page itself arrived */
  load().then(({ c, live }) => {
    fresh = true; apply(c); show();
    if (live) try { localStorage.setItem(CACHE, JSON.stringify(c)); } catch (e) {}   /* only content that really came from the app is remembered */
  }, show);
})();
