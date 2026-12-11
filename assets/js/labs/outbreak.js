/* Lab "outbreak": sequencing an outbreak. An invented virus is brought into a town twice and spreads through three
   places; each time it is passed on, a few letters change. Sequencing the samples and building a tree shows which
   genomes are most alike, which points to how it spread; because this is a model, the true chain can then be shown
   to check the tree against. The real programs are used: Kalign to align the genomes and FastTree to build the tree,
   running in the browser. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const B = 'ACGT', L = 900;
  function rng(seed) { let x = seed >>> 0; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  /* the true chain in the model: [case, source, place, day]. Two introductions (Cases 1 and 5); the café has none
     of its own: Case 9 brings the school's virus there, and Case 11 the ward's. */
  const CHAIN = [
    ['Case 1', null, 'Hillcrest School', 1], ['Case 2', 'Case 1', 'Hillcrest School', 4], ['Case 3', 'Case 1', 'Hillcrest School', 5],
    ['Case 4', 'Case 2', 'Hillcrest School', 8], ['Case 5', null, 'Beech Ward', 3], ['Case 6', 'Case 5', 'Beech Ward', 7],
    ['Case 7', 'Case 5', 'Beech Ward', 7], ['Case 8', 'Case 6', 'Beech Ward', 11], ['Case 9', 'Case 3', 'Riverside Café', 10],
    ['Case 10', 'Case 9', 'Riverside Café', 13], ['Case 11', 'Case 7', 'Riverside Café', 14]
  ];
  const COL = { 'Hillcrest School': '#1f5fd1', 'Beech Ward': '#c8102e', 'Riverside Café': '#9a5300' };

  LP.Labs.register('outbreak', function (el, cfg, api) {
    el.append(h('h3', null, 'Sequencing an outbreak'),
      h('p', { class: 'lab-intro' }, 'Eleven people have caught the same new virus, in three different places. Public health teams need to know who caught it from whom, and that is harder to work out than it sounds. Every time the virus is copied, a few letters change by chance, so the genomes carry a record of its journey.'));
    const seedB = h('button', { class: 'btn ghost small', type: 'button' }, 'A different outbreak');
    const seqB = h('button', { class: 'btn', type: 'button' }, 'Sequence the eleven samples');
    const treeB = h('button', { class: 'btn', type: 'button', disabled: true }, 'Align and build a tree');
    const revealB = h('button', { class: 'btn ghost', type: 'button', disabled: true }, 'Show what really happened');
    const list = h('div', { class: 'case-list' });
    const log = h('pre', { class: 'py-out', hidden: true });
    const treeSvg = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Tree of the eleven virus genomes' });
    const treeBox = h('div', { class: 'stage', hidden: true }, treeSvg);
    const say = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' }, 'Press "Sequence the eleven samples".');
    el.append(h('div', { class: 'controls' }, seqB, treeB, revealB, seedB), list, say, log, treeBox);
    let seqs = {}, seed = 20260114;
    function build() {
      const r = rng(seed);
      const root = Array.from({ length: L }, () => B[Math.floor(r() * 4)]);
      seqs = {};
      for (const [name, from] of CHAIN) {
        const parent = from ? seqs[from].slice() : root.slice();
        if (!from) { // each introduction is a different lineage, already some way apart
          for (let k = 0; k < 14; k++) parent[Math.floor(r() * L)] = B[Math.floor(r() * 4)];
        }
        const n = 1 + Math.floor(r() * 4);
        for (let k = 0; k < n; k++) parent[Math.floor(r() * L)] = B[Math.floor(r() * 4)];
        seqs[name] = parent;
      }
      list.innerHTML = '';
      for (const [name, , place, day] of CHAIN) list.append(h('div', { class: 'case', style: `--c:${COL[place]}` }, h('b', null, name), h('span', null, place), h('em', null, 'day ' + day)));
      treeBox.hidden = true; log.hidden = true; treeB.disabled = true; revealB.disabled = true;
    }
    seqB.addEventListener('click', () => {
      const ref = seqs['Case 1'];
      list.innerHTML = '';
      for (const [name, , place, day] of CHAIN) {
        const d = seqs[name].reduce((a, c, i) => a + (c === ref[i] ? 0 : 1), 0);
        list.append(h('div', { class: 'case', style: `--c:${COL[place]}` }, h('b', null, name), h('span', null, place), h('em', null, 'day ' + day), h('i', null, d + ' letter' + (d === 1 ? '' : 's') + ' different from Case 1')));
      }
      say.textContent = 'All eleven genomes are 900 letters long and differ from each other in only a few places. Counting differences one pair at a time is slow; a tree shows them all at once.';
      treeB.disabled = false;
      api.emit('outbreak:seq', 1);
    });
    treeB.addEventListener('click', async () => {
      treeB.disabled = true; log.hidden = false; log.textContent = 'Starting Kalign and FastTree…';
      try {
        const fa = CHAIN.map(([n]) => '>' + n.replace(/\s+/g, '_') + '\n' + seqs[n].join('')).join('\n') + '\n';
        await LP.bioRun('kalign -i out.fa -o out.afa', { 'out.fa': fa });
        log.textContent = '$ kalign -i out.fa -o out.afa\n$ fasttree -nt out.afa';
        const r = await LP.bioRun('fasttree -nt out.afa');
        const nwk = (r.stdout || '').trim();
        log.textContent += '\n' + nwk.slice(0, 300) + (nwk.length > 300 ? '…' : '');
        treeBox.hidden = false;
        const place = {}; for (const [n, , p] of CHAIN) place[n.replace(/\s+/g, '_')] = p;
        LP.drawTree(treeSvg, LP.parseNewick(nwk), { label: (n) => n.replace(/_/g, ' '), colour: (n) => COL[place[n]] || '#13223b', scale: { len: 0.005, text: '0.005 changes per letter' } });
        say.textContent = 'The tree has two groups, far apart: the virus came into the town twice, once at the school (blue) and once at the ward (red). The café (brown) has no group of its own. Cases 9 and 10 sit among the school\u2019s genomes, and Case 11 among the ward\u2019s. What might explain that?';
        revealB.disabled = false;
        api.emit('outbreak:tree', 1);
      } catch (e) { log.textContent = 'The programs could not be run: ' + e.message; treeB.disabled = false; }
    });
    revealB.addEventListener('click', () => {
      list.innerHTML = '';
      for (const [name, from, place, day] of CHAIN) list.append(h('div', { class: 'case', style: `--c:${COL[place]}` }, h('b', null, name), h('span', null, place), h('em', null, 'day ' + day), h('i', null, from ? 'caught it from ' + from : 'brought it into the town')));
      say.textContent = 'Because this is a model, we know what really happened, so we can check the tree. Case 9 caught the virus from Case 3 at the school and took it to the café, where Case 10 caught it from Case 9. Case 11 caught it from Case 7 on the ward. The tree pointed the right way, but on its own it couldn\'t prove any of these links, because genomes this alike also fit other chains, such as one that passes through a person who was never tested. Public health teams put genomes together with who met whom, and when. They worked this way during the COVID-19 pandemic, when more than two million genomes of the virus were sequenced in the UK.';
      api.emit('outbreak:reveal', 1);
    });
    seedB.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9); build(); say.textContent = 'A new outbreak, with different random mutations. Sequence the samples again.'; });
    build();
    return {};
  });
})();
