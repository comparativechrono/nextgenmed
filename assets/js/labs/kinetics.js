/* Lab "kinetics": enzyme rates. (1) A progress curve: the rate at any moment is the gradient of the tangent.
   (2) Initial rate against substrate concentration, with and without an inhibitor (Michaelis–Menten model). */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  const VMAX = 10, KM = 2, KI = 1, I = 2; // rate in arbitrary units per minute; concentrations in mmol dm⁻³
  const rate = (s, inh) => (inh === 'comp' ? VMAX * s / (KM * (1 + I / KI) + s) : inh === 'non' ? (VMAX / (1 + I / KI)) * s / (KM + s) : VMAX * s / (KM + s));
  const NAMES = { none: 'no inhibitor', comp: 'competitive inhibitor', non: 'non-competitive inhibitor' };
  const COLS = { none: '#13223b', comp: '#c8102e', non: '#1f5fd1' };

  LP.Labs.register('kinetics', function (el, cfg, api) {
    const add = (p, t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; p.append(e); return e; };
    // 1. the progress curve
    el.append(h('h3', null, 'Rate is a gradient'),
      h('p', { class: 'lab-intro' }, 'An enzyme turns substrate into product. As the substrate is used up, the reaction slows. The rate at any moment is the gradient of the tangent to the curve at that moment.'));
    const s0In = h('input', { type: 'range', min: 2, max: 20, step: 1, value: 10, 'aria-label': 'Starting substrate concentration' });
    const tIn = h('input', { type: 'range', min: 0, max: 9, step: 0.25, value: 0, 'aria-label': 'Time of the tangent' });
    const s0Out = h('b'), tOut = h('b');
    const prog = S('svg', { class: 'plot', viewBox: '0 0 640 260', role: 'img', 'aria-label': 'Product concentration against time, with a tangent' });
    const pOut = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    el.append(h('div', { class: 'controls' }, h('label', null, 'Starting substrate ', s0In, s0Out), h('label', null, 'Tangent at time ', tIn, tOut)), h('div', { class: 'stage' }, prog), pOut);
    const slow = (s) => 0.25 * rate(s, 'none'); // less enzyme in this experiment, so the reaction takes minutes
    function curve(s0) { const pts = []; let s = s0; const dt = 0.01; for (let t = 0; t <= 10.0001; t += dt) { pts.push([t, s0 - s, s]); s = Math.max(0, s - slow(s) * dt); } return pts; }
    function drawProg() {
      const s0 = +s0In.value, tt = +tIn.value, pts = curve(s0);
      s0Out.textContent = ` ${s0} mmol dm⁻³`; tOut.textContent = ` ${tt} min`;
      prog.innerHTML = '';
      const X = (t) => 60 + t * 55, Y = (p) => 220 - p * 190 / 20;
      add(prog, 'line', { x1: 60, x2: 610, y1: 220, y2: 220, stroke: '#44546f' }); add(prog, 'line', { x1: 60, x2: 60, y1: 20, y2: 220, stroke: '#44546f' });
      for (let t = 0; t <= 10; t += 2) add(prog, 'text', { x: X(t), y: 238, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, String(t));
      for (let p = 0; p <= 20; p += 5) add(prog, 'text', { x: 52, y: Y(p) + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#44546f' }, String(p));
      add(prog, 'text', { x: 335, y: 256, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, 'time / min');
      add(prog, 'text', { x: 14, y: 120, 'font-size': 11, fill: '#44546f', transform: 'rotate(-90 14 120)', 'text-anchor': 'middle' }, 'product / mmol dm⁻³');
      add(prog, 'path', { d: 'M' + pts.filter((_, i) => i % 5 === 0).map(([t, p]) => `${X(t)} ${Y(p)}`).join(' L'), fill: 'none', stroke: '#17803a', 'stroke-width': 3 });
      const k = Math.round(tt / 0.01), [t0, p0, sNow] = pts[Math.min(k, pts.length - 1)], g = slow(sNow);
      const ta = Math.max(0, t0 - 1.6), tb = Math.min(10, t0 + 1.6);
      add(prog, 'line', { x1: X(ta), y1: Y(p0 + g * (ta - t0)), x2: X(tb), y2: Y(p0 + g * (tb - t0)), stroke: '#c8102e', 'stroke-width': 2.5 });
      add(prog, 'circle', { cx: X(t0), cy: Y(p0), r: 5, fill: '#c8102e' });
      pOut.textContent = `At t = ${tt} min, the gradient of the tangent is ${g.toFixed(2)} mmol dm⁻³ per minute: that is the rate. ${tt === 0 ? 'At the start, it is the initial rate.' : 'Less substrate is left, so fewer enzyme–substrate complexes form each minute and the rate is lower.'}`;
    }
    s0In.addEventListener('input', drawProg); tIn.addEventListener('input', () => { drawProg(); api.emit('kin:tangent', 1); });
    drawProg();

    // 2. initial rate against substrate concentration
    el.append(h('h3', { style: 'margin-top:1.3rem' }, 'Initial rate and inhibitors'),
      h('p', { class: 'lab-intro' }, 'Measure the initial rate at different substrate concentrations, with no inhibitor, then with each kind of inhibitor. Each measurement has a little experimental error, like a real one.'));
    let inh = 'none';
    const sIn = h('input', { type: 'range', min: 0.5, max: 20, step: 0.5, value: 4, 'aria-label': 'Substrate concentration' });
    const sOut = h('b');
    const meas = h('button', { class: 'btn', type: 'button' }, 'Measure the initial rate');
    const clear = h('button', { class: 'btn ghost small', type: 'button' }, 'Clear');
    const plot = S('svg', { class: 'plot', viewBox: '0 0 640 270', role: 'img', 'aria-label': 'Initial rate against substrate concentration' });
    const rOut = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    el.append(LP.segmented([['none', 'No inhibitor'], ['comp', 'Competitive'], ['non', 'Non-competitive']], inh, (v) => { inh = v; }, 'Inhibitor'),
      h('div', { class: 'controls' }, h('label', null, 'Substrate ', sIn, sOut), meas, clear), h('div', { class: 'stage' }, plot), rOut);
    let points = [];
    const X = (s) => 60 + s * 27, Y = (v) => 230 - v * 20;
    function drawRate() {
      sOut.textContent = ` ${(+sIn.value).toFixed(1)} mmol dm⁻³`;
      plot.innerHTML = '';
      add(plot, 'line', { x1: 60, x2: 610, y1: 230, y2: 230, stroke: '#44546f' }); add(plot, 'line', { x1: 60, x2: 60, y1: 20, y2: 230, stroke: '#44546f' });
      for (let s = 0; s <= 20; s += 5) add(plot, 'text', { x: X(s), y: 247, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, String(s));
      for (let v = 0; v <= 10; v += 2) add(plot, 'text', { x: 52, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#44546f' }, String(v));
      add(plot, 'text', { x: 335, y: 265, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, 'substrate concentration / mmol dm⁻³');
      add(plot, 'text', { x: 14, y: 125, 'font-size': 11, fill: '#44546f', transform: 'rotate(-90 14 125)', 'text-anchor': 'middle' }, 'initial rate');
      add(plot, 'line', { x1: 60, x2: 610, y1: Y(VMAX), y2: Y(VMAX), stroke: '#9aa8bb', 'stroke-dasharray': '4 4' });
      add(plot, 'text', { x: 606, y: Y(VMAX) - 5, 'text-anchor': 'end', 'font-size': 11, fill: '#44546f' }, 'Vmax with no inhibitor');
      const done = new Set(points.map((p) => p.inh));
      for (const k of done) {
        if (points.filter((p) => p.inh === k).length < 3) continue;
        const d = []; for (let s = 0; s <= 20.01; s += 0.25) d.push(`${X(s)} ${Y(rate(s, k))}`);
        add(plot, 'path', { d: 'M' + d.join(' L'), fill: 'none', stroke: COLS[k], 'stroke-width': 2, opacity: 0.6 });
      }
      for (const p of points) add(plot, 'circle', { cx: X(p.s), cy: Y(p.v), r: 5, fill: COLS[p.inh] });
      const legend = [...done].map((k) => NAMES[k]);
      rOut.textContent = points.length ? `${points.length} measurement${points.length === 1 ? '' : 's'} (${legend.join(', ')}). A curve appears once you have three points for a condition. ` + (done.has('comp') && done.has('non') ? 'Compare: at high substrate, the competitive inhibitor is outcompeted and the rate approaches the same Vmax; the non-competitive inhibitor lowers Vmax however much substrate you add.' : '') : 'No measurements yet.';
    }
    meas.addEventListener('click', () => {
      const s = +sIn.value, v = rate(s, inh) * (1 + (Math.random() - 0.5) * 0.06);
      points.push({ s, v, inh }); drawRate();
      api.emit('kin:run', points.length); api.emit('kin:' + inh, points.filter((p) => p.inh === inh).length);
    });
    clear.addEventListener('click', () => { points = []; drawRate(); });
    sIn.addEventListener('input', drawRate);
    drawRate();
    return {};
  });
})();
