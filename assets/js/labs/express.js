/* Lab "express": from gene to protein. RNA polymerase copies the template strand into mRNA; then a ribosome reads
   the mRNA three bases at a time while tRNAs bring the amino acids. The first ten codons of beta-globin. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  const COLOUR = { A: '#17803a', C: '#1f5fd1', G: '#e08a00', T: '#c8102e', U: '#c8102e' };
  const AACOL = { nonpolar: '#e08a00', polar: '#17803a', acidic: '#c8102e', basic: '#1f5fd1' };
  const RNA = { A: 'U', T: 'A', C: 'G', G: 'C' }; // template base -> mRNA base

  LP.Labs.register('express', async function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'From gene to protein'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'The first ten codons of the beta-globin gene. Press Transcribe to watch RNA polymerase copy the template strand into mRNA, then Translate to watch a ribosome read it.'));
    let coding = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCT';
    try { const d = await LP.data('hbb.json'); coding = d.gene.slice(d.cdsStart, d.cdsStart + 30); } catch (e) { /* use the copy above */ }
    const n = coding.length, template = [...coding].map((c) => LP.COMP[c]).join(''), mrna = coding.replace(/T/g, 'U');
    // Layout: the nucleus above (the gene is transcribed there), the cytoplasm below (the mRNA is translated there)
    const X0 = 130, X = (i) => X0 + i * 20, W = X(n - 1) + 60, H = 340;
    // chain: the row the finished part of the protein lies along; aa: the amino acid held by a tRNA
    const Y = { cod: 42, tem: 78, bub: 10, bubT: 16, hyb: 118, rna: 142, env: 156, chain: 184, aa: 214, cyto: 288 };
    const svg = S('svg', { class: 'plot', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'A gene being transcribed in the nucleus, and the mRNA being translated by a ribosome in the cytoplasm' });
    const add = (parent, tag, attrs, text) => { const e = S(tag, attrs); if (text != null) e.textContent = text; parent.append(e); return e; };
    const label = (parent, x, y, t, anchor, extra) => add(parent, 'text', Object.assign({ x, y, 'font-size': 12, fill: '#44546f', 'text-anchor': anchor || 'start' }, extra || {}), t);
    // the gene and its mRNA carry on past the first ten codons, so each row ends in an ellipsis before its 3′ or 5′ label
    const more = (parent, y) => label(parent, X(n - 1) + 20, y, '…', 'middle', { 'font-size': 16, fill: '#9aa8bb' });
    const ends = (parent, y, left, right) => { label(parent, X(0) - 18, y, left, 'middle', { 'font-weight': 700 }); more(parent, y); label(parent, X(n - 1) + 42, y, right, 'middle', { 'font-weight': 700 }); };
    const motion = (e, ms) => { e.style.transition = LP.reducedMotion() ? 'none' : `transform ${ms || 450}ms ease, opacity ${ms || 450}ms ease`; return e; };
    const place = (e, x, y) => { e.style.transform = `translate(${x}px, ${y}px)`; };

    // the nucleus and the cytoplasm, with the nuclear envelope (a double membrane with pores) between them
    add(svg, 'rect', { x: 0, y: 0, width: W, height: Y.env, fill: '#f4f8fd' });
    for (const dy of [0, 5]) for (let x = 0; x < W; x += 120) add(svg, 'line', { x1: x, x2: Math.min(W, x + 104), y1: Y.env + dy, y2: Y.env + dy, stroke: '#b7c6d8', 'stroke-width': 2 });
    label(svg, W - 8, 16, 'nucleus', 'end', { 'font-style': 'italic', fill: '#6b7a92' });
    label(svg, W - 8, H - 8, 'cytoplasm', 'end', { 'font-style': 'italic', fill: '#6b7a92' });

    // DNA: the coding strand above, the template strand below, hydrogen bonds between
    label(svg, 10, Y.cod, 'coding strand'); label(svg, 10, Y.tem, 'template strand');
    ends(svg, Y.cod, '5′', '3′'); ends(svg, Y.tem, '3′', '5′');
    const bonds = [], codL = [], temL = [], pairT = [];
    for (let i = 0; i < n; i++) {
      bonds.push(motion(add(svg, 'line', { x1: X(i), x2: X(i), y1: Y.cod + 6, y2: Y.tem - 14, stroke: '#c7d3e0', 'stroke-width': 2 }), 200));
      codL.push(motion(add(svg, 'text', { x: X(i), y: Y.cod, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: COLOUR[coding[i]], class: 'mono' }, coding[i]), 200));
      temL.push(motion(add(svg, 'text', { x: X(i), y: Y.tem, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: COLOUR[template[i]], class: 'mono' }, template[i]), 200));
      pairT.push(add(svg, 'line', { x1: X(i), x2: X(i), y1: Y.tem + Y.bubT + 4, y2: Y.hyb - 15, stroke: '#c7d3e0', 'stroke-width': 2, opacity: 0 }));
    }
    // RNA polymerase: it opens a bubble in the DNA, pairs RNA nucleotides with the template strand, and lets the
    // finished RNA peel away behind it
    const pol = motion(add(svg, 'g', { opacity: 0 }), 160);
    add(pol, 'rect', { x: X(-6) - 12, y: 8, width: 9 * 20 + 24, height: 124, rx: 40, fill: '#fbecd9', stroke: '#e08a00', 'stroke-width': 2, opacity: 0.78 });
    add(pol, 'text', { x: X(-1.5), y: 62, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#9a5300' }, 'RNA polymerase');
    svg.insertBefore(pol, bonds[0]);

    // the ribosome: two subunits with the mRNA threaded between them; tRNAs sit in its P and A sites
    const ribo = motion(add(svg, 'g', { opacity: 0 }), 450);
    add(ribo, 'rect', { x: X(0) - 18, y: 194, width: 5 * 20 + 36, height: 82, rx: 30, fill: '#dcf2ff', stroke: '#65c9ff', 'stroke-width': 2, opacity: 0.8 });
    add(ribo, 'rect', { x: X(0) - 18, y: 280, width: 5 * 20 + 36, height: 32, rx: 16, fill: '#dcf2ff', stroke: '#65c9ff', 'stroke-width': 2, opacity: 0.8 });
    add(ribo, 'text', { x: X(1), y: 306, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#0b5fa5' }, 'P site');
    add(ribo, 'text', { x: X(4), y: 306, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#0b5fa5' }, 'A site');
    add(ribo, 'text', { x: X(2.5), y: 327, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#0b5fa5' }, 'ribosome');

    // the mRNA: made in the nucleus, then moved out into the cytoplasm. Alternate codons are shaded to show the frame.
    const mg = motion(add(svg, 'g'), 900);
    const bands = [], mLetters = [];
    for (let j = 0; j < n / 3; j++) bands.push(add(mg, 'rect', { x: X(3 * j) - 10, y: Y.rna - 18, width: 60, height: 24, rx: 4, fill: j % 2 ? '#eef4fa' : '#dcf2ff', opacity: 0 }));
    for (let i = 0; i < n; i++) mLetters.push(motion(add(mg, 'text', { x: X(i), y: Y.rna, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: COLOUR[mrna[i]], class: 'mono', opacity: 0 }, mrna[i]), 200));
    // the 3′ label waits until the RNA is finished: while it is being made, its 3′ end is inside the polymerase
    const mLabel = add(mg, 'g', { opacity: 0 }), m3 = add(mg, 'g', { opacity: 0 });
    label(mLabel, 10, Y.rna, 'mRNA'); label(mLabel, X(0) - 18, Y.rna, '5′', 'middle', { 'font-weight': 700 }); more(m3, Y.rna); label(m3, X(n - 1) + 42, Y.rna, '3′', 'middle', { 'font-weight': 700 });
    const trnas = add(svg, 'g'), chain = add(svg, 'g');
    const chainLabel = label(svg, 10, Y.chain + 4, 'growing protein', 'start', { opacity: 0 });
    const bondLine = add(chain, 'polyline', { fill: 'none', stroke: '#13223b', 'stroke-width': 3, 'stroke-linejoin': 'round' });

    // the codon table, as a dictionary from codon to amino acid
    const table = h('table', { class: 'codon-table' });
    const Bs = 'UCAG', cells = {};
    table.append(h('caption', null, 'Rows: the first base. Columns: the second base. In each cell, the four possible third bases.'),
      h('tr', null, h('td'), ...[...Bs].map((b) => h('th', { scope: 'col' }, b))));
    for (const a of Bs) {
      const tr = h('tr', null, h('th', { scope: 'row' }, a));
      for (const b of Bs) {
        const td = h('td');
        for (const c of Bs) {
          const cod = a + b + c, aa = LP.CODE[cod.replace(/U/g, 'T')];
          const line = h('div', { class: aa === '*' ? 'stop' : cod === 'AUG' ? 'start' : '' }, cod + ' ', h('b', null, LP.AA3[aa]));
          cells[cod] = line; td.append(line);
        }
        tr.append(td);
      }
      table.append(tr);
    }

    const tBtn = h('button', { class: 'btn', type: 'button' }, 'Transcribe');
    const lBtn = h('button', { class: 'btn', type: 'button', disabled: true }, 'Translate');
    const rBtn = h('button', { class: 'btn ghost', type: 'button' }, 'Start again');
    const say = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' }, 'The gene is double-stranded DNA, in the nucleus. Only the template strand is read.');
    const key = h('p', { class: 'small muted', style: 'margin:.3rem 0 0;display:flex;flex-wrap:wrap;gap:0 .8rem' }, 'Amino acids:',
      ...[['nonpolar', 'nonpolar'], ['polar', 'polar'], ['acidic', 'acidic (negative)'], ['basic', 'basic (positive)']].map(([k, t]) => h('span', { style: 'white-space:nowrap' }, h('span', { style: `color:${AACOL[k]};font-size:1.1em` }, '● '), t)));
    // on a phone the picture keeps a readable size and scrolls sideways, like the DNA builder
    svg.style.cssText = 'display:block;min-width:620px;width:100%';
    el.append(h('div', { class: 'stage' }, h('div', { style: 'overflow-x:auto' }, svg), key), h('div', { class: 'controls' }, tBtn, lBtn, rBtn), say,
      h('details', { class: 'codon-box', open: true }, h('summary', null, 'The genetic code: a dictionary from codon to amino acid'), table,
        h('p', { class: 'small muted' }, 'Three of the 64 codons are stop signals (red). AUG (blue) codes for methionine and is also the start signal.')));

    let timer = null, busy = false, beads = [], tr = [], raf = 0;
    const wait = (ms) => new Promise((r) => { timer = setTimeout(r, LP.reducedMotion() ? 0 : ms); });
    const nowCell = (cod) => { for (const k in cells) cells[k].classList.toggle('now', k === cod); };
    const ANTI = { A: 'U', U: 'A', C: 'G', G: 'C' };
    function setBubble(i) {   // the polymerase at template base i: DNA open from i − 5 to i + 2; RNA paired from i − 5 to i
      for (let k = 0; k < n; k++) {
        const open = i != null && k >= i - 5 && k <= i + 2, hyb = i != null && k >= i - 5 && k <= i;
        codL[k].style.transform = open ? `translateY(${-Y.bub}px)` : ''; temL[k].style.transform = open ? `translateY(${Y.bubT}px)` : '';
        bonds[k].style.opacity = open ? 0 : 1; pairT[k].setAttribute('opacity', hyb ? 1 : 0);
        mLetters[k].style.transform = hyb ? `translateY(${Y.hyb - Y.rna}px)` : '';
      }
    }
    function reset() {
      clearTimeout(timer); busy = false;
      setBubble(null);
      cancelAnimationFrame(raf); pol.style.opacity = 0; ribo.style.opacity = 0; trnas.innerHTML = ''; [...chain.querySelectorAll('g')].forEach((g) => g.remove()); bondLine.setAttribute('points', ''); beads = []; tr = [];
      mg.style.transition = 'none'; mg.style.transform = ''; void mg.getBoundingClientRect(); motion(mg, 900);
      mLetters.forEach((t) => { t.setAttribute('opacity', 0); }); bands.forEach((b) => b.setAttribute('opacity', 0));
      mLabel.setAttribute('opacity', 0); m3.setAttribute('opacity', 0); chainLabel.setAttribute('opacity', 0); nowCell('');
      tBtn.disabled = false; lBtn.disabled = true;
      say.textContent = 'The gene is double-stranded DNA, in the nucleus. Only the template strand is read.';
    }
    async function transcribe() {
      if (busy) return; reset(); busy = true; tBtn.disabled = true;
      pol.style.opacity = 1; mLabel.setAttribute('opacity', 1);
      for (let i = 0; i < n && busy; i++) {
        pol.style.transform = `translate(${X(i) - X(0)}px, 0px)`;
        setBubble(i);
        mLetters[i].setAttribute('opacity', 1);
        say.textContent = `Template base ${template[i]} pairs with a free RNA nucleotide carrying ${mrna[i]}${template[i] === 'A' ? ' (RNA has uracil, U, where DNA has thymine)' : ''}. The RNA grows from its 5′ end to its 3′ end.`;
        await wait(220);
      }
      if (!busy) return;
      setBubble(null); pol.style.opacity = 0; m3.setAttribute('opacity', 1);
      say.textContent = 'The DNA zips up again behind the polymerase. The mRNA is a copy of the coding strand, with U in place of T. In a real cell it is first spliced (the introns are cut out); then it leaves the nucleus through a nuclear pore.';
      await wait(900);
      if (!busy) return;
      mg.style.transform = `translateY(${Y.cyto - Y.rna}px)`;
      await wait(950);
      busy = false; lBtn.disabled = false;
      api.emit('express:transcribed', 1);
    }
    function makeTRNA(c) {   // a tRNA standing on codon c, its anticodon paired with the codon
      const cod = mrna.slice(3 * c, 3 * c + 3), anti = [...cod].map((b) => ANTI[b]).join(''), g = motion(add(trnas, 'g'), 450);
      add(g, 'line', { x1: X(3 * c + 1), x2: X(3 * c + 1), y1: Y.aa + 12, y2: 236, stroke: '#6b46c1', 'stroke-width': 3 });
      add(g, 'rect', { x: X(3 * c) - 12, y: 236, width: 64, height: 30, rx: 9, fill: '#fff', stroke: '#6b46c1', 'stroke-width': 2 });
      [...anti].forEach((b, k) => add(g, 'text', { x: X(3 * c + k), y: 261, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: COLOUR[b], class: 'mono' }, b));
      g.style.opacity = 0; g.style.transform = 'translate(40px, -36px)'; void g.getBoundingClientRect();
      g.style.opacity = 1; g.style.transform = 'translate(0px, 0px)';
      return { g, anti, cod };
    }
    // amino acids are moved by a small tween of their own, so the peptide bonds can follow them
    function tween(ms, fn) {
      return new Promise((done) => {
        if (LP.reducedMotion()) { fn(1); done(); return; }
        const t0 = performance.now();
        const step = (now) => { const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2; fn(e); if (t < 1 && busy) raf = requestAnimationFrame(step); else done(); };
        raf = requestAnimationFrame(step);
      });
    }
    const setPos = (b, x, y) => { b.pos = [x, y]; place(b, x, y); };
    const drawBonds = () => bondLine.setAttribute('points', beads.map((b) => b.pos.join(',')).join(' '));
    function makeBead(aa) {
      const g = add(chain, 'g');
      add(g, 'circle', { cx: 0, cy: 0, r: 13, fill: AACOL[LP.AACLASS[aa]] || '#9aa8bb', stroke: '#fff', 'stroke-width': 1.5 });
      add(g, 'text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#fff' }, LP.AA3[aa]);
      return g;
    }
    async function arrive(b, x) { await tween(450, (e) => { setPos(b, x + 40 * (1 - e), Y.aa - 36 * (1 - e)); b.style.opacity = e; }); }
    // where the chain lies when its newest amino acid is held by the tRNA on codon c: that one on the tRNA, the rest
    // trailing back along the row above, as if leaving the ribosome
    const target = (c, k, m) => (k === m - 1 ? [X(3 * c + 1), Y.aa] : [X(3 * c + 1) - 22 - 34 * (m - 2 - k), Y.chain]);
    async function settle(c) {
      const from = beads.map((b) => b.pos.slice()), to = beads.map((b, k) => target(c, k, beads.length));
      await tween(500, (e) => { beads.forEach((b, k) => setPos(b, from[k][0] + (to[k][0] - from[k][0]) * e, from[k][1] + (to[k][1] - from[k][1]) * e)); drawBonds(); });
    }
    const setRibo = (p) => { ribo.style.transform = `translate(${X(3 * p) - X(0)}px, 0px)`; };
    async function translate() {
      if (busy) return; busy = true; lBtn.disabled = true; tBtn.disabled = true;
      trnas.innerHTML = ''; [...chain.querySelectorAll('g')].forEach((g) => g.remove()); beads = []; tr = []; bondLine.setAttribute('points', '');
      bands.forEach((b) => b.setAttribute('opacity', 1));
      ribo.style.transition = 'none'; setRibo(0); void ribo.getBoundingClientRect(); motion(ribo, 450); ribo.style.opacity = 1;
      // initiation: the start codon in the P site, with the first tRNA carrying methionine
      const aa0 = LP.CODE[mrna.slice(0, 3).replace(/U/g, 'T')];
      nowCell(mrna.slice(0, 3)); chainLabel.setAttribute('opacity', 1);
      tr[0] = makeTRNA(0); const first = makeBead(aa0); beads.push(first);
      say.textContent = `The ribosome assembles on the start codon, AUG, in its P site. The first tRNA, with the anticodon ${tr[0].anti}, brings methionine (Met). Every new protein starts with methionine.`;
      await arrive(first, X(1));
      await wait(1100);
      for (let j = 1; j < n / 3 && busy; j++) {
        const cod = mrna.slice(3 * j, 3 * j + 3), aa = LP.CODE[cod.replace(/U/g, 'T')];
        nowCell(cod);
        tr[j] = makeTRNA(j); const bead = makeBead(aa);
        say.textContent = `Codon ${j + 1}: ${cod}. A tRNA with the anticodon ${tr[j].anti} pairs with it in the A site, bringing ${LP.AANAME[aa]} (${LP.AA3[aa]}).`;
        await arrive(bead, X(3 * j + 1));
        await wait(500);
        if (!busy) return;
        // peptide bond: the chain moves across from the tRNA in the P site onto the new amino acid
        beads.push(bead);
        const last = j === n / 3 - 1;
        say.textContent = last ? `A peptide bond joins the chain to ${LP.AA3[aa]}. The tRNA in the P site is now empty.`
          : `A peptide bond joins the chain to ${LP.AA3[aa]}. The ribosome moves on one codon, and the empty tRNA leaves to collect another ${LP.AANAME[LP.CODE[mrna.slice(3 * j - 3, 3 * j).replace(/U/g, 'T')]]}.`;
        await settle(j);
        if (!busy) return;
        if (last) { await wait(600); break; }   // stop here, with the ribosome still in the picture
        await wait(250);
        setRibo(j);
        const old = tr[j - 1].g; old.style.opacity = 0; old.style.transform = 'translate(-40px, -36px)'; setTimeout(() => old.remove(), 500);
        await wait(650);
      }
      if (!busy) return;
      busy = false; tBtn.disabled = false; nowCell('');
      say.textContent = 'Ten amino acids so far: Met-Val-His-Leu-Thr-Pro-Glu-Glu-Lys-Ser. The ribosome carries on for 147 codons until it reaches the stop codon UAA, then the chain is released and folds. (The first methionine is later trimmed off, so in the finished protein the glutamic acid of codon 7 is the sixth amino acid.)';
      api.emit('express:translated', 1);
    }
    tBtn.addEventListener('click', transcribe);
    lBtn.addEventListener('click', translate);
    rBtn.addEventListener('click', reset);
    reset();
    return {};
  });
})();
