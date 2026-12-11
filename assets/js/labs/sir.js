/* Lab "sir": the SIR model of an epidemic. Everyone is Susceptible, Infectious or Recovered, and two differential
   equations move people between them. Solved step by step (Euler's method), the way a real model is run.
   Also: how the same numbers look on a linear and on a logarithmic axis. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  const N = 100000, DAYS = 240, DT = 0.25;

  LP.Labs.register('sir', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'Modelling an epidemic'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'A town of 100,000 people, ten of them infectious on day 0. Change the numbers and watch the epidemic. The model is run in small steps of a quarter of a day.'));
    const r0 = h('input', { type: 'range', min: 0.5, max: 6, step: 0.1, value: 2.5, 'aria-label': 'R0' });
    const dur = h('input', { type: 'range', min: 2, max: 14, step: 1, value: 7, 'aria-label': 'Infectious period' });
    const vac = h('input', { type: 'range', min: 0, max: 95, step: 1, value: 0, 'aria-label': 'Percentage already immune' });
    const r0o = h('b'), duro = h('b'), vaco = h('b');
    let logScale = false, truncate = false;
    const svg = S('svg', { class: 'plot', viewBox: '0 0 640 300', role: 'img', 'aria-label': 'Numbers of susceptible, infectious and recovered people over time' });
    const out = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    const herd = h('div', { class: 'readout' });
    el.append(h('div', { class: 'controls' }, h('label', null, 'R₀ ', r0, r0o), h('label', null, 'Infectious for ', dur, duro), h('label', null, 'Already immune ', vac, vaco)),
      h('div', { class: 'stage' }, svg),
      h('div', { class: 'controls' },
        LP.segmented([[false, 'Ordinary scale'], [true, 'Logarithmic scale']], false, (v) => { logScale = v; draw(); api.emit('sir:log', 1); }, 'Vertical axis'),
        h('label', { class: 'small' }, h('input', { type: 'checkbox', onchange: (e) => { truncate = e.target.checked; draw(); if (truncate) api.emit('sir:truncate', 1); } }), ' start the axis part-way up')),
      out, herd);
    const add = (t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; svg.append(e); return e; };
    function run() {
      const R0 = +r0.value, g = 1 / +dur.value, b = R0 * g, v = +vac.value / 100;
      let s = N * (1 - v) - 10, i = 10, r = N * v;
      const pts = [[0, s, i, r]];
      let peak = { i: i, t: 0 };
      for (let t = DT; t <= DAYS; t += DT) {
        const ds = -b * s * i / N, di = b * s * i / N - g * i, dr = g * i;
        s += ds * DT; i += di * DT; r += dr * DT;
        if (i > peak.i) peak = { i, t };
        pts.push([t, s, i, r]);
      }
      return { pts, peak, R0, v, g, final: r };
    }
    function draw() {
      r0o.textContent = ' ' + (+r0.value).toFixed(1); duro.textContent = ' ' + dur.value + ' days'; vaco.textContent = ' ' + vac.value + '%';
      const m = run();
      svg.innerHTML = '';
      const top = 20, bot = 250, left = 70, right = 620;
      const lo = truncate ? N * 0.5 : 0;
      const Y = logScale ? (y) => bot - (Math.log10(Math.max(y, 1)) / 5) * (bot - top) : (y) => bot - ((y - lo) / (N - lo)) * (bot - top);
      const X = (t) => left + t * (right - left) / DAYS;
      for (const [label, val] of logScale ? [['1', 1], ['10', 10], ['100', 100], ['1,000', 1e3], ['10,000', 1e4], ['100,000', 1e5]] : [[lo ? LP.sf(lo, 2) : '0', lo], ['25,000', 25000], ['50,000', 50000], ['75,000', 75000], ['100,000', 100000]]) {
        if (val < lo) continue;
        add('line', { x1: left, x2: right, y1: Y(val), y2: Y(val), stroke: '#e3ebf4' });
        add('text', { x: left - 8, y: Y(val) + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#44546f' }, label);
      }
      for (let t = 0; t <= DAYS; t += 40) add('text', { x: X(t), y: 268, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, String(t));
      add('text', { x: 345, y: 286, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, 'days');
      const series = [[1, '#1f5fd1', 'susceptible'], [2, '#c8102e', 'infectious'], [3, '#17803a', 'recovered or immune']];
      for (const [k, col] of series) add('path', { d: 'M' + m.pts.filter((_, j) => j % 4 === 0).map((p) => `${X(p[0])} ${Y(p[k])}`).join(' L'), fill: 'none', stroke: col, 'stroke-width': 2.5 });
      series.forEach(([, col, name], j) => { add('rect', { x: left + j * 150, y: 4, width: 11, height: 11, fill: col }); add('text', { x: left + j * 150 + 16, y: 14, 'font-size': 11, fill: '#44546f' }, name); });
      if (m.peak.i > 20) {
        add('line', { x1: X(m.peak.t), x2: X(m.peak.t), y1: Y(m.peak.i), y2: bot, stroke: '#c8102e', 'stroke-dasharray': '4 3' });
        add('text', { x: X(m.peak.t) + 6, y: Y(m.peak.i) - 7, 'font-size': 11, 'font-weight': 700, fill: '#c8102e', stroke: '#fbfdff', 'stroke-width': 4, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }, `peak: ${LP.sf(m.peak.i, 3)} on day ${Math.round(m.peak.t)}`);
      }
      const Reff = m.R0 * (1 - m.v);
      out.className = 'msg ' + (Reff > 1 ? 'no' : 'ok');
      out.textContent = Reff > 1
        ? `Each infectious person passes it to ${Reff.toFixed(2)} others at the start, so the epidemic grows. In the end ${LP.sf(100 * m.final / N, 3)}% of the town has had it or was already immune, and the peak is ${LP.sf(m.peak.i, 3)} people infectious at once, on day ${Math.round(m.peak.t)}.`
        : `Each infectious person passes it to only ${Reff.toFixed(2)} others, which is below 1, so the outbreak dies out: in the end ${LP.sf(100 * m.final / N, 3)}% have had it or were already immune.`;
      const hit = m.R0 > 1 ? 100 * (1 - 1 / m.R0) : 0;
      herd.textContent = `Herd immunity threshold: 1 − 1 ÷ R₀ = ${hit.toFixed(0)}% immune. ${m.v * 100 >= hit ? 'You are above it, so each case leads to fewer than one new case.' : `You are ${(hit - m.v * 100).toFixed(0)} percentage points below it.`}`;
      api.emit('sir:run', 1);
      if (Reff <= 1 && +vac.value > 0) api.emit('sir:herd', 1);
      if (+r0.value >= 4) api.emit('sir:high', 1);
    }
    for (const x of [r0, dur, vac]) x.addEventListener('input', draw);
    draw();
    return {};
  });
})();
