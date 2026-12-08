/* Lab "crispr": how CRISPR-Cas9 works, step by step, on an illustrative stretch of DNA (not a real gene).
   Cas9 checks for a PAM, unwinds the DNA, lets the guide RNA pair with one strand, cuts both strands, and then
   the cell repairs the break: either untidily (NHEJ), or neatly from a template (HDR). */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  const COL = { A: '#17803a', C: '#1f5fd1', G: '#e08a00', T: '#c8102e', U: '#c8102e', '-': '#9aa8bb' };
  const COMP = { A: 'T', T: 'A', C: 'G', G: 'C' };
  /* An invented sequence, for teaching only: 20 bases of "target" followed by a PAM (NGG). */
  const TARGET = 'TCAGGTACCAGTCATGACTA';
  const PAM = 'TGG';
  const LEFT = 'CCATTAGCAC', RIGHT = 'ATCCGTTAGG';
  const TOP = LEFT + TARGET + PAM + RIGHT;
  const BOT = [...TOP].map((c) => COMP[c]).join('');
  const GUIDE = TARGET.replace(/T/g, 'U');

  const STEPS = [
    { t: 'Cas9 arrives', say: 'Cas9 is an enzyme that cuts DNA. On its own it cuts nothing: it must be told where. The instruction is a short piece of RNA, the guide RNA, which Cas9 carries with it.' },
    { t: 'Find a PAM', say: 'Cas9 slides along the DNA looking for a short signal next to the target: the PAM, which for this Cas9 is any base followed by GG. Without a PAM, Cas9 cannot open the DNA, however well the guide matches. In bacteria, this is what stops Cas9 cutting the bacterium\'s own CRISPR store.' },
    { t: 'Unwind and check', say: 'At the PAM, Cas9 separates the two strands and lets the guide RNA try to pair with one of them. Each matching base pair holds; a mismatch, especially near the PAM, makes Cas9 let go.' },
    { t: 'Cut', say: 'With all 20 bases paired, Cas9 cuts both strands, usually 3 bases from the PAM: a double-strand break.' },
    { t: 'Repair: NHEJ', say: 'Left alone, the cell joins the ends back together by non-homologous end joining. It is quick but untidy: a few bases are often lost or added. In a gene, that usually shifts the reading frame and switches the gene off, which is how scientists find out what a gene does.' },
    { t: 'Repair: HDR', say: 'If a matching piece of DNA is supplied as a template, the cell can instead repair the break by homology-directed repair, copying from the template. This is how a specific change is written in, but it works in far fewer cells and mostly in cells that are dividing.' }
  ];

  LP.Labs.register('crispr', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'How CRISPR-Cas9 works'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'Step through what Cas9 does, on an invented stretch of DNA. Nothing here is a real gene: the point is the mechanism.'));
    const svg = S('svg', { class: 'plot', viewBox: '0 0 640 300', role: 'img', 'aria-label': 'Cas9 and a guide RNA finding and cutting a DNA target' });
    const bar = h('div', { class: 'controls' });
    const say = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    const next = h('button', { class: 'btn', type: 'button' }, 'Next step');
    const back = h('button', { class: 'btn ghost', type: 'button' }, 'Back');
    const mismatch = h('input', { type: 'checkbox' });
    el.append(h('div', { class: 'stage' }, svg), h('div', { class: 'controls' }, back, next, h('label', { class: 'small' }, mismatch, ' put three mismatches in the guide')), bar, say);
    let step = 0;
    const add = (p, t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; p.append(e); return e; };
    const X = (i) => 22 + i * 14;
    function guideSeq() { const g = [...GUIDE]; if (mismatch.checked) { g[3] = 'A'; g[14] = 'C'; g[18] = 'G'; } return g.join(''); }
    function draw() {
      svg.innerHTML = '';
      const cut = step >= 3, open = step >= 2, g = guideSeq();
      const bad = mismatch.checked;
      const pamStart = LEFT.length + TARGET.length;
      // the two DNA strands
      const ty = open ? 96 : 120, by = open ? 184 : 150;
      for (let i = 0; i < TOP.length; i++) {
        const inPam = i >= pamStart && i < pamStart + 3, inT = i >= LEFT.length && i < pamStart;
        const gap = cut && i >= pamStart - 3 ? 12 : 0;
        if (inPam) { add(svg, 'rect', { x: X(i) - 7 + gap, y: ty - 12, width: 14, height: 16, fill: '#ffe18a' }); add(svg, 'rect', { x: X(i) - 7 + gap, y: by - 12, width: 14, height: 16, fill: '#fff6d8' }); }
        add(svg, 'text', { x: X(i) + gap, y: ty, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, class: 'mono', fill: COL[TOP[i]] }, TOP[i]);
        add(svg, 'text', { x: X(i) + gap, y: by, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, class: 'mono', fill: COL[BOT[i]] }, BOT[i]);
        if (!open || !inT) add(svg, 'line', { x1: X(i) + gap, x2: X(i) + gap, y1: ty + 5, y2: by - 12, stroke: '#c7d3e0', 'stroke-width': 2 });
      }
      add(svg, 'text', { x: 2, y: ty, 'font-size': 11, fill: '#44546f' }, '5′'); add(svg, 'text', { x: 2, y: by, 'font-size': 11, fill: '#44546f' }, '3′');
      add(svg, 'text', { x: X(pamStart + 1), y: open ? 74 : 98, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#8a5a00' }, 'PAM');
      // Cas9
      if (step >= 1) {
        add(svg, 'ellipse', { cx: X(pamStart - 8), cy: 140, rx: 135, ry: 76, fill: '#dcf2ff', stroke: '#65c9ff', 'stroke-width': 2, opacity: 0.45 });
        add(svg, 'text', { x: X(pamStart - 8), y: 234, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#0b5fa5' }, 'Cas9');
      }
      // the guide RNA, pairing with the bottom strand inside the bubble
      if (step >= 2) {
        let bonds = 0;
        for (let i = 0; i < 20; i++) {
          const k = LEFT.length + i, ok = g[i] === TOP[k].replace('T', 'U');
          if (ok) bonds++;
          add(svg, 'text', { x: X(k), y: 140, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, class: 'mono', fill: ok ? COL[g[i]] : '#b3261e' }, g[i]);
          add(svg, 'line', { x1: X(k), x2: X(k), y1: 146, y2: 174, stroke: ok ? '#9aa8bb' : '#b3261e', 'stroke-width': ok ? 1.5 : 2.5, 'stroke-dasharray': ok ? '' : '2 2' });
        }
        add(svg, 'text', { x: 2, y: 140, 'font-size': 11, fill: '#6b46c1' }, 'guide');
        add(svg, 'text', { x: X(LEFT.length + 10), y: 214, 'text-anchor': 'middle', 'font-size': 10, fill: '#6b46c1' }, 'the guide pairs with the lower strand and pushes the upper one aside');
        add(svg, 'text', { x: X(pamStart - 8), y: 252, 'text-anchor': 'middle', 'font-size': 12, fill: bad ? '#b3261e' : '#0f5a28' }, `${bonds} of 20 bases pair${bad ? ': Cas9 lets go, and no cut is made here' : ''}`);
      }
      // the cut
      if (cut && !bad) {
        add(svg, 'line', { x1: X(pamStart - 3) - 7, x2: X(pamStart - 3) - 7, y1: 76, y2: 204, stroke: '#c8102e', 'stroke-width': 3, 'stroke-dasharray': '7 5' });
        add(svg, 'text', { x: X(pamStart - 3) - 7, y: 70, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#c8102e' }, 'cut');
      }
      // repair
      if (step >= 4) {
        const nhej = step === 4;
        const before = TOP.slice(0, pamStart - 3), after = TOP.slice(pamStart - 3);
        const repaired = nhej ? before.slice(0, -2) + after : before + 'GAT' + after;
        add(svg, 'text', { x: 22, y: 284, 'font-size': 12, class: 'mono', fill: '#13223b' }, repaired);
        add(svg, 'text', { x: 22, y: 268, 'font-size': 11, 'font-weight': 700, fill: nhej ? '#c8102e' : '#17803a' }, nhej ? 'after NHEJ: 2 bases lost, the reading frame is shifted' : 'after HDR with a template: 3 bases written in exactly where we wanted them');
      }
    }
    function show() {
      bar.innerHTML = '';
      STEPS.forEach((s, i) => bar.append(h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': String(i === step), onclick: () => { step = i; show(); } }, (i + 1) + '. ' + s.t)));
      say.textContent = STEPS[step].say + (mismatch.checked && step >= 2 ? ' With three mismatched bases, the guide does not pair properly and Cas9 moves on: that is why a guide has to match its target closely.' : '');
      back.disabled = step === 0; next.disabled = step === STEPS.length - 1;
      draw();
      api.emit('crispr:step', step + 1);
    }
    next.addEventListener('click', () => { step = Math.min(STEPS.length - 1, step + 1); show(); });
    back.addEventListener('click', () => { step = Math.max(0, step - 1); show(); });
    mismatch.addEventListener('change', () => { if (mismatch.checked) api.emit('crispr:mismatch', 1); show(); });
    show();
    return {};
  });
})();
