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
    const W = 100 + n * 20, H = 330, X = (i) => 30 + i * 20;
    const svg = S('svg', { class: 'plot', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'DNA, mRNA and a growing protein' });
    const add = (parent, tag, attrs, text) => { const e = S(tag, attrs); if (text != null) e.textContent = text; parent.append(e); return e; };
    const label = (x, y, t, anchor) => add(svg, 'text', { x, y, 'font-size': 12, fill: '#44546f', 'text-anchor': anchor || 'start' }, t);

    // DNA: coding strand above, template strand below, hydrogen bonds between
    label(10, 24, 'DNA, coding strand (5′ to 3′)');
    for (let i = 0; i < n; i++) {
      add(svg, 'line', { x1: X(i), x2: X(i), y1: 51, y2: 63, stroke: '#c7d3e0', 'stroke-width': 2 });
      add(svg, 'text', { x: X(i), y: 45, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: COLOUR[coding[i]], class: 'mono' }, coding[i]);
      add(svg, 'text', { x: X(i), y: 80, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: COLOUR[template[i]], class: 'mono' }, template[i]);
    }
    label(10, 100, 'template strand (3′ to 5′)');
    const pol = add(svg, 'g', { opacity: 0 });
    add(pol, 'rect', { x: -14, y: 26, width: 28, height: 62, rx: 12, fill: '#fbecd9', stroke: '#e08a00', 'stroke-width': 2, opacity: 0.85 });
    add(pol, 'text', { x: 0, y: 116, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#9a5300' }, 'RNA polymerase');

    // mRNA, with alternate codons shaded to show the reading frame
    const mLabel = label(10, 236, 'mRNA (5′ to 3′)');
    const bands = [], mLetters = [];
    for (let j = 0; j < n / 3; j++) bands.push(add(svg, 'rect', { x: X(3 * j) - 10, y: 194, width: 60, height: 24, rx: 4, fill: j % 2 ? '#eef4fa' : '#dcf2ff', opacity: 0 }));
    for (let i = 0; i < n; i++) mLetters.push(add(svg, 'text', { x: X(i), y: 212, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: COLOUR[mrna[i]], class: 'mono', opacity: 0 }, mrna[i]));
    mLabel.setAttribute('opacity', 0);

    // ribosome, tRNA and the growing protein
    const ribo = add(svg, 'g', { opacity: 0 });
    add(ribo, 'rect', { x: -20, y: 124, width: 100, height: 70, rx: 30, fill: '#dcf2ff', stroke: '#65c9ff', 'stroke-width': 2, opacity: 0.7 });
    add(ribo, 'rect', { x: -20, y: 214, width: 100, height: 32, rx: 16, fill: '#dcf2ff', stroke: '#65c9ff', 'stroke-width': 2, opacity: 0.7 });
    add(ribo, 'text', { x: 30, y: 262, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#0b5fa5' }, 'ribosome');
    svg.insertBefore(ribo, bands[0]);
    const trna = add(svg, 'g', { opacity: 0 });
    const chainLabel = label(10, 286, 'protein');
    chainLabel.setAttribute('opacity', 0);
    const chain = add(svg, 'g');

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
    const say = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' }, 'The gene is double-stranded DNA. Only the template strand is read.');
    el.append(h('div', { class: 'stage' }, svg), h('div', { class: 'controls' }, tBtn, lBtn, rBtn), say,
      h('details', { class: 'codon-box', open: true }, h('summary', null, 'The genetic code: a dictionary from codon to amino acid'), table,
        h('p', { class: 'small muted' }, 'Three of the 64 codons are stop signals (red). AUG (blue) codes for methionine and is also the start signal.')));

    let timer = null, busy = false;
    const wait = (ms) => new Promise((r) => { timer = setTimeout(r, LP.reducedMotion() ? 0 : ms); });
    const nowCell = (cod) => { for (const k in cells) cells[k].classList.toggle('now', k === cod); };
    function reset() {
      clearTimeout(timer); busy = false;
      pol.setAttribute('opacity', 0); ribo.setAttribute('opacity', 0); trna.setAttribute('opacity', 0); trna.innerHTML = '';
      mLetters.forEach((t) => t.setAttribute('opacity', 0)); bands.forEach((b) => b.setAttribute('opacity', 0));
      mLabel.setAttribute('opacity', 0); chainLabel.setAttribute('opacity', 0); chain.innerHTML = ''; nowCell('');
      tBtn.disabled = false; lBtn.disabled = true;
      say.textContent = 'The gene is double-stranded DNA. Only the template strand is read.';
    }
    async function transcribe() {
      if (busy) return; reset(); busy = true; tBtn.disabled = true;
      pol.setAttribute('opacity', 1); mLabel.setAttribute('opacity', 1);
      for (let i = 0; i < n && busy; i++) {
        pol.setAttribute('transform', `translate(${X(i)},0)`);
        mLetters[i].setAttribute('opacity', 1);
        say.textContent = `Template base ${template[i]} pairs with a free RNA nucleotide carrying ${mrna[i]}${template[i] === 'A' ? ' (RNA has uracil, U, where DNA has thymine)' : ''}.`;
        await wait(170);
      }
      if (!busy) return;
      pol.setAttribute('opacity', 0); busy = false; lBtn.disabled = false;
      say.textContent = 'The mRNA is a copy of the coding strand, with U in place of T. In a real cell it is then spliced (the introns are cut out) and leaves the nucleus.';
      api.emit('express:transcribed', 1);
    }
    async function translate() {
      if (busy) return; busy = true; lBtn.disabled = true; tBtn.disabled = true;
      bands.forEach((b) => b.setAttribute('opacity', 1)); ribo.setAttribute('opacity', 1); chainLabel.setAttribute('opacity', 1); chain.innerHTML = '';
      for (let j = 0; j < n / 3 && busy; j++) {
        const cod = mrna.slice(3 * j, 3 * j + 3), aa = LP.CODE[cod.replace(/U/g, 'T')];
        ribo.setAttribute('transform', `translate(${X(3 * j)},0)`);
        nowCell(cod);
        // a tRNA arrives: its anticodon pairs with the codon
        trna.innerHTML = '';
        const anti = [...cod].map((b) => ({ A: 'U', U: 'A', C: 'G', G: 'C' })[b]).join('');
        add(trna, 'path', { d: `M${X(3 * j) - 12} 186 h64 v-22 h-22 v-18 h-20 v18 h-22 z`, fill: '#fff', stroke: '#6b46c1', 'stroke-width': 2 });
        [...anti].forEach((b, k) => add(trna, 'text', { x: X(3 * j + k), y: 182, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: COLOUR[b], class: 'mono' }, b));
        add(trna, 'circle', { cx: X(3 * j + 1), cy: 134, r: 15, fill: AACOL[LP.AACLASS[aa]] || '#9aa8bb' });
        add(trna, 'text', { x: X(3 * j + 1), y: 138, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#fff' }, LP.AA3[aa]);
        trna.setAttribute('opacity', 1);
        say.textContent = `Codon ${j + 1}: ${cod}. A tRNA with the anticodon ${anti} pairs with it and brings ${LP.AANAME[aa]} (${LP.AA3[aa]}).${j ? ' A peptide bond joins it to the chain.' : ' AUG is the start codon: every protein starts with methionine.'}`;
        await wait(900);
        if (!busy) return;
        // the amino acid joins the chain
        const cx = 60 + j * 52;
        if (j) add(chain, 'line', { x1: cx - 52 + 17, x2: cx - 17, y1: 306, y2: 306, stroke: '#13223b', 'stroke-width': 3 });
        add(chain, 'circle', { cx, cy: 306, r: 17, fill: AACOL[LP.AACLASS[aa]] || '#9aa8bb' });
        add(chain, 'text', { x: cx, y: 310, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#fff' }, LP.AA3[aa]);
        trna.setAttribute('opacity', 0.25);
        await wait(250);
      }
      if (!busy) return;
      busy = false; trna.setAttribute('opacity', 0); ribo.setAttribute('opacity', 0); tBtn.disabled = false; nowCell('');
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
