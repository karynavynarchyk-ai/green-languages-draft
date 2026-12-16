/* код проверки новой формы теста из «Открыть сайт» приложения (#check=…): запоминается на устройстве и убирается из адреса */
(()=>{try{const m=location.hash.match(/^#check=([A-Za-z0-9]{12,64})$/);if(m){localStorage.setItem('gl-check',m[1]);history.replaceState(null,'',location.pathname+location.search)}}catch(e){}})();
/* Green Languages: the site content comes from Dayana's app.
   data/content.json is the starting content; rows saved in the app (Supabase, table content) go over it.
   Each block on a page is rebuilt only if that page has it, so every page loads the same file. */
(() => {
  const SB_URL = 'https://moglvtqzajxmxzbvxpno.supabase.co';
  const SB_KEY = 'sb_publishable_XoYIswO1S1tv_Oweg28wGw_BstyOFzW'; // public key: reading only, writing needs Dayana's login
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  /* a photo whose address no longer works (deleted in the app, a typo): hidden, the frame's paper stays — never the browser's broken-image
     icon with its alt text. Capture phase: error does not bubble; images that failed before this script ran are swept on load */
  const broke = i => { if (i.tagName === 'IMG' && i.getAttribute('src')) i.classList.add('gl-broken'); };
  document.addEventListener('error', e => broke(e.target), true);
  document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.remove('gl-broken'); }, true);
  addEventListener('load', () => $$('img').forEach(i => { if (i.complete && !i.naturalWidth && i.getAttribute('src') && i.loading !== 'lazy') broke(i); }));
  /* levels typed with Cyrillic А/В/С («В2», «А2-В1») are shown in Latin; the app's data stays as Dayana wrote it (V-16, V-22, 08.12) */
  const LAT = s => String(s == null ? '' : s).replace(/[АВС](?=[0-9])/g, c => ({ 'А': 'A', 'В': 'B', 'С': 'C' }[c]));
  const esc = s => LAT(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const L = (o, fb) => { o = o || {}; return '<span data-l="ru">' + esc(o.ru || fb || '') + '</span><span data-l="uk">' + esc(o.uk || o.ru || fb || '') + '</span>'; };
  /* a price is shown only as a positive number (nothing else can reach the page), 12,5 € as in the texts */
  const eur = n => (+n > 0 ? String(+n).replace('.', ',') + ' €' : '');
  const FROM = n => L({ ru: 'от ' + eur(n), uk: 'від ' + eur(n) });
  /* pictures saved in the app before the lossless WebP versions existed still name the PNG: the PNG stays in the repository, the lighter WebP is shown */

  /* ---------- анонимная статистика сайта (аналитика, вариант А): без cookies, без идентификаторов, без личных данных ----------
     Пишется только тип события, короткое имя страницы, категория источника, язык/уровень теста, канал заявки (функция track в базе
     проверяет значения и ограничивает поток). Не пишется: при Do Not Track, в предпросмотре приложения и под автотестами (кроме GL_TRACK). */
  const PAGE_ID = ((location.pathname.split('/').pop() || '').replace(/\.html$/, '').replace(/^index-.*/, 'index') || 'index').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40) || 'index';
  /* shortcut: off on the working project, which has no track() yet (07.12: a 404 on every page); turn on once proposed-analytics.sql is applied there */
  const STATS = !SB_URL.includes('oogwxvcbjpyspoiuxkyd') || !!window.GL_TRACK;
  /* inside the app's preview (a frame): a request form or a button never opens Telegram, WhatsApp, mail or a phone call (11.12) */
  if (window.parent !== window) { const chat = u => /^(mailto:|tel:)|^https?:\/\/([a-z0-9-]+\.)*(t\.me|telegram\.me|wa\.me|whatsapp\.com)([\/:?#]|$)/i.test(String(u || '')), wo = window.open;
    window.open = function (u) { return chat(u) ? null : wo.apply(window, arguments); };
    document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('a[href]'); if (a && chat(a.getAttribute('href'))) e.preventDefault(); }, true); }   // GL_TRACK: only the analytics autotest (mock) sets it
  function track(k, o) {
    try {
      if (!STATS || navigator.doNotTrack === '1' || window.GL_PREVIEW || window.parent !== window || (navigator.webdriver && !window.GL_TRACK)) return;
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
  /* the starting photos (06.12): the same pictures as WebP, same size and colours, about half the weight; the JPG stay as originals */
  'city-berlin city-london daiana-field p-alina-de p-daiana p-daria p-elena p-elizaveta p-katerina p-kristina p-liza p-maria p-sofia p-student-alisa p-student-irina p-student-katya p-student-olya p-yana'.split(' ').forEach(n => { WEBP['img/' + n + '.jpg'] = 'img/' + n + '.webp'; });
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

  const visible = a => (Array.isArray(a) ? a : []).filter(x => x && typeof x === 'object' && !x.hidden && !x.off);   /* off: a teacher taken off the site completely (stage 3) */   /* a half-saved row (null, text, an object instead of a list) is skipped, not fatal */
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
  /* the back of a teacher card (08.12): name / role / languages / qualifications. The app's «short» is split after its first sentence;
     a list of short items after it (TESOL, IELTS 7.0, CAE C1) reads with « · ». Nothing is added: only the app's own text is rearranged. */
  function shapeTeacher(back) {
    if (back.dataset.shaped) return; const b = $('b', back), i = $('i', back); if (!b || !i) return;
    const role = document.createElement('span'), q = document.createElement('span'); role.className = 't-role'; q.className = 't-q';
    [...back.children].filter(n => n !== b && n !== i && n.matches('[data-l]')).forEach(n => {
      const t = n.textContent.trim().replace(/\.$/, ''), k = t.search(/\.\s/);
      let rest = k < 0 ? '' : t.slice(k + 1).trim(); const items = rest.split(/,\s*/);
      if (items.length > 1 && items.every(x => x.split(/\s+/).length <= 3)) rest = items.join('\u00a0· ');
      const mk = txt => { const s = document.createElement('span'); s.dataset.l = n.dataset.l; s.textContent = txt; return s; };
      role.appendChild(mk(k < 0 ? t : t.slice(0, k))); if (rest) q.appendChild(mk(rest)); n.remove(); });
    b.after(role); if (q.childNodes.length) i.after(q); back.dataset.shaped = '1';
  }
  const shapeTeachers = () => $$('.tcard .back>span').forEach(shapeTeacher);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', shapeTeachers); else shapeTeachers();
  function renderTeachers(c) {
    if (emptySection('team', c.teachers)) { $$('.team-row[data-lang],#tg').forEach(r => toggle(r.closest('section') || r, true)); return; }
    const T = visible(c.teachers); if (!T.length) return;
    const tl = $('#tline');
    if (tl) { $$('.tcard', tl).forEach(n => n.remove()); tl.insertAdjacentHTML('beforeend', T.map(teacherCard).join('')); shapeTeachers(); window.GL_decorate && window.GL_decorate(); }
    const tg = $('#tg');
    if (tg) tg.innerHTML = T.map(t => '<a href="prepodavatel.html?id=' + encodeURIComponent(t.id) + '" data-langs="' + esc((Array.isArray(t.langs) ? t.langs : []).join(' ')) + '"><span class="pc"><img class="pc-ph"' + (t.img ? ' src="' + esc(img(t.img)) + '"' : '') + ' alt="' + esc((t.name || {}).ru) + '" loading="lazy"><img class="pc-fr" src="img/kit/frame.webp" alt="" aria-hidden="true" loading="lazy"><span class="pc-nm">' + L(t.name) + '</span></span><small>' + L(t.lang) + '</small></a>').join('');
    $$('.team-row[data-lang]').forEach(row => {
      const lg = row.dataset.lang, list = T.filter(t => Array.isArray(t.langs) && t.langs.includes(lg)); toggle(row.closest('section') || row, !list.length); if (!list.length) return;
      row.innerHTML = list.map(t => '<figure><a href="prepodavatel.html?id=' + encodeURIComponent(t.id) + '"><span class="pc"><img class="pc-ph"' + (t.img ? ' src="' + esc(img(t.img)) + '"' : '') + ' alt="' + esc((t.name || {}).ru) + '" loading="lazy"><img class="pc-fr" src="img/kit/frame.webp" alt="" aria-hidden="true" loading="lazy"><span class="pc-nm">' + L(t.name) + '</span></span></a><figcaption>' + L(t.short) + '</figcaption></figure>').join('');
    });
    const pd = $('#pf-data');
    if (pd) {
      /* stage 3 (ТЗ 10.12): a teacher not in the team keeps her page (noindex: hid); one taken off the site completely is left out, so her
         address opens «Преподаватели». Education and method are paragraphs of «О преподавателе», the exams she was given join «Специализация» */
      const D = {}, B = o => o || {}, two = (o, l) => String(B(o)[l] || (l === 'uk' && B(o).ru) || '').trim();
      const EX = {}; (Array.isArray(c.exams) ? c.exams : EXAMS_DEF).forEach(e => { if (e && e.id && !e.hidden && String(e.name || '').trim()) EX[e.id] = String(e.name).trim(); });
      const spec = (t, l) => { const s = two(t.spec, l), n = (Array.isArray(t.examIds) ? t.examIds : []).map(i => EX[i]).filter(Boolean); if (!n.length) return B(t.spec)[l];
        const add = (l === 'ru' ? 'Подготовка к ' : 'Підготовка до ') + n.join(', '); return s ? s.replace(/[.\s]*$/, '') + '. ' + add : add; };
      const bio = (t, l) => { const e = two(t.edu, l), m = two(t.method, l); if (!e && !m) return B(t.bio)[l];
        return [two(t.bio, l), e && (l === 'ru' ? 'Образование: ' : 'Освіта: ') + e, m && 'Методика: ' + m].filter(Boolean).join('\n\n'); };
      (Array.isArray(c.teachers) ? c.teachers : []).filter(t => t && typeof t === 'object' && t.id && !t.off).forEach(t => { const certs = (Array.isArray(t.certs) ? t.certs : []).filter(u => typeof u === 'string'), al = Array.isArray(t.certsAlt) ? t.certsAlt : [];
        D[t.id] = { img: (img(t.img) || '').replace(/^img\//, ''), abs: /^https?:/.test(t.img) ? t.img : '', name: [B(t.name).ru, B(t.name).uk], lang: [B(t.lang).ru, B(t.lang).uk], lv: LAT(t.lv), langs: Array.isArray(t.langs) && t.langs.length ? t.langs : ['en'],
        exp: [B(t.exp).ru, B(t.exp).uk], spec: [spec(t, 'ru'), spec(t, 'uk')], bio: [bio(t, 'ru'), bio(t, 'uk')], certs, calt: certs.map((u, i) => [two(al[i], 'ru'), two(al[i], 'uk')]), video: t.video || '', hid: !!t.hidden }; });
      window.GL_profile && window.GL_profile(D);
    }
  }

  /* ---------- «Подготовка к экзаменам» (stage 3): row «exams» = [{id, lang, name, hidden}], the chips «К чему готовим» of the exam pages.
     Until the row is readable by visitors (supabase/proposed-security.sql, block 6) the page keeps the chips it was written with. ---------- */
  const EXAMS_DEF = [['en', 'ielts', 'IELTS'], ['en', 'cae', 'CAE'], ['en', 'fce', 'FCE'], ['en', 'pet', 'PET'], ['en', 'duolingo', 'Duolingo'], ['en', 'nmt', 'НМТ'], ['de', 'goethe', 'Goethe'], ['de', 'telc-b2', 'TELC B2 Beruf'], ['de', 'telc-c1', 'TELC C1 Beruf'], ['de', 'dtz', 'DTZ'], ['de', 'testdaf', 'TestDaF'], ['de', 'daf', 'DaF']].map(([lang, id, name]) => ({ id, lang, name }));
  function renderExams(c) {
    if (!Array.isArray(c.exams)) return;
    $$('[data-exams]').forEach(box => { const list = visible(c.exams).filter(e => e.lang === box.dataset.exams && String(e.name || '').trim());
      toggle(box.closest('section') || box, !list.length); box.innerHTML = list.map(e => '<span class="chip">' + esc(String(e.name).trim()) + '</span>').join(''); });
  }

  /* ---------- prices ---------- */
  /* stage 2 (ТЗ 10.12): a base format's own wording in each place, from «Цены» (prices.formats[].lab.<place> = {ru, uk}), never unified;
     an empty one keeps the page's text. The home plans are shared by EN and DE: a set label is written per language (data-p) and the
     other language keeps the page's text for it */
  const labOf = (P, lg, k, w) => { const f = Array.isArray(P.formats) && P.formats.find(x => x && x.lang === lg && x.slot === k), v = f && f.lab && f.lab[w]; return v && String(v.ru || '').trim() ? v : null; };
  function setLab(el, P, k, w, langs) {
    if (!el) return; if (el.__lab === undefined) el.__lab = el.innerHTML;
    const vals = langs.map(lg => labOf(P, lg, k, w));
    if (!vals.some(Boolean)) { if (el.__labOn) { el.innerHTML = el.__lab; el.__labOn = false; } return; }
    const t = document.createElement('div'); t.innerHTML = el.__lab;
    el.innerHTML = langs.length === 1 ? L(vals[0]) : langs.map((lg, i) => { const own = $('[data-p="' + lg + '"]', t); return '<span data-p="' + lg + '">' + (vals[i] ? L(vals[i]) : own ? own.innerHTML : el.__lab) + '</span>'; }).join('');
    el.__labOn = true;
  }
  /* «Когда и как» of a club card: the app's text, then its theme, schedule and terms (stage 3), each on its own line; empty ones are left out */
  const clubWhen = cl => { const x = [[cl.when, '', ''], [cl.topic, 'Темы: ', 'Теми: '], [cl.sched, 'Расписание: ', 'Розклад: '], [cl.terms, 'Условия: ', 'Умови: ']].filter(([o]) => o && String(o.ru || '').trim());
    return ['ru', 'uk'].map(l => '<span data-l="' + l + '">' + x.map(([o, r, u]) => esc((l === 'ru' ? r : u) + (l === 'ru' ? o.ru : (o.uk || o.ru)))).join('<br>') + '</span>').join(''); };
  const packN = cl => (+cl.n > 0 ? Math.round(+cl.n) : 4);   /* visits in a club's pass (stage 2); 4 before it was a field */
  const visits = (n, l) => n + ' ' + (l === 'ru' ? many(n, 'занятие', 'занятия', 'занятий') : many(n, 'заняття', 'заняття', 'занять'));
  function renderPrices(c, ok) {
    const P = c.prices; if (!P) return;
    const keys = ['group', 'pair', 'ind', 'club', 'exam'];
    // home plans and the note under them: the wording from «Цены»
    $$('#pline .pitem').forEach((it, i) => { const k = keys[i]; if (!k || it.hasAttribute('data-fmt-new')) return; const both = ['en', 'de'];
      setLab($(':scope > b', it), P, k, 'homeName', both); setLab($(':scope > small', it), P, k, 'homeLine', both); if (k === 'club') setLab($(':scope > .pd', it), P, k, 'homeDesc', both); });
    $$('#prices .pnote [data-l]').forEach(n => { if (n.__d === undefined) n.__d = n.innerHTML; const hn = P.homeNote || {}, l = n.getAttribute('data-l');
      const val = o => { o = o || {}; return String(o[l] || '').trim() || (l === 'uk' ? String(o.ru || '').trim() : ''); };   /* no Ukrainian yet: the Russian one */
      const tr = '', pay = val(hn.pay); if (!pay) { if (n.__cur) { n.innerHTML = n.__d; n.__cur = false; } return; }   /* the bold trial part: renderTrial */
      const t = document.createElement('div'); t.innerHTML = n.__d; const b = $('b', t), b0 = b ? b.textContent.trim() : ''; if (b) b.remove();
      n.innerHTML = '<b>' + esc(nbsp(tr || b0)) + '</b> ' + esc(nbsp(pay || t.textContent.trim())); n.__cur = true; });
    /* a base format the app marked «точная цена» shows «18 €», otherwise «от 18 €» */
    const FX = (lg, k) => { const f = Array.isArray(P.formats) && P.formats.find(x => x && x.lang === lg && x.slot === k); return f && f.from === false ? L({ ru: eur(P[lg][k]), uk: eur(P[lg][k]) }) : FROM(P[lg][k]); };
    // main page: five price cards, each has an en and a de sum
    $$('#pline .pitem').forEach((it, i) => { const k = keys[i]; if (!k) return; ['en', 'de'].forEach(lg => { const s = $('.sum [data-p="' + lg + '"]', it); if (s && P[lg] && +P[lg][k] > 0) s.innerHTML = FX(lg, k); }); });
    // home page, club plan (PAngV, 08.12): a row per club — one visit and the 4-visit pass (its total, the price of a visit in it);
    // the plan's sum is exact when the language's clubs cost the same, «от» only when they differ
    $$('#pline .pitem').forEach((it, i) => { if (keys[i] !== 'club') return; const box = $('.prs', it);
      const e2 = n => (Math.round(n * 100) % 100 ? (+n).toFixed(2).replace('.', ',') : String(Math.round(n))) + ' €';
      /* a small table (08.12): one header «Разово | Абонемент, 4 занятия» (the 1,5 hours is in the card's facts line), a row per club (name, levels, the two prices in columns);
         on a phone the header is hidden and each price carries its own label (.m) */
      const C = (pr, m, note) => '<span class="pr-p"><strong>' + pr + '</strong>' + (m ? '<small class="m">' + L(m) + '</small>' : '') + (note ? '<small>' + L(note) + '</small>' : '') + '</span>';
      const out = { en: '', de: '' };
      ['en', 'de'].forEach(lg => { const list = ((P.clubs || {})[lg] || []).filter(cl => cl && +cl.price > 0); if (!list.length) return;
        const s = $('.sum [data-p="' + lg + '"]', it), low = Math.min(...list.map(cl => +cl.price)), pks = list.filter(cl => +cl.pack > 0), anyPk = pks.length;
        const one = pks.every(cl => packN(cl) === packN(pks[0])), head = l => 'Абонемент' + (one && anyPk ? ', ' + visits(packN(pks[0]), l) : '');   /* passes of different sizes: the size goes into each row's note */
        if (s) s.innerHTML = list.some(cl => +cl.price !== low) ? FROM(low) : L({ ru: eur(low), uk: eur(low) });
        out[lg] = '<span class="pr pr-c pr-h" aria-hidden="true"><span class="pr-l"></span><span class="pr-p"><small>' + L({ ru: 'Разово', uk: 'Разово' }) + '</small></span>'
          + '<span class="pr-p"><small>' + (anyPk ? L({ ru: head('ru'), uk: head('uk') }) : '') + '</small></span></span>'
          + list.map(cl => { const n = cl.name || {}, pk = +cl.pack > 0, q = packN(cl), per = l => (one ? '' : visits(q, l) + ', ') + 'по ' + e2(cl.pack / q) + (l === 'ru' ? ' за занятие' : ' за заняття');
            return '<span class="pr pr-c"><span class="pr-l"><b>' + L(n) + '</b>' + (cl.lv ? '<small>' + esc(cl.lv) + '</small>' : '') + '</span>'
              + C(eur(cl.price), { ru: 'Разово', uk: 'Разово' })
              + (pk ? C(eur(cl.pack), { ru: 'Абонемент, ' + visits(q, 'ru'), uk: 'Абонемент, ' + visits(q, 'uk') }, { ru: per('ru'), uk: per('uk') }) : '<span class="pr-p"></span>') + '</span>'; }).join(''); });
      if (box && (out.en || out.de)) box.innerHTML = ['en', 'de'].map(lg => '<span data-p="' + lg + '">' + out[lg] + '</span>').join(''); });
    // prices page rows
    $$('.prow').forEach(row => { const a = $('[data-go-fmt]', row); if (!a) return; const k = keys[+a.dataset.goFmt]; ['en', 'de'].forEach(lg => { const s = $('.sum [data-p="' + lg + '"]', row); if (s && P[lg] && +P[lg][k] > 0) s.innerHTML = FX(lg, k); }); });
    // prices page, club row: names and sums from the app's clubs (V-21, 08.12); the «1,5 часа» lead stays from the page
    $$('.prow').forEach(row => { const a = $('[data-go-fmt]', row); if (!a || keys[+a.dataset.goFmt] !== 'club') return;
      ['en', 'de'].forEach(lg => { const box = $('small [data-p="' + lg + '"]', row), list = ((P.clubs || {})[lg] || []).filter(cl => cl && +cl.price > 0); if (!box || !list.length) return;
        const pack = (cl, w) => +cl.pack > 0 ? eur(cl.pack) + '\u00A0' + w : '', low = t => /^[А-ЯЁІЇЄҐ][а-яёіїєґ]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
        const part = l => list.length === 1 ? (+list[0].pack > 0 ? 'абонемент ' + pack(list[0], 'за\u00A0' + visits(packN(list[0]), l).replace(' ', '\u00A0')) : eur(list[0].price))
          : list.map(cl => low((cl.name || {})[l] || (cl.name || {}).ru || '') + (cl.lv && !/[·,]/.test(cl.lv) ? ' ' + cl.lv : '') + ': ' + [eur(cl.price), pack(cl, 'за\u00A0' + packN(cl))].filter(Boolean).join(', ')).join(' · ');
        box.innerHTML = L({ ru: '1,5 часа · ' + part('ru'), uk: '1,5 години · ' + part('uk') }); }); });
    // language page cards: «Выбрать» buttons carry the format
    $$('.card [data-go-lang][data-go-fmt]').forEach(a => { const lg = a.dataset.goLang, k = keys[+a.dataset.goFmt], card = a.closest('.card'), s = card && $('.sum', card);
      if (s && !card.dataset.club && P[lg] && +P[lg][k] > 0 && k !== 'club') s.innerHTML = FX(lg, k);
      if (card && !card.dataset.club && !card.hasAttribute('data-fmt-new')) setLab($('h3', card), P, k, 'pageName', [lg]); });   /* the description ([data-course]) is drawn by renderCourses */
    // exam pages, «Индивидуальная подготовка» (stage 4, one source — the exam format of «Цены»): line 1 the length («60 минут · индивидуально»),
    // line 2 the terms («От 1 занятия в неделю»); line 3 is the trial (renderTrial). Price: data-price.
    $$('.x-ip-card [data-go-lang][data-go-fmt="4"]').forEach(a => { const li = $$('.x-ip-t li', a.closest('.x-ip-card')); setLab(li[0], P, 'exam', 'examLine', [a.dataset.goLang]); setLab(li[1], P, 'exam', 'examTerms', [a.dataset.goLang]); });
    // the language polaroids on the main page: «от 15 €»
    if (P.cardFrom) {
      $$('.lback').forEach(b => { const lg = (b.id || '').replace('lb-', ''); const bb = $('p b', b); if (bb && +P.cardFrom[lg] > 0) bb.innerHTML = L({ ru: 'от ' + eur(P.cardFrom[lg]) + ' за урок', uk: 'від ' + eur(P.cardFrom[lg]) + ' за урок' }); });
      $$('#line .hang').forEach(h => { const lg = h.classList.contains('de') ? 'de' : 'en', n = $('.rnote-t', h); if (n && +P.cardFrom[lg] > 0) n.innerHTML = L({ ru: 'от ' + eur(P.cardFrom[lg]) + ' · курсы →', uk: 'від ' + eur(P.cardFrom[lg]) + ' · курси →' }); });
    }
    renderFormats(P, ok);
    // clubs (club pages)
    $$('[data-clubs]').forEach(box => { if (ok && !ok(box)) return; const lg = box.dataset.clubs, list = (P.clubs || {})[lg]; if (!list || !list.length) return;
      box.innerHTML = list.map(cl => '<div class="card" data-club="1"><span class="num">' + esc(cl.lv) + '</span><h3>' + L(cl.name) + '</h3><p>' + clubWhen(cl) + '</p><span class="sum">' + eur(cl.price) + '</span><span class="per">' + L({ ru: 'за занятие', uk: 'за заняття' }) + '</span>'
        + (cl.pack ? '<p>' + L({ ru: 'Абонемент: ' + eur(cl.pack) + ' за ' + visits(packN(cl), 'ru'), uk: 'Абонемент: ' + eur(cl.pack) + ' за ' + visits(packN(cl), 'uk') }) + '</p>' : '')
        + '<a class="btn btn-ghost" href="#book" data-go-lang="' + lg + '" data-go-fmt="3">' + L({ ru: 'Записаться в клуб', uk: 'Записатися в клуб' }) + '</a></div>').join(''); });
  }

  /* ---------- formats (Karyna 07.12): the list Dayana publishes in the app (prices.formats) ----------
     The five base formats (slot group/pair/ind/club/exam) keep the cards written in the page: a hidden one is taken away, on a language page
     the cards follow the list's order. A new format is drawn as a copy of the page's own card (same design), with only the fields that are
     filled. What the app has not published is not in prices.formats, so no visitor sees it. Before the first publication nothing changes. */
  const SLOTS = ['group', 'pair', 'ind', 'club', 'exam'];
  const many = (n, one, few, lots) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : lots; };
  function perOf(f) {
    const n = +f.count > 0 ? Math.round(+f.count) : 0;
    if (f.unit === 'pack' && n) return { ru: 'за ' + n + ' ' + many(n, 'занятие', 'занятия', 'занятий'), uk: 'за ' + n + ' ' + many(n, 'заняття', 'заняття', 'занять') };
    return ({ lesson: { ru: 'за урок', uk: 'за урок' }, session: { ru: 'за занятие', uk: 'за заняття' }, month: { ru: 'в месяц', uk: 'на місяць' },
      course: { ru: 'за курс', uk: 'за курс' } })[f.unit] || { ru: 'за урок', uk: 'за урок' };
  }
  const txt = o => !!(o && String(o.ru || '').trim());
  const sumOf = f => (+f.price > 0 ? (f.from ? FROM(f.price) : L({ ru: eur(f.price), uk: eur(f.price) })) : '');
  const facts = f => { const a = [f.size, f.duration].filter(txt); if (String(f.levels || '').trim()) a.push({ ru: f.levels, uk: f.levels });
    if (f.unit === 'month' && +f.count > 0) { const n = Math.round(+f.count); a.push({ ru: n + ' ' + many(n, 'занятие', 'занятия', 'занятий') + ' в месяц', uk: n + ' ' + many(n, 'заняття', 'заняття', 'занять') + ' на місяць' }); }
    return a; };
  const join = a => ({ ru: a.map(o => o.ru).join(' · '), uk: a.map(o => o.uk || o.ru).join(' · ') });
  const NOTES = ['depends', 'pay', 'extra', 'tax', 'note'];   /* «Условия оплаты» (pay): stage 2; a format's own trial text is no longer shown — one trial setting */
  const notes = f => NOTES.filter(k => txt(f[k])).map(k => '<p data-fmt-x>' + L(f[k]) + '</p>').join('');
  /* the booking form's list (window.GL_FORM from the page): for the form's language, base formats hidden there are left out and the new
     ones of that language go before «Пока не знаю». Each option carries a key (base: its number, new: «f:id»): «Выбрать» picks by key */
  let FORM_ALL = null;
  function formList() {
    const F = window.GL_FORM; if (!F || F.__fmt) return; F.__fmt = true;
    const base = F.fmt.slice();
    Object.defineProperty(F, 'fmt', { configurable: true, get() {
      const lg = ($('#aform input[name=lang]:checked') || {}).value, all = FORM_ALL || [], on = f => !lg || f.lang === lg;
      const hid = i => i < SLOTS.length && all.some(f => f.slot === SLOTS[i] && f.hidden && on(f)) && !all.some(f => f.slot === SLOTS[i] && !f.hidden && on(f));
      const add = all.filter(f => !f.slot && f.kind !== 'club' && !f.hidden && on(f) && txt(f.name)).map(f => [f.name.ru, f.name.uk || f.name.ru, 'f:' + f.id]);
      const list = base.map((o, i) => [o[0], o[1], i]).filter(o => !hid(o[2]));
      return list.slice(0, -1).concat(add, list.slice(-1)); } });
  }
  function formIndex(all) {
    FORM_ALL = all; formList(); const F = window.GL_FORM; F && F.fill && F.fill();
    const at = {}; all.forEach(f => { if (!f.slot) at[f.id] = 'f:' + f.id; }); return at;
  }
  const strip = el => { el.classList.remove('gl-rv', 'gl-in'); el.style.transitionDelay = ''; $$('[data-k]', el).forEach(n => n.removeAttribute('data-k')); $$('[data-course]', el).forEach(n => n.removeAttribute('data-course')); return el; };
  function renderFormats(P, ok) {
    const all = Array.isArray(P.formats) ? P.formats.filter(f => f && (f.lang === 'en' || f.lang === 'de')) : null; if (!all) return;
    const live = all.filter(f => !f.hidden), base = (lg, k) => all.find(f => f.lang === lg && f.slot === k);
    const fresh = live.filter(f => !f.slot && f.kind !== 'club');
    const at = formIndex(all);
    // main page: the plans (#pline .pitem) become the list of formats; data-only = the languages a plan shows in (the page's own script follows it)
    const pl = $('#pline');
    if (pl) { pl.setAttribute('data-fmt-list', ''); if (!ok || ok(pl)) {
      $$('[data-fmt-new]', pl).forEach(n => n.remove());
      const its = $$('.pitem', pl), tpl = its[0];
      its.forEach((it, i) => { const k = SLOTS[i]; if (!k) return; const on = ['en', 'de'].filter(lg => { const f = base(lg, k); return !(f && f.hidden); });
        if (on.length === 2) it.removeAttribute('data-only'); else it.setAttribute('data-only', on.join(' ') || 'none'); });
      if (tpl) fresh.forEach(f => { const it = strip(tpl.cloneNode(true)); it.removeAttribute('data-only'); it.setAttribute('data-fmt-new', f.id); it.setAttribute('data-only', f.lang);
        const b = $('b', it), sm = $('small', it), su = $('.sum', it), pe = $('.per', it), a = $('.pgo', it), more = $('.pmore', it);
        if (b) b.innerHTML = L(f.name); const line = [f.desc].filter(txt).concat(facts(f));
        if (sm) sm.innerHTML = line.length ? L(join(line)) : '';
        const pd0 = $('.pd', it), pk0 = $('.prs', it); if (pd0) pd0.remove(); if (pk0) pk0.remove();
        if (su) su.innerHTML = sumOf(f); if (pe) pe.innerHTML = +f.price > 0 ? L(perOf(f)) : '';
        if (a) a.dataset.fmt = at[f.id]; if (more) more.remove();
        pl.append(it); });
      // variant D (07.12): the home page shows at most 5 formats per language, in the list's order; the rest are on tseny.html («Все форматы и цены»)
      ['en', 'de'].forEach(lg => { let n = 0; $$('.pitem', pl).forEach(it => { if (!$('.pgo[data-fmt]', it)) return; const o = it.getAttribute('data-only'), langs = o ? o.split(' ') : ['en', 'de'];
        if (langs.includes(lg) && ++n > 5) it.setAttribute('data-only', langs.filter(x => x !== lg).join(' ') || 'none'); }); });
    } }
    // prices page: one table for both languages; a row of one language carries data-p (the page's switch shows it with that language)
    $$('.ptable').forEach(t => { t.setAttribute('data-fmt-list', ''); if (ok && !ok(t)) return;
      $$('[data-fmt-new]', t).forEach(n => n.remove());
      const rows = $$('.prow', t), tpl = rows[0]; if (!tpl) return;
      rows.forEach(r => { const a = $('[data-go-fmt]', r), k = a && SLOTS[+a.dataset.goFmt]; if (!k) return;
        const on = ['en', 'de'].filter(lg => { const f = base(lg, k); return !(f && f.hidden); });
        r.style.display = on.length ? '' : 'none'; if (on.length === 1) r.setAttribute('data-p', on[0]); else r.removeAttribute('data-p'); });
      fresh.forEach(f => { const r = strip(tpl.cloneNode(true)); r.style.display = ''; r.setAttribute('data-fmt-new', f.id); r.setAttribute('data-p', f.lang);
        const b = $('b', r), sm = $('small', r), su = $('.sum', r), a = $('[data-go-fmt]', r);
        if (b) b.innerHTML = L(f.name);
        const line = [f.desc].filter(txt).concat(facts(f)).length ? [join([f.desc].filter(txt).concat(facts(f)))] : [];
        if (sm) sm.innerHTML = line.concat(NOTES.filter(k => txt(f[k])).map(k => f[k])).map(o => L(o)).join('<br>');
        if (su) su.innerHTML = sumOf(f);
        if (a) a.dataset.goFmt = at[f.id] != null ? at[f.id] : '';
        t.append(r); });
    });
    // language pages: the cards with «Выбрать» (group, pair, individually) and new formats of this language, in the list's order
    $$('.grid').forEach(g => {
      const cards = [...g.children].filter(c => c.classList.contains('card') && !c.dataset.club && $('[data-go-lang][data-go-fmt]', c));
      const own = cards.filter(c => !c.hasAttribute('data-fmt-new')); if (!own.length) return;
      g.setAttribute('data-fmt-list', ''); if (ok && !ok(g)) return;
      const lg = $('[data-go-lang]', own[0]).dataset.goLang;
      $$('[data-fmt-new]', g).forEach(n => n.remove()); $$('[data-fmt-x]', g).forEach(n => n.remove());
      const bySlot = {}; own.forEach(c => { bySlot[SLOTS[+$('[data-go-fmt]', c).dataset.goFmt]] = c; });
      const order = all.filter(f => f.lang === lg && (f.slot ? bySlot[f.slot] : f.kind === 'course'));
      own.forEach(c => { c.style.display = ''; });
      order.forEach(f => {
        let c = f.slot && bySlot[f.slot];
        if (!c) { if (f.hidden) return;
          c = strip(own[0].cloneNode(true)); c.setAttribute('data-fmt-new', f.id);
          const h = $('h3', c), d = $('p', c), su = $('.sum', c), pe = $('.per', c), a = $('[data-go-fmt]', c);
          if (h) h.innerHTML = L(f.name);
          const line = [f.desc].filter(txt).concat(facts(f));
          if (d) { if (line.length) d.innerHTML = line.map(o => L(o)).join('<br>'); else d.remove(); }
          if (su) su.innerHTML = sumOf(f); if (pe) pe.innerHTML = +f.price > 0 ? L(perOf(f)) : '';
          if (a) a.dataset.goFmt = at[f.id] != null ? at[f.id] : '';
        } else if (f.hidden) { c.style.setProperty('display', 'none', 'important'); }   // FINAL: the light price cards set display with !important — a plain inline none lost to it and the hidden format stayed
        const btn = $('.btn', c); if (notes(f)) (btn || c.lastChild).insertAdjacentHTML(btn ? 'beforebegin' : 'afterend', notes(f));
        g.append(c);
      });
    });
  }

  /* ---------- reviews ---------- */
  /* the direction under each review in «Все отзывы» (Karyna 10.12: «английский, немецкий, speaking club… чтобы понятно было»): the app's
     «Направление» (dir); without it, the pages the review is shown on (club, exam), else the language alone */
  function revTag(r) {
    const lg = { en: { ru: 'Английский', uk: 'Англійська' }, de: { ru: 'Немецкий', uk: 'Німецька' } }[r.lang];
    const d = r.dir || (revAt(r, 'club') ? 'club' : revAt(r, 'exam') ? 'exam' : '');
    const with_ = (ru, uk) => lg ? { ru: lg.ru + ' · ' + ru, uk: lg.uk + ' · ' + uk } : { ru: ru[0].toUpperCase() + ru.slice(1), uk: uk[0].toUpperCase() + uk.slice(1) };
    if (d === 'club') return r.lang === 'en' ? { ru: 'Speaking Club', uk: 'Speaking Club' } : r.lang === 'de' ? { ru: 'Sprachclub', uk: 'Sprachclub' } : { ru: 'Разговорный клуб', uk: 'Розмовний клуб' };
    if (d === 'exam') return with_('экзамен', 'іспит');
    if (d === 'intensive') return with_('интенсив', 'інтенсив');
    if (d === 'group') return with_('группа', 'група');
    if (d === 'individual') return with_('индивидуально', 'індивідуально');
    return lg || null;
  }
  function renderReviews(c) {
    if (emptySection('reviews', c.reviews)) return;
    const R = visible(c.reviews); if (!R.length) return;
    const g = $('.rq-grid');
    if (g) {
      const star = R.filter(r => r.star && r.q);
      toggle(g, !star.length); toggle($('.rq-nav[data-row=".rq-grid"]'), !star.length);   /* no quote marked ★: no strip, «Все отзывы» stays */
      if (star.length) g.innerHTML = star.map((r, i) => '<button class="rq" type="button" data-shot="' + esc(img(r.shot)) + '" data-alt="' + esc(r.alt || 'Отзыв') + '"><img class="tape" src="img/kit/tape-' + (i % 2 ? 1 : 2) + '.webp" alt="" aria-hidden="true"><span class="rq-mark" aria-hidden="true">“</span><span class="rq-q">' + esc(r.q) + '</span><span class="rq-by"><i>' + L(r.by) + '</i></span><span class="rq-see">' + L({ ru: 'переписка ↗', uk: 'листування ↗' }) + '</span></button>').join('');
    }
    const gg = $('#gallery .gallery-grid');
    if (gg) {
      const shots = R.filter(r => r.shot);
      gg.innerHTML = shots.map(r => { const t = revTag(r);
        return '<figure class="rv-print gl" data-lg="' + esc(r.lang || '') + '"><img class="shot" src="' + esc(img(r.shot)) + '" alt="' + esc(r.alt || 'Отзыв') + '" loading="lazy" width="512" height="640">' + (t ? '<figcaption class="rv-tag">' + L(t) + '</figcaption>' : '') + '</figure>'; }).join('');
      /* «Все 76 отзывов»: the noun follows the number (night 2, 10.12: with one review in the app the button read «Все 1 отзывов») */
      const rvWord = (k, l) => { const a = k % 10, b = k % 100, f = a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 1 : 2;
        return ' ' + (l === 'uk' ? ['відгук', 'відгуки', 'відгуків'] : ['отзыв', 'отзыва', 'отзывов'])[f]; };
      $$('.rv-n').forEach(n => { n.textContent = shots.length; const t = n.nextSibling, l = (n.closest('[data-l]') || {}).dataset;
        if (t && t.nodeType === 3 && l) t.textContent = rvWord(shots.length, l.l); });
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
  /* a name written as a whole link (https://t.me/…, instagram.com/…) gives the name; anything else in it is dropped */
  const handle = (v, host) => String(v || '').trim().replace(new RegExp('^(https?://)?(www\\.)?(' + host + ')/', 'i'), '').replace(/^@/, '').split(/[/?#]/)[0].replace(/[^\w.]/g, '');
  function contactLinks(C) {
    const tg = handle(C.telegram, 't\\.me|telegram\\.me'), wa = String(C.whatsapp || '').replace(/^(https?:\/\/)?(api\.)?wa\.me\//i, '').replace(/\D/g, '');
    $$('a[href*="t.me/"],a[href*="telegram.me/"]').forEach(a => { if (tg && !a.hasAttribute('data-int-tg')) a.href = 'https://t.me/' + tg; });
    $$('a[href*="wa.me/"]').forEach(a => { if (wa) a.href = 'https://wa.me/' + wa; });
    /* «Откликнуться» on «Стать преподавателем»: the form link from the app; empty or not https = the link written in the page stays */
    const tf = String(C.teacherForm || '').trim();
    if (/^https:\/\/[^\s"'<>]+$/.test(tf) && tf.length < 500) $$('a[data-teacher-form]').forEach(a => { a.href = tf; });
    window.GL_CONTACTS = { tg, wa };
  }
  function renderContacts(c) {
    const C = c.contacts; if (!C) return;
    const wa = String(C.whatsapp || '').replace(/^(https?:\/\/)?(api\.)?wa\.me\//i, '').replace(/\D/g, ''), ig = handle(C.instagram, 'instagram\\.com');
    contactLinks(C);
    $$('a[href*="wa.me/"]').forEach(a => { if (!wa) a.hidden = true; });
    $$('a[href*="instagram.com/"]').forEach(a => { if (ig) a.href = 'https://www.instagram.com/' + ig + '/'; });
    /* e-mail from the app: a mailto link in the footer of every page; empty or not an address = hidden */
    const em = String(C.email || '').trim(), okMail = em.length < 120 && /^[^\s@<>"'(),;:\\]+@[^\s@<>"'(),;:\\]+\.[^\s@<>"'(),;:\\]{2,}$/.test(em);
    $$('[data-mail]').forEach(a => { if (okMail) { a.href = 'mailto:' + em; if (!a.hasAttribute('data-mail-label')) a.textContent = em; a.hidden = false; } else { a.hidden = true; a.setAttribute('href', 'mailto:'); } });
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
  /* stage 4 (ТЗ §6): numbers in RU/UA. pl(n,[one,few,many]); a count of days/topics in a heading: words up to 10, digits after (Karyna 10.12) */
  const pl = (n, f) => { n = Math.abs(n) % 100; const d = n % 10; return f[n > 10 && n < 20 ? 2 : d === 1 ? 0 : d >= 2 && d <= 4 ? 1 : 2]; };
  const NUM_W = { ru: { m: ['один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять'], f: ['одна', 'две'] },
    uk: { m: ['один', 'два', 'три', 'чотири', 'п’ять', 'шість', 'сім', 'вісім', 'дев’ять', 'десять'], f: ['одна', 'дві'] } };
  const NOUN = { ru: { day: ['день', 'дня', 'дней'], topic: ['тема', 'темы', 'тем'] }, uk: { day: ['день', 'дні', 'днів'], topic: ['тема', 'теми', 'тем'] } };
  const countW = (n, noun, l) => { const W = NUM_W[l], w = n >= 1 && n <= 10 ? (noun === 'topic' && n <= 2 ? W.f[n - 1] : W.m[n - 1]) : String(n); return w + ' ' + pl(n, NOUN[l][noun]); };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const daysTitle = (d, t) => ({ ru: cap(countW(d, 'day', 'ru') + ', ' + countW(t, 'topic', 'ru')), uk: cap(countW(d, 'day', 'uk') + ', ' + countW(t, 'topic', 'uk')) });
  /* «5 лекций» written in a text follows the number of lessons: «всех 5 лекций» → «всех N лекций» (N=1: «лекции»), «5 лекций» → «N лекция/лекции/лекций» */
  const lessonsIn = (s, n, l) => {
    if (!(n > 0)) return s;
    const uk = l === 'uk', all = uk ? 'усіх|всіх' : 'всех', w = uk ? ['лекція', 'лекції', 'лекцій'] : ['лекция', 'лекции', 'лекций'];
    return s.replace(new RegExp('(^|[^\\d])(?:(' + all + ')[\\s\\u00a0]+)?\\d+[\\s\\u00a0]+' + (uk ? 'лекці[яїй]' : 'лекци[яий]'), 'gi'),
      (m, a, every) => a + (every ? (n === 1 ? w[1] : every + ' ' + n + '\u00a0' + w[2]) : n + '\u00a0' + pl(n, w)));
  };
  const intLessons = it => { const n = Math.round(+it.lessons); return n > 0 && n < 1000 ? n : (Array.isArray(it.days) ? it.days.filter(d => d && !d.hidden).length : 0); };
  /* the dates line: the app's «Даты» text, or built from the start and end dates (YYYY-MM-DD) */
  const MON = { ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
    uk: ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'] };
  const ymd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); if (!m) return null; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null; };
  function datesLine(a, b, l) {
    const M = MON[l], f = (x, y) => x.d + ' ' + M[x.m] + (y ? ' ' + x.y : '');
    if (a && b && (b.y * 400 + b.m * 32 + b.d) >= (a.y * 400 + a.m * 32 + a.d)) {
      if (a.y === b.y && a.m === b.m) return a.d === b.d ? f(a, 1) : a.d + '–' + b.d + ' ' + M[a.m] + ' ' + a.y;
      return f(a, a.y !== b.y) + ' – ' + f(b, 1);
    }
    if (a) return 'Старт ' + f(a, 1);
    return b ? 'До ' + f(b, 1) : '';
  }
  const intWhen = it => { if (hasText(it.when)) return it.when; const a = ymd(it.start), b = ymd(it.end); if (!a && !b) return null; return { ru: datesLine(a, b, 'ru'), uk: datesLine(a, b, 'uk') }; };
  window.GL_INT_FN = { pl, daysTitle, lessonsIn, datesLine, ymd };   /* the tests check the grammar of every number here */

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
        + (hasText(i.desc) ? '<p>' + L(i.desc) + '</p>' : '') + (intWhen(i) ? '<p class="int-when">' + L(intWhen(i)) + '</p>' : '')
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
    /* the price rows of the home card (PAngV, 08.12): every published intensive of the language — title, «Запись» / «Идёт набор» and the dates, exact price */
    const prs = $('.prs', item);
    if (prs) prs.innerHTML = langs.map(lg => { const all = liveInt(c, lg);
      return '<span data-p="' + lg + '" data-url="' + esc(intUrl(all[0])) + '">' + all.map(i => { const p = intPrice(i), b = intBadge(i), w = intWhen(i);
        return '<span class="pr"><span class="pr-l"><b>' + L(i.title) + '</b><small>' + L({ ru: b.ru + (w ? ' · ' + (w.ru || w.uk) : ''), uk: b.uk + (w ? ' · ' + (w.uk || w.ru) : '') }) + '</small></span>'
          + (p ? '<span class="pr-p"><strong>' + esc(eur(p)) + '</strong><small>' + L({ ru: 'за интенсив', uk: 'за інтенсив' }) + '</small></span>' : '') + '</span>'; }).join('') + '</span>'; }).join('');
    // the description of the language's intensive (shown when it has only one)
    const pdi = $('.pdi', item); if (pdi) pdi.innerHTML = langs.map(lg => { const i = liveInt(c, lg)[0]; return '<span data-p="' + lg + '">' + (hasText(i.desc) ? L(i.desc) : '') + '</span>'; }).join('');
  }

  /* ---------- intensives list (intensivy.html): every published intensive of both languages ---------- */
  function renderIntensives(c) {
    const box = $('[data-intensives]'); if (!box) return;
    const q = new URLSearchParams(location.search).get('lang'), want = INT_LANGS.includes(q) ? q : '';   /* intensivy.html?lang=en from a language page or the menu */
    const I = liveInt(c, want); if (!I.length) { box.innerHTML = '<p class="lead">' + L({ ru: 'Новые интенсивы появятся здесь.', uk: 'Нові інтенсиви з’являться тут.' }) + '</p>'; return; }
    box.innerHTML = I.map(i => { const lg = intLang(i.lang), b = intBadge(i), p = intPrice(i);
      return '<div class="card icard" style="margin-top:24px" data-int-card-id="' + esc(i.id || '') + '">' + (i.img ? '<img src="' + esc(img(i.img)) + '" alt="" loading="lazy">' : '')
        + '<div><span class="badge">' + L({ ru: lg.ru + ' · ' + b.ru, uk: lg.uk + ' · ' + b.uk }) + '</span><h3 style="margin-top:12px">' + L(i.title) + '</h3><p>' + L(i.desc) + '</p>'
        + (intWhen(i) ? '<p class="int-when">' + L(intWhen(i)) + '</p>' : '')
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
  const NOREQ = /^(mailto:|tel:)|^https?:\/\/([a-z0-9-]+\.)*(t\.me|telegram\.me|telegram\.org|telegram\.dog|wa\.me|whatsapp\.com|stripe\.com|paypal\.com|paypal\.me|revolut\.me|revolut\.com|wise\.com|monobank\.ua|send\.monobank\.ua)([\/:?#]|$)/i;   /* an intensive's own buttons are never a chat, mail, phone or payment address (also when written into the base directly) */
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
  function textOut(c, n) {   /* the text the app gives this element, or null: the one written in the page */
    const T = c.texts && typeof c.texts === 'object' ? c.texts : {};
    const t = T[n.getAttribute('data-k')], lang = n.getAttribute('data-l'); let v = t && typeof t === 'object' ? t[lang] : null;
    if (t && typeof t === 'object' && (typeof v !== 'string' || !v.trim()) && lang === 'uk') v = t.ru;   /* no Ukrainian yet: the Russian one is shown */
    if (typeof v !== 'string' || !v.trim()) return null;
    return nbsp(v.slice(0, 2000).replace(/\{цена:([a-z0-9.]+)\}/gi, (m, k) => { const p = priceOf(c, k); return p > 0 ? String(p).replace('.', ',') : m; }));
  }
  /* typography of the app's texts, as the page's own texts are written: a number and a one- or two-letter word («в», «и», «на») keep the
     next word on their line («1,5 часа», «более 10 преподавателей», «в Zoom»); a space after a markdown link's «](» is never touched */
  const nbsp = v => v.replace(/(^|[\s(«„"])(\d+(?:[.,]\d+)?|[A-Za-zА-Яа-яЁёІіЇїЄєҐґ’']{1,2}) (?=[^\s\d—–-])/g, '$1$2\u00a0').replace(/(^|[\s(«„"])(\d+(?:[.,]\d+)?|[A-Za-zА-Яа-яЁёІіЇїЄєҐґ’']{1,2}) (?=[^\s\d—–-])/g, '$1$2\u00a0');
  /* ---------- what the app may change on each page (ТЗ 10.12): the app's «Страницы сайта» list is built from these same two functions
     (tools/build_manifest.py), and a value in the base for any other text or photo is never drawn — headings, buttons, form labels,
     navigation and the home page stay as approved even if the row is written directly. Pages not listed take nothing from «texts». ---------- */
  /* sections are named by a key they hold (the end of the key, the same on the page files and on the published pages, whose order of sections differs) */
  const EDIT_RULES = { index: { keys: ['index.a717b38', 'index.8f7f7e0'], imgs: ['langs'] },
    angliyskiy: { off: ['53b847e', '1c0ece1'] }, nemetskiy: { off: ['53b847e', '1c0ece1'] },   /* levels, goals */
    'speaking-club': { off: ['58378c6'] }, sprachclub: { off: ['58378c6'], card: ['a43b849'] },   /* «Кто ведёт клубы» written by hand: from «Преподаватели» */
    'angliyskiy-ekzameny': { off: ['77da597'], noimg: 1 }, 'nemetskiy-ekzameny': { off: ['77da597'], noimg: 1 },   /* «Кто готовит» written by hand */
    intensivy: {}, 'intensiv-grammatika': {}, 'test-en': { all: ['qz-texts'] }, 'test-de': { all: ['qz-texts'] }, vakansii: {} };
  const EDIT_PAGE = PAGE_ID.replace(/^x-/, '').replace(/^preview-.*/, 'index');   /* the published pages are built from x-<name> and preview-footer */
  const secOf = n => { const s = n.closest('section'); if (!s) return null; const S = $$('section');
    return { s, first: S.indexOf(s) === 0 || s.matches('.pg-hero,#hero'), has: L => (L || []).some(h => h === s.id || s.querySelector('[data-k$=".' + h + '"]')) }; };
  const RES_F = ['desc', 'fit', 'i'];   /* level test result: the texts Dayana may change (descriptions, the formats' lines) */
  function editText(n) {
    const R = EDIT_RULES[EDIT_PAGE]; if (!R) return false;
    if (R.keys) return R.keys.includes(n.getAttribute('data-k'));
    if (n.closest('header,footer,form,dialog,nav,a,button,.cta,.links,.pc-nm,.per,.sum,.num,[data-res-seed],.team-row,[data-pagefaq]')) return false;   /* teachers' fans come from «Преподаватели», page questions have their own editor */
    const w = secOf(n); if (!w || w.has(R.off)) return false;
    const cd = n.closest('.card,li'); if (cd && (R.card || []).some(h => cd.querySelector('[data-k$=".' + h + '"]'))) return false;   /* one card written by hand */
    if (cd && cd.querySelector('[data-go-fmt]')) return false;   /* a format card: its name and description are edited in «Цены» (stage 2) */
    if (n.closest('#qz-tpl')) { const f = n.closest('[data-f]'); return !!f && RES_F.includes(f.getAttribute('data-f')); }
    if (w.has(R.all) || w.first) return true;   /* first screen: eyebrow, title, description, line under the buttons */
    return !n.closest('.eyebrow,h1,h2') && !!n.closest('.card,.chip,li,dd,dt,td,.grid > *,ol,ul');   /* inside cards and lists; section headings stay */
  }
  function editImg(n) {
    const R = EDIT_RULES[EDIT_PAGE]; if (!R || n.closest('.team-row')) return false; const w = secOf(n); if (!w) return false;
    if (R.imgs) return w.has(R.imgs);
    return !R.noimg && !w.has(R.off) && w.first;
  }
  window.GL_EDIT = editText; window.GL_EDIT_IMG = editImg;

  function renderTexts(c, ok) {
    $$('[data-k]').forEach(n => {
      if (ok && !ok(n)) return;
      if (n.__ed === undefined) n.__ed = editText(n);
      if (!n.__ed) return;
      const rich = n.hasAttribute('data-rich');
      if (n.__d === undefined) { n.__d = rich ? n.innerHTML : n.textContent; const a0 = rich && n.querySelector('a'); n.__ac = a0 ? a0.className : ''; }   /* what is written in the page: «reset» returns to it */
      const out = textOut(c, n);
      if (out === null) { if (n.__cur) { if (rich) n.innerHTML = n.__d; else n.textContent = n.__d; n.__cur = false; } return; }
      if (rich) n.replaceChildren.apply(n, richNodes(out, n.__ac)); else n.textContent = out;
      n.__cur = true;
    });
    /* the home language cards' description: its «от 15 € за урок» is the manual minimum from «Цены» (stage 2), whatever text is written */
    const cf = (c.prices || {}).cardFrom || {};
    $$('.pick[data-for] > [data-k]').forEach(n => { if (ok && !ok(n)) return; const v = +cf[n.parentNode.dataset.for];
      if (v > 0 && v < 100000) n.textContent = n.textContent.replace(/(от|від)[\s\u00a0]*\d+(?:[.,]\d+)?[\s\u00a0]*€/, '$1 ' + String(v).replace('.', ',') + '\u00a0€'); });
  }

  /* questions of a page (language, club, exam, intensive pages): row «texts», key «~faq.<page>» = [{q:{ru,uk}, a:{ru,uk}, hidden}] */
  function renderPageFaq(c, ok) {
    const T = c.texts && typeof c.texts === 'object' ? c.texts : {};
    $$('[data-pagefaq]').forEach(box => {
      if (ok && !ok(box)) return;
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
  function renderSlots(c, ok) {
    const T = c.texts && typeof c.texts === 'object' ? c.texts : {};
    $$('img[data-slot]').forEach(n => {
      if (ok && !ok(n)) return;
      if (n.__ed === undefined) n.__ed = editImg(n);
      if (!n.__ed) return;
      if (n.__s === undefined) { n.__s = n.getAttribute('src'); n.__ss = n.getAttribute('srcset'); }
      const o = T['~img.' + n.getAttribute('data-slot')], u = o && typeof o.src === 'string' ? o.src : '';
      if (/^https:\/\/[^/]+\/storage\/v1\/object\/public\/media\//.test(u)) { if (n.getAttribute('src') !== u) { n.removeAttribute('srcset'); n.setAttribute('src', u); } }
      else if (n.getAttribute('src') !== n.__s) { n.setAttribute('src', n.__s); if (n.__ss) n.setAttribute('srcset', n.__ss); }
    });
  }

  /* hiding whole sections from the app was removed (ТЗ 10.12): old «~hide.*» values stay in the row and are never applied */

  /* ---------- legal documents (Karyna 07.12): row «legal» = what Dayana PUBLISHED in the app ----------
     Drafts and the closed business details live in a separate closed table only the owner can read; this row has only published
     texts, with the details already put in. A page shows its documents (docs[id].page) in the list's order: the first one as the page's
     document, the others as further parts. The RU/UK tab shows a translation only once it is published; until then the German text and the note.
     Nothing published for a page: the text written in the page stays. Markup: «### » subheading, «- » list, **bold**, [text](link). */
  function mdNodes(text, lv) {
    const out = [], el = t => document.createElement(t); let para = [], list = null;
    const flush = () => { if (para.length) { const p = el('p'); p.append(...richNodes(para.join('\n'))); out.push(p); para = []; } };
    String(text || '').replace(/\r/g, '').split('\n').forEach(l => { const t = l.trim(); let m;
      if (!t) { flush(); list = null; return; }
      if ((m = t.match(/^(#{3,4})\s+(.+)$/))) { flush(); list = null; const h = el('h' + Math.min(4, lv + m[1].length - 3)); h.append(...richNodes(m[2])); out.push(h); return; }
      if ((m = t.match(/^[-•]\s+(.+)$/))) { flush(); if (!list) { list = el('ul'); out.push(list); } const li = el('li'); li.append(...richNodes(m[1])); list.append(li); return; }
      list = null; para.push(t); });
    flush(); return out;
  }
  const legalOk = v => v && Array.isArray(v.sections) && v.sections.length;
  const STAND = { de: 'Stand', ru: 'Обновлено', uk: 'Оновлено' };
  function drawLegal(grid) {
    const { G, ids } = grid.__legal, body = $('.lg-body', grid), art = $('article.legal', grid); if (!body || !art) return;
    const inp = $('.lg-tabs input:checked'), want = inp ? inp.value : 'de', main = G.docs[ids[0]];
    body.dataset.tr = ['ru', 'uk'].filter(l => legalOk(main[l])).join(' ');
    const lang = want !== 'de' && legalOk(main[want]) ? want : 'de', toc = [], el = t => document.createElement(t), parts = [];
    ids.forEach((id, n) => { const d = G.docs[id], v = legalOk(d[lang]) ? d[lang] : d.de, slug = x => (id + '-' + x).replace(/[^\w-]/g, '');
      if (n === 0) v.sections.forEach((s, i) => { const sec = el('section'); sec.id = slug(s.id || i);
        if (String(s.title || '').trim()) { const h = el('h2'); h.textContent = s.title; sec.append(h); toc.push([sec.id, s.title]); }
        sec.append(...mdNodes(s.body, 3)); parts.push(sec); });
      else { const sec = el('section'), h = el('h2'); sec.id = 'doc-' + slug('');
        h.textContent = v.title || d.name || id; sec.append(h); toc.push([sec.id, h.textContent]);
        v.sections.forEach(s => { if (String(s.title || '').trim()) { const h3 = el('h3'); h3.textContent = s.title; sec.append(h3); } sec.append(...mdNodes(s.body, 4)); });
        parts.push(sec); } });
    const at = (legalOk(main[lang]) ? main[lang] : main.de).at;
    if (at && !isNaN(new Date(at))) { const p = el('p'); p.className = 'lg-date'; p.textContent = STAND[lang] + ': ' + new Date(at).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); parts.push(p); }
    art.lang = lang; art.replaceChildren(...parts);
    /* a link to a section by its own id (the test form: datenschutz.html#test → section «test» = #datenschutz-test); the text is drawn
       after the browser looked for the anchor, so the jump is made here, once */
    if (!grid.__jumped && location.hash.length > 1) { const h = decodeURIComponent(location.hash.slice(1)), find = () => document.getElementById(h) || document.getElementById(ids[0] + '-' + h);
      if (find()) { grid.__jumped = true;
        /* the heading goes just below whatever is pinned at the top (the header on a computer, the menu button on a phone); fonts, the text
           from the base and the contents can still move it after the jump, so it is aligned again on every layout change until the visitor
           scrolls or taps, at most 4 s */
        const pinned = () => [...document.querySelectorAll('body *')].reduce((b, e) => { const r = e.getBoundingClientRect(), p = r.height && r.top < 120 && r.bottom > 0 && r.height < innerHeight / 2 && getComputedStyle(e).position;
            return p === 'fixed' || p === 'sticky' ? Math.max(b, r.bottom) : b; }, 0),
          align = () => { const t = find(), a = t && (t.querySelector('h2,h3') || t); if (a) scrollTo({ top: Math.max(0, a.getBoundingClientRect().top + scrollY - pinned() - 16), behavior: 'instant' }); },
          ro = new ResizeObserver(() => requestAnimationFrame(align)), stop = () => { ro.disconnect(); ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(k => removeEventListener(k, stop, true)); };
        ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(k => addEventListener(k, stop, true));
        ro.observe(document.body); requestAnimationFrame(align); document.fonts && document.fonts.ready.then(() => requestAnimationFrame(align)); setTimeout(stop, 4000); } }
    let box = $('.lg-toc', grid);
    if (toc.length > 1) {
      if (!box) { box = el('details'); box.className = 'lg-toc'; box.open = matchMedia('(min-width:1024px)').matches; box.innerHTML = '<summary>' + L({ ru: 'Содержание', uk: 'Зміст' }) + '</summary><ol></ol>'; grid.insertBefore(box, body); }
      $('ol', box).replaceChildren(...toc.map(([i, t]) => { const li = el('li'), a = el('a'); a.href = '#' + i; a.textContent = t; li.append(a); return li; }));
      box.hidden = false; grid.classList.remove('lg-one');
      /* FINAL §24: on a computer the contents stay open (CSS: the heading takes no clicks) — the keyboard must not fold them either, nor stop on the heading */
      if (!box.__wide) { box.__wide = true; const wide = matchMedia('(min-width:1024px)'), sm = $('summary', box), fit = () => { sm.tabIndex = wide.matches ? -1 : 0; if (wide.matches) box.open = true; };
        sm.addEventListener('click', e => { if (wide.matches) e.preventDefault(); }); wide.addEventListener('change', fit); fit(); }
    } else { if (box) box.hidden = true; grid.classList.add('lg-one'); }
  }
  function renderLegal(c, ok) {
    const G = c.legal; if (!G || !G.docs) return;
    $$('[data-legal]').forEach(grid => { if (ok && !ok(grid)) return;
      const page = grid.dataset.legal, ids = (Array.isArray(G.order) ? G.order : Object.keys(G.docs)).filter(id => G.docs[id] && G.docs[id].page === page && legalOk(G.docs[id].de));
      if (!ids.length) return;
      grid.__legal = { G, ids }; grid.dataset.src = 'pub'; drawLegal(grid); });
  }
  /* until Dayana publishes a version in the app, the page's own preliminary texts (07.12, all three languages) answer the tabs */
  $$('[data-legal]').forEach(grid => { const s = $('.lg-src', grid); if (!s || grid.__legal) return;
    try { const G = JSON.parse(s.textContent), id = grid.dataset.legal; if (G.docs && G.docs[id]) { grid.__legal = { G, ids: [id] }; drawLegal(grid); } } catch (e) {} });
  document.addEventListener('change', e => { if (e.target && e.target.name === 'lg-lang') $$('[data-legal]').forEach(g => g.__legal && drawLegal(g)); });

  /* preview from the app (same origin only): the texts typed but not yet saved are shown on the real page */
  addEventListener('message', e => {
    const d = e.data; if (e.origin !== location.origin || !d || typeof d.glPreview !== 'object' || !d.glPreview) return;
    window.GL_PREVIEW = d.glPreview;
    if (d.glContent && typeof d.glContent === 'object') window.GL_PREVIEW_C = d.glContent;   /* prices not yet published (the app's draft) */
    const c = Object.assign({}, window.GL_CONTENT || {}, window.GL_PREVIEW_C || {}, { texts: d.glPreview });
    if (window.GL_PREVIEW_C) { run(renderPrices, c); run(renderLegal, c); }
    renderPriceMarks(c); renderTexts(c); renderSlots(c); renderPageFaq(c);
    if (window.GL_PREVIEW_C && window.GL_PREVIEW_C.tests && typeof window.GL_PREVIEW_C.tests === 'object') { window.GL_CONTENT = Object.assign({}, window.GL_CONTENT || {}, { tests: window.GL_PREVIEW_C.tests }); run(renderTests, c); }   /* the test draft (stage 6): taken and scored as visitors will */
    if (window.GL_PREVIEW_C && Array.isArray(window.GL_PREVIEW_C.intensives)) [renderIntensivePage, renderIntensives, renderIntensiveCards, renderIntensiveFormat, renderIntensiveLinks].forEach(f => run(f, c));   /* the intensives draft (stage 4) */
    if (d.focus) { const n = document.querySelector('[data-k="' + String(d.focus).replace(/"/g, '') + '"]'); const b = n && (n.closest('section') || n.parentElement); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'start' }); }
  });

  /* the intensive of this page (window.GL_INTENSIVE, read by the buy form) and its Telegram link with a ready text; the price goes into the
     text only when it came from this visit's answer of the database (window.GL_PRICE_OK), never a remembered or written one */
  function intensiveLinks(c) {
    const box = $('[data-int-page]'), file = (location.pathname.split('/').pop() || '').toLowerCase();
    const it = box ? liveInt(c).find(i => String(i.id) === (new URLSearchParams(location.search).get('id') || ''))
      : (c.intensives || []).find(i => i && i.url && String(i.url).toLowerCase() === file);
    if (!it) return;
    window.GL_INTENSIVE = it;
    const tg = box && $('[data-int-tg]', box); if (!tg) return;
    const p = window.GL_PRICE_OK ? intPrice(it) : null, T = (window.GL_CONTACTS || {}).tg || 'Green_Languages';
    const msg = 'Здравствуйте! Хочу записаться на интенсив «' + ((it.title || {}).ru || '') + '»' + (p ? ' (' + p + ' €)' : '') + '.';
    tg.href = 'https://t.me/' + T + '?text=' + encodeURIComponent(msg); tg.target = '_blank'; tg.rel = 'noopener';
  }

  /* ---------- the intensive's own page: price comes from the app (the page was written with 39 €) ---------- */
  const payable = it => +it.price > 0 && +it.priceOk === +it.price;
  /* the shared intensive page: the details Dayana filled in the app (only those; an empty field leaves no line) */
  const INT_FACTS = [['lessons', 'Уроков', 'Уроків'], ['duration', 'Длительность', 'Тривалість'], ['format', 'Формат', 'Формат'], ['access', 'Доступ', 'Доступ'],
    ['chat', 'Чат', 'Чат'], ['feedback', 'Обратная связь', 'Зворотний зв’язок'], ['support', 'Поддержка', 'Підтримка'], ['seats', 'Мест', 'Місць']];
  const INT_TEXTS = [['who', 'Для кого', 'Для кого'], ['program', 'Программа', 'Програма'], ['gets', 'Что вы получаете', 'Що ви отримуєте'], ['materials', 'Материалы', 'Матеріали'],
    ['accessCond', 'Условия участия', 'Умови участі'], ['payTerms', 'Оплата', 'Оплата'], ['extra', 'Дополнительные расходы', 'Додаткові витрати'], ['refund', 'Возврат', 'Повернення']];
  /* stage 4: the parts of an intensive kept as lists in the app (who it is for, days of the programme, what students get, questions) */
  const pairs = a => (Array.isArray(a) ? a : []).filter(x => x && typeof x === 'object' && !x.hidden);
  const tName = (c, id) => { const t = id && (c.teachers || []).find(x => x && x.id === id); return t && !t.off && hasText(t.name) ? t.name : null; };   /* hidden from the team (Yana) still teaches her day; removed from the site («off») is never named, the assignment stays in the data */
  const intDays = it => pairs(it.days).filter(d => hasText(d.topic));
  const intWho = it => pairs(it.who).filter(w => hasText(w.h) || hasText(w.p));
  const GETS_X = ['results', 'homework', 'cert', 'extra'];   /* single fields of the app that read as more rows of «Что вы получаете» on the grammar page */
  const intGets = (it, x) => { const n = intLessons(it), rows = pairs(it.gets).filter(hasText).concat((x || GETS_X).map(k => it[k]).filter(hasText));
    return rows.map(r => ({ ru: lessonsIn(String(r.ru || r.uk || ''), n, 'ru'), uk: lessonsIn(String(r.uk || r.ru || ''), n, 'uk') })); };
  const intFaq = it => { if (Array.isArray(it.faqList)) return pairs(it.faqList).filter(x => x.q && x.a && String(x.q.ru || '').trim() && String(x.a.ru || '').trim()).map(x => [x.q, x.a]);
    const qa = l => String((it.faq || {})[l] || '').replace(/\r/g, '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => { const [q, ...a] = b.split('\n'); return [q.trim(), a.join('\n').trim()]; });
    const ru = qa('ru'), uk = qa('uk'); return ru.filter(([q, a]) => q && a).map(([q, a], i) => { const u = uk[i] || []; return [{ ru: q, uk: u[0] || q }, { ru: a, uk: u[1] || a }]; }); };
  const faqHTML = it => intFaq(it).map(([q, a]) => '<details><summary><span>' + L(q) + '</span><i aria-hidden="true"></i></summary><p>' + br(a) + '</p></details>').join('');
  function intMore(it, c) {
    const more = $('[data-int-more]'); if (!more) return;
    const num = x => (+x > 0 && +x < 100000 ? { ru: String(Math.round(+x)), uk: String(Math.round(+x)) } : null);
    const days = intDays(it), who = intWho(it), gets = intGets(it, ['results', 'homework', 'cert']);
    const tx = (o, l) => String((o || {})[l] || (o || {}).ru || '').trim();
    const dayLine = (d, i, l) => { const t = tName(c, d.t); return 'День ' + (i + 1) + (t ? ' · ' + tx(t, l) : '') + ' — ' + tx(d.topic, l) + (tx(d.text, l) ? '. ' + tx(d.text, l) : ''); };
    const both = f => ({ ru: f('ru'), uk: f('uk') });
    const val = k => k === 'lessons' ? num(intLessons(it)) : k === 'seats' ? num(it.seats)
      : k === 'program' && days.length ? both(l => days.map((d, i) => dayLine(d, i, l)).join('\n'))
      : k === 'who' ? (who.length ? both(l => who.map(w => [tx(w.h, l), tx(w.p, l)].filter(Boolean).join(' — ')).join('\n')) : null)
      : k === 'gets' ? (gets.length ? both(l => gets.map(r => r[l]).join('\n')) : null)
      : (hasText(it[k]) ? it[k] : null);
    const card = (h, o) => '<div class="card"><h3>' + L(h) + '</h3><p>' + br(o) + '</p></div>';
    const facts = INT_FACTS.filter(([k]) => val(k)).map(([k, ru, uk]) => card({ ru, uk }, val(k)));
    const texts = INT_TEXTS.filter(([k]) => val(k)).map(([k, ru, uk]) => card({ ru, uk }, val(k)));
    const faq = faqHTML(it);
    const vid = String(it.video || '').trim(), lnk = String(it.links || '').split('\n').map(l => l.split('|').map(x => x.trim())).filter(([t, u]) => t && u && okHref(u) && !NOREQ.test(u));
    const links = (vid && okHref(vid) ? [[L({ ru: 'Видео о программе', uk: 'Відео про програму' }), vid]] : []).concat(lnk.map(([t, u]) => [esc(t), u]))
      .map(([t, u]) => '<a class="btn btn-lg btn-ghost" href="' + esc(u) + '"' + (/^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + t + '</a>');
    const put = (sel, h) => { const n = $(sel, more); if (n) { n.innerHTML = h; n.hidden = !h; } };
    put('[data-int-facts]', facts.join('')); put('[data-int-texts]', texts.join('')); put('[data-int-faq]', faq); put('[data-int-links]', links.join(''));
    more.hidden = !(facts.length || texts.length || faq || links.length);
  }
  /* the grammar intensive's own page (approved template): everything the record has replaces the text written in the page; a field the app
     never saved leaves the page as written. Text only through textContent / esc — never the app's HTML. */
  function gramPage(c, it) {
    const n = intLessons(it), Ln = o => L({ ru: nbsp(String(o.ru || '')), uk: nbsp(String(o.uk || o.ru || '')) });
    const fill = (el, o) => { if (el && hasText(o)) el.innerHTML = Ln(o); };
    const lessons = el => { if (el && n > 0) $$('[data-l]', el).forEach(sp => { if (!sp.children.length) sp.textContent = lessonsIn(sp.textContent, n, sp.getAttribute('data-l')); }); };
    const hero = $('.pg-hero');
    if (hero) { const lg = intLang(it.lang); if (it.lang) fill($('.eyebrow', hero), { ru: 'Интенсив · ' + lg.ru.toLowerCase(), uk: 'Інтенсив · ' + lg.uk.toLowerCase() });
      fill($('h1', hero), it.title); const sub = $('.sub', hero), note = $('.note:not([data-int-when]):not([data-int-msg])', hero);
      fill(sub, it.sub); fill(note, it.note); lessons(sub); lessons(note); }
    const lead = $('dialog.buy .lead'); if (lead && hasText(it.title)) fill(lead, { ru: '«' + (it.title.ru || '') + '»', uk: '«' + (it.title.uk || it.title.ru || '') + '»' });
    const wg = $('.grid.g4'), who = intWho(it);
    if (wg && Array.isArray(it.who)) $$('.card', wg).forEach((cd, i) => { const w = who[i]; cd.hidden = !w; if (!w) return; fill($('h3', cd), w.h); fill($('p', cd), w.p); });
    const d0 = $('.card.day'), grid = d0 && d0.parentNode, sec = grid && grid.closest('section');
    if (grid && Array.isArray(it.days)) { const days = intDays(it); if (sec) sec.style.display = days.length ? '' : 'none';
      if (days.length) { grid.replaceChildren.apply(grid, days.map((d, i) => { const cd = document.createElement('div'), num = document.createElement('span'), h = document.createElement('h3'), t = tName(c, d.t);
        cd.className = 'card day'; num.className = 'num'; num.innerHTML = L({ ru: 'День', uk: 'День' }) + ' ' + (i + 1) + (t ? ' · ' + L(t) : '');
        h.innerHTML = Ln(d.topic); cd.append(num, h); if (hasText(d.text)) { const p = document.createElement('p'); p.innerHTML = Ln(d.text); cd.append(p); } return cd; }));
        const h2 = sec && $('h2', sec); if (h2) h2.innerHTML = L(daysTitle(days.length, days.length)); } }
    const sum = $('.card .sum'), pc = sum && sum.closest('.card'), list = pc && $('ul', pc);
    if (list) { if (Array.isArray(it.gets) || GETS_X.some(k => hasText(it[k]))) { const g = intGets(it); if (g.length) list.replaceChildren.apply(list, g.map(r => { const li = document.createElement('li'); li.innerHTML = Ln(r); return li; })); }
      else lessons(list); }
    const fq = $('[data-pagefaq]');
    if (fq && Array.isArray(it.faqList)) { fq.innerHTML = faqHTML(it); fq.setAttribute('data-int-faq', ''); fq.removeAttribute('data-pagefaq'); }
  }
  function renderIntensivePage(c) {
    /* the shared page intensiv.html?id=…: title, description, dates, price, picture from the app; a Telegram button with a ready text;
       online card payment only when switched on for this intensive and the payment service is connected (window.GL_CHECKOUT) */
    const box = $('[data-int-page]');
    if (box) {
      const id = new URLSearchParams(location.search).get('id') || '', it = liveInt(c).find(i => String(i.id) === id);
      const miss = $('[data-int-missing]', box); if (miss) miss.hidden = !!it;
      $$('[data-int-tg], [data-int-price]', box).forEach(n => { n.hidden = !it; });
      if (!it) { window.GL_INTENSIVE = null; return; }
      // an intensive with its own landing page (field «адрес») opens there: the short shared page was its duplicate (V-13, 08.12)
      const own = intUrl(it); if (!/^intensiv\.html/.test(own) && !window.GL_PREVIEW && !document.documentElement.dataset.edit && window.parent === window) { location.replace(own); return; }
      intensiveLinks(c);
      const lg = intLang(it.lang), p = intPrice(it), set = (sel, html) => { const n = $(sel, box); if (n) n.innerHTML = html; };
      set('[data-int-eyebrow]', L({ ru: 'Интенсив · ' + lg.ru.toLowerCase(), uk: 'Інтенсив · ' + lg.uk.toLowerCase() }));
      set('[data-int-title]', L(it.title)); set('[data-int-desc]', L(it.desc));
      const wv = intWhen(it), w = $('[data-int-when]', box); if (w) { w.hidden = !wv; w.innerHTML = wv ? L(wv) : ''; }
      const pr = $('[data-int-price]', box); if (pr) pr.hidden = !p; set('[data-int-sum]', p ? esc(eur(p)) : '');
      const im = $('[data-int-img]', box); if (im) { if (it.img) { im.src = img(it.img); im.hidden = false; } else im.hidden = true; }
      /* card payment only at the price Dayana confirmed for it (priceOk = that price; a changed price needs a new confirmation) */
      const card = $('[data-int-card]', box); if (card) card.hidden = !(it.pay === 'on' && payable(it) && window.GL_CHECKOUT);
      if (hasText(it.sub)) set('[data-int-desc]', L(it.sub));
      intMore(it, c);
      const ttl = (it.title || {})[document.documentElement.dataset.lang === 'uk' ? 'uk' : 'ru'] || (it.title || {}).ru; if (ttl) document.title = ttl + ' | Green Languages';
      return;
    }
    /* an intensive with its own page (intensiv-grammatika.html): price, dates and picture follow the app */
    const file = (location.pathname.split('/').pop() || '').toLowerCase();
    const it = (c.intensives || []).find(i => i && i.url && String(i.url).toLowerCase() === file); if (!it) return;
    intensiveLinks(c);
    const wv = intWhen(it), w = $('[data-int-when]'); if (w) { w.hidden = !wv; w.innerHTML = wv ? L(wv) : ''; }
    const im = $('[data-int-img]'); if (im && it.img && im.getAttribute('src') !== it.img) im.src = img(it.img);
    gramPage(c, it);
    if (it.price == null || it.price === '' || isNaN(+it.price)) return;
    const price = eur(it.price); if (!price) return;
    $$('[data-buy] [data-l], .card .sum, .pg-hero .sub [data-l]').forEach(n => { n.textContent = n.textContent.replace(/\d+(?:[.,]\d+)?\s*€/, price); });
  }

  /* ---------- first screen: line above, title, text, number of students, photo and video of Dayana ---------- */
  const br = o => { o = o || {}; const f = x => esc(x).replace(/\n/g, '<br>'); return '<span data-l="ru">' + f(o.ru) + '</span><span data-l="uk">' + f(o.uk || o.ru) + '</span>'; };
  function renderAbout(c) {
    const A = c.about; if (!A) return;
    const n = String(A.students || '').replace(/\D/g, '');   /* a number only */
    const hero = $('#hero');
    if (n) $$('.note [data-l]').forEach(s => { if (hero && hero.contains(s)) return; s.innerHTML = s.innerHTML.replace(/\d+\+(\s|&nbsp;)(учеников|учнів)/, n + '+\u00A0$2');   /* the page's no-break space after the number (08.12: the app's number never reached the page) */ });
    /* the line under the home button (stage 2): «<b>Первое занятие бесплатно</b> · 600+ учеников · Zoom/Teams» from three fields; an empty one keeps the page's part */
    if (hero) $$('.note [data-l]', hero).forEach(s => { if (s.__d === undefined) s.__d = s.innerHTML.replace(/&nbsp;/g, '\u00a0'); const l = s.getAttribute('data-l');   /* the page's typography writes no-break spaces */
      const m = s.__d.match(/^<b>([^<]*)<\/b>\s*·\s*(\d+)\+(?:\s|&nbsp;|\u00a0)(учеников|учнів)\s*·\s*(.*)$/); if (!m) return;
      const val = o => { o = o || {}; return String(o[l] || '').trim() || (l === 'uk' ? String(o.ru || '').trim() : ''); };
      const via = val(A.via);   /* the first part is the trial: from «Цены» → «Пробное занятие» (renderTrial) */
      s.innerHTML = '<b>' + m[1] + '</b> · ' + (n || m[2]) + '+\u00A0' + m[3] + ' · ' + (via ? esc(nbsp(via)) : m[4]); });
    if (!hero) return;
    /* eyebrow, title and description of the first screen are closed (ТЗ 10.12): older values in «about» stay in the row, unused */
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
      box.innerHTML = list.map((r, i) => '<div class="rq" data-rev-id="' + esc(r.id) + '"><img class="tape" src="img/kit/tape-' + (1 + i % 2) + '.webp" alt="" aria-hidden="true"><span class="rq-mark" aria-hidden="true">“</span><span class="rq-q">'
        + esc(r.q) + '</span><span class="rq-by"><i>' + L(r.by) + '</i></span></div>').join('');
    });
  }

  /* exam pages: «Истории учеников» from «Результаты» — place «exam», the page's language. Until the app saved the section with «place»,
     the three stories that were only written on these pages (data-res-seed) stay next to the app's ones. */
  function renderExamStories(c) {
    if (!Array.isArray(c.results)) return;
    const managed = c.results.some(r => r && Array.isArray(r.place));
    $$('[data-res-place]').forEach(box => {
      if (!box.GL_seeds) box.GL_seeds = $$('[data-res-seed]', box).map(n => { const c = n.cloneNode(true); c.classList.remove('gl-rv', 'gl-in'); c.style.transitionDelay = ''; return c.outerHTML; });   /* not the reveal state: a copy stays hidden for good */
      const p = box.dataset.resPlace, lg = box.dataset.resLang, list = visible(c.results).filter(r => resAt(r, p) && r.lang === lg);
      const html = list.map(r => { const d = RES_EXAM[r.id] || {}, sc = r.score || d.score || '', br = hasText(r.brief) ? r.brief : (d.brief || r.title || {});
        return '<div class="card" data-res-id="' + esc(r.id) + '"><span class="num">' + esc(sc) + '</span><h3>' + L(r.name) + '</h3><p>' + L(br) + '</p></div>'; }).join('')
        + (managed ? '' : box.GL_seeds.join(''));
      toggle(box.closest('section'), !html); if (html) box.innerHTML = html;
    });
  }

  function renderResults(c) {
    const home = Array.isArray(c.results) ? c.results.filter(r => r && resAt(r, 'home')) : c.results;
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
    const K = c.courses || {}, P = c.prices || {};   /* a base format's description on its language page: «Цены» (stage 2), before that «Курсы» */
    $$('[data-course]').forEach(el => { const [lg, k] = el.dataset.course.split('.'); if (k === 'sub') return;   /* the start of the page: «Страницы сайта» (Karyna 10.12, «Курсы» removed) */
      const v = labOf(P, lg, k, 'pageDesc') || (K[lg] && K[lg][k]); if (v && v.ru) el.innerHTML = L(v); });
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
    const lg = /test-de/.test(location.pathname) ? 'de' : 'en';
    /* hidden questions and broken ones (2–4 options, a right answer among them) are skipped; an unsafe sound link is dropped, the question stays */
    const ok = q => q && typeof q === 'object' && !q.hidden && typeof q.text === 'string' && q.text.trim() && Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 4
      && q.options.every(o => typeof o === 'string' && o.trim()) && Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < q.options.length;
    const Q = Array.isArray(T[lg]) ? T[lg].filter(ok).map(q => { const x = Object.assign({}, q); if (x.audio && !/^https:\/\/[^\s"'<>]+$/i.test(String(x.audio))) delete x.audio; return x; }) : [];
    if (Q.length) window.GL_testData(Q);
    testResults(T, lg);
  }
  /* the result texts (stage 6): once the app published tests.results.<lg>, the level descriptions and the formats' lines come from there
     (an empty one: the page's own); names, headings, prices, buttons and the Telegram message always stay as written in the page */
  function testResults(T, lg) {
    const R = T.results && typeof T.results === 'object' ? T.results[lg] : null, has = !!R && typeof R === 'object' && !Array.isArray(R);
    $$('#qz-tpl [data-k]').forEach(n => {
      if (n.__q === undefined) n.__q = n.__d !== undefined ? n.__d : n.textContent;   /* what the page says, even if «Страницы сайта» drew over it */
      if (!has) { if (n.__qr) { n.textContent = n.__q; n.__qr = false; n.__ed = undefined; } return; }
      n.__ed = false;   /* «Страницы сайта» no longer reach the template */
      const f = n.closest('[data-f]'), t = f && RES_F.includes(f.getAttribute('data-f')) ? R[n.getAttribute('data-k')] : null, l = n.getAttribute('data-l');
      let v = t && typeof t === 'object' ? t[l] : null; if ((typeof v !== 'string' || !v.trim()) && l === 'uk' && t && typeof t === 'object') v = t.ru;
      n.textContent = typeof v === 'string' && v.trim() ? v.trim().slice(0, 600) : n.__q; n.__qr = true;
    });
  }

  /* a name written on a polaroid: one line while the hand keeps at least 80% of its size; a longer name (FINAL §10: no length limit,
     never 10 px) goes onto two or more lines on a bottom field that grows by those lines (.pc.nm2, polish.css). Decided by the longer of
     the two languages, so switching RU/UK never changes the card's height. Measured on a canvas, so cards not on screen are fitted too */
  function fitNames() {
    const cx = document.createElement('canvas').getContext('2d');
    $$('.pc-nm').forEach(nm => {
      const cs = getComputedStyle(nm), card = nm.closest('.pc'), w = card ? card.clientWidth : 0;
      const share = w ? parseFloat(cs.fontSize) / w : 0.13;   /* font size as a share of the card width (13cqw by design) */
      cx.font = '100px ' + cs.fontFamily;
      const parts = $$(':scope > [data-l]', nm), els = parts.length ? parts : [nm], room = 0.86;   /* the name may take 86% of the card */
      els.forEach(el => { el.style.fontSize = ''; });
      const r = Math.max(...els.map(el => cx.measureText(el.textContent.trim()).width / 100 * share / room));
      const two = r > 1.25, lines = two ? Math.ceil(r * 0.8 / 0.94) : 1;
      els.forEach(el => { el.style.fontSize = two ? '.8em' : r > 1 ? (1 / r).toFixed(3) + 'em' : ''; });
      if (!card) return;
      card.classList.toggle('nm2', two);
      if (two) card.style.setProperty('--nmx', ((lines - 1) * 0.84 * share * 100).toFixed(2) + 'cqw'); else card.style.removeProperty('--nmx');
    });
  }
  const fonts = () => (document.fonts ? document.fonts.ready : Promise.resolve());
  fonts().then(fitNames);
  window.GL_fitNames = () => fonts().then(fitNames);   /* for polaroids a page draws itself after the content (the clubs' and exams' fan) */
  document.addEventListener('gl-content', () => fonts().then(fitNames));

  /* draw only when the content differs from what is on screen */
  let drawn = '', drawnC = null;
  /* ---------- the trial lesson (Karyna 10.12): ONE setting in «Цены», prices.trial = {paid, price}. The pages are written for a free trial;
     a paid one rewrites those phrases everywhere — texts, questions, the form's intro, the page description and the booking message
     (window.GL_TRIAL.say) — so the wording may differ from place to place, the cost never does. Legal pages are not touched. ---------- */
  const TRIAL_RX = [
    [/([Бб])есплатное[\s\u00a0]+пробное[\s\u00a0]+занятие/g, (m, b, p) => (b === 'Б' ? 'П' : 'п') + 'робное занятие за\u00a0' + p],
    [/([Пп])ервое[\s\u00a0]+занятие[\s\u00a0]+бесплатное?/g, (m, b, p) => (b === 'П' ? 'П' : 'п') + 'робное занятие\u00a0— ' + p],
    [/([Бб])есплатное[\s\u00a0]+первое[\s\u00a0]+занятие/g, (m, b) => (b === 'Б' ? 'П' : 'п') + 'робное занятие'],
    [/([Бб])езкоштовне[\s\u00a0]+пробне[\s\u00a0]+заняття/g, (m, b, p) => (b === 'Б' ? 'П' : 'п') + 'робне заняття за\u00a0' + p],
    [/([Пп])ерше[\s\u00a0]+заняття[\s\u00a0]+безкоштовне/g, (m, b, p) => (b === 'П' ? 'П' : 'п') + 'робне заняття\u00a0— ' + p],
    [/([Бб])езкоштовне[\s\u00a0]+перше[\s\u00a0]+заняття/g, (m, b) => (b === 'Б' ? 'П' : 'п') + 'робне заняття']];
  const trialText = (s, p) => TRIAL_RX.reduce((v, [re, f]) => v.replace(re, (m, b) => f(m, b, p)), s);
  window.GL_TRIAL = { paid: false, price: 0, say: s => s };
  function renderTrial(c) {
    const T = (c.prices || {}).trial || {}, paid = !!T.paid && +T.price > 0, p = paid ? eur(T.price).replace(' ', '\u00a0') : '';
    window.GL_TRIAL = { paid, price: paid ? +T.price : 0, say: s => (paid ? trialText(String(s), p) : String(s)) };
    if ($('[data-legal]')) return;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentNode && n.parentNode.closest('script,style,textarea,[data-legal]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    for (let n; (n = w.nextNode());) {
      if (n.__t0 === undefined) { if (!/бесплатн|безкоштовн/i.test(n.data)) continue; n.__t0 = n.data; }   /* the page's own (free) wording, to go back to */
      const v = paid ? trialText(n.__t0, p) : n.__t0; if (n.data !== v) n.data = v;
    }
    $$('meta[name="description"],meta[property="og:description"]').forEach(m => { if (m.__t0 === undefined) m.__t0 = m.getAttribute('content') || ''; const v = paid ? trialText(m.__t0, p) : m.__t0; if (m.getAttribute('content') !== v) m.setAttribute('content', v); });
  }

  const ALL = [renderTeachers, renderExams, renderPrices, renderReviews, renderFaq, renderContacts, renderIntensives, renderIntensiveFormat, renderIntensiveLinks, renderIntensiveCards, renderPageReviews, renderExamStories, renderIntensivePage, renderAbout, renderResults, renderCourses, renderGroups, renderTests, renderPriceMarks, renderTexts, renderSlots, renderPageFaq, renderLegal, renderTrial];   /* renderTrial last: it rewrites what the others drew */
  const run = (f, c, ok) => { try { f(c, ok); } catch (e) { console.warn('content', f.name, e); } };
  function apply(c) {
    if (window.GL_PREVIEW) c = Object.assign({}, c, window.GL_PREVIEW_C || {}, { texts: window.GL_PREVIEW });   /* the app's preview wins over what the database says */
    const s = JSON.stringify(c); if (s === drawn) return; drawn = s; drawnC = c;
    window.GL_CONTENT = c;
    ALL.forEach(f => run(f, c));
    document.dispatchEvent(new CustomEvent('gl-content', { detail: c }));
  }
  /* shown once the content and the fonts are in, so no text re-wraps in front of the reader (the timer in <head> still caps the wait) */
  /* FINAL §20: the browser jumps to #anchor while the page is still hidden; blocks above it can still grow before the reveal (the home prices card by 124 px
     on a phone), so the anchor is set again just before the page shows — otherwise the reader lands 124 px below the heading */
  const show = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    const t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) t.scrollIntoView({ behavior: 'instant', block: 'start' });
    document.documentElement.classList.remove('gl-wait');
  });

  /* ---------- late answer of the database (audit T7, variant A, Karyna 06.12) ----------
     The page was shown before this visit's answer (the copy of the last visit, or what is written in the page). Nothing visible changes in
     front of the reader: a block is redrawn only while it is out of view (when it scrolls away, or at once when the tab is hidden), and the
     place on the screen is held if something above grew or shrank. Amounts in € wait hidden, their room kept, until this visit's answer has
     drawn them; a request never carries a price that did not come from it (window.GL_PRICE_OK). */
  const PRICE_G = /\d[\d\s .,]*€|€[\s ]?\d[\d.,]*/g;
  let pend = null;                                   /* until the answer: new nodes (a copied price, a rebuilt list) are hidden too */
  function hidePrices(root) {
    if (root.nodeType !== 1) return;
    if (root.matches('[data-price]')) root.classList.add('gl-pw');
    root.querySelectorAll('[data-price]').forEach(n => n.classList.add('gl-pw'));
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hit = []; let n;
    while ((n = w.nextNode())) if (n.nodeValue.includes('€') && !n.parentElement.closest('script,style,textarea,option,title,.gl-pw')) hit.push(n);
    hit.forEach(t => { const m = [...t.nodeValue.matchAll(PRICE_G)].reverse();   /* only the amount is hidden: «от 15 € за урок» keeps «от … за урок» */
      m.forEach(x => { const a = t.splitText(x.index); a.splitText(x[0].length); const sp = document.createElement('span'); sp.className = 'gl-pw'; a.replaceWith(sp); sp.append(a); }); });
  }
  function pricesWait() {
    if (pend || !document.body) return;
    const st = document.createElement('style'); st.id = 'gl-pw'; st.textContent = '.gl-pw{visibility:hidden}'; document.head.append(st);
    hidePrices(document.body);
    pend = new MutationObserver(rs => rs.forEach(r => r.addedNodes.forEach(n => hidePrices(n.nodeType === 3 ? n.parentElement || n : n))));
    pend.observe(document.body, { childList: true, subtree: true });
  }
  function pricesShow(wait) {                        /* wait(el): its block is still to be redrawn */
    $$('.gl-pw').forEach(n => { if (!wait || !wait(n)) n.classList.remove('gl-pw'); });
    if (wait) return;
    const st = $('#gl-pw'); if (st) st.remove();
  }
  const seen = n => { if (!n.getClientRects().length) return false; const b = n.getBoundingClientRect();
    return b.bottom > -40 && b.top < innerHeight + 40 && b.right > 0 && b.left < innerWidth; };
  const blockOf = n => n.closest('section,footer') || n;   /* a block redrawn as a whole is watched by its section */
  const plain = v => v.replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, '$1').replace(/\n/g, '');
  const words = v => String(v).replace(PRICE_G, '€').replace(/\s+/g, '');
  /* the place on the screen: an element in the page's flow near the middle (a sticky footer or a fixed bar never moves, so it cannot tell);
     its place in the document is held for a few frames, so a block rebuilt a frame later (the teachers' strip) is caught too, and the
     reader's own scrolling is never undone */
  function hold() {
    const H = () => document.documentElement.scrollHeight, inFlow = e => { for (; e && e !== document.body; e = e.parentElement) { const q = getComputedStyle(e).position; if (q === 'fixed' || q === 'sticky') return false; } return !!e; };
    let a = null; for (const f of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9]) { const e = document.elementFromPoint(innerWidth / 2, innerHeight * f), t = e && e.getBoundingClientRect().top;
      if (e && t >= 0 && t < innerHeight && inFlow(e)) { a = e; break; } }   /* an element that starts on screen: a long container starting far above would not move */
    while (a && !(a instanceof HTMLElement)) a = a.parentElement;   /* a picture's or an icon's box */
    /* the place in the layout, not on screen: a swinging polaroid or a fading block moves by its animation, not by the content above */
    const top = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
    const at = () => (a && a.isConnected ? top(a) : H());   /* nothing in the flow on screen: the page's end is held */
    const end = scrollY + innerHeight >= H() - 2;   /* the reader is at the very end (the footer): it stays the end */
    let y = at(), n = 0;
    const fix = () => { if (end) { if (scrollY + innerHeight < H() - 1) scrollTo({ top: H(), behavior: 'instant' }); }
      else { const d = at() - y; if (Math.abs(d) > 0.5) scrollBy({ top: d, behavior: 'instant' }); y = at(); }
      if (++n < 4) requestAnimationFrame(fix); };
    return fix;
  }
  /* [renderer, the content it draws, where: a selector of whole blocks, EACH = element by element, NONE = nothing that can be seen, draws prices] */
  const EACH = 1, NONE = 0;
  const PARTS = () => [
    [renderPrices, ['prices'], EACH, '[data-clubs],[data-fmt-list]'], [renderPriceMarks, ['prices', 'intensives'], NONE],
    [renderTexts, ['texts', 'prices', 'intensives'], EACH, '[data-k]'], [renderPageFaq, ['texts'], EACH, '[data-pagefaq]'],
    [renderSlots, ['texts'], EACH, 'img[data-slot]', 0],
    [renderTeachers, ['teachers', 'exams'], '#team,#tg,.team-row,[id^="pf-"]', 0], [renderExams, ['exams'], '[data-exams]'], [renderReviews, ['reviews'], '#reviews,.rq-grid,#gallery', 0], [renderFaq, ['faq'], '#faq'],
    [renderContacts, ['contacts'], '[data-mail],input[name=via][value=wa],a[href*="wa.me/"]', 0],
    [renderIntensives, ['intensives'], '[data-intensives]'], [renderIntensiveFormat, ['intensives'], '[data-int-name],[data-int-sum]'],
    [renderIntensiveLinks, ['intensives'], '[data-int-menu],[data-int-foot],[data-int-has],[data-int-none]', 0], [renderIntensiveCards, ['intensives'], '[data-int-cards]'],
    [renderPageReviews, ['reviews'], '.quotes[data-rev-place]', 0], [renderExamStories, ['results'], '[data-res-place]', 0],
    [renderIntensivePage, ['intensives'], '[data-int-page],[data-int-more],[data-int-when],[data-int-img],[data-buy]' + ($('[data-int-page],[data-buy]') ? ',.card .sum,.pg-hero .sub' : '')], [renderAbout, ['about'], '#hero,.note', 0],
    [renderResults, ['results'], '#results,#rline,.stories', 0], [renderCourses, ['courses', 'prices'], '[data-course]'], [renderGroups, ['groups'], '[data-groups]'],
    [renderTests, ['tests'], '#qz-data', 0], [renderLegal, ['legal'], '[data-legal]'],
    [renderTrial, ['prices', 'texts', 'faq', 'about', 'courses', 'teachers', 'reviews', 'results', 'intensives', 'groups'], NONE]];   /* last, after any redraw */
  function late(c) {
    if (pend) { pend.disconnect(); pend = null; }      /* from here a copied price carries the hidden mark of its source */
    const old = drawnC, J = (o, k) => JSON.stringify(o ? o[k] : undefined);
    let todo = PARTS().filter(([, keys]) => !old || keys.some(k => J(old, k) !== J(c, k)));
    window.GL_CONTENT = c; drawn = JSON.stringify(c); drawnC = c;
    contactLinks(c.contacts || {}); try { intensiveLinks(c); } catch (e) {}   /* where a request goes: invisible, at once */
    const done = new WeakSet(), sel = p => (p[2] === EACH ? p[3] : p[2]);
    /* a text whose words stay the same (only its hidden amounts change) is redrawn at once, in view or not */
    const same = n => { if (!n.hasAttribute('data-k')) return false; const v = textOut(c, n);
      return v === null ? !n.__cur : words(n.hasAttribute('data-rich') ? plain(v) : v) === words(n.textContent); };
    const ok = n => { if (done.has(n)) return false; if (!seen(n) || same(n)) { done.add(n); return true; } return false; };
    const left = p => $$(sel(p)).filter(n => !done.has(n));
    let first = true, raf = 0;
    const step = () => {
      raf = 0;
      const all = document.hidden;
      const now = todo.filter(p => all || p[2] === NONE || (p[2] === EACH ? first || left(p).some(n => !seen(n) || same(n)) : !$$(p[2]).map(blockOf).some(seen)));
      first = false;
      if (now.length) {
        const fix = hold();
        now.forEach(p => run(p[0], c, p[2] === EACH && !all ? ok : undefined));
        todo = todo.filter(p => !now.includes(p) || (p[2] === EACH && !all && left(p).length));
        document.dispatchEvent(new CustomEvent('gl-content', { detail: c }));
        fix();
      }
      if (!todo.length) { pricesShow(); removeEventListener('scroll', go); removeEventListener('resize', go); document.removeEventListener('visibilitychange', go); return; }
      const wait = todo.filter(p => p[p[2] === EACH ? 4 : 3] !== 0).flatMap(p => (p[2] === EACH ? left(p) : $$(p[2])));
      pricesShow(n => wait.some(w => w.contains(n) || n.contains(w)));
    };
    const go = () => { if (document.hidden) step(); else if (!raf) raf = requestAnimationFrame(step); };   /* a hidden tab has no frames: at once */
    addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); document.addEventListener('visibilitychange', go);
    step();
  }

  /* the page waits for the fresh content; only if it is late (1.3 s after the page itself arrived: slow network or the database asleep)
     the copy remembered on the last visit is drawn instead, or the content written into the page stays, with its amounts hidden */
  const CACHE = 'gl-content-v1';
  let fresh = false, early = false;
  const direct = () => !!(window.GL_PREVIEW || document.documentElement.dataset.edit || window.parent !== window);   /* the app's editor and preview: at once, as before */
  setTimeout(() => {
    if (fresh) return;
    early = true;
    try { const c = JSON.parse(localStorage.getItem(CACHE) || 'null'); if (c) apply(c); } catch (e) {}
    if (!direct()) pricesWait();
    show();
  }, Math.max(0, (window.GL_PARSED || 0) + 1300 - performance.now()));   /* 1.3 s after the page itself arrived */
  load().then(({ c, live }) => {
    if (!live) try { c = JSON.parse(localStorage.getItem(CACHE) || 'null') || c; } catch (e) {}   /* no database: the copy of the last visit beats the starting file */
    fresh = true; window.GL_PRICE_OK = live;
    if (early && !direct()) late(c); else apply(c);   /* no database: the best known amounts show once their blocks are drawn */
    show();
    if (live) try { localStorage.setItem(CACHE, JSON.stringify(c)); } catch (e) {}   /* only content that really came from the app is remembered */
  }, () => { fresh = true; if (pend) { pend.disconnect(); pend = null; } pricesShow(); show(); });
})();

/* questions: opening one closes the others in the same list (Karyna 04.12); the «Направления» menu (details.mdd) is not a list of questions.
   Done on the click, before the answer opens, and the pressed question stays where it was on the screen (an answer closing above pulled it up) */
document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('summary'), d = s && s.parentElement;
  if (!(d instanceof HTMLDetailsElement) || d.open || d.classList.contains('mdd') || !d.parentElement) return;
  const y = s.getBoundingClientRect().top;
  for (const o of d.parentElement.children) if (o !== d && o.tagName === 'DETAILS' && o.open && !o.classList.contains('mdd')) o.open = false;
  const dy = s.getBoundingClientRect().top - y; if (Math.abs(dy) > 1) scrollBy({ top: dy, behavior: 'instant' }); }, true);

/* a picture whose download broke while the phone was offline stays empty; when the connection is back it is asked for again (audit ST1, 06.12) */
addEventListener('online', () => document.querySelectorAll('img').forEach(i => { if (i.complete && !i.naturalWidth && i.getAttribute('src')) { const s = i.src; i.src = ''; i.src = s; } }));
