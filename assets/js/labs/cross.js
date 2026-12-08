/* Lab "cross": genetic crosses. Choose a pattern of inheritance and the parents' genotypes, see the Punnett square,
   then have children at random and compare what happens with what the square predicts. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  // each mode: genotypes for each parent, how to split a genotype into gametes, and the phenotype of a child
  const MODES = {
    ar: { label: 'Recessive (cystic fibrosis)', event: 'ar', mum: ['AA', 'Aa', 'aa'], dad: ['AA', 'Aa', 'aa'], start: ['Aa', 'Aa'],
      key: 'A: working copy of the CFTR gene. a: a variant that stops it working.',
      pheno: (g) => (g === 'aa' ? 'affected' : g.includes('a') ? 'carrier' : 'unaffected') },
    ad: { label: 'Dominant (Huntington\'s disease)', event: 'ad', mum: ['hh', 'Hh'], dad: ['hh', 'Hh'], start: ['hh', 'Hh'],
      key: 'H: the expanded HTT gene that causes Huntington\'s disease. h: the usual copy.',
      pheno: (g) => (g.includes('H') ? 'affected' : 'unaffected') },
    xr: { label: 'X-linked (haemophilia A)', event: 'xr', mum: ['XᴴXᴴ', 'XᴴXʰ', 'XʰXʰ'], dad: ['XᴴY', 'XʰY'], start: ['XᴴXʰ', 'XᴴY'],
      key: 'Xᴴ: an X chromosome with a working F8 gene. Xʰ: one with a variant. Y carries no copy of the gene.',
      pheno: (g) => (g.includes('Y') ? (g.includes('Xʰ') ? 'affected' : 'unaffected') : g === 'XʰXʰ' ? 'affected' : g.includes('Xʰ') ? 'carrier' : 'unaffected'),
      sex: (g) => (g.includes('Y') ? 'male' : 'female') },
    abo: { label: 'Blood groups (codominance)', event: 'abo', mum: ['AA', 'AO', 'BB', 'BO', 'AB', 'OO'], dad: ['AA', 'AO', 'BB', 'BO', 'AB', 'OO'], start: ['AO', 'BO'],
      key: 'Iᴬ and Iᴮ are codominant: both are expressed. Iᴼ is recessive to both. (Written here as A, B and O.)',
      pheno: (g) => { const s = new Set(g); return s.has('A') && s.has('B') ? 'group AB' : s.has('A') ? 'group A' : s.has('B') ? 'group B' : 'group O'; } }
  };
  const gametes = (g) => (g.startsWith('X') ? g.match(/X.|Y/g) : [g[0], g[1]]);
  const join = (m, f) => {
    if (m.startsWith('X')) return f === 'Y' ? m + 'Y' : [m, f].sort((a, b) => (a === 'Xᴴ' ? -1 : b === 'Xᴴ' ? 1 : 0)).join('');
    const rank = { A: 0, B: 1, O: 2, a: 1, H: 0, h: 1 };
    return [m, f].sort((a, b) => rank[a] - rank[b]).join('');
  };
  const COL = { affected: '#c8102e', carrier: '#e08a00', unaffected: '#17803a', 'group A': '#1f5fd1', 'group B': '#c8102e', 'group AB': '#6b46c1', 'group O': '#17803a' };

  LP.Labs.register('cross', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'Who inherits what?'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'Choose a pattern of inheritance and the parents\' genotypes. The Punnett square shows every way their gametes can combine, each equally likely. Then let them have children, at random, and see how close the real family comes to the prediction.'));
    let mode = 'ar', mum = MODES.ar.start[0], dad = MODES.ar.start[1];
    const modeBar = LP.segmented(Object.entries(MODES).map(([k, m]) => [k, m.label]), mode, (v) => { mode = v; [mum, dad] = MODES[v].start; build(); }, 'Pattern of inheritance');
    const parents = h('div', { class: 'controls' });
    const keyP = h('p', { class: 'small muted' });
    const square = h('div', { class: 'punnett-wrap' });
    const summary = h('div', { class: 'msg' });
    const kids = h('div', { class: 'kids', 'aria-live': 'polite' });
    const tally = h('div');
    el.append(modeBar, parents, keyP, square, summary,
      h('h4', null, 'Have children'),
      h('div', { class: 'controls' }, ...[1, 10, 100, 1000].map((n) => h('button', { class: 'btn ghost small', type: 'button', onclick: () => have(n) }, n === 1 ? 'One child' : n + ' children')),
        h('button', { class: 'btn ghost small', type: 'button', onclick: () => { family = []; showKids(); } }, 'Clear')),
      kids, tally);
    let family = [];
    function sel(label, list, value, set) {
      const s = h('select', { 'aria-label': label }, ...list.map((g) => h('option', { value: g, selected: g === value }, g)));
      s.addEventListener('change', () => { set(s.value); family = []; render(); });
      return h('label', null, label + ' ', s);
    }
    function build() {
      const M = MODES[mode];
      parents.innerHTML = '';
      parents.append(sel(mode === 'xr' ? 'Mother' : 'Parent 1', M.mum, mum, (v) => { mum = v; }), sel(mode === 'xr' ? 'Father' : 'Parent 2', M.dad, dad, (v) => { dad = v; }));
      keyP.textContent = M.key;
      family = []; render();
      api.emit('cross:' + M.event, 1);
    }
    function describe(g) { const M = MODES[mode]; return (M.sex ? (M.sex(g) === 'male' ? 'boy' : 'girl') + ', ' : '') + M.pheno(g); }
    function render() {
      const M = MODES[mode], gm = gametes(mum), gd = gametes(dad);
      const t = h('table', { class: 'punnett' });
      t.append(h('tr', null, h('td'), ...gd.map((g) => h('th', { scope: 'col' }, g))));
      const counts = {};
      for (const a of gm) {
        const tr = h('tr', null, h('th', { scope: 'row' }, a));
        for (const b of gd) {
          const g = join(a, b), d = describe(g);
          counts[d] = (counts[d] || 0) + 1;
          tr.append(h('td', { style: `--c:${COL[M.pheno(g)]}` }, h('b', null, g), h('span', null, d)));
        }
        t.append(tr);
      }
      square.innerHTML = '';
      square.append(h('p', { class: 'small muted' }, 'Gametes from ' + (mode === 'xr' ? 'the mother' : 'parent 1') + ' down the side, from ' + (mode === 'xr' ? 'the father' : 'parent 2') + ' across the top.'), t);
      summary.textContent = 'The chances for each child: ' + Object.entries(counts).map(([d, n]) => `${d}, ${({ 1: '1 in 4', 2: '1 in 2', 3: '3 in 4', 4: 'certain' })[n]}`).join('; ') + '.';
      expected = counts;
      showKids();
      api.emit('cross:square', 1);
    }
    let expected = {};
    function have(n) {
      const gm = gametes(mum), gd = gametes(dad);
      for (let i = 0; i < n; i++) { const g = join(gm[Math.random() < 0.5 ? 0 : 1], gd[Math.random() < 0.5 ? 0 : 1]); family.push({ g, male: MODES[mode].sex ? MODES[mode].sex(g) === 'male' : Math.random() < 0.5 }); }
      showKids();
      api.emit('cross:children', family.length);
    }
    function showKids() {
      const M = MODES[mode];
      kids.innerHTML = '';
      for (const { g, male } of family.slice(-48)) {
        const p = M.pheno(g);
        kids.append(h('span', { class: 'kid ' + (male ? 'm ' : 'f ') + p.replace(/\s/g, '-'), title: describe(g), style: `--c:${COL[p]}` }));
      }
      tally.innerHTML = '';
      if (!family.length) { tally.append(h('p', { class: 'small muted' }, 'No children yet. Pedigree symbols: squares are boys, circles are girls; filled means affected, a dot means a carrier.')); LP.lastCross = null; return; }
      const obs = {}; for (const { g } of family) { const d = describe(g); obs[d] = (obs[d] || 0) + 1; }
      const cats = Object.keys(expected);
      const N = family.length;
      const rows = cats.map((c) => h('div', { class: 'tally-row' }, h('span', null, c),
        h('span', { class: 'tally-bar' }, h('i', { style: `width:${100 * (obs[c] || 0) / N}%;background:${COL[MODES[mode].pheno((family.find((k) => describe(k.g) === c) || { g: '' }).g)] || '#9aa8bb'}` }), h('em', { style: `left:${100 * expected[c] / 4}%`, title: 'expected' })),
        h('span', null, `${obs[c] || 0} (${LP.sf(100 * (obs[c] || 0) / N, 2)}%; expected ${LP.sf(100 * expected[c] / 4, 2)}%)`)));
      tally.append(h('p', { class: 'small' }, `${N} child${N === 1 ? '' : 'ren'}${N > 48 ? ' (the last 48 are shown)' : ''}. The black line on each bar is what the Punnett square predicts.`), ...rows);
      LP.lastCross = { labels: cats, observed: cats.map((c) => obs[c] || 0), ratio: cats.map((c) => expected[c]), title: MODES[mode].label + ': ' + mum + ' × ' + dad };
    }
    build();
    return {};
  });
})();
