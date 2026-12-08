/* Lab "chance": probability for families. A tree diagram for two children, the binomial distribution for a family
   of any size, and conditional probability: the chance that an unaffected brother or sister is a carrier. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  const frac = (n, d) => { const g = (a, b) => (b ? g(b, a % b) : a); const k = g(n, d); return `${n / k}/${d / k}`; };

  LP.Labs.register('chance', function (el, cfg, api) {
    el.append(h('h3', null, 'Two carrier parents, two children'),
      h('p', { class: 'lab-intro' }, 'Each child of two carriers of a recessive condition has a 1 in 4 chance of being affected, whatever happened to their brothers and sisters: the events are independent. Click an outcome at the end of the tree to see how its probability is worked out.'));
    // 1. the tree diagram
    const tree = S('svg', { class: 'plot', viewBox: '0 0 640 250', role: 'img', 'aria-label': 'Tree diagram for two children' });
    const out = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' }, 'Click an outcome on the right.');
    el.append(h('div', { class: 'stage' }, tree), out);
    const add = (p, t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; p.append(e); return e; };
    const P = [['affected', 1, 4, '#c8102e'], ['unaffected', 3, 4, '#17803a']];
    const leaves = [];
    add(tree, 'text', { x: 18, y: 129, 'font-size': 13, 'font-weight': 700, fill: '#13223b' }, 'Start');
    P.forEach(([n1, a1, b1, c1], i) => {
      const y1 = 65 + i * 120;
      add(tree, 'line', { x1: 64, y1: 125, x2: 200, y2: y1, stroke: c1, 'stroke-width': 3 });
      add(tree, 'text', { x: 118, y: (125 + y1) / 2 - 6 + (i ? 14 : -2), 'font-size': 13, fill: c1, 'font-weight': 700 }, `${a1}/${b1}`);
      add(tree, 'text', { x: 206, y: y1 + 4, 'font-size': 13, fill: '#13223b' }, 'Child 1 ' + n1);
      P.forEach(([n2, a2, b2, c2], j) => {
        const y2 = y1 - 32 + j * 64;
        add(tree, 'line', { x1: 320, y1: y1, x2: 420, y2: y2, stroke: c2, 'stroke-width': 3 });
        add(tree, 'text', { x: 362, y: (y1 + y2) / 2 + (j ? 16 : -6), 'font-size': 12, fill: c2, 'font-weight': 700 }, `${a2}/${b2}`);
        const g = add(tree, 'g', { style: 'cursor:pointer', tabindex: 0, role: 'button' });
        const r = add(g, 'rect', { x: 424, y: y2 - 15, width: 206, height: 28, rx: 6, fill: '#fff', stroke: '#d3dfeb' });
        add(g, 'text', { x: 432, y: y2 + 4, 'font-size': 12, fill: '#13223b' }, `then child 2 ${n2}: ${frac(a1 * a2, b1 * b2)}`);
        const pick = () => {
          leaves.forEach((l) => l.r.setAttribute('stroke', '#d3dfeb')); r.setAttribute('stroke', '#13223b');
          out.textContent = `Child 1 ${n1} (${a1}/${b1}) and child 2 ${n2} (${a2}/${b2}): multiply along the branches, ${a1}/${b1} × ${a2}/${b2} = ${frac(a1 * a2, b1 * b2)}.${i !== j ? ' Exactly one affected child can happen two ways, so its probability is 3/16 + 3/16 = 6/16 = 3/8.' : ''}`;
          api.emit('chance:tree', 1);
        };
        g.addEventListener('click', pick); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
        leaves.push({ r });
      });
    });

    // 2. the binomial distribution
    el.append(h('h3', { style: 'margin-top:1.3rem' }, 'Bigger families: the binomial distribution'),
      h('p', { class: 'lab-intro' }, 'For n children, each affected with probability p, the number affected X follows the binomial distribution: P(X = k) = ⁿCₖ pᵏ (1 − p)ⁿ⁻ᵏ.'));
    let n = 4, p = 0.25;
    const nIn = h('input', { type: 'range', min: 1, max: 10, value: n, 'aria-label': 'Number of children' });
    const nOut = h('b', null, String(n));
    const chart = S('svg', { class: 'plot', viewBox: '0 0 640 220', role: 'img', 'aria-label': 'Binomial distribution' });
    const bOut = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    el.append(h('div', { class: 'controls' }, h('label', null, 'Children ', nIn, nOut),
      LP.segmented([[0.25, 'p = 1/4 (recessive)'], [0.5, 'p = 1/2 (dominant)']], p, (v) => { p = v; draw(); }, 'Chance for each child')),
      h('div', { class: 'stage' }, chart), bOut);
    const C = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = r * (a - b + i) / i; return r; };
    function draw() {
      chart.innerHTML = '';
      const probs = []; for (let k = 0; k <= n; k++) probs.push(C(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k));
      const max = Math.max(...probs), bw = 560 / (n + 1);
      probs.forEach((q, k) => {
        const x = 50 + k * bw, hgt = 150 * q / max;
        add(chart, 'rect', { x: x + bw * 0.15, y: 175 - hgt, width: bw * 0.7, height: hgt, rx: 3, fill: k ? '#c8102e' : '#17803a', opacity: 0.85 });
        add(chart, 'text', { x: x + bw / 2, y: 170 - hgt, 'text-anchor': 'middle', 'font-size': 11, fill: '#13223b' }, LP.sf(q, 2));
        add(chart, 'text', { x: x + bw / 2, y: 193, 'text-anchor': 'middle', 'font-size': 12, fill: '#44546f' }, String(k));
      });
      add(chart, 'text', { x: 320, y: 214, 'text-anchor': 'middle', 'font-size': 12, fill: '#44546f' }, 'number of affected children, k');
      const none = Math.pow(1 - p, n);
      bOut.textContent = `With ${n} child${n === 1 ? '' : 'ren'}: P(none affected) = (1 − ${p === 0.25 ? '1/4' : '1/2'})${LP.sup(n)} = ${LP.sf(none, 3)}, so P(at least one affected) = 1 − ${LP.sf(none, 3)} = ${LP.sf(1 - none, 3)}. The mean number affected is np = ${LP.sf(n * p, 3)}.`;
      if (n >= 3) api.emit('chance:binom', n);
    }
    nIn.addEventListener('input', () => { n = +nIn.value; nOut.textContent = String(n); draw(); });
    draw();

    // 3. conditional probability
    el.append(h('h3', { style: 'margin-top:1.3rem' }, 'Given that a child is unaffected'),
      h('p', { class: 'lab-intro' }, 'A brother of a child with cystic fibrosis is not affected himself. What is the chance that he is a carrier? Knowing he is unaffected rules one outcome out.'));
    const grid = h('div', { class: 'given-grid' });
    const cells = [['AA', 'not a carrier'], ['Aa', 'carrier'], ['aA', 'carrier'], ['aa', 'affected']].map(([g, d]) => h('div', { class: 'given ' + d.replace(/\s/g, '-') }, h('b', null, g), h('span', null, d)));
    grid.append(...cells);
    const givenB = h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': 'false' }, 'We know he is unaffected');
    const gOut = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' }, 'Before we know anything: 2 of the 4 equally likely outcomes are carriers, a probability of 1/2.');
    el.append(grid, h('div', { class: 'controls' }, givenB), gOut);
    givenB.addEventListener('click', () => {
      const on = givenB.getAttribute('aria-pressed') !== 'true';
      givenB.setAttribute('aria-pressed', String(on)); cells[3].classList.toggle('ruled-out', on);
      gOut.textContent = on ? 'He is unaffected, so the aa outcome is ruled out. Of the 3 outcomes left, all equally likely, 2 are carriers: P(carrier | unaffected) = 2/3.' : 'Before we know anything: 2 of the 4 equally likely outcomes are carriers, a probability of 1/2.';
      if (on) api.emit('chance:given', 1);
    });
    return {};
  });
})();
