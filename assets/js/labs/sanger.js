/* Lab "sanger": chain-termination sequencing. A few modified nucleotides (dideoxynucleotides, ddNTPs) have no
   3′–OH group, so when one is added the chain stops. Sorting the stopped chains by length reads the sequence.
   Then read a real-style chromatogram, and find the position where a carrier has two different bases. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  LP.Labs.register('sanger', function (el, cfg, api) {
    const seq = cfg.read || 'CTGACTCCTGAGGAGAAGTC'; // the new strand that will be read (HBB, around codon 7)
    const view = h('div');
    const seg = LP.segmented([['gel', 'Four tubes and a gel'], ['chrom', 'Reading a chromatogram']], 'gel', (v) => show(v), 'Part');
    el.append(seg, view);
    const a = gelPart(seq, api), b = chromPart(seq, api, cfg);
    function show(v) { view.innerHTML = ''; view.append(v === 'gel' ? a.el : b.el); (v === 'gel' ? a : b).draw(); }
    show('gel');
    return { onShow: () => { a.draw(); b.draw(); } };
  });

  function gelPart(seq, api) {
    const el = h('div');
    el.append(h('h3', { style: 'margin-top:1rem' }, 'The original method: four tubes'),
      h('p', { class: 'lab-intro' }, 'Each tube copies the same template with DNA polymerase, a primer and the four normal nucleotides, plus a little of one ddNTP. Whenever a ddNTP is added, that chain stops. Run the four tubes side by side on a gel, then read the bands from the bottom (the shortest chain) upwards.'));
    const svg = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Sequencing gel with four lanes' });
    const run = h('button', { class: 'btn', type: 'button' }, 'Run the gel');
    const input = h('input', { type: 'text', placeholder: 'Type the sequence, shortest first', spellcheck: 'false', style: 'flex:1;min-width:14rem;font-family:var(--mono);letter-spacing:.06em', 'aria-label': 'Sequence you read' });
    const check = h('button', { class: 'btn ghost', type: 'button' }, 'Check');
    const msg = h('div', { class: 'msg', hidden: true, role: 'status', 'aria-live': 'polite' });
    el.append(h('div', { class: 'stage' }, svg), h('div', { class: 'controls' }, run), h('div', { class: 'controls' }, input, check), msg);
    let t = 0, raf = null;
    run.addEventListener('click', () => {
      cancelAnimationFrame(raf); t = 0; let last = 0;
      const frame = (now) => { if (!last) last = now; t = Math.min(1, t + (now - last) / 2200); last = now; draw(); if (t < 1) raf = requestAnimationFrame(frame); else api.emit('sanger:gel', 1); };
      raf = requestAnimationFrame(frame);
    });
    check.addEventListener('click', () => {
      const v = input.value.toUpperCase().replace(/[^ACGT]/g, '');
      msg.hidden = false;
      if (v === seq) { msg.className = 'msg ok'; msg.textContent = 'Correct. You have read ' + seq.length + ' bases. Fred Sanger published this method in 1977 and won his second Nobel Prize for it in 1980. In 1982 his team used it to read all 48,502 bases of a virus called lambda.'; api.emit('sanger:read', 1); }
      else if (seq.startsWith(v) && v.length) { msg.className = 'msg'; msg.textContent = 'So far so good: ' + v.length + ' bases right. Keep going up the gel.'; }
      else { const i = [...v].findIndex((c, k) => c !== seq[k]); msg.className = 'msg no'; msg.textContent = 'Base ' + (i + 1) + ' is not right. Remember to read from the bottom of the gel (shortest chain) upwards, one band at a time.'; }
    });
    function draw() {
      const W = 520, H = 470, top = 40, bottom = 440, lanes = 'ACGT';
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = '';
      const S = LP.svg, add = (tag, a, text) => { const e = S(tag, a); if (text != null) e.textContent = text; svg.append(e); return e; };
      add('rect', { x: 60, y: top - 10, width: 400, height: bottom - top + 24, rx: 8, fill: '#0f1b31' });
      lanes.split('').forEach((b, i) => {
        const cx = 110 + i * 100;
        add('text', { x: cx, y: 22, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: LP.BASE_COLOUR[b] }, 'dd' + b + 'TP');
        add('rect', { x: cx - 30, y: top - 6, width: 60, height: 6, fill: '#000' });
      });
      for (let k = 0; k < seq.length; k++) {
        const len = k + 1, b = seq[k], cx = 110 + 'ACGT'.indexOf(b) * 100;
        const y = top + (bottom - top) * (1 - (len - 0.5) / (seq.length + 1)) * t + 6;
        add('rect', { x: cx - 28, y: y - 3, width: 56, height: 6, rx: 2, fill: LP.BASE_COLOUR[b], opacity: t > 0 ? 0.95 : 0 });
      }
      add('text', { x: 40, y: top + 6, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, 'long');
      add('text', { x: 40, y: bottom, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, 'short');
      add('text', { x: 486, y: bottom + 4, 'font-size': 12, fill: '#44546f' }, '+');
      add('text', { x: 486, y: top + 4, 'font-size': 12, fill: '#44546f' }, '−');
      if (t === 0) add('text', { x: 260, y: 240, 'text-anchor': 'middle', 'font-size': 14, fill: '#9fb2c8' }, 'Press "Run the gel"');
    }
    return { el, draw };
  }

  function chromPart(seq, api, cfg) {
    const el = h('div');
    const het = cfg.het != null ? cfg.het : 10; // index in the read of HBB c.20 (the middle base of codon 7, GAG), where a sickle cell carrier has A and T
    el.append(h('h3', { style: 'margin-top:1rem' }, 'A modern Sanger read: the chromatogram'),
      h('p', { class: 'lab-intro' }, 'Today each ddNTP carries a different coloured fluorescent label, all four go in one tube, and the chains are sorted by size in a thin capillary. A laser reads the colour of each chain as it passes, giving a trace of coloured peaks. Compare the two people below. One of them is a carrier: at one position they have two different bases, one from each parent. Click that position.'));
    const svgA = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Chromatogram of sample 1' });
    const svgB = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Chromatogram of sample 2' });
    const msg = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' }, 'Click on the peaks in sample 2 where you see something unusual.');
    el.append(h('p', { class: 'small', style: 'font-weight:700;margin:.6rem 0 .2rem' }, 'Sample 1'), h('div', { class: 'stage' }, svgA), h('p', { class: 'small', style: 'font-weight:700;margin:.6rem 0 .2rem' }, 'Sample 2'), h('div', { class: 'stage' }, svgB), msg);
    let rnd = 11; const r = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
    const heights = [...seq].map(() => 0.65 + 0.35 * r());
    function trace(svg, carrier) {
      const W = 640, H = 150, n = seq.length, dx = (W - 30) / n, base = 125;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = '';
      const S = LP.svg;
      for (const b of 'ACGT') {
        let d = '';
        for (let x = 0; x <= W - 30; x += 2) {
          let y = 0;
          for (let k = 0; k < n; k++) {
            let c = 15 + dx * (k + 0.5), amp = seq[k] === b ? heights[k] * 95 : 0;
            // a carrier's two bases give two smaller peaks in the same place; as in a real trace, they are not quite
            // the same height, and not quite on top of each other, so both colours show
            if (carrier && k === het) { amp = b === 'A' ? 95 * 0.56 : b === 'T' ? 95 * 0.46 : 0; c += b === 'A' ? -dx * 0.07 : dx * 0.07; }
            if (amp) y += amp * Math.exp(-((x + 15 - c) ** 2) / (2 * (dx / 5.2) ** 2));
          }
          d += (x ? 'L' : 'M') + (x + 15) + ' ' + (base - y).toFixed(1);
        }
        svg.append(S('path', { d, fill: 'none', stroke: LP.BASE_COLOUR[b], 'stroke-width': 1.8 }));
      }
      for (let k = 0; k < n; k++) {
        const call = carrier && k === het ? 'W' : seq[k];
        const t = S('text', { x: 15 + dx * (k + 0.5), y: 16, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, 'font-family': 'Recursive, monospace', fill: call === 'W' ? '#13223b' : LP.BASE_COLOUR[call] });
        t.textContent = call; svg.append(t);
        const hit = S('rect', { x: 15 + dx * k, y: 0, width: dx, height: H, fill: 'transparent', style: 'cursor:pointer' });
        hit.addEventListener('click', () => clicked(carrier, k));
        svg.append(hit);
      }
      svg.append(S('line', { x1: 10, x2: W - 10, y1: base, y2: base, stroke: '#c7d3e0' }));
    }
    function clicked(carrier, k) {
      if (!carrier) { msg.className = 'msg'; msg.textContent = 'Sample 1 has a single, clean peak at every position. Look at sample 2.'; return; }
      if (k === het) { msg.className = 'msg ok'; msg.innerHTML = 'Yes: position ' + (k + 1) + ' has two peaks in the same place, each about half the usual height: green (A) and red (T). The software calls it <b>W</b>, the code for "A or T". This person has one allele with A and one with T: in this gene (beta-globin), that T is the sickle cell variant. They are a carrier. Module 5 shows what that one letter does to the protein.'; api.emit('sanger:het', 1); }
      else { msg.className = 'msg no'; msg.textContent = 'Position ' + (k + 1) + ' has one clean peak (' + seq[k] + '), the same as sample 1. Look for a position with two smaller peaks on top of each other.'; }
    }
    function draw() { trace(svgA, false); trace(svgB, true); }
    return { el, draw };
  }
})();
