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
  const img = s => (/^https?:/.test(s) ? s : s); // uploaded photos are full URLs, the starting ones are relative

  async function load() {
    let base = {};
    try { base = await (await fetch('data/content.json', { cache: 'no-cache' })).json(); } catch (e) {}
    try {
      const r = await fetch(SB_URL + '/rest/v1/content?select=key,data', { headers: { apikey: SB_KEY } });
      if (r.ok) (await r.json()).forEach(row => { if (!row || !row.key || row.data == null) return; const b = base[row.key], d = row.data;
        if (Array.isArray(b) && Array.isArray(d)) { const byId = {}; b.forEach(x => { if (x && x.id) byId[x.id] = x; }); base[row.key] = d.map(x => (x && x.id && byId[x.id]) ? Object.assign({}, byId[x.id], x) : x); return; }
        base[row.key] = (b && d && typeof b === 'object' && typeof d === 'object' && !Array.isArray(b) && !Array.isArray(d)) ? Object.assign({}, b, d) : d; });
    } catch (e) { /* offline or blocked: the starting content stays */ }
    return base;
  }

  const visible = a => (a || []).filter(x => !x.hidden);

  /* ---------- teachers ---------- */
  function teacherCard(t, i) {
    const lang = t.lang || {};
    return '<button class="tcard t' + i + '" type="button" aria-pressed="false" data-id="' + esc(t.id) + '"><span class="swing"><span class="flip"><span class="front"><span class="pc">'
      + '<img class="pc-ph" src="' + esc(img(t.img)) + '" alt="' + esc((t.name || {}).ru) + ', преподаватель" loading="lazy"><img class="pc-fr" src="img/kit/frame.png" alt="" aria-hidden="true" loading="lazy">'
      + '<span class="pc-nm">' + L(t.name) + '</span></span></span><span class="back"><span><b>' + L(t.name) + '</b><i>' + L(lang) + '</i>' + L(t.short) + '</span></span></span></span></button>';
  }
  function renderTeachers(c) {
    const T = visible(c.teachers); if (!T.length) return;
    const tl = $('#tline');
    if (tl) { $$('.tcard', tl).forEach(n => n.remove()); tl.insertAdjacentHTML('beforeend', T.map(teacherCard).join('')); window.GL_decorate && window.GL_decorate(); }
    const tg = $('#tg');
    if (tg) tg.innerHTML = T.map(t => '<a href="prepodavatel.html?id=' + encodeURIComponent(t.id) + '" data-langs="' + esc((t.langs || []).join(' ')) + '"><span class="pc"><img class="pc-ph" src="' + esc(img(t.img)) + '" alt="' + esc(t.name.ru) + '" loading="lazy"><img class="pc-fr" src="img/kit/frame.png" alt="" aria-hidden="true" loading="lazy"><span class="pc-nm">' + L(t.name) + '</span></span><small>' + L(t.lang) + '</small></a>').join('');
    $$('.team-row[data-lang]').forEach(row => {
      const lg = row.dataset.lang, list = T.filter(t => (t.langs || []).includes(lg)); if (!list.length) return;
      row.innerHTML = list.map(t => '<figure><a href="prepodavatel.html?id=' + encodeURIComponent(t.id) + '"><span class="pc"><img class="pc-ph" src="' + esc(img(t.img)) + '" alt="' + esc(t.name.ru) + '" loading="lazy"><img class="pc-fr" src="img/kit/frame.png" alt="" aria-hidden="true" loading="lazy"><span class="pc-nm">' + L(t.name) + '</span></span></a><figcaption>' + L(t.short) + '</figcaption></figure>').join('');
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
    const R = visible(c.reviews); if (!R.length) return;
    const g = $('.rq-grid');
    if (g) {
      const star = R.filter(r => r.star && r.q);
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
    const F = visible(c.faq); const box = $('#faq .qa'); if (!box || !F.length) return;
    box.innerHTML = F.map(f => '<details><summary><span>' + L(f.q) + '</span><i aria-hidden="true"></i></summary><p>' + L(f.a) + '</p></details>').join('');
  }

  /* ---------- contacts: every Telegram / WhatsApp / Instagram link on the page ---------- */
  function renderContacts(c) {
    const C = c.contacts; if (!C) return;
    const tg = (C.telegram || '').replace(/^@/, ''), wa = (C.whatsapp || '').replace(/\D/g, ''), ig = (C.instagram || '').replace(/^@/, '');
    $$('a[href*="t.me/"],a[href*="telegram.me/"]').forEach(a => { if (tg) a.href = 'https://t.me/' + tg; });
    $$('a[href*="wa.me/"]').forEach(a => { if (wa) a.href = 'https://wa.me/' + wa; else a.hidden = true; });
    $$('a[href*="instagram.com/"]').forEach(a => { if (ig) a.href = 'https://www.instagram.com/' + ig + '/'; });
    window.GL_CONTACTS = { tg, wa };
  }

  /* ---------- intensives list ---------- */
  function renderIntensives(c) {
    const box = $('[data-intensives]'); if (!box) return;
    const I = visible(c.intensives).filter(i => i.status !== 'finished'); if (!I.length) { box.innerHTML = '<p class="lead">' + L({ ru: 'Новые интенсивы появятся здесь.', uk: 'Нові інтенсиви з’являться тут.' }) + '</p>'; return; }
    box.innerHTML = I.map(i => '<div class="card icard" style="margin-top:24px">' + (i.img ? '<img src="' + esc(img(i.img)) + '" alt="" loading="lazy">' : '') + '<div><span class="badge">' + L(i.status === 'record' ? { ru: 'Запись', uk: 'Запис' } : { ru: 'Скоро старт', uk: 'Незабаром старт' }) + '</span><h3 style="margin-top:12px">' + L(i.title) + '</h3><p>' + L(i.desc) + '</p>'
      + '<span class="sum">' + eur(i.price) + '</span>' + (i.url ? '<a class="btn btn-lg" href="' + esc(i.url) + '">' + L({ ru: 'Подробнее', uk: 'Докладніше' }) + '</a>' : '') + '</div></div>').join('');
  }

  /* ---------- first screen: line above, title, text, number of students, photo and video of Dayana ---------- */
  const br = o => { o = o || {}; const f = x => esc(x).replace(/\n/g, '<br>'); return '<span data-l="ru">' + f(o.ru) + '</span><span data-l="uk">' + f(o.uk || o.ru) + '</span>'; };
  function renderAbout(c) {
    const A = c.about; if (!A) return;
    if (A.students) $$('.note [data-l]').forEach(s => { s.innerHTML = s.innerHTML.replace(/\d+\+ (учеников|учнів)/, A.students + ' $1'); });
    const hero = $('#hero'); if (!hero) return;
    if (A.eyebrow && A.eyebrow.ru) { const e = $('.copy .eyebrow', hero); if (e) e.innerHTML = L(A.eyebrow); }
    if (A.title && A.title.ru) { const h = $('#hero-h'); if (h) h.innerHTML = br(A.title); }
    if (A.sub && A.sub.ru) { const s = $('.copy .sub', hero); if (s) s.innerHTML = L(A.sub); }
    if (A.photo) { const ph = $('.dphoto', hero); if (ph && ph.getAttribute('src') !== A.photo) ph.src = img(A.photo); }
    if (A.video) { const v = $('#video'); if (v && v.getAttribute('src') !== A.video) v.src = img(A.video); }
  }

  /* ---------- results of students (main page: cards and «Было / Стало») ---------- */
  function renderResults(c) {
    const R = visible(c.results), line = $('#rline'), box = $('.stories'); if (!R.length || !line || !box) return;
    $$('.rcard', line).forEach(n => line.removeChild(n));
    line.insertAdjacentHTML('beforeend', R.map((r, i) => '<div class="rcard r' + i + '" role="button" tabindex="0" data-id="' + esc(r.id) + '"><span class="swing"><span class="pc"><img class="pc-ph" src="' + esc(img(r.img)) + '" alt="' + esc((r.name || {}).ru) + ', ученица Green Languages" loading="lazy"><img class="pc-fr" src="img/kit/frame.png" alt="" aria-hidden="true" loading="lazy"><span class="pc-nm">' + L(r.name) + '</span></span></span></div>').join(''));
    box.innerHTML = R.map((r, i) => '<div class="story s' + i + '"><h3>' + L(r.title) + '</h3><span class="who">' + L(r.who) + '</span><p><b>' + L({ ru: 'Было:', uk: 'Було:' }) + '</b> ' + L(r.before) + '</p><p><b>' + L({ ru: 'Стало:', uk: 'Стало:' }) + '</b> ' + L(r.after) + '</p>'
      + (r.video ? '<p><a href="' + esc(img(r.video)) + '" target="_blank" rel="noopener">' + L({ ru: '▶ Видео-история', uk: '▶ Відеоісторія' }) + '</a></p>' : '') + '</div>').join('');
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

  load().then(c => {
    window.GL_CONTENT = c;
    [renderTeachers, renderPrices, renderReviews, renderFaq, renderContacts, renderIntensives, renderAbout, renderResults, renderCourses, renderGroups, renderTests].forEach(f => { try { f(c); } catch (e) { console.warn('content', f.name, e); } });
    document.dispatchEvent(new CustomEvent('gl-content', { detail: c }));
  });
})();
