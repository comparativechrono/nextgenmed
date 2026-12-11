/* Lab "pgx": the same dose of codeine in four different people. Codeine works because the liver enzyme CYP2D6
   turns some of it into morphine, and people inherit versions of CYP2D6 that work at different speeds.
   A simple model with first-order absorption, conversion and elimination (illustrative numbers). */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  const TYPES = {
    poor: { label: 'Poor metaboliser', km: 0.003, text: 'Two copies of CYP2D6 that do not work: almost no codeine becomes morphine, so it gives almost no pain relief.' },
    intermediate: { label: 'Intermediate', km: 0.03, text: 'Reduced CYP2D6 activity: less morphine than usual, and weaker pain relief.' },
    normal: { label: 'Normal', km: 0.06, text: 'The usual activity: enough morphine for pain relief, safely below the danger level.' },
    ultra: { label: 'Ultrarapid metaboliser', km: 0.18, text: 'Extra copies of a working CYP2D6 gene: codeine is turned into morphine so fast that the levels can reach dangerous heights, slowing breathing.' }
  };
  const RELIEF = 2.5, DANGER = 10;

  LP.Labs.register('pgx', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'One dose, four patients'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'Codeine is a painkiller that works only after the liver enzyme CYP2D6 turns some of it into morphine. Choose a version of CYP2D6 and a dose, taken every 6 hours, and watch the morphine level in the blood over a day.'));
    let type = 'normal';
    const dose = h('input', { type: 'range', min: 15, max: 60, step: 15, value: 60, 'aria-label': 'Dose of codeine' });
    const dOut = h('b');
    const plot = S('svg', { class: 'plot', viewBox: '0 0 640 260', role: 'img', 'aria-label': 'Morphine level in the blood over 30 hours' });
    const say = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    el.append(LP.segmented(Object.entries(TYPES).map(([k, t]) => [k, t.label]), type, (v) => { type = v; draw(); api.emit('pgx:' + v, 1); }, 'CYP2D6 type'),
      h('div', { class: 'controls' }, h('label', null, 'Dose ', dose, dOut)), h('div', { class: 'stage' }, plot), say,
      h('p', { class: 'small muted' }, 'The numbers in this model are only illustrative. It shows the pattern, and must not be used to work out real doses.'));
    const add = (t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; plot.append(e); return e; };
    function simulate(km, D) {
      let G = 0, C = 0, M = 0, nd = 0; const out = [], dt = 0.02;
      for (let t = 0; t <= 30.0001; t += dt) {
        if (nd < 4 && t >= nd * 6 - 1e-9) { G += D; nd++; }
        const dG = -1.5 * G, dC = 1.5 * G - (0.25 + km) * C, dM = km * C - 0.35 * M;
        G += dG * dt; C += dC * dt; M += dM * dt;
        out.push([t, M]);
      }
      return out;
    }
    function draw() {
      const D = +dose.value; dOut.textContent = ` ${D} mg every 6 hours`;
      const X = (t) => 60 + t * 18.5, Y = (m) => 225 - Math.min(m, 16) * 12.5;
      plot.innerHTML = '';
      add('rect', { x: 60, y: Y(16), width: 555, height: Y(DANGER) - Y(16), fill: '#fbe4e7' });
      add('rect', { x: 60, y: Y(DANGER), width: 555, height: Y(RELIEF) - Y(DANGER), fill: '#e2f3e7' });
      add('line', { x1: 60, x2: 615, y1: 225, y2: 225, stroke: '#44546f' });
      for (let t = 0; t <= 30; t += 6) add('text', { x: X(t), y: 242, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, String(t));
      add('text', { x: 337, y: 258, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, 'hours after the first dose');
      for (let t = 0; t < 24; t += 6) add('text', { x: X(t), y: 222, 'text-anchor': 'middle', 'font-size': 14, fill: '#6b46c1' }, '↓');
      const pts = simulate(TYPES[type].km, D), peak = Math.max(...pts.map((p) => p[1]));
      add('path', { d: 'M' + pts.filter((_, i) => i % 4 === 0).map(([t, m]) => `${X(t)} ${Y(m)}`).join(' L'), fill: 'none', stroke: '#6b46c1', 'stroke-width': 3 });
      // the names of the zones go on top of the curve, each on a halo of its own zone's colour, so both stay readable
      const zoneLabel = (y, text, fill, bg) => add('text', { x: 72, y, 'font-size': 12, fill, stroke: bg, 'stroke-width': 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }, text);
      zoneLabel(Y(16) + 16, 'dangerous: breathing slows', '#7d1a14', '#fbe4e7');
      zoneLabel(Y(DANGER) + 16, 'pain relief', '#0f5a28', '#e2f3e7');
      zoneLabel(Y(RELIEF) + 14, 'too little to help', '#44546f', '#fbfdff');   // clear of the first dose arrow
      add('text', { x: 22, y: 125, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f', transform: 'rotate(-90 22 125)' }, 'morphine in the blood');
      const zone = peak >= DANGER ? 'reaches the danger zone' : peak >= RELIEF ? 'gives pain relief' : 'never gives real pain relief';
      say.textContent = `${TYPES[type].text} With ${D} mg every 6 hours, the morphine level ${zone}. Arrows mark the doses.`;
      api.emit('pgx:dose', D);
    }
    dose.addEventListener('input', draw);
    draw();
    return {};
  });
})();
