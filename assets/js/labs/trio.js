/* Lab "trio": finding one variant among millions. The genomes of a child and both parents (a trio) are compared.
   Automatic steps cut 4.5 million variants down to a short list; then the student builds a Boolean filter.
   The variants are invented for this exercise; the genes are real. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const LOF = ['frameshift', 'nonsense', 'splice site'];
  // gene, consequence, inheritance in the trio (dn = de novo, mat/pat = from one parent, hom = two copies, one from each carrier parent), in the panel?
  const V = [
    ['ARID1B', 'frameshift', 'dn', 1], ['VPS13B', 'missense', 'pat', 1], ['VPS13B', 'missense', 'mat', 1], ['TTN', 'missense', 'dn', 0], ['TTN', 'missense', 'mat', 0],
    ['MUC16', 'missense', 'pat', 0], ['OBSCN', 'missense', 'mat', 0], ['SCN1A', 'missense', 'pat', 1], ['NEB', 'missense', 'pat', 0], ['DYNC2H1', 'missense', 'mat', 0],
    ['CFTR', 'missense', 'mat', 0], ['BRCA2', 'missense', 'pat', 0], ['KMT2D', 'missense', 'mat', 1], ['SYNE1', 'nonsense', 'pat', 0], ['USH2A', 'missense', 'pat', 0],
    ['MYO7A', 'missense', 'mat', 0], ['ANKRD11', 'missense', 'pat', 1], ['FLG', 'nonsense', 'mat', 0], ['PKHD1', 'missense', 'pat', 0], ['ABCA4', 'missense', 'hom', 0],
    ['DMD', 'missense', 'mat', 0], ['MED13L', 'missense', 'mat', 1], ['CHD7', 'missense', 'pat', 1], ['LRP1B', 'missense', 'dn', 0], ['SPTA1', 'missense', 'mat', 0],
    ['FBN1', 'missense', 'pat', 0], ['HERC2', 'missense', 'pat', 0], ['PCDH15', 'missense', 'mat', 0], ['APOB', 'missense', 'pat', 0], ['LAMA2', 'splice site', 'mat', 0],
    ['DNAH5', 'missense', 'pat', 0], ['CDH23', 'missense', 'mat', 0], ['RYR1', 'missense', 'pat', 0], ['ADGRV1', 'missense', 'mat', 0], ['ZNF717', 'frameshift', 'pat', 0],
    ['MACF1', 'missense', 'mat', 0], ['FAT4', 'missense', 'pat', 0], ['HMCN1', 'missense', 'mat', 0], ['POLG', 'missense', 'pat', 1], ['NSD1', 'missense', 'mat', 1]
  ].map(([gene, csq, inh, panel], i) => ({ id: i, gene, csq, inh, panel: !!panel }));
  const genesBoth = new Set(V.filter((v) => v.inh === 'mat').map((v) => v.gene).filter((g) => V.some((w) => w.gene === g && w.inh === 'pat')));
  const recessive = (v) => v.inh === 'hom' || genesBoth.has(v.gene);
  const INH = { dn: 'new in the child (de novo)', mat: 'from the mother', pat: 'from the father', hom: 'two copies, one from each parent' };

  LP.Labs.register('trio', function (el, cfg, api) {
    el.append(h('h3', null, 'One change among millions'),
      h('p', { class: 'lab-intro' }, 'The genomes of a child with severe developmental delay and of both parents have been sequenced. Automatic filters have already done most of the work. Now build your own filter for the last step.'));
    const funnel = h('ol', { class: 'funnel-steps' }, ...[
      ['about 4,500,000', 'variants where the child\'s genome differs from the reference'],
      ['about 4,000,000', 'pass the quality checks'],
      ['about 100,000', 'are rare: found in fewer than 1 person in 1,000 in population databases'],
      ['about 400', 'change a protein'],
      ['40', 'of those are in genes known to cause any disease: the list below']
    ].map(([n, t]) => h('li', null, h('b', null, n), ' ' + t)));
    el.append(funnel, h('p', { class: 'small muted' }, 'Rough numbers for a typical genome. The variants below are invented for this exercise; the genes are real.'));
    const opts = { dn: h('input', { type: 'checkbox' }), rec: h('input', { type: 'checkbox' }), panel: h('input', { type: 'checkbox' }), lof: h('input', { type: 'checkbox' }) };
    const box = h('fieldset', { class: 'stage-card' }, h('legend', null, 'Keep a variant if…'),
      h('label', { class: 'ev' }, opts.dn, h('span', null, h('code', null, 'de_novo'), 'it is new in the child: neither parent has it'), h('span')),
      h('label', { class: 'ev' }, opts.rec, h('span', null, h('code', null, 'recessive'), 'the child has two variant copies of the gene, one from each parent'), h('span')),
      h('label', { class: 'ev' }, opts.panel, h('span', null, h('code', null, 'in_panel'), 'the gene is on the NHS panel for intellectual disability'), h('span')),
      h('label', { class: 'ev' }, opts.lof, h('span', null, h('code', null, 'loss_of_function'), 'it stops the protein being made (frameshift, nonsense or splice site)'), h('span')));
    const expr = h('p', { class: 'hgvs' });
    const table = h('div', { style: 'overflow-x:auto;max-height:330px;overflow-y:auto' });
    const say = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    el.append(box, expr, say, table);
    function keep(v) {
      const parts = [];
      if (opts.dn.checked || opts.rec.checked) parts.push((opts.dn.checked && v.inh === 'dn') || (opts.rec.checked && recessive(v)));
      if (opts.panel.checked) parts.push(v.panel);
      if (opts.lof.checked) parts.push(LOF.includes(v.csq));
      return parts.every(Boolean);
    }
    function update() {
      const terms = [];
      if (opts.dn.checked && opts.rec.checked) terms.push('(de_novo OR recessive)'); else if (opts.dn.checked) terms.push('de_novo'); else if (opts.rec.checked) terms.push('recessive');
      if (opts.panel.checked) terms.push('in_panel'); if (opts.lof.checked) terms.push('loss_of_function');
      expr.textContent = 'keep if ' + (terms.join(' AND ') || 'TRUE (no filter)');
      const left = V.filter(keep);
      const t = h('table', { class: 'chi-table xl' }, h('tr', null, h('th', null, 'Gene'), h('th', null, 'Change'), h('th', null, 'Inheritance'), h('th', null, 'Panel')));
      left.forEach((v) => t.append(h('tr', { class: v.gene === 'ARID1B' && left.length <= 3 ? 'bad' : '' }, h('td', null, h('code', null, v.gene)), h('td', null, v.csq), h('td', null, INH[v.inh] + (v.inh !== 'hom' && genesBoth.has(v.gene) ? ' (the other parent gave a second variant)' : '')), h('td', null, v.panel ? 'yes' : ''))));
      table.innerHTML = ''; table.append(t);
      say.textContent = left.length === V.length ? 'All 40 variants. Tick some conditions: they are combined with AND, except that de novo and recessive are alternatives, combined with OR.'
        : left.length === 0 ? 'No variants left: your filter is too strict. Real causes can be missed this way.'
        : left.length <= 3 ? `${left.length} variant${left.length === 1 ? '' : 's'} left: a short list a clinical scientist can review by hand. ${left.some((v) => v.gene === 'ARID1B') ? 'The next step is to compare each candidate gene with the child\'s features: the phenotype lab.' : 'But is the cause still in the list?'}`
        : `${left.length} variants left.`;
      api.emit('trio:filter', left.length);
      if (left.length <= 3 && left.some((v) => v.gene === 'ARID1B')) api.emit('trio:found', 1);
    }
    for (const k in opts) opts[k].addEventListener('change', update);
    update();
    return {};
  });
})();
