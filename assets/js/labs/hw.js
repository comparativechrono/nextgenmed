/* Lab "hw": genes in populations. The Hardy–Weinberg equations turn the number of babies born with a recessive
   condition into the number of carriers. Then genetic drift: in a small population, allele frequencies wander by chance. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;

  LP.Labs.register('hw', function (el, cfg, api) {
    el.append(h('h3', null, 'From affected babies to carriers'),
      h('p', { class: 'lab-intro' }, 'If 1 in N babies is born with a recessive condition, then q² = 1/N. From q, the Hardy–Weinberg equations give the frequency of every genotype: p² + 2pq + q² = 1, where p + q = 1.'));
    const presets = cfg.presets || [['Cystic fibrosis in the UK', 2500], ['Sickle cell disease in Nigeria', 50], ['Phenylketonuria in the UK', 10000]];
    const nIn = h('input', { type: 'number', min: 2, step: 1, value: 2500, style: 'width:7rem', 'aria-label': 'One baby affected in every' });
    const bars = S('svg', { class: 'plot', viewBox: '0 0 640 150', role: 'img', 'aria-label': 'Genotype frequencies' });
    const out = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    el.append(h('div', { class: 'controls' }, h('label', null, '1 baby affected in every ', nIn)),
      h('div', { class: 'controls', style: 'margin-top:0' }, ...presets.map(([t, n]) => h('button', { class: 'btn ghost small', type: 'button', onclick: () => { nIn.value = n; calc(); } }, t))),
      h('div', { class: 'stage' }, bars), out);
    const add = (p, t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; p.append(e); return e; };
    function calc() {
      const N = Math.max(2, +nIn.value || 2), q = Math.sqrt(1 / N), p = 1 - q;
      const g = [['AA, not carriers', p * p, '#17803a'], ['Aa, carriers', 2 * p * q, '#e08a00'], ['aa, affected', q * q, '#c8102e']];
      bars.innerHTML = '';
      g.forEach(([lab, f, c], i) => {
        const y = 16 + i * 44;
        add(bars, 'text', { x: 150, y: y + 18, 'text-anchor': 'end', 'font-size': 13, fill: '#13223b' }, lab);
        add(bars, 'rect', { x: 160, y, width: Math.max(1.5, 400 * f), height: 26, rx: 4, fill: c });
        add(bars, 'text', { x: 166 + Math.max(1.5, 400 * f), y: y + 18, 'font-size': 12, fill: '#44546f' }, `${LP.sf(100 * f, 3)}%  (1 in ${LP.sf(1 / f, 3)})`);
      });
      out.textContent = `q = √(1/${N}) = ${q.toFixed(4)}, so p = 1 − q = ${p.toFixed(4)}. Carriers: 2pq = ${(2 * p * q).toFixed(4)}, about 1 person in ${LP.sf(1 / (2 * p * q), 3)}. For every baby born with the condition there are about ${Math.round(2 * p * q / (q * q))} carriers, who have no symptoms.`;
      api.emit('hw:calc', 1);
    }
    nIn.addEventListener('input', calc);
    calc();

    el.append(h('h3', { style: 'margin-top:1.3rem' }, 'Genetic drift'),
      h('p', { class: 'lab-intro' }, 'Hardy–Weinberg assumes a very large population. In a small one, which alleles get passed on is partly luck, so allele frequencies drift up and down, and an allele can be lost or fixed by chance alone. Each line is one population, starting with half of its alleles a; each generation, the alleles of the children are drawn at random from those of the parents.'));
    let size = 10;
    const plot = S('svg', { class: 'plot', viewBox: '0 0 640 230', role: 'img', 'aria-label': 'Allele frequency over generations' });
    const dOut = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    el.append(h('div', { class: 'controls' }, LP.segmented([[10, '10 people'], [100, '100 people'], [1000, '1,000 people']], 10, (v) => { size = v; }, 'Population size'),
      h('button', { class: 'btn', type: 'button', onclick: drift }, 'Run 8 populations for 60 generations')), h('div', { class: 'stage' }, plot), dOut);
    const COLS = ['#c8102e', '#1f5fd1', '#17803a', '#e08a00', '#6b46c1', '#0b5fa5', '#9a5300', '#44546f'];
    function binom(n, p) { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; }
    function drift() {
      plot.innerHTML = '';
      const G = 60, X = (g) => 50 + g * 570 / G, Y = (q) => 200 - q * 180;
      for (let t = 0; t <= 1; t += 0.25) { add(plot, 'line', { x1: 50, x2: 620, y1: Y(t), y2: Y(t), stroke: '#e3ebf4' }); add(plot, 'text', { x: 42, y: Y(t) + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#44546f' }, t.toFixed(2)); }
      add(plot, 'text', { x: 335, y: 226, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, 'generations');
      let lost = 0, fixed = 0;
      for (let r = 0; r < 8; r++) {
        let q = 0.5; const pts = [[0, q]];
        for (let g = 1; g <= G; g++) { q = binom(2 * size, q) / (2 * size); pts.push([g, q]); }
        if (q === 0) lost++; if (q === 1) fixed++;
        add(plot, 'path', { d: 'M' + pts.map(([g, v]) => `${X(g)} ${Y(v)}`).join(' L'), fill: 'none', stroke: COLS[r], 'stroke-width': 2, opacity: 0.85 });
      }
      dOut.textContent = `Population of ${size.toLocaleString('en-GB')}: after 60 generations, allele a was lost from ${lost} of 8 populations and became the only allele in ${fixed}. ${size <= 10 ? 'In a tiny population, chance alone soon decides.' : size >= 1000 ? 'In a large population, the frequency barely moves: Hardy–Weinberg is a good approximation.' : 'Try a smaller and a larger population.'}`;
      api.emit('hw:drift', size);
    }
    return {};
  });
})();
