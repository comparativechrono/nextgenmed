/* Lab "species": beta-globin, the protein from module 5, in eleven animals. How similar is each to ours?
   Then align them all with Kalign and build a tree with FastTree, the real programs, in the browser. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  LP.Labs.register('species', async function (el, cfg, api) {
    el.append(h('h3', null, 'Beta-globin in eleven animals'),
      h('p', { class: 'lab-intro' }, 'Each animal\'s beta-globin protein, from the UniProt database, has been aligned with ours. The bars show the percentage of amino acids that are identical. Then build a tree from all eleven.'));
    let data;
    try { data = await LP.data('globins.json'); } catch (e) { el.append(h('p', { class: 'lab-error' }, 'The sequences could not be loaded.')); return {}; }
    const recs = data.records, human = recs.find((r) => r.common === 'Human');
    const ident = (a, b) => { const R = LP.nw(a, b, 2, -1, -2); let same = 0; for (let k = 0; k < R.ta.length; k++) if (R.ta[k] === R.tb[k]) same++; return { pct: 100 * same / Math.max(a.length, b.length), R }; };
    const rows = recs.filter((r) => r !== human).map((r) => Object.assign({ r }, ident(human.seq, r.seq))).sort((x, y) => y.pct - x.pct);
    const svg = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Percentage identity with human beta-globin' });
    const W = 640, rowH = 26, H = rows.length * rowH + 20;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const S = LP.svg;
    rows.forEach((x, k) => {
      const y = 10 + k * rowH, bw = (W - 210) * x.pct / 100;
      const t = S('text', { x: 140, y: y + 15, 'text-anchor': 'end', 'font-size': 13, fill: '#13223b' }); t.textContent = x.r.common; svg.append(t);
      const bar = S('rect', { x: 150, y: y + 3, width: bw, height: 17, rx: 3, fill: '#17803a', style: 'cursor:pointer' }); svg.append(bar);
      const v = S('text', { x: 156 + bw, y: y + 16, 'font-size': 12, fill: '#44546f' }); v.textContent = x.pct.toFixed(0) + '%'; svg.append(v);
      bar.addEventListener('click', () => show(x));
    });
    const pair = h('div');
    el.append(h('div', { class: 'stage' }, svg), h('p', { class: 'small muted' }, 'Click a bar to see that animal\'s protein aligned with ours.'), pair);
    function show(x) {
      const mid = [...x.R.ta].map((c, k) => (c === x.R.tb[k] ? '|' : c === '-' || x.R.tb[k] === '-' ? ' ' : '·')).join('');
      const lines = []; for (let k = 0; k < x.R.ta.length; k += 60) lines.push('Human      ' + x.R.ta.slice(k, k + 60), '           ' + mid.slice(k, k + 60), (({ 'Rhesus macaque': 'Macaque', 'African clawed frog': 'Frog' })[x.r.common] || x.r.common).padEnd(11).slice(0, 11) + x.R.tb.slice(k, k + 60), '');
      pair.innerHTML = ''; pair.append(h('pre', { class: 'aln small-aln' }, lines.join('\n')));
      api.emit('species:pair', 1);
    }
    api.emit('species:identity', 1);
    const treeB = h('button', { class: 'btn', type: 'button' }, 'Align all eleven and build a tree');
    const log = h('pre', { class: 'py-out', hidden: true });
    const treeSvg = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Tree of beta-globin proteins' });
    const treeBox = h('div', { class: 'stage', hidden: true }, treeSvg);
    el.append(h('h3', { style: 'margin-top:1.3rem' }, 'Build a tree with the real programs'),
      h('p', { class: 'lab-intro' }, 'Kalign lines up all eleven proteins at once (a multiple alignment). FastTree then works out the tree that best explains the differences. Both are programs that bioinformaticians use every day, compiled to run in your browser.'),
      h('div', { class: 'controls' }, treeB), log, treeBox);
    treeB.addEventListener('click', async () => {
      treeB.disabled = true; log.hidden = false; log.textContent = 'Starting Kalign and FastTree…';
      try {
        const fa = recs.map((r) => '>' + r.common.replace(/\s+/g, '_') + '\n' + r.seq).join('\n') + '\n';
        await LP.bioRun('kalign -i globins.fa -o globins.afa', { 'globins.fa': fa });
        const afa = await LP.bioCat('globins.afa');
        log.textContent = '$ kalign -i globins.fa -o globins.afa\n' + afa.split('\n').slice(0, 6).join('\n') + '\n…\n$ fasttree globins.afa';
        const r = await LP.bioRun('fasttree globins.afa');
        const nwk = (r.stdout || '').trim();
        log.textContent += '\n' + nwk;
        // root the tree on zebrafish, the most distant animal, so it reads from the oldest split
        const tree = LP.parseNewick(nwk);
        treeBox.hidden = false;
        LP.drawTree(treeSvg, reroot(tree, 'Zebrafish'), { label: (n) => n.replace(/_/g, ' '), bold: (n) => n === 'Human', scale: { len: 0.1, text: '0.1 substitutions per site' } });
        api.emit('species:tree', 1);
      } catch (e) { log.textContent = 'The programs could not be run: ' + e.message; }
      treeB.disabled = false;
    });
    return {};
  });

  /* Re-root an unrooted tree on the branch above one leaf (an outgroup). */
  function reroot(tree, outName) {
    const parent = new Map(); (function walk(n) { for (const c of n.children) { parent.set(c, n); walk(c); } })(tree);
    let out = null; (function find(n) { if (n.name === outName && !n.children.length) out = n; n.children.forEach(find); })(tree);
    if (!out) return tree;
    // walk from the outgroup up to the old root, reversing parent links
    const newRoot = { name: '', len: 0, children: [] };
    const p = parent.get(out);
    newRoot.children.push(Object.assign({}, out, { len: out.len / 2 }));
    let prev = out, cur = p, carried = out.len / 2;
    const flipped = { name: cur.name, len: carried, children: [] }; newRoot.children.push(flipped);
    let holder = flipped;
    while (cur) {
      for (const c of cur.children) if (c !== prev) holder.children.push(c);
      const up = parent.get(cur);
      if (!up) break;
      const nxt = { name: up.name, len: cur.len, children: [] };
      holder.children.push(nxt); holder = nxt; prev = cur; cur = up;
    }
    // collapse single-child nodes left behind
    (function tidy(n) { n.children = n.children.map((c) => { tidy(c); return c.children.length === 1 && c.name === '' ? Object.assign(c.children[0], { len: c.len + c.children[0].len }) : c; }); })(newRoot);
    return newRoot;
  }
})();
