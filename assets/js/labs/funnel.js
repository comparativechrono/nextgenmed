/* Lab "funnel": screening a whole population. Sensitivity, false positives, and the chance that a positive result
   is right (the positive predictive value), counted out as numbers of people. One test, or two in a row. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  const fmt = (x) => (x >= 100 ? Math.round(x).toLocaleString('en-GB') : x >= 10 ? x.toFixed(0) : x >= 1 ? x.toFixed(1) : x.toFixed(2));

  LP.Labs.register('funnel', function (el, cfg, api) {
    const who = cfg.who || 'babies', cond = cfg.condition || 'the condition';
    el.append(h('h3', null, cfg.title || 'Screening a population'),
      h('p', { class: 'lab-intro', html: cfg.intro || 'Change the numbers and watch what happens to the people who get a positive result.' }));
    const nIn = h('input', { type: 'number', min: 100, step: 100, value: cfg.n || 100000, style: 'width:8rem', 'aria-label': 'Number screened' });
    const pIn = h('input', { type: 'number', min: 2, step: 1, value: cfg.prev || 2500, style: 'width:6rem', 'aria-label': 'One in every' });
    const stages = (cfg.stages || [{ name: 'Test 1', sens: 95, fpr: 1 }]).map((st, i) => {
      const sens = h('input', { type: 'range', min: 50, max: 100, step: 0.5, value: st.sens, 'aria-label': st.name + ' sensitivity' });
      const fpr = h('input', { type: 'range', min: 0, max: 20, step: 0.1, value: st.fpr, 'aria-label': st.name + ' false-positive rate' });
      const sOut = h('b'), fOut = h('b');
      const on = h('input', { type: 'checkbox', checked: i === 0 || !!st.on, disabled: i === 0 });
      const box = h('fieldset', { class: 'stage-card' }, h('legend', null, i ? h('label', null, on, ' ' + st.name) : st.name),
        st.note ? h('p', { class: 'small muted' }, st.note) : '',
        h('label', { class: 'slider' }, 'Sensitivity: finds ', sOut, ' of people who have it', sens),
        h('label', { class: 'slider' }, 'False positives: wrongly flags ', fOut, ' of people who do not', fpr));
      for (const x of [sens, fpr, on]) x.addEventListener('input', calc);
      return { st, sens, fpr, sOut, fOut, on, box };
    });
    const chart = S('svg', { class: 'plot', viewBox: '0 0 640 210', role: 'img', 'aria-label': 'Positive results at each stage' });
    const out = h('div', { class: 'mut-result', role: 'status', 'aria-live': 'polite' });
    el.append(h('div', { class: 'controls' }, h('label', null, 'Screen ', nIn, ' ' + who), h('label', null, '1 in ', pIn, ' has ' + cond)),
      h('div', { class: 'evidence-cols' }, ...stages.map((s) => s.box)), h('div', { class: 'stage', style: 'margin-top:.7rem' }, chart), out,
      cfg.footnote ? h('p', { class: 'small muted' }, cfg.footnote) : '');
    nIn.addEventListener('input', calc); pIn.addEventListener('input', calc);
    const add = (t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; chart.append(e); return e; };
    function calc() {
      const N = Math.max(100, +nIn.value || 100), D = N / Math.max(2, +pIn.value || 2);
      let tp = D, fp = N - D; const rows = [];
      const lines = [`Of ${fmt(N)} ${who}, about ${fmt(D)} have ${cond} and ${fmt(N - D)} do not.`];
      stages.forEach((s, i) => {
        const se = +s.sens.value / 100, f = +s.fpr.value / 100;
        s.sOut.textContent = (se * 100).toFixed(1).replace(/\.0$/, '') + '%'; s.fOut.textContent = (f * 100).toFixed(1).replace(/\.0$/, '') + '%';
        s.box.classList.toggle('off', !s.on.checked);
        if (!s.on.checked) return;
        const ntp = tp * se, nfp = fp * f, ppv = ntp / (ntp + nfp);
        lines.push(`${s.st.name}${i ? ', done only on those flagged so far,' : ''} flags ${fmt(ntp)} of the ${fmt(tp)} who have it and ${fmt(nfp)} of the ${fmt(fp)} who do not. Of the ${fmt(ntp + nfp)} positive results, ${(100 * ppv).toPrecision(2)}% are right.`);
        rows.push({ name: s.st.name, tp: ntp, fp: nfp, ppv });
        tp = ntp; fp = nfp;
      });
      const missed = D - tp, last = rows[rows.length - 1];
      lines.push(`Missed altogether: ${fmt(missed)} of the ${fmt(D)} with ${cond}.`);
      out.innerHTML = '';
      out.append(h('p', { class: 'verdict-big' }, `A positive result is right ${(100 * last.ppv).toPrecision(2)}% of the time`), ...lines.map((l) => h('p', null, l)));
      chart.innerHTML = '';
      const max = Math.max(...rows.map((r) => r.tp + r.fp));
      rows.forEach((r, i) => {
        const y = 20 + i * 62, wT = 420 * r.tp / max, wF = 420 * r.fp / max;
        add('text', { x: 10, y: y + 4, 'font-size': 12, 'font-weight': 700, fill: '#13223b' }, `Positive after ${r.name.toLowerCase()}: ${fmt(r.tp + r.fp)}`);
        add('rect', { x: 10, y: y + 12, width: Math.max(1, wT), height: 26, fill: '#c8102e' });
        add('rect', { x: 10 + wT, y: y + 12, width: Math.max(wF > 0 ? 1 : 0, wF), height: 26, fill: '#b8c4d4' });
        add('text', { x: 18 + wT + wF, y: y + 30, 'font-size': 12, fill: '#44546f' }, `${fmt(r.tp)} true, ${fmt(r.fp)} false`);
      });
      add('rect', { x: 10, y: 196 - 8, width: 12, height: 10, fill: '#c8102e' }); add('text', { x: 26, y: 197, 'font-size': 11, fill: '#44546f' }, 'have ' + cond);
      add('rect', { x: 190, y: 196 - 8, width: 12, height: 10, fill: '#b8c4d4' }); add('text', { x: 206, y: 197, 'font-size': 11, fill: '#44546f' }, 'do not (false positives)');
      api.emit('funnel:calc', 1);
      api.emit('funnel:ppv', Math.round(100 * last.ppv));
      if (rows.length > 1) api.emit('funnel:two', 1);
    }
    calc();
    return {};
  });
})();
