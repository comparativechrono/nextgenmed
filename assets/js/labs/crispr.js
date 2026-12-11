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
    svg.style.cssText = 'display:block;min-width:560px;width:100%';   // readable on a phone: scrolls sideways
    el.append(h('div', { class: 'stage' }, h('div', { style: 'overflow-x:auto' }, svg)), h('div', { class: 'controls' }, back, next, h('label', { class: 'small' }, mismatch, ' put three mismatches in the guide')), bar, say);
    let step = 0;
    const add = (p, t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; p.append(e); return e; };
    const X = (i) => 22 + i * 14;
    function guideSeq() { const g = [...GUIDE]; if (mismatch.checked) { g[3] = 'A'; g[14] = 'C'; g[18] = 'G'; } return g.join(''); }
    /* Only the target opens: the guide pairs with the lower strand there and the upper strand bulges away from it,
       making an R-loop. Outside the target the DNA stays an ordinary double helix. */
    function draw() {
      svg.innerHTML = '';
      const g = guideSeq(), bad = mismatch.checked;
      const a = LEFT.length, pamStart = a + TARGET.length, n = TOP.length;
      const open = step >= 2, cut = step >= 3 && !bad;
      const f = (i) => (!open ? 0 : i >= a && i < pamStart ? 1 : i === a - 1 ? 0.45 : 0);
      const ty = (i) => 122 - 50 * f(i), by = (i) => 152 + 26 * f(i);
      const gap = () => 0, cutAt = pamStart - 3;
      const cx = X(pamStart - 9);
      // Cas9, drawn first so the DNA reads through it
      const cas = (cy, ry) => {
        add(svg, 'path', { d: `M${cx - 150} ${cy} C${cx - 150} ${cy - ry} ${cx - 40} ${cy - ry - 8} ${cx + 10} ${cy - ry + 6} C${cx + 60} ${cy - ry - 10} ${cx + 150} ${cy - ry + 4} ${cx + 150} ${cy} C${cx + 150} ${cy + ry} ${cx + 40} ${cy + ry + 6} ${cx} ${cy + ry} C${cx - 60} ${cy + ry + 8} ${cx - 150} ${cy + ry} ${cx - 150} ${cy} Z`,
          fill: '#dcf2ff', stroke: '#65c9ff', 'stroke-width': 2, opacity: 0.55 });
      };
      if (step === 0) cas(46, 34);
      if (step >= 1) cas(138, 84);
      // the DNA
      for (let i = 0; i < n; i++) {
        const x = X(i) + gap(i), inPam = i >= pamStart && i < pamStart + 3;
        if (inPam) { add(svg, 'rect', { x: x - 7, y: ty(i) - 12, width: 14, height: 16, fill: '#ffe18a' }); add(svg, 'rect', { x: x - 7, y: by(i) - 12, width: 14, height: 16, fill: '#fff6d8' }); }
        add(svg, 'text', { x, y: ty(i), 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, class: 'mono', fill: COL[TOP[i]] }, TOP[i]);
        add(svg, 'text', { x, y: by(i), 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, class: 'mono', fill: COL[BOT[i]] }, BOT[i]);
        if (f(i) === 0) add(svg, 'line', { x1: x, x2: x, y1: ty(i) + 4, y2: by(i) - 12, stroke: '#c7d3e0', 'stroke-width': 2 });
      }
      // backbones, so each strand reads as one chain
      const chain = (yf, col, from, to, dna = true) => {   // only the DNA is cut: the guide RNA stays whole
        let d = 'M' + (X(from) - 7) + ' ' + yf(from);
        for (let i = from; i < to; i++) {
          if (dna && cut && i === cutAt && i > from) { d += ' L' + (X(i) - 10) + ' ' + yf(i - 1) + ' M' + (X(i) - 4) + ' ' + yf(i); }
          d += ' L' + X(i) + ' ' + yf(i);
        }
        d += ' L' + (X(to - 1) + 7) + ' ' + yf(to - 1);
        add(svg, 'path', { d, fill: 'none', stroke: col, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0.6 });
      };
      chain((i) => ty(i) - 15, '#c8102e', 0, n);
      chain((i) => by(i) + 5, '#0b5fa5', 0, n);
      add(svg, 'text', { x: 4, y: ty(0), 'font-size': 11, 'font-weight': 700, fill: '#c8102e' }, '5′');
      add(svg, 'text', { x: 4, y: by(0), 'font-size': 11, 'font-weight': 700, fill: '#0b5fa5' }, '3′');
      add(svg, 'text', { x: X(n - 1) + 12, y: ty(n - 1), 'font-size': 11, 'font-weight': 700, fill: '#c8102e' }, '3′');
      add(svg, 'text', { x: X(n - 1) + 12, y: by(n - 1), 'font-size': 11, 'font-weight': 700, fill: '#0b5fa5' }, '5′');
      add(svg, 'text', { x: X(pamStart + 1), y: 100, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#8a5a00' }, 'PAM');
      // the guide RNA: carried by Cas9, then paired with the lower strand
      const gy = step === 0 ? 50 : step === 1 ? 84 : null;
      for (let i = 0; i < 20; i++) {
        const k = a + i, ok = g[i] === TOP[k].replace('T', 'U');
        if (gy !== null) { add(svg, 'text', { x: X(k), y: gy, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, class: 'mono', fill: '#6b46c1', opacity: 0.85 }, g[i]); continue; }
        const y = by(k) - 30;
        add(svg, 'text', { x: X(k) + gap(k), y, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, class: 'mono', fill: ok ? COL[g[i]] : '#b3261e' }, g[i]);
        add(svg, 'line', { x1: X(k) + gap(k), x2: X(k) + gap(k), y1: y + 5, y2: by(k) - 12, stroke: ok ? '#9aa8bb' : '#b3261e', 'stroke-width': ok ? 1.5 : 2.5, 'stroke-dasharray': ok ? '' : '2 2' });
      }
      const gyL = gy !== null ? gy : by(a) - 30;
      // once paired, the guide's ends are labelled just above it, clear of the DNA letters beside it
      const lift = gy === null ? 14 : 0;
      add(svg, 'text', { x: X(a) - (lift ? 4 : 12), y: gyL - lift, 'text-anchor': 'end', 'font-size': 11, 'font-weight': 700, fill: '#6b46c1' }, '5′');
      add(svg, 'text', { x: X(a + 19) + (lift ? 4 : 12), y: gyL - lift, 'font-size': 11, 'font-weight': 700, fill: '#6b46c1' }, '3′');
      if (step <= 1) add(svg, 'text', { x: X(a) - 26, y: gyL, 'text-anchor': 'end', 'font-size': 11, fill: '#6b46c1' }, 'guide RNA');
      if (gy === null) chain((i) => by(i) - 25, '#6b46c1', a, a + 20, false);
      // what each picture is showing
      if (step === 0) add(svg, 'text', { x: cx + 160, y: 50, 'font-size': 13, 'font-weight': 700, fill: '#0b5fa5' }, 'Cas9');
      if (step >= 1) add(svg, 'text', { x: cx, y: 240, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#0b5fa5' }, 'Cas9');
      if (step >= 2) {
        let bonds = 0; for (let i = 0; i < 20; i++) if (g[i] === TOP[a + i].replace('T', 'U')) bonds++;
        if (step === 2) add(svg, 'text', { x: X(a + 10), y: 38, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, 'the upper strand is pushed aside');
        add(svg, 'text', { x: X(a) + 2, y: 126, 'font-size': 11, 'font-weight': 700, fill: '#6b46c1' }, 'guide RNA, paired with the lower strand');
        add(svg, 'text', { x: cx, y: 258, 'text-anchor': 'middle', 'font-size': 12, fill: bad ? '#b3261e' : '#0f5a28' }, `${bonds} of 20 bases pair${bad ? ': Cas9 lets go, and no cut is made here' : ''}`);
      }
      if (cut) {
        const xc = X(cutAt) - 7;
        add(svg, 'line', { x1: xc, x2: xc, y1: 44, y2: 50, stroke: '#c8102e', 'stroke-width': 3 });
        for (const yy of [ty(cutAt) - 15, by(cutAt) + 5]) add(svg, 'path', { d: `M${xc - 6} ${yy - 6} L${xc + 6} ${yy + 6} M${xc + 6} ${yy - 6} L${xc - 6} ${yy + 6}`, stroke: '#c8102e', 'stroke-width': 3 });
        add(svg, 'text', { x: xc, y: 38, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#c8102e' }, 'both strands cut, 3 bases from the PAM');
      }
      if (step >= 4) {
        const nhej = step === 4;
        const before = TOP.slice(0, pamStart - 3), after = TOP.slice(pamStart - 3);
        const repaired = nhej ? before.slice(0, -2) + after : before + 'GAT' + after;
        add(svg, 'text', { x: 22, y: 278, 'font-size': 11, 'font-weight': 700, fill: nhej ? '#c8102e' : '#17803a' }, nhej ? 'after NHEJ: 2 bases lost, the reading frame is shifted' : 'after HDR with a template: 3 bases written in exactly where we wanted them');
        add(svg, 'text', { x: 22, y: 294, 'font-size': 12, class: 'mono', fill: '#13223b' }, repaired);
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
