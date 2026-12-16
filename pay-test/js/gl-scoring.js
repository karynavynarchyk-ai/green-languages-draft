/* Level tests: how a result becomes a level. One file for the test pages and for the app (the preview there uses exactly this code).
   Without saved settings the ORIGINAL scale applies: share of right answers ≥ 40 % → A2, ≥ 60 % → B1, ≥ 75 % → B2, ≥ 90 % → C1.
   Settings live in the «tests» row: tests.scoring.en / tests.scoring.de (independent); per question: type, level, points (all optional). */
(function (g) {
  const LV = ['A1', 'A2', 'B1', 'B2', 'C1'], TYPES = ['grammar', 'vocab', 'listening', 'reading'];
  const DEFAULT = { method: 'percent', bounds: { A2: 40, B1: 60, B2: 75, C1: 90 }, pass: 60, weights: { grammar: 1, vocab: 1, listening: 1, reading: 1 } };
  const clone = o => JSON.parse(JSON.stringify(o));
  const num = v => (v === '' || v == null ? NaN : +v);
  /* what a question counts as when nothing is set: grammar (listening if it has a sound), the level by its place in the test, one point */
  const qInfo = (q, i, n) => ({
    type: TYPES.includes(q.type) ? q.type : (q.audio ? 'listening' : 'grammar'),
    level: LV.includes(q.level) ? q.level : LV[Math.min(4, Math.floor(i * 5 / Math.max(1, n)))],
    points: num(q.points) > 0 && num(q.points) <= 20 ? +q.points : 1
  });
  const settings = S => { const o = clone(DEFAULT); if (S && typeof S === 'object') { if (['percent', 'points', 'levels'].includes(S.method)) o.method = S.method; Object.assign(o.bounds, S.bounds || {}); Object.assign(o.weights, S.weights || {}); if (S.pass != null) o.pass = S.pass; } return o; };
  /* '' = fine, otherwise a sentence for the person: the boundaries must grow and stay inside 1–99 % */
  function validate(S) {
    const o = settings(S), b = o.bounds, v = [b.A2, b.B1, b.B2, b.C1].map(num);
    if (v.some(x => !isFinite(x) || x < 1 || x > 99)) return 'Границы уровней — числа от 1 до 99.';
    for (let i = 1; i < 4; i++) if (v[i] <= v[i - 1]) return 'Границы не должны пересекаться: каждый следующий уровень начинается выше предыдущего.';
    const p = num(o.pass); if (!isFinite(p) || p < 1 || p > 100) return 'Доля верных ответов для уровня — число от 1 до 100.';
    const w = TYPES.map(t => num(o.weights[t])); if (w.some(x => !isFinite(x) || x < 0 || x > 5)) return 'Вес заданий — число от 0 до 5.';
    if (o.method === 'points' && !w.some(x => x > 0)) return 'Хотя бы один тип заданий должен иметь вес больше нуля.';
    return '';
  }
  const ge = (a, b) => Math.round(a * 1e6) >= Math.round(b * 1e6);
  const byShare = (p, B) => ge(p, B.C1 / 100) ? 'C1' : ge(p, B.B2 / 100) ? 'B2' : ge(p, B.B1 / 100) ? 'B1' : ge(p, B.A2 / 100) ? 'A2' : 'A1';
  /* Q: the questions, ans: the chosen option of each (or null), S: saved settings (or nothing = the original scale) */
  function level(Q, ans, S) {
    const o = validate(S) ? settings(null) : settings(S), n = Q.length; if (!n) return 'A1';
    const ok = i => ans[i] === Q[i].correctIndex;
    if (o.method === 'points') { let e = 0, m = 0; Q.forEach((q, i) => { const f = qInfo(q, i, n), w = f.points * (+o.weights[f.type] || 0); m += w; if (ok(i)) e += w; }); return byShare(m ? e / m : 0, o.bounds); }
    if (o.method === 'levels') {
      let lv = 'A1';
      for (const L of LV) { const idx = Q.map((q, i) => i).filter(i => qInfo(Q[i], i, n).level === L); if (!idx.length) continue; if (ge(idx.filter(ok).length / idx.length, o.pass / 100)) lv = L; else break; }
      return lv;
    }
    return byShare(Q.filter((q, i) => ok(i)).length / n, o.bounds);
  }
  /* the maximum of points under the settings, for the app's summary */
  const maxPoints = (Q, S) => { const o = settings(S); return Q.reduce((a, q, i) => { const f = qInfo(q, i, Q.length); return a + f.points * (+o.weights[f.type] || 0); }, 0); };
  g.GLScore = { LV, TYPES, DEFAULT, qInfo, settings, validate, level, maxPoints, byShare };   /* byShare: the app's check that every level can be reached */
})(window);
