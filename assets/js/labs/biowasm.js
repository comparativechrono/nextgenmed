/* Real bioinformatics programs in the browser: Needleman–Wunsch (seq-align), Kalign and FastTree, compiled to
   WebAssembly by the Biowasm project and run with Aioli (copied from the bioinformatics workbench, with its
   local patches; see assets/vendor/biowasm/RUNTIME-PATCHES.txt). LP.bio() starts them once, when first needed. */
(function () {
  'use strict';
  const LP = window.LP;
  let cli = null;
  LP.bio = function () {
    if (cli) return cli;
    const base = new URL(LP.root + 'assets/vendor/biowasm', location.href).href.replace(/\/$/, '');
    cli = (async () => {
      if (!window.Aioli) await LP.load(base + '/aioli.js');
      const specs = [['base', '1.0.0'], ['seq-align', '2017.10.18', 'needleman_wunsch'], ['seq-align', '2017.10.18', 'smith_waterman'], ['kalign', '3.3.1'], ['fasttree', '2.1.11']];
      const tools = specs.map(([tool, version, program]) => ({ tool, version, program: program || tool, urlPrefix: `${base}/${tool}/${version}`, loading: 'lazy', features: {} }));
      return new window.Aioli(tools, { printInterleaved: false, urlCDN: base, debug: false });
    })().catch((e) => { cli = null; throw e; });
    return cli;
  };
  /* Write files, run a command, return { stdout, stderr }. */
  LP.bioRun = async function (cmd, files) {
    const c = await LP.bio();
    if (files) await c.mount(Object.entries(files).map(([name, data]) => ({ name, data })));
    return c.exec(cmd);
  };
  LP.bioCat = async (name) => (await LP.bio()).cat(name);

  /* Parse a Newick tree into { name, len, children }. */
  LP.parseNewick = function (s) {
    let i = 0;
    function node() {
      const n = { children: [], name: '', len: 0 };
      if (s[i] === '(') { i++; n.children.push(node()); while (s[i] === ',') { i++; n.children.push(node()); } i++; }
      let name = ''; while (i < s.length && !',():;'.includes(s[i])) name += s[i++];
      n.name = name.trim();
      if (s[i] === ':') { i++; let num = ''; while (i < s.length && !',();'.includes(s[i])) num += s[i++]; n.len = parseFloat(num) || 0; }
      return n;
    }
    return node();
  };
  /* Draw a tree as a rectangular cladogram (branch lengths to scale). */
  LP.drawTree = function (svg, tree, opts = {}) {
    const leaves = []; (function walk(n) { if (!n.children.length) leaves.push(n); else n.children.forEach(walk); })(tree);
    const W = opts.width || 640, rowH = opts.rowH || 26, H = leaves.length * rowH + 30, left = 16, labelW = opts.labelW || 170;
    let maxD = 0; (function depth(n, d) { n.x = d; maxD = Math.max(maxD, d); n.children.forEach((c) => depth(c, d + (c.len || 0))); })(tree, 0);
    leaves.forEach((l, k) => { l.y = 18 + k * rowH; });
    (function ys(n) { if (n.children.length) { n.children.forEach(ys); n.y = (n.children[0].y + n.children[n.children.length - 1].y) / 2; } })(tree);
    const sx = (W - left - labelW) / (maxD || 1);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = '';
    const S = LP.svg, add = (t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; svg.append(e); return e; };
    (function draw(n) {
      for (const c of n.children) {
        add('line', { x1: left + n.x * sx, x2: left + n.x * sx, y1: n.y, y2: c.y, stroke: '#13223b', 'stroke-width': 2 });
        add('line', { x1: left + n.x * sx, x2: left + c.x * sx, y1: c.y, y2: c.y, stroke: '#13223b', 'stroke-width': 2 });
        draw(c);
      }
      if (!n.children.length) add('text', { x: left + n.x * sx + 6, y: n.y + 4, 'font-size': 13, fill: (opts.colour && opts.colour(n.name)) || '#13223b', 'font-weight': opts.bold && opts.bold(n.name) ? 700 : 400 }, (opts.label ? opts.label(n.name) : n.name));
    })(tree);
    if (opts.scale) { const len = opts.scale.len; add('line', { x1: left, x2: left + len * sx, y1: H - 8, y2: H - 8, stroke: '#44546f', 'stroke-width': 2 }); add('text', { x: left + len * sx + 6, y: H - 4, 'font-size': 11, fill: '#44546f' }, opts.scale.text); }
  };
})();
