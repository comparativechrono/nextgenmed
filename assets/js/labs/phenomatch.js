/* Lab "phenomatch": which candidate gene fits the child? Compare the child's features (as HPO terms) with the
   features known for each gene's condition. Rare, specific features are better evidence than common ones, so they
   can be given more weight, as real tools do using each term's information content. Simplified feature lists. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  // each feature: how many of 100 children referred for genetic testing might have it (illustrative), giving its weight
  const FREQ = { 'Global developmental delay': 50, 'Delayed speech and language development': 30, 'Coarse facial features': 4, 'Hypertrichosis': 3, 'Hypoplastic fifth fingernail': 1,
    'Sparse scalp hair': 2, 'Feeding difficulties': 15, 'Microcephaly': 10, 'Neutropenia': 2, 'Retinal dystrophy': 2, 'Myopia': 8, 'Truncal obesity': 3,
    'Seizure': 20, 'Ataxia': 5, 'Dilated cardiomyopathy': 1, 'Muscle weakness': 8, 'Hypotonia': 25 };
  const GENES = {
    ARID1B: { cond: 'Coffin–Siris syndrome', f: ['Global developmental delay', 'Delayed speech and language development', 'Coarse facial features', 'Hypertrichosis', 'Hypoplastic fifth fingernail', 'Sparse scalp hair', 'Feeding difficulties', 'Hypotonia'] },
    VPS13B: { cond: 'Cohen syndrome', f: ['Global developmental delay', 'Microcephaly', 'Neutropenia', 'Retinal dystrophy', 'Myopia', 'Truncal obesity', 'Hypotonia'] },
    SCN1A: { cond: 'Dravet syndrome', f: ['Seizure', 'Global developmental delay', 'Ataxia', 'Delayed speech and language development'] },
    TTN: { cond: 'Heart and muscle conditions', f: ['Dilated cardiomyopathy', 'Muscle weakness'] }
  };
  const CHILD = ['Global developmental delay', 'Delayed speech and language development', 'Coarse facial features', 'Hypertrichosis', 'Hypoplastic fifth fingernail'];
  const weight = (t) => Math.log2(100 / FREQ[t]);   // information content: rarer means more informative

  LP.Labs.register('phenomatch', function (el, cfg, api) {
    el.append(h('h3', null, 'Matching the child to a gene'),
      h('p', { class: 'lab-intro' }, 'The doctor has described the child with five HPO terms. Each candidate gene\'s condition has its own list of typical features. Count the features they share, then try weighting rare features more.'));
    const child = h('div', { class: 'hpo-kid hit' }, h('b', null, 'The child'), ...CHILD.map((t) => h('span', null, t)));
    let weighted = false;
    const seg = LP.segmented([[false, 'Count shared features'], [true, 'Weight rare features more']], weighted, (v) => { weighted = v; draw(); }, 'Scoring');
    const rows = h('div');
    const say = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    el.append(child, seg, rows, say);
    function draw() {
      const scores = Object.entries(GENES).map(([g, d]) => { const shared = d.f.filter((t) => CHILD.includes(t)); return { g, d, shared, s: weighted ? shared.reduce((a, t) => a + weight(t), 0) : shared.length }; }).sort((a, b) => b.s - a.s);
      const max = Math.max(...scores.map((x) => x.s), 1);
      rows.innerHTML = '';
      for (const x of scores) rows.append(h('div', { class: 'tally-row' }, h('span', null, h('code', null, x.g), ' ' + x.d.cond),
        h('span', { class: 'tally-bar' }, h('i', { style: `width:${100 * x.s / max}%;background:${x.g === scores[0].g ? '#6b46c1' : '#9aa8bb'}` })),
        h('span', null, weighted ? x.s.toFixed(1) : String(x.s))));
      const top = scores[0];
      say.textContent = weighted
        ? `Weighted by how rare each feature is (its information content, log₂ of 1 ÷ its frequency): ${top.g} scores ${top.s.toFixed(1)}. Shared features: ${top.shared.join(', ')}. Developmental delay is common in children referred for testing, so it says little; a hypoplastic fifth fingernail is rare, and points strongly to Coffin–Siris syndrome.`
        : `${top.g} shares ${top.s} of the child's 5 features. But common features such as developmental delay are shared by many conditions. Try weighting rare features more.`;
      api.emit('pheno:match', 1); if (weighted) api.emit('pheno:weighted', 1);
    }
    draw();
    return {};
  });
})();
