/* Lab "denovo": new mutations in a child's genome. Each child has a few dozen variants that neither parent has;
   most arise in the father's sperm, and their number rises with the father's age (about 1.5 a year) and, less, with
   the mother's (about 0.4 a year). Only about 1.5% of the genome codes for protein. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  function poisson(m) { let L = Math.exp(-m), k = 0, p = 1; if (m > 30) return Math.max(0, Math.round(m + Math.sqrt(m) * gauss())); do { k++; p *= Math.random(); } while (p > L); return k - 1; }
  function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  LP.Labs.register('denovo', function (el, cfg, api) {
    el.append(h('h3', null, 'New mutations in a child'),
      h('p', { class: 'lab-intro' }, 'Choose the parents\' ages and simulate a child. Each tick on the genome is a new (de novo) mutation, coloured by the parent it came from. The model is based on large studies of families, such as those in Iceland.'));
    const dad = h('input', { type: 'range', min: 18, max: 60, value: 30, 'aria-label': 'Father\'s age' });
    const mum = h('input', { type: 'range', min: 18, max: 45, value: 30, 'aria-label': 'Mother\'s age' });
    const dOut = h('b'), mOut = h('b');
    const go = h('button', { class: 'btn', type: 'button' }, 'Simulate a child');
    const svg = S('svg', { class: 'plot', viewBox: '0 0 640 120', role: 'img', 'aria-label': 'New mutations along a genome' });
    const out = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    el.append(h('div', { class: 'controls' }, h('label', null, 'Father ', dad, dOut), h('label', null, 'Mother ', mum, mOut), go), h('div', { class: 'stage' }, svg), out);
    const add = (t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; svg.append(e); return e; };
    const label = () => { dOut.textContent = ` ${dad.value}`; mOut.textContent = ` ${mum.value}`; };
    function sim() {
      label();
      const fa = +dad.value, ma = +mum.value;
      const mF = 1.51 * fa - 3, mM = 0.37 * ma + 2.5;   // expected numbers from each parent
      const nF = poisson(mF), nM = poisson(mM), n = nF + nM;
      let coding = 0;
      svg.innerHTML = '';
      add('rect', { x: 20, y: 40, width: 600, height: 26, rx: 13, fill: '#eef4fa', stroke: '#d3dfeb' });
      // the protein-coding parts, to scale: 12 stretches of 0.75 units, 9 of the 600, or 1.5% of the genome
      const exons = Array.from({ length: 12 }, (_, k) => 24 + k * 50 + Math.random() * 40);
      for (const x of exons) add('rect', { x, y: 40, width: 0.75, height: 26, fill: '#17803a' });
      const ticks = [];
      for (let i = 0; i < n; i++) {
        const fromDad = i < nF, isCoding = Math.random() < 0.015; if (isCoding) coding++;
        ticks.push({ x: isCoding ? exons[Math.floor(Math.random() * exons.length)] + 0.4 : 22 + Math.random() * 596, c: fromDad ? '#1f5fd1' : '#c8102e', coding: isCoding });
      }
      for (const t of ticks) { add('line', { x1: t.x, x2: t.x, y1: t.coding ? 24 : 34, y2: t.coding ? 82 : 72, stroke: t.c, 'stroke-width': t.coding ? 3 : 1.5 }); if (t.coding) add('circle', { cx: t.x, cy: 20, r: 5, fill: '#ffe18a', stroke: '#13223b' }); }
      add('text', { x: 20, y: 104, 'font-size': 12, fill: '#1f5fd1' }, `from the father: ${nF}`);
      add('text', { x: 170, y: 104, 'font-size': 12, fill: '#c8102e' }, `from the mother: ${nM}`);
      add('text', { x: 330, y: 104, 'font-size': 12, fill: '#17803a' }, 'green: protein-coding parts, to scale (1.5%)');
      out.textContent = `This child has ${n} new mutations: ${nF} from the father (aged ${fa}) and ${nM} from the mother (aged ${ma}). ${coding === 0 ? 'None' : coding === 1 ? 'One' : coding} landed in a protein-coding part of a gene (marked with a yellow dot). Expected on average: ${Math.round(mF + mM)} in total, about ${(0.015 * (mF + mM)).toFixed(1)} in coding sequence. Most new mutations are harmless; occasionally one hits an important gene.`;
      api.emit('denovo:sim', 1); if (fa >= 45) api.emit('denovo:olddad', 1);
    }
    dad.addEventListener('input', label); mum.addEventListener('input', label);
    go.addEventListener('click', sim);
    sim();
    return {};
  });
})();
