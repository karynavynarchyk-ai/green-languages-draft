/* Green Languages: the site content comes from Dayana's app.
   data/content.json is the starting content; rows saved in the app (Supabase, table content) go over it.
   Each block on a page is rebuilt only if that page has it, so every page loads the same file. */
(() => {
  const SB_URL = 'https://oogwxvcbjpyspoiuxkyd.supabase.co';
  const SB_KEY = 'sb_publishable_ROraU3g_C8onjVmDRIplSA_1uhGPH7X'; // public key: reading only, writing needs Dayana's login
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const L = (o, fb) => { o = o || {}; return '<span data-l="ru">' + esc(o.ru || fb || '') + '</span><span data-l="uk">' + esc(o.uk || o.ru || fb || '') + '</span>'; };
  /* a price is shown only as a positive number (nothing else can reach the page), 12,5 € as in the texts */
  const eur = n => (+n > 0 ? String(+n).replace('.', ',') + ' €' : '');
  const FROM = n => L({ ru: 'от ' + eur(n), uk: 'від ' + eur(n) });
  /* pictures saved in the app before the lossless WebP versions existed still name the PNG: the PNG stays in the repository, the lighter WebP is shown */

  /* ---------- анонимная статистика сайта (аналитика, вариант А): без cookies, без идентификаторов, без личных данных ----------
     Пишется только тип события, короткое имя страницы, категория источника, язык/уровень теста, канал заявки (функция track в базе
     проверяет значения и ограничивает поток). Не пишется: при Do Not Track, в предпросмотре приложения и под автотестами (кроме GL_TRACK). */
  const PAGE_ID = ((location.pathname.split('/').pop() || '').replace(/\.html$/, '').replace(/^index-.*/, 'index') || 'index').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40) || 'index';
  function track(k, o) {
    try {
      if (navigator.doNotTrack === '1' || window.GL_PREVIEW || window.parent !== window || (navigator.webdriver && !window.GL_TRACK)) return;
      fetch(SB_URL + '/rest/v1/rpc/track', { method: 'POST', keepalive: true, headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ k: k, p: PAGE_ID }, o || {})) }).catch(() => {});
    } catch (e) {}
  }
  window.GL_track = track;
  const srcOf = () => {
    const u = new URLSearchParams(location.search).get('utm_source'), r = (u || document.referrer || '').toLowerCase();
    if (!r) return 'direct';
    let h = r; try { h = u ? r : new URL(r).hostname; } catch (e) {}
    if (!u && h === location.hostname) return null;                       /* a step inside the site */
    return /google/.test(h) ? 'google' : /instagram/.test(h) ? 'instagram' : /(^|\.)t\.me|telegram/.test(h) ? 'telegram' : /wa\.me|whatsapp/.test(h) ? 'whatsapp' : /facebook|fb\./.test(h) ? 'facebook' : 'other';
  };
  track('view', { s: srcOf() });
  /* «переход к заявке»: открытие Telegram или WhatsApp — ссылкой или из формы (window.open). Это не полученная заявка. */
  const leadOf = u => /(^|\/\/)(t\.me|telegram\.me)\//.test(u || '') ? 'tg' : /(^|\/\/)wa\.me\//.test(u || '') ? 'wa' : null;
  const wopen = window.open;
  window.open = function (u) { const c = leadOf(String(u || '')); if (c) track('lead', { c: c }); return wopen.apply(this, arguments); };
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); const c = a && leadOf(a.getAttribute('href')); if (c) track('lead', { c: c }); }, true);

  const WEBP = { 'img/intensive-de.png': 'img/intensive-de.webp' };
  const img = s => (/^https?:/.test(s) ? s : (WEBP[s] || s)); // uploaded photos are full URLs, the starting ones are relative
  /* a link written in the app may only lead to a web page, a file of the site, mail or phone — never «javascript:» or other schemes */
  /* browsers drop tabs and control characters inside a URL, so «java\tscript:» would pass as a relative link: they go first */
  const safeUrl = u => { u = String(u == null ? '' : u).replace(/[\u0000-\u0020\u007f]/g, ''); return /^(https?:|mailto:|tel:)/i.test(u) || (u && !/^[a-z][\w+.-]*:/i.test(u) && !/^[\\/]{2}/.test(u)) ? u : '#'; };   // browsers read «\» as «/»: «/\evil» is another site

  /* the requests were started in <head> (window.GL_EARLY); pages without that snippet ask here */
  /* data/content.json (≈90 KB) is the site's own copy of the content: needed only when the base does not answer, or when this page draws a
     section the base has no row for yet (today: the test questions on test-en/test-de). Every row the app saved already holds the whole
     section, so a normal visit no longer downloads it (02.12). */
  const NEED = { teachers: 1, reviews: 1, faq: 1, prices: 1, contacts: 1, intensives: 1, about: 1, results: 1, courses: 1, groups: 1, tests: () => !!$('#qz-data') };
  const baseJson = () => fetch('data/content.json', { cache: 'no-cache', priority: 'high' }).then(r => r.json()).catch(() => ({}));
  async function load() {
    const E = window.GL_EARLY || {
      rows: fetch(SB_URL + '/rest/v1/content?select=key,data&key=not.in.(trash,texthistory)&apikey=' + SB_KEY, { cache: 'no-store', priority: 'high' }).then(r => r.ok ? r.json() : null).catch(() => null) };
    const rows = await E.rows;
    const have = new Set((rows || []).map(r => r && r.key));
    const want = !rows || Object.keys(NEED).some(k => !have.has(k) && (NEED[k] === 1 || NEED[k]()));
    let base = want ? ((await (E.base || baseJson())) || {}) : {};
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
    if (tg) tg.innerHTML = T.map(t => '<a href="prepodavatel.html?id=' + encodeURIComponent(t.id) + '" data-langs="' + esc((t.langs || []).join(' ')) + '"><span class="pc"><img class="pc-ph"' + (t.img ? ' src="' + esc(img(t.img)) + '"' : '') + ' alt="' + esc((t.name || {}).ru) + '" loading="lazy"><img class="pc-fr" src="img/kit/frame.webp" alt="" aria-hidden="true" loading="lazy"><span class="pc-nm">' + L(t.name) + '</span></span><small>' + L(t.lang) + '</small></a>').join('');
    $$('.team-row[data-lang]').forEach(row => {
      const lg = row.dataset.lang, list = T.filter(t => (t.langs || []).includes(lg)); toggle(row.closest('section') || row, !list.length); if (!list.length) return;
      row.innerHTML = list.map(t => '<figure><a href="prepodavatel.html?id=' + encodeURIComponent(t.id) + '"><span class="pc"><img class="pc-ph"' + (t.img ? ' src="' + esc(img(t.img)) + '"' : '') + ' alt="' + esc((t.name || {}).ru) + '" loading="lazy"><img class="pc-fr" src="img/kit/frame.webp" alt="" aria-hidden="true" loading="lazy"><span class="pc-nm">' + L(t.name) + '</span></span></a><figcaption>' + L(t.short) + '</figcaption></figure>').join('');
    });
    const pd = $('#pf-data');
    if (pd) {
      const D = {}, B = o => o || {}; T.forEach(t => D[t.id] = { img: (img(t.img) || '').replace(/^img\//, ''), abs: /^https?:/.test(t.img) ? t.img : '', name: [B(t.name).ru, B(t.name).uk], lang: [B(t.lang).ru, B(t.lang).uk], lv: t.lv || '', langs: t.langs || ['en'],
        exp: [B(t.exp).ru, B(t.exp).uk], spec: [B(t.spec).ru, B(t.spec).uk], bio: [B(t.bio).ru, B(t.bio).uk], certs: t.certs || [], video: t.video || '' });
      window.GL_profile && window.GL_profile(D);
    }
  }

  /* ---------- prices ---------- */
  function renderPrices(c) {
    const P = c.prices; if (!P) return;
    const keys = ['group', 'pair', 'ind', 'club', 'exam'];
    // main page: five price cards, each has an en and a de sum
    $$('#pline .pitem').forEach((it, i) => { const k = keys[i]; if (!k) return; ['en', 'de'].forEach(lg => { const s = $('.sum [data-p="' + lg + '"]', it); if (s && P[lg] && +P[lg][k] > 0) s.innerHTML = FROM(P[lg][k]); }); });
    // prices page rows
    $$('.prow').forEach(row => { const a = $('[data-go-fmt]', row); if (!a) return; const k = keys[+a.dataset.goFmt]; ['en', 'de'].forEach(lg => { const s = $('.sum [data-p="' + lg + '"]', row); if (s && P[lg] && +P[lg][k] > 0) s.innerHTML = FROM(P[lg][k]); }); });
    // language page cards: «Выбрать» buttons carry the format
    $$('.card [data-go-lang][data-go-fmt]').forEach(a => { const lg = a.dataset.goLang, k = keys[+a.dataset.goFmt], card = a.closest('.card'), s = card && $('.sum', card);
      if (s && !card.dataset.club && P[lg] && +P[lg][k] > 0 && k !== 'club') s.innerHTML = FROM(P[lg][k]); });
    // the language polaroids on the main page: «от 15 €»
    if (P.cardFrom) {
      $$('.lback').forEach(b => { const lg = (b.id || '').replace('lb-', ''); const bb = $('p b', b); if (bb && +P.cardFrom[lg] > 0) bb.innerHTML = L({ ru: 'от ' + eur(P.cardFrom[lg]) + ' за урок', uk: 'від ' + eur(P.cardFrom[lg]) + ' за урок' }); });
      $$('#line .hang').forEach(h => { const lg = h.classList.contains('de') ? 'de' : 'en', n = $('.rnote-t', h); if (n && +P.cardFrom[lg] > 0) n.innerHTML = L({ ru: 'от ' + eur(P.cardFrom[lg]) + ' · курсы →', uk: 'від ' + eur(P.cardFrom[lg]) + ' · курси →' }); });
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
    /* e-mail from the app: a mailto link in the footer of every page; empty or not an address = hidden */
    const em = String(C.email || '').trim(), okMail = em.length < 120 && /^[^\s@<>"'(),;:\\]+@[^\s@<>"'(),;:\\]+\.[^\s@<>"'(),;:\\]{2,}$/.test(em);
    $$('[data-mail]').forEach(a => { if (okMail) { a.href = 'mailto:' + em; a.textContent = em; a.hidden = false; } else { a.hidden = true; a.setAttribute('href', 'mailto:'); } });
    window.GL_CONTACTS = { tg, wa };
    /* no WhatsApp number in the app: the second way of sending a request disappears, Telegram stays */
    $$('input[name=via][value=wa]').forEach(r => { const l = r.closest('label'); if (l) l.hidden = !wa; });
  }

  /* ---------- intensives: one rule for the whole site — «published» = not hidden in the app and not finished ----------
     Every intensive has a page: its own (field «адрес» in the app) or the shared intensiv.html?id=… filled from the app. */
  const INT_LANGS = ['en', 'de'];
  const liveInt = (c, lg) => visible(c.intensives).filter(i => i && i.status !== 'finished' && (!lg || i.lang === lg));
  const intUrl = i => { const u = i.url ? safeUrl(i.url) : ''; return u && u !== '#' ? u : 'intensiv.html?id=' + encodeURIComponent(i.id || ''); };
  const intPrice = i => (i && +i.price > 0 && +i.price < 100000 ? +i.price : null);
  const intLang = lg => ({ en: { ru: 'Английский', uk: 'Англійська' }, de: { ru: 'Немецкий', uk: 'Німецька' } })[lg] || { ru: '', uk: '' };
  const intBadge = i => i.status === 'record' ? { ru: 'Запись', uk: 'Запис' } : { ru: 'Идёт набор', uk: 'Триває набір' };
  const hasText = o => !!(o && (String(o.ru || '').trim() || String(o.uk || '').trim()));

  /* menus and footer: «Интенсивы» under English / Deutsch only when that language has a published intensive; the footer link when any */
  function renderIntensiveLinks(c) {
    $$('[data-int-menu]').forEach(a => { a.hidden = !liveInt(c, a.getAttribute('data-int-menu')).length; });
    $$('[data-int-foot]').forEach(a => { a.hidden = !liveInt(c).length; });
    /* language pages: the «Интенсивы» button and the «…и интенсивы» heading of that language, the plain heading when it has none */
    $$('[data-int-has]').forEach(n => { n.hidden = !liveInt(c, n.getAttribute('data-int-has')).length; });
    $$('[data-int-none]').forEach(n => { n.hidden = !!liveInt(c, n.getAttribute('data-int-none')).length; });
  }

  /* «Цены» (tseny.html): one card per published intensive, shown under its language tab; title, price, dates, link from the app */
  function renderIntensiveCards(c) {
    const box = $('[data-int-cards]'); if (!box) return;
    const T = (i, k) => (i.title || {})[k] || (i.title || {}).ru || '';
    box.innerHTML = liveInt(c).map(i => { const lg = intLang(i.lang), p = intPrice(i), sum = p ? ' — ' + eur(p) : '';
      return '<div class="card icard" style="margin-top:24px" data-p="' + esc(i.lang || '') + '" data-int-card-id="' + esc(i.id || '') + '"><div><span class="badge">'
        + L({ ru: 'Интенсив · ' + lg.ru.toLowerCase(), uk: 'Інтенсив · ' + lg.uk.toLowerCase() }) + '</span><h3 style="margin-top:12px">'
        + L({ ru: '«' + T(i, 'ru') + '»' + sum, uk: '«' + T(i, 'uk') + '»' + sum }) + '</h3>'
        + (hasText(i.desc) ? '<p>' + L(i.desc) + '</p>' : '') + (hasText(i.when) ? '<p class="int-when">' + L(i.when) + '</p>' : '')
        + '</div><div><a class="btn btn-lg btn-ghost" href="' + esc(intUrl(i)) + '">' + L({ ru: 'Подробнее', uk: 'Докладніше' }) + '</a></div></div>'; }).join('');
  }

  /* «Форматы и цены» on the main page: the «Интенсивы» item belongs to each language that has a published intensive (name and price of its
     first one); no price = no sum; no published intensive in either language = no item at all */
  function renderIntensiveFormat(c) {
    const name = $('[data-int-name]'), sum = $('[data-int-sum]'), per = $('[data-int-per]'), item = name && name.closest('.pitem'); if (!name || !sum || !item) return;
    const first = {}; INT_LANGS.forEach(lg => { const it = liveInt(c, lg)[0]; if (it) first[lg] = it; });
    const langs = Object.keys(first);
    item.setAttribute('data-only', langs.length ? langs.join(' ') : 'none');
    name.innerHTML = langs.map(lg => '<span data-p="' + lg + '">' + L(first[lg].title) + '</span>').join('');
    const priced = langs.filter(lg => intPrice(first[lg]));
    sum.innerHTML = priced.map(lg => '<span data-p="' + lg + '">' + L({ ru: eur(intPrice(first[lg])), uk: eur(intPrice(first[lg])) }) + '</span>').join('');
    sum.hidden = !priced.length;
    if (per) { per.hidden = !priced.length; per.innerHTML = priced.map(lg => '<span data-p="' + lg + '">' + L({ ru: 'за интенсив', uk: 'за інтенсив' }) + '</span>').join(''); }
  }

  /* ---------- intensives list (intensivy.html): every published intensive of both languages ---------- */
  function renderIntensives(c) {
    const box = $('[data-intensives]'); if (!box) return;
    const q = new URLSearchParams(location.search).get('lang'), want = INT_LANGS.includes(q) ? q : '';   /* intensivy.html?lang=en from a language page or the menu */
    const I = liveInt(c, want); if (!I.length) { box.innerHTML = '<p class="lead">' + L({ ru: 'Новые интенсивы появятся здесь.', uk: 'Нові інтенсиви з’являться тут.' }) + '</p>'; return; }
    box.innerHTML = I.map(i => { const lg = intLang(i.lang), b = intBadge(i), p = intPrice(i);
      return '<div class="card icard" style="margin-top:24px" data-int-card-id="' + esc(i.id || '') + '">' + (i.img ? '<img src="' + esc(img(i.img)) + '" alt="" loading="lazy">' : '')
        + '<div><span class="badge">' + L({ ru: lg.ru + ' · ' + b.ru, uk: lg.uk + ' · ' + b.uk }) + '</span><h3 style="margin-top:12px">' + L(i.title) + '</h3><p>' + L(i.desc) + '</p>'
        + (hasText(i.when) ? '<p class="int-when">' + L(i.when) + '</p>' : '')
        + (p ? '<span class="sum">' + esc(eur(p)) + '</span>' : '') + '<a class="btn btn-lg" href="' + esc(intUrl(i)) + '">' + L({ ru: 'Подробнее', uk: 'Докладніше' }) + '</a></div></div>'; }).join('');
  }

  /* ---------- prices written inside texts: one number in the app, everywhere on the site (<span data-price="en.exam">30</span>) ---------- */
  function priceOf(c, k) {
    const P = c.prices || {}, it = c.intensives || [];
    if (k === 'exam.min') { const v = ['en', 'de'].map(l => +((P[l] || {}).exam)).filter(x => x > 0); return v.length ? Math.min.apply(null, v) : null; }
    const m = k.split('.'); if (m[0] === 'intensive') { const i = it.find(x => x && x.id === m[1]); return i ? +i.price : null; }
    return +((P[m[0]] || {})[m[1]]);
  }
  function renderPriceMarks(c) {
    $$('[data-price]').forEach(n => { const v = priceOf(c, n.getAttribute('data-price')); if (v > 0 && v < 100000) n.textContent = String(v).replace('.', ','); });
  }

  /* ---------- texts of the pages edited in the app: row «texts» = { key: {ru, uk} }; only plain text (textContent), never HTML.
     {цена:en.exam} inside a text is replaced by the number from «Цены». An empty text keeps the one written in the page. ---------- */
  /* text with a little markup, written in the app as «**жирный**», «[текст ссылки](адрес)» and a new line; built from DOM nodes, so no HTML or script can get in.
     Links: https://, mailto:, tel:, a page of the site (name.html) or #anchor; anything else stays plain text. */
  const RICH_RE = /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)|\n/g;
  const okHref = u => /^(https?:\/\/|mailto:|tel:)/i.test(u) || /^[a-z0-9][a-z0-9-]*\.html(#[\w-]*)?$/i.test(u) || /^#[\w-]+$/.test(u);
  function richNodes(v, cls) {
    const out = []; let last = 0, m; RICH_RE.lastIndex = 0;
    while ((m = RICH_RE.exec(v))) {
      if (m.index > last) out.push(document.createTextNode(v.slice(last, m.index)));
      if (m[0] === '\n') out.push(document.createElement('br'));
      else if (m[1] !== undefined) { const b = document.createElement('b'); b.textContent = m[1]; out.push(b); }
      else if (okHref(m[3])) { const a = document.createElement('a'); a.textContent = m[2]; a.setAttribute('href', m[3]); if (cls) a.className = cls; if (/^https?:/i.test(m[3])) { a.target = '_blank'; a.rel = 'noopener'; } out.push(a); }
      else out.push(document.createTextNode(m[2]));
      last = RICH_RE.lastIndex;
    }
    if (last < v.length) out.push(document.createTextNode(v.slice(last)));
    return out;
  }
  function renderTexts(c) {
    const T = c.texts && typeof c.texts === 'object' ? c.texts : {};
    $$('[data-k]').forEach(n => {
      const rich = n.hasAttribute('data-rich');
      if (n.__d === undefined) { n.__d = rich ? n.innerHTML : n.textContent; const a0 = rich && n.querySelector('a'); n.__ac = a0 ? a0.className : ''; }   /* what is written in the page: «reset» returns to it */
      const t = T[n.getAttribute('data-k')], lang = n.getAttribute('data-l'); let v = t && typeof t === 'object' ? t[lang] : null;
      if (t && typeof t === 'object' && (typeof v !== 'string' || !v.trim()) && lang === 'uk') v = t.ru;   /* no Ukrainian yet: the Russian one is shown */
      if (typeof v !== 'string' || !v.trim()) { if (n.__cur) { if (rich) n.innerHTML = n.__d; else n.textContent = n.__d; n.__cur = false; } return; }
      const out = v.slice(0, 2000).replace(/\{цена:([a-z0-9.]+)\}/gi, (m, k) => { const p = priceOf(c, k); return p > 0 ? String(p).replace('.', ',') : m; });
      if (rich) n.replaceChildren.apply(n, richNodes(out, n.__ac)); else n.textContent = out;
      n.__cur = true;
    });
  }

  /* questions of a page (language, club, exam, intensive pages): row «texts», key «~faq.<page>» = [{q:{ru,uk}, a:{ru,uk}, hidden}] */
  function renderPageFaq(c) {
    const T = c.texts && typeof c.texts === 'object' ? c.texts : {};
    $$('[data-pagefaq]').forEach(box => {
      if (box.__d === undefined) box.__d = box.innerHTML;
      const list = T['~faq.' + box.getAttribute('data-pagefaq')], items = Array.isArray(list) ? list.filter(x => x && !x.hidden && x.q && x.a && (x.q.ru || '').trim() && (x.a.ru || '').trim()) : null;
      if (!items) { if (box.__cur) { box.innerHTML = box.__d; box.__cur = false; } return; }
      const pr = (par, o, rich) => ['ru', 'uk'].forEach(l => { const s = document.createElement('span'); s.setAttribute('data-l', l); const v = String(((o || {})[l] || '').trim() ? o[l] : (l === 'uk' ? o.ru : '')).slice(0, 2000); if (rich) s.append.apply(s, richNodes(v)); else s.textContent = v; par.appendChild(s); });
      const nodes = items.map(x => { const d = document.createElement('details'), sm = document.createElement('summary'), sp = document.createElement('span'), i = document.createElement('i'), p = document.createElement('p');
        pr(sp, x.q, false); i.setAttribute('aria-hidden', 'true'); sm.append(sp, i); pr(p, x.a, true); d.append(sm, p); return d; });
      box.replaceChildren.apply(box, nodes); box.__cur = true;
    });
  }

  /* replaced photos: «~img.<slot>» = {src}; only pictures from the school's own storage */
  function renderSlots(c) {
    const T = c.texts && typeof c.texts === 'object' ? c.texts : {};
    $$('img[data-slot]').forEach(n => {
      if (n.__s === undefined) { n.__s = n.getAttribute('src'); n.__ss = n.getAttribute('srcset'); }
      const o = T['~img.' + n.getAttribute('data-slot')], u = o && typeof o.src === 'string' ? o.src : '';
      if (/^https:\/\/[^/]+\/storage\/v1\/object\/public\/media\//.test(u)) { if (n.getAttribute('src') !== u) { n.removeAttribute('srcset'); n.setAttribute('src', u); } }
      else if (n.getAttribute('src') !== n.__s) { n.setAttribute('src', n.__s); if (n.__ss) n.setAttribute('srcset', n.__ss); }
    });
  }

  /* ---------- hiding optional sections: texts row, key «~hide.<page>.<section>» = {hide:true}. Never the first screen, the form, the languages,
     the teachers, the prices or any block with a form or a buy button. ---------- */
  const PAGE = (location.pathname.split('/').pop() || '').replace(/\.html$/, '').replace(/^index-.*/, 'index') || 'index';
  function renderVisibility(c) {
    const T = c.texts && typeof c.texts === 'object' ? c.texts : {};
    $$('section').forEach((s, i) => {
      const id = s.id || 's' + i, v = T['~hide.' + PAGE + '.' + id];
      const off = !!(v && v.hide === true) && !['hero', 'langs', 'team', 'prices', 'book'].includes(id) && !(PAGE !== 'index' && i === 0) && !s.querySelector('form,[data-buy]');
      if (off) { s.style.display = 'none'; s.setAttribute('data-gl-off', ''); } else if (s.hasAttribute('data-gl-off')) { s.style.display = ''; s.removeAttribute('data-gl-off'); }
      if (s.id) $$('a[href="#' + s.id + '"]').forEach(a => { const li = a.closest('li') || a; if (off) { li.style.display = 'none'; li.setAttribute('data-gl-off', ''); } else if (li.hasAttribute('data-gl-off')) { li.style.display = ''; li.removeAttribute('data-gl-off'); } });
    });
  }

  /* preview from the app (same origin only): the texts typed but not yet saved are shown on the real page */
  addEventListener('message', e => {
    const d = e.data; if (e.origin !== location.origin || !d || typeof d.glPreview !== 'object' || !d.glPreview) return;
    window.GL_PREVIEW = d.glPreview;
    const c = Object.assign({}, window.GL_CONTENT || {}, { texts: d.glPreview });
    renderPriceMarks(c); renderTexts(c); renderSlots(c); renderPageFaq(c); renderVisibility(c);
    if (d.focus) { const n = document.querySelector('[data-k="' + String(d.focus).replace(/"/g, '') + '"]'); const b = n && (n.closest('section') || n.parentElement); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'start' }); }
  });

  /* ---------- the intensive's own page: price comes from the app (the page was written with 39 €) ---------- */
  function renderIntensivePage(c) {
    /* the shared page intensiv.html?id=…: title, description, dates, price, picture from the app; a Telegram button with a ready text;
       online card payment only when switched on for this intensive and the payment service is connected (window.GL_CHECKOUT) */
    const box = $('[data-int-page]');
    if (box) {
      const id = new URLSearchParams(location.search).get('id') || '', it = liveInt(c).find(i => String(i.id) === id);
      const miss = $('[data-int-missing]', box); if (miss) miss.hidden = !!it;
      $$('[data-int-tg], [data-int-price]', box).forEach(n => { n.hidden = !it; });
      if (!it) { window.GL_INTENSIVE = null; return; }
      window.GL_INTENSIVE = it;
      const lg = intLang(it.lang), p = intPrice(it), set = (sel, html) => { const n = $(sel, box); if (n) n.innerHTML = html; };
      set('[data-int-eyebrow]', L({ ru: 'Интенсив · ' + lg.ru.toLowerCase(), uk: 'Інтенсив · ' + lg.uk.toLowerCase() }));
      set('[data-int-title]', L(it.title)); set('[data-int-desc]', L(it.desc));
      const w = $('[data-int-when]', box); if (w) { w.hidden = !hasText(it.when); w.innerHTML = hasText(it.when) ? L(it.when) : ''; }
      const pr = $('[data-int-price]', box); if (pr) pr.hidden = !p; set('[data-int-sum]', p ? esc(eur(p)) : '');
      const im = $('[data-int-img]', box); if (im) { if (it.img) { im.src = img(it.img); im.hidden = false; } else im.hidden = true; }
      const T = (window.GL_CONTACTS || {}).tg || 'Green_Languages', t = (it.title || {}).ru || '';
      const msg = 'Здравствуйте! Хочу записаться на интенсив «' + t + '»' + (p ? ' (' + p + ' €)' : '') + '.';
      const tg = $('[data-int-tg]', box); if (tg) { tg.href = 'https://t.me/' + T + '?text=' + encodeURIComponent(msg); tg.target = '_blank'; tg.rel = 'noopener'; }
      const card = $('[data-int-card]', box); if (card) card.hidden = !(it.pay === 'on' && window.GL_CHECKOUT);
      const ttl = (it.title || {})[document.documentElement.dataset.lang === 'uk' ? 'uk' : 'ru'] || t; if (ttl) document.title = ttl + ' | Green Languages';
      return;
    }
    /* an intensive with its own page (intensiv-grammatika.html): price, dates and picture follow the app */
    const file = (location.pathname.split('/').pop() || '').toLowerCase();
    const it = (c.intensives || []).find(i => i && i.url && String(i.url).toLowerCase() === file); if (!it) return;
    window.GL_INTENSIVE = it;
    const w = $('[data-int-when]'); if (w) { w.hidden = !hasText(it.when); w.innerHTML = hasText(it.when) ? L(it.when) : ''; }
    const im = $('[data-int-img]'); if (im && it.img && im.getAttribute('src') !== it.img) im.src = img(it.img);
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
  /* where a review or a story shows besides the main page (02.12). Items saved before «place» existed keep the pages they were on then. */
  const REV_DEF = { course: ['r52', 'r23', 'r08', 'r20', 'r10', 'r18'], club: ['r19', 'r02'], exam: ['r05', 'r46'] };
  const RES_EXAM = { s3: { score: 'IELTS 7.0 (C1)', brief: { ru: 'Готовилась к B2, а сдала на C1. Февраль 2024.', uk: 'Готувалася до B2, а склала на C1. Лютий 2024.' } },
                     s2: { score: 'TestDaF · TDN4', brief: { ru: 'За 1,5 месяца, во всех частях TDN4, включая устную.', uk: 'За 1,5 місяця, в усіх частинах TDN4, зокрема усна.' } } };
  const revAt = (r, p) => Array.isArray(r.place) ? r.place.includes(p) : (REV_DEF[p] || []).includes(r.id);
  const resAt = (r, p) => Array.isArray(r.place) ? r.place.includes(p) : (p === 'home' || (p === 'exam' && r.id in RES_EXAM));

  /* inner pages (course, club, exams): the quotes of «Отзывы» meant for that kind of page, in the page's language only;
     none in that language — the block goes away (Karyna 02.12: never the other language) */
  function renderPageReviews(c) {
    if (!Array.isArray(c.reviews)) return;
    $$('.quotes[data-rev-place]').forEach(box => {
      const p = box.dataset.revPlace, lg = box.dataset.revLang, all = visible(c.reviews).filter(r => r.q && revAt(r, p));
      const list = all.filter(r => !r.lang || r.lang === lg);   /* never the other language: no review of this language — no block (Karyna 02.12); without a language: shown on both, decision pending */
      toggle(box.closest('section'), !list.length); if (!list.length) return;
      box.innerHTML = list.map((r, i) => '<div class="rq" data-rev-id="' + esc(r.id) + '"><img class="tape" src="img/kit/tape-' + (1 + i % 2) + '.png" alt="" aria-hidden="true"><span class="rq-mark" aria-hidden="true">“</span><span class="rq-q">'
        + esc(r.q) + '</span><span class="rq-by"><i>' + L(r.by) + '</i></span></div>').join('');
    });
  }

  /* exam pages: «Истории учеников» from «Результаты» — place «exam», the page's language. Until the app saved the section with «place»,
     the three stories that were only written on these pages (data-res-seed) stay next to the app's ones. */
  function renderExamStories(c) {
    if (!Array.isArray(c.results)) return;
    const managed = c.results.some(r => Array.isArray(r.place));
    $$('[data-res-place]').forEach(box => {
      if (!box.GL_seeds) box.GL_seeds = $$('[data-res-seed]', box).map(n => n.outerHTML);
      const p = box.dataset.resPlace, lg = box.dataset.resLang, list = visible(c.results).filter(r => resAt(r, p) && r.lang === lg);
      const html = list.map(r => { const d = RES_EXAM[r.id] || {}, sc = r.score || d.score || '', br = hasText(r.brief) ? r.brief : (d.brief || r.title || {});
        return '<div class="card" data-res-id="' + esc(r.id) + '"><span class="num">' + esc(sc) + '</span><h3>' + L(r.name) + '</h3><p>' + L(br) + '</p></div>'; }).join('')
        + (managed ? '' : box.GL_seeds.join(''));
      toggle(box.closest('section'), !html); if (html) box.innerHTML = html;
    });
  }

  function renderResults(c) {
    const home = Array.isArray(c.results) ? c.results.filter(r => resAt(r, 'home')) : c.results;
    if (emptySection('results', home)) return;
    const R = visible(home), line = $('#rline'), box = $('.stories'); if (!R.length || !line || !box) return;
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
    if (window.GL_PREVIEW) c = Object.assign({}, c, { texts: window.GL_PREVIEW });   /* the app's preview wins over what the database says */
    const s = JSON.stringify(c); if (s === drawn) return; drawn = s;
    window.GL_CONTENT = c;
    [renderTeachers, renderPrices, renderReviews, renderFaq, renderContacts, renderIntensives, renderIntensiveFormat, renderIntensiveLinks, renderIntensiveCards, renderPageReviews, renderExamStories, renderIntensivePage, renderAbout, renderResults, renderCourses, renderGroups, renderTests, renderPriceMarks, renderTexts, renderSlots, renderPageFaq, renderVisibility].forEach(f => { try { f(c); } catch (e) { console.warn('content', f.name, e); } });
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
    if (!live) try { c = JSON.parse(localStorage.getItem(CACHE) || 'null') || c; } catch (e) {}   /* no database: the copy of the last visit beats the starting file */
    fresh = true; apply(c); show();
    if (live) try { localStorage.setItem(CACHE, JSON.stringify(c)); } catch (e) {}   /* only content that really came from the app is remembered */
  }, show);
})();

/* questions: opening one closes the others in the same list (Karyna 04.12); the «Направления» menu (details.mdd) is not a list of questions.
   Done on the click, before the answer opens, and the pressed question stays where it was on the screen (an answer closing above pulled it up) */
document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('summary'), d = s && s.parentElement;
  if (!(d instanceof HTMLDetailsElement) || d.open || d.classList.contains('mdd') || !d.parentElement) return;
  const y = s.getBoundingClientRect().top;
  for (const o of d.parentElement.children) if (o !== d && o.tagName === 'DETAILS' && o.open && !o.classList.contains('mdd')) o.open = false;
  const dy = s.getBoundingClientRect().top - y; if (Math.abs(dy) > 1) scrollBy({ top: dy, behavior: 'instant' }); }, true);
