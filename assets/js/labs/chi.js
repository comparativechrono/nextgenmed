/* Lab "chi": the chi-squared test. Is the difference between what we observed and what we expected too big to be
   chance? Mendel's peas, dice rolled by the computer's random number generator, or children from the cross lab. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  const CRIT = [0, 3.84, 5.99, 7.81, 9.49, 11.07, 12.59, 14.07, 15.51, 16.92]; // p = 0.05
  // log gamma (Lanczos) and the regularised lower incomplete gamma function, for p-values
  function lgamma(x) {
    const g = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    x -= 1; let a = 0.99999999999980993; const t = x + 7.5;
    for (let i = 0; i < 8; i++) a += g[i] / (x + i + 1);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  function gammaP(a, x) {
    if (x <= 0) return 0;
    if (x < a + 1) { let sum = 1 / a, del = sum, ap = a; for (let n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-14) break; } return sum * Math.exp(-x + a * Math.log(x) - lgamma(a)); }
    let b = x + 1 - a, c = 1e300, d = 1 / b, hh = d;
    for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; hh *= del; if (Math.abs(del - 1) < 1e-14) break; }
    return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * hh;
  }
  const pValue = (chi, df) => 1 - gammaP(df / 2, chi / 2);
  const pdf = (x, k) => (x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.log(2) - lgamma(k / 2)));
  LP.chiP = pValue;

  LP.Labs.register('chi', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'The chi-squared test'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'Type in the numbers you observed and the ratio you expected. The test adds up (O − E)² ÷ E for every category. If the total is bigger than the critical value, a difference that large would happen by chance less than 5% of the time.'));
    const sets = {
      mendel: { title: 'Mendel\'s peas: a dihybrid cross (expected 9:3:3:1)', labels: ['Round, yellow', 'Round, green', 'Wrinkled, yellow', 'Wrinkled, green'], observed: [315, 108, 101, 32], ratio: [9, 3, 3, 1] },
      dice: { title: '60 rolls of a fair die, by the computer (expected 1:1:1:1:1:1)', labels: ['1', '2', '3', '4', '5', '6'], observed: roll(60, false), ratio: [1, 1, 1, 1, 1, 1] },
      loaded: { title: '60 rolls of a loaded die, where 6 comes up 30% of the time', labels: ['1', '2', '3', '4', '5', '6'], observed: roll(60, true), ratio: [1, 1, 1, 1, 1, 1] }
    };
    function roll(n, loaded) { const c = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { const r = Math.random(); c[loaded ? (r < 0.3 ? 5 : Math.floor((r - 0.3) / 0.14)) : Math.floor(r * 6)]++; } return c; }
    let data = sets.mendel;
    const pick = h('div', { class: 'controls' },
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => { data = sets.mendel; build(); api.emit('chi:mendel', 1); } }, 'Mendel\'s peas'),
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => { sets.dice.observed = roll(60, false); data = sets.dice; build(); api.emit('chi:dice', 1); } }, 'Roll a fair die 60 times'),
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => { sets.loaded.observed = roll(60, true); data = sets.loaded; build(); api.emit('chi:dice', 1); } }, 'Roll a loaded die 60 times'),
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => { if (!LP.lastCross) { msg.textContent = 'First have some children in the inheritance lab (the Inheritance tab).'; return; } data = Object.assign({}, LP.lastCross, { observed: LP.lastCross.observed.slice() }); build(); api.emit('chi:cross', 1); } }, 'Children from the inheritance lab'));
    const title = h('p', { class: 'small', style: 'font-weight:700' });
    const table = h('table', { class: 'chi-table' });
    const msg = h('div', { class: 'mut-result', role: 'status', 'aria-live': 'polite' });
    const chart = S('svg', { class: 'plot', viewBox: '0 0 640 200', role: 'img', 'aria-label': 'The chi-squared distribution' });
    el.append(pick, title, h('div', { style: 'overflow-x:auto' }, table), msg, h('div', { class: 'stage' }, chart));
    function build() {
      title.textContent = data.title;
      table.innerHTML = '';
      table.append(h('tr', null, ...['Category', 'Observed, O', 'Expected ratio', 'Expected, E', '(O − E)² ÷ E'].map((t) => h('th', { scope: 'col' }, t))));
      data.inputs = data.labels.map((lab, i) => {
        const o = h('input', { type: 'number', min: 0, step: 1, value: data.observed[i], 'aria-label': 'Observed ' + lab });
        const r = h('input', { type: 'number', min: 0, step: 'any', value: data.ratio[i], 'aria-label': 'Expected ratio ' + lab });
        const e = h('td'), c = h('td');
        o.addEventListener('input', calc); r.addEventListener('input', calc);
        table.append(h('tr', null, h('th', { scope: 'row' }, lab), h('td', null, o), h('td', null, r), e, c));
        return { o, r, e, c };
      });
      table.append(h('tr', { class: 'total' }, h('th', { scope: 'row' }, 'Total'), data.totalO = h('td'), h('td'), data.totalE = h('td'), data.chiCell = h('td')));
      calc();
    }
    function calc() {
      const O = data.inputs.map((x) => Math.max(0, +x.o.value || 0)), R = data.inputs.map((x) => Math.max(0, +x.r.value || 0));
      const N = O.reduce((a, b) => a + b, 0), RT = R.reduce((a, b) => a + b, 0);
      if (!N || !RT) { msg.textContent = 'Enter some observed numbers and a ratio.'; return; }
      let chi = 0;
      data.inputs.forEach((x, i) => { const E = N * R[i] / RT; const t = E > 0 ? (O[i] - E) ** 2 / E : 0; chi += t; x.e.textContent = LP.sf(E, 4); x.c.textContent = t.toFixed(3); });
      data.totalO.textContent = String(N); data.totalE.textContent = String(N); data.chiCell.textContent = 'χ² = ' + chi.toFixed(3);
      const df = O.length - 1, crit = CRIT[df], p = pValue(chi, df);
      const sig = chi > crit;
      msg.innerHTML = '';
      msg.style.borderColor = sig ? '#c8102e' : '#17803a';
      msg.append(h('p', { class: 'verdict-big' }, `χ² = ${chi.toFixed(2)} with ${df} degree${df === 1 ? '' : 's'} of freedom`),
        h('p', null, `The critical value at the 5% significance level is ${crit}. ${sig
          ? `${chi.toFixed(2)} is bigger, so the difference is significant: if the expected ratio were right, a difference this large would happen by chance with probability ${p < 0.001 ? 'less than 0.001' : 'about ' + p.toFixed(3)}. Reject the null hypothesis that the results fit the expected ratio.`
          : `${chi.toFixed(2)} is smaller, so the difference is not significant: there is not enough evidence to reject the null hypothesis that the results fit the expected ratio. Differences at least this large would happen by chance with probability about ${p.toFixed(2)}.`}`),
        N < 5 * O.length || data.inputs.some((x, i) => N * R[i] / RT < 5) ? h('p', { class: 'small muted' }, 'Careful: the test is unreliable when any expected number is less than 5.') : '');
      draw(chi, df, crit);
      api.emit('chi:test', 1); api.emit(sig ? 'chi:significant' : 'chi:notsignificant', 1);
    }
    function draw(chi, df, crit) {
      chart.innerHTML = '';
      // a very large χ² would squash the curve into a spike, so past a point it is marked off the scale instead
      const base = Math.max(crit * 1.8, 8), off = chi * 1.15 > base * 2.5;
      const xmax = off ? base * 2.5 : Math.max(base, chi * 1.15), X = (x) => 40 + x * 580 / xmax, xc = off ? xmax : chi;
      // the curve starts at x = 0: from zero height for 3 or more degrees of freedom, from its highest point (0.5)
      // for 2, and from infinitely high (drawn at the top) for 1
      let ymax = 0; const pts = [[0, df >= 3 ? 0 : df === 2 ? 0.5 : Infinity]];
      for (let i = 1; i <= 200; i++) { const x = i * xmax / 200, y = pdf(x, df); pts.push([x, y]); }
      ymax = Math.max(...pts.map((q) => (Number.isFinite(q[1]) ? q[1] : 0)).slice(df === 1 ? 5 : 0)) || 1;
      const Y = (y) => 165 - Math.min(1, y / ymax) * 140;
      const add = (t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; chart.append(e); return e; };
      const tail = pts.filter((q) => q[0] >= crit);
      add('path', { d: `M${X(crit)} 165 ` + tail.map((q) => `L${X(q[0])} ${Y(q[1])}`).join(' ') + ` L${X(xmax)} 165 Z`, fill: '#fbe4e7' });
      add('path', { d: 'M' + pts.map((q) => `${X(q[0])} ${Y(q[1])}`).join(' L'), fill: 'none', stroke: '#13223b', 'stroke-width': 2 });
      add('line', { x1: 40, x2: 620, y1: 165, y2: 165, stroke: '#44546f' });
      add('line', { x1: X(crit), x2: X(crit), y1: 25, y2: 165, stroke: '#c8102e', 'stroke-dasharray': '4 3' });
      // labels sit on a white halo so the curve never runs through the words; near the right edge they go to the left
      const halo = { stroke: '#fbfdff', 'stroke-width': 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke' };
      const side = (x) => (x > 470 ? { x: x - 6, 'text-anchor': 'end' } : { x: x + 6 });
      add('line', { x1: X(xc), x2: X(xc), y1: 45, y2: 165, stroke: '#0b5fa5', 'stroke-width': 3, 'stroke-dasharray': off ? '6 4' : 'none' });
      add('text', Object.assign({ y: 36, 'font-size': 11, fill: '#c8102e' }, halo, side(X(crit))), `critical value ${crit} (5% in the tail)`);
      add('text', Object.assign({ y: 58, 'font-size': 12, 'font-weight': 700, fill: '#0b5fa5' }, halo, side(X(xc))), off ? `your χ² = ${chi.toFixed(2)}, far off the scale →` : `your χ² = ${chi.toFixed(2)}`);
      const tick = [1, 2, 5, 10, 20, 50].find((st) => xmax / st <= 10) || 100;
      for (let t = 0; t <= xmax; t += tick) add('text', { x: X(t), y: 182, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, String(t));
      add('text', { x: 330, y: 198, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, `the chi-squared distribution with ${df} degree${df === 1 ? '' : 's'} of freedom`);
    }
    build();
    return {};
  });
})();
