/* Lab "address": how unique is a 20-letter address in a genome? Pure maths: powers of 4, expected chance matches,
   and how quickly the number of near-matches grows when mismatches are allowed. This is the reason a cut can
   happen in the wrong place, and the reason scientists check before they edit anything. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  const C = (n, r) => { let x = 1; for (let i = 1; i <= r; i++) x = x * (n - r + i) / i; return Math.round(x); };

  LP.Labs.register('address', function (el, cfg, api) {
    el.append(h('h3', null, 'How unique is a 20-letter address?'),
      h('p', { class: 'lab-intro' }, 'A guide RNA tells an editing enzyme where to go by naming 20 letters of DNA. The human genome is 3.1 × 10⁹ letters long. Is 20 letters enough to name one place and no other? This is the same maths as the k-mers in module 4.'));
    const kIn = h('input', { type: 'range', min: 6, max: 24, value: 20, 'aria-label': 'Length of the address' });
    const kOut = h('b');
    const gIn = LP.segmented([[3.1e9, 'Human, 3.1 × 10⁹ bases'], [4.6e6, 'E. coli, 4.6 × 10⁶'], [1.2e8, 'Fruit fly, 1.2 × 10⁸']], 3.1e9, (v) => { G = v; draw(); }, 'Genome');
    let G = 3.1e9, k = 20;
    const chart = S('svg', { class: 'plot', viewBox: '0 0 640 230', role: 'img', 'aria-label': 'Expected number of matching places against the number of mismatches allowed' });
    const out = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    const table = h('div', { style: 'overflow-x:auto' });
    el.append(gIn, h('div', { class: 'controls' }, h('label', null, 'Address length ', kIn, kOut)), out, h('div', { class: 'stage' }, chart), table);
    const add = (t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; chart.append(e); return e; };
    function draw() {
      k = +kIn.value; kOut.textContent = ' ' + k + ' letters';
      const total = Math.pow(4, k);
      const exact = G / total;
      const rows = [];
      for (let m = 0; m <= 4; m++) { const ways = C(k, m) * Math.pow(3, m); rows.push({ m, ways, exp: G * ways / total }); }
      out.innerHTML = '';
      out.append(h('span', null, `There are 4${LP.sup(k)} = ${LP.sf(total, 3)} possible addresses of ${k} letters. In a genome of ${LP.sf(G, 2)} bases, one particular address turns up by chance about ${LP.sf(exact, 2)} time${exact === 1 ? '' : 's'}. ${exact < 0.1 ? 'So the address is almost certainly unique, apart from the place you meant.' : exact < 2 ? 'So you cannot be sure it is unique.' : 'So it is not unique at all: it names many places.'}`));
      const t = h('table', { class: 'chi-table' }, h('tr', null, h('th', null, 'Mismatches allowed'), h('th', null, 'Ways to place them'), h('th', null, 'Expected places in the genome')));
      for (const r of rows) t.append(h('tr', { class: r.m && r.exp > 1 ? 'bad' : '' }, h('td', null, String(r.m)), h('td', null, `${C(k, r.m)} × 3${LP.sup(r.m)} = ${LP.sf(r.ways, 3)}`), h('td', null, LP.sf(r.exp, 2))));
      table.innerHTML = ''; table.append(t, h('p', { class: 'small muted' }, 'With m mismatches there are C(' + k + ', m) ways to choose which letters differ, and 3 other letters each could be, so C(' + k + ', m) × 3^m patterns. Multiply by the chance of each, 1 ÷ 4^' + k + ', and by the length of the genome.'));
      // chart: expected matches against mismatches allowed, on a log scale
      chart.innerHTML = '';
      const X = (m) => 70 + m * 130, lo = -4, hi = 7, Y = (v) => 190 - (Math.max(lo, Math.min(hi, Math.log10(Math.max(v, 1e-9)))) - lo) * 160 / (hi - lo);
      add('line', { x1: 60, x2: 620, y1: Y(1), y2: Y(1), stroke: '#c8102e', 'stroke-dasharray': '4 4' });
      for (let e = lo; e <= hi; e += 2) add('text', { x: 54, y: Y(Math.pow(10, e)) + 4, 'text-anchor': 'end', 'font-size': 10, fill: '#44546f' }, '10' + LP.sup(e));
      add('path', { d: 'M' + rows.map((r) => `${X(r.m)} ${Y(r.exp)}`).join(' L'), fill: 'none', stroke: '#6b46c1', 'stroke-width': 3 });
      rows.forEach((r) => { add('circle', { cx: X(r.m), cy: Y(r.exp), r: 5, fill: '#6b46c1' }); add('text', { x: X(r.m), y: 212, 'text-anchor': 'middle', 'font-size': 12, fill: '#44546f' }, String(r.m)); });
      add('text', { x: 340, y: 226, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, 'mismatches allowed');
      add('text', { x: 618, y: Y(1) - 7, 'text-anchor': 'end', 'font-size': 11, fill: '#c8102e', stroke: '#fbfdff', 'stroke-width': 4, 'paint-order': 'stroke' }, 'one place');   // above the line, on top of the curve
      add('text', { x: 14, y: 110, 'font-size': 11, fill: '#44546f', transform: 'rotate(-90 14 110)', 'text-anchor': 'middle' }, 'expected places (log scale)');
      api.emit('address:k', k);
      if (rows[3].exp > 1 && rows[0].exp < 1) api.emit('address:offtarget', 1);
    }
    kIn.addEventListener('input', draw);
    draw();
    return {};
  });
})();
