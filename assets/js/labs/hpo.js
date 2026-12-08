/* Lab "ontology": a small piece of the Human Phenotype Ontology (HPO). Doctors describe each child with the most
   specific terms they can; a search for a general term must also find every term below it, which means traversing
   the graph. Simplified: the real HPO has thousands of terms and many more levels, and many terms have two parents. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const TERMS = {
    'HP:0000118': ['Phenotypic abnormality', null],
    'HP:0000707': ['Abnormality of the nervous system', 'HP:0000118'],
    'HP:0012759': ['Neurodevelopmental abnormality', 'HP:0000707'],
    'HP:0012758': ['Neurodevelopmental delay', 'HP:0012759'],
    'HP:0001263': ['Global developmental delay', 'HP:0012758'],
    'HP:0001249': ['Intellectual disability', 'HP:0012759'],
    'HP:0001250': ['Seizure', 'HP:0000707'],
    'HP:0007359': ['Focal-onset seizure', 'HP:0001250'],
    'HP:0002069': ['Bilateral tonic-clonic seizure', 'HP:0001250'],
    'HP:0000152': ['Abnormality of head or neck', 'HP:0000118'],
    'HP:0000252': ['Microcephaly', 'HP:0000152'],
    'HP:0000256': ['Macrocephaly', 'HP:0000152'],
    'HP:0001626': ['Abnormality of the cardiovascular system', 'HP:0000118'],
    'HP:0001627': ['Abnormal heart morphology', 'HP:0001626'],
    'HP:0001631': ['Atrial septal defect', 'HP:0001627'],
    'HP:0001629': ['Ventricular septal defect', 'HP:0001627'],
    'HP:0000478': ['Abnormality of the eye', 'HP:0000118'],
    'HP:0000505': ['Visual impairment', 'HP:0000478']
  };
  const KIDS = { A: ['HP:0007359', 'HP:0001263'], B: ['HP:0000252', 'HP:0001249'], C: ['HP:0001629'], D: ['HP:0002069', 'HP:0000505'], E: ['HP:0001631', 'HP:0001263'], F: ['HP:0000256'] };
  const children = (id) => Object.keys(TERMS).filter((k) => TERMS[k][1] === id);

  LP.Labs.register('ontology', function (el, cfg, api) {
    el.append(h('h3', null, 'Searching a phenotype ontology'),
      h('p', { class: 'lab-intro' }, 'Six children, each described with HPO terms. Click any term to search for it: the program visits that term and every term below it (a depth-first traversal), then finds the children described with any of them.'));
    const tree = h('div', { class: 'hpo-tree', role: 'tree' });
    const kids = h('div', { class: 'hpo-kids' });
    const say = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' }, 'Click a term.');
    el.append(h('div', { class: 'hpo-wrap' }, tree, kids), say,
      h('p', { class: 'small muted' }, 'Simplified: the real HPO has thousands of terms, more levels between these, and many terms with more than one parent, which makes it a graph rather than a tree.'));
    const btns = {};
    (function build(id, depth, parent) {
      const b = h('button', { type: 'button', class: 'hpo-term', role: 'treeitem', style: `margin-left:${depth * 1.1}rem` }, h('span', null, TERMS[id][0]), h('code', null, id));
      b.addEventListener('click', () => search(id));
      btns[id] = b; parent.append(b);
      for (const c of children(id)) build(c, depth + 1, parent);
    })('HP:0000118', 0, tree);
    const cards = {};
    for (const [k, terms] of Object.entries(KIDS)) { cards[k] = h('div', { class: 'hpo-kid' }, h('b', null, 'Child ' + k), ...terms.map((t) => h('span', null, TERMS[t][0]))); kids.append(cards[k]); }
    function search(id) {
      const visited = [];
      (function dfs(n) { visited.push(n); children(n).forEach(dfs); })(id);
      const set = new Set(visited);
      for (const k in btns) { btns[k].classList.toggle('hit', set.has(k)); btns[k].classList.toggle('q', k === id); }
      const found = Object.keys(KIDS).filter((k) => KIDS[k].some((t) => set.has(t)));
      for (const k in cards) cards[k].classList.toggle('hit', found.includes(k));
      say.textContent = `Search for "${TERMS[id][0]}": visited ${visited.length} term${visited.length === 1 ? '' : 's'} (${visited.map((v) => TERMS[v][0]).join(', ')}). Found ${found.length ? 'child ' + found.join(', ') : 'no children'}.`;
      api.emit('hpo:query', 1); if (id === 'HP:0000707') api.emit('hpo:nervous', 1);
    }
    return {};
  });
})();
