/* Lab "zoom": from a person down to a single base pair, one power of ten at a time. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  const LEVELS = [
    { name: 'You', size: 1.7, unit: '1.7 m', exp: 0, text: 'Your body is built from about thirty to forty trillion cells. We will zoom into one cell from the inside of your cheek.', draw: body },
    { name: 'A cheek cell', size: 5e-5, unit: 'about 50 µm', exp: -5, text: 'A cheek cell is about 50 micrometres across, a little narrower than a human hair. The dark circle is the nucleus.', draw: cell },
    { name: 'The nucleus', size: 6e-6, unit: 'about 6 µm', exp: -6, text: 'The nucleus holds 46 chromosomes: 23 from each parent. Most of the time they are loose threads, packed into a space less than a hundredth of a millimetre wide.', draw: nucleus },
    { name: 'A chromosome', size: 5e-6, unit: 'a few µm', exp: -6, text: 'When a cell divides, each chromosome coils up tightly enough to see under a microscope. Each one is a single, enormously long molecule of DNA wrapped around proteins.', draw: chromosome },
    { name: 'The double helix', size: 2e-9, unit: '2 nm wide', exp: -9, text: 'Unwound, the DNA is a double helix 2 nanometres wide: two strands twisted around each other, making one full turn about every 10.5 base pairs.', draw: helix },
    { name: 'A base pair', size: 3.4e-10, unit: '0.34 nm apart', exp: -10, text: 'The rungs are pairs of bases, 0.34 nanometres apart. A pairs with T using two hydrogen bonds; C pairs with G using three. Your genome has about 3.1 billion of these pairs in each set of chromosomes.', draw: basepair }
  ];

  LP.Labs.register('zoom', function (el, cfg, api) {
    el.append(h('h3', null, 'Zoom from you to a base pair'),
      h('p', { class: 'lab-intro' }, 'Press "Zoom in" to go down one level. Watch the scale: each step is many times smaller than the last.'));
    const stage = h('div', { class: 'stage zoom-stage' });
    const caption = h('div', { class: 'zoom-cap' });
    const scale = h('div', { class: 'zoom-scale' });
    const dots = h('div', { class: 'zoom-dots', role: 'tablist', 'aria-label': 'Levels' });
    const back = h('button', { class: 'btn ghost', type: 'button' }, 'Zoom out');
    const fwd = h('button', { class: 'btn', type: 'button' }, 'Zoom in');
    el.append(stage, h('div', { class: 'controls' }, back, fwd, dots), scale, caption);
    let level = 0;
    const svgs = LEVELS.map((L, i) => {
      const svg = LP.svg('svg', { viewBox: '0 0 400 300', class: 'zoom-svg', role: 'img', 'aria-label': L.name });
      L.draw(svg);
      stage.append(svg);
      const d = h('button', { type: 'button', role: 'tab', 'aria-label': L.name, title: L.name });
      d.addEventListener('click', () => go(i));
      dots.append(d);
      return svg;
    });
    function go(i) {
      const prev = level; level = Math.max(0, Math.min(LEVELS.length - 1, i));
      svgs.forEach((s, j) => {
        s.classList.remove('in', 'out-big', 'out-small', 'now');
        if (j === level) s.classList.add('now');
        else if (j < level) s.classList.add('out-big');
        else s.classList.add('out-small');
      });
      [...dots.children].forEach((d, j) => d.setAttribute('aria-selected', String(j === level)));
      const L = LEVELS[level];
      const ratio = level > 0 ? LEVELS[level - 1].size / L.size : null;
      scale.innerHTML = '';
      scale.append(h('strong', null, L.name + ': ' + L.unit), ' ', h('span', null, '(about 10' + LP.sup(L.exp) + ' m)'),
        ratio && ratio > 1.5 ? h('span', { class: 'muted' }, ' · about ' + LP.sf(ratio, 2) + ' times smaller than the level above') : '');
      caption.textContent = L.text;
      back.disabled = level === 0; fwd.disabled = level === LEVELS.length - 1;
      if (level !== prev || level === 0) api.emit('zoom:level', level);
    }
    back.addEventListener('click', () => go(level - 1));
    fwd.addEventListener('click', () => go(level + 1));
    go(0);
    return {};
  });

  const S = LP.svg;
  function add(svg, tag, a) { const e = S(tag, a); svg.append(e); return e; }
  function body(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#dcf2ff' });
    add(svg, 'circle', { cx: 200, cy: 78, r: 40, fill: '#e8b98f' });
    add(svg, 'path', { d: 'M160 62 q40 -48 80 0 q-6 -30 -40 -34 q-34 4 -40 34z', fill: '#5a3b2b' });
    add(svg, 'path', { d: 'M118 300 q0 -150 82 -165 q82 15 82 165z', fill: '#0b5fa5' });
    add(svg, 'rect', { x: 210, y: 88, width: 16, height: 16, fill: 'none', stroke: '#c8102e', 'stroke-width': 3, rx: 3 });
    add(svg, 'text', { x: 232, y: 100, 'font-size': 14, fill: '#c8102e', 'font-weight': 700 }).textContent = 'cheek cells';
  }
  function cell(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#f6e9ef' });
    add(svg, 'path', { d: 'M70 150 C60 70 150 30 220 45 C310 60 360 110 335 180 C315 250 230 275 150 255 C90 240 75 200 70 150z', fill: '#fbe4ec', stroke: '#c07a95', 'stroke-width': 3 });
    for (const [x, y, r] of [[120, 120, 9], [270, 210, 8], [290, 105, 7], [140, 215, 8], [235, 85, 6]]) add(svg, 'ellipse', { cx: x, cy: y, rx: r * 2, ry: r, fill: '#e7a1b9', transform: `rotate(${x % 50} ${x} ${y})` });
    add(svg, 'circle', { cx: 205, cy: 150, r: 42, fill: '#7b4a8f' });
    add(svg, 'circle', { cx: 205, cy: 150, r: 46, fill: 'none', stroke: '#c8102e', 'stroke-width': 3, 'stroke-dasharray': '6 5' });
    add(svg, 'text', { x: 255, y: 105, 'font-size': 14, fill: '#c8102e', 'font-weight': 700 }).textContent = 'nucleus';
  }
  function nucleus(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#efe6f4' });
    add(svg, 'circle', { cx: 200, cy: 150, r: 130, fill: '#d9c3e6', stroke: '#7b4a8f', 'stroke-width': 4 });
    const cols = ['#c8102e', '#0b5fa5', '#17803a', '#e08a00', '#6b46c1', '#7b4a8f'];
    let seed = 7; const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let k = 0; k < 18; k++) {
      let x = 200 + (r() - 0.5) * 170, y = 150 + (r() - 0.5) * 170, d = `M${x} ${y}`;
      for (let j = 0; j < 7; j++) { const nx = x + (r() - 0.5) * 70, ny = y + (r() - 0.5) * 70; d += ` Q${(x + nx) / 2 + (r() - 0.5) * 40} ${(y + ny) / 2 + (r() - 0.5) * 40} ${nx} ${ny}`; x = nx; y = ny; }
      add(svg, 'path', { d, fill: 'none', stroke: cols[k % cols.length], 'stroke-width': 2.2, opacity: 0.75 });
    }
    add(svg, 'circle', { cx: 150, cy: 120, r: 26, fill: 'none', stroke: '#c8102e', 'stroke-width': 3, 'stroke-dasharray': '6 5' });
  }
  function chromosome(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#f4efe6' });
    const arm = (x, tilt) => {
      const g = add(svg, 'g', { transform: `rotate(${tilt} ${x} 150)` });
      const r = S('rect', { x: x - 22, y: 28, width: 44, height: 244, rx: 22, fill: '#8a6bb8' }); g.append(r);
      const bands = [[40, 12], [70, 18], [96, 10], [128, 8], [176, 14], [206, 20], [240, 12]];
      for (const [y, hh] of bands) g.append(S('rect', { x: x - 22, y, width: 44, height: hh, fill: '#4b2e7a' }));
      return g;
    };
    arm(176, -12); arm(224, 12);
    add(svg, 'ellipse', { cx: 200, cy: 150, rx: 22, ry: 10, fill: '#4b2e7a' });
    add(svg, 'rect', { x: 150, y: 62, width: 40, height: 30, fill: 'none', stroke: '#c8102e', 'stroke-width': 3, rx: 4 });
    add(svg, 'text', { x: 30, y: 285, 'font-size': 13, fill: '#44546f' }).textContent = 'Two identical copies, joined at the centromere';
  }
  function helix(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#eef4fa' });
    const pairs = 'ATGGTGCATCTGACTCCTGAGG', comp = { A: 'T', T: 'A', C: 'G', G: 'C' };
    for (let i = 0; i <= 40; i++) {
      const x = 20 + i * 9, a = i * 0.6, y1 = 150 + 70 * Math.sin(a), y2 = 150 + 70 * Math.sin(a + Math.PI);
      if (i % 2 === 0) { const b = pairs[(i / 2) % pairs.length]; const mid = (y1 + y2) / 2;
        add(svg, 'line', { x1: x, x2: x, y1, y2: mid, stroke: LP.BASE_COLOUR[b], 'stroke-width': 3.2 });
        add(svg, 'line', { x1: x, x2: x, y1: mid, y2, stroke: LP.BASE_COLOUR[comp[b]], 'stroke-width': 3.2 }); }
    }
    let p1 = '', p2 = '';
    for (let i = 0; i <= 360; i += 3) { const a = (i / 9) * 0.6; p1 += (i ? 'L' : 'M') + (20 + i) + ' ' + (150 + 70 * Math.sin(a)); p2 += (i ? 'L' : 'M') + (20 + i) + ' ' + (150 + 70 * Math.sin(a + Math.PI)); }
    add(svg, 'path', { d: p1, fill: 'none', stroke: '#c8102e', 'stroke-width': 7, 'stroke-linecap': 'round' });
    add(svg, 'path', { d: p2, fill: 'none', stroke: '#0b5fa5', 'stroke-width': 7, 'stroke-linecap': 'round' });
    add(svg, 'rect', { x: 120, y: 70, width: 24, height: 160, fill: 'none', stroke: '#13223b', 'stroke-width': 2.5, 'stroke-dasharray': '6 5', rx: 4 });
  }
  function basepair(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#fbfdff' });
    const pair = (y, a, b, n) => {
      add(svg, 'rect', { x: 40, y: y - 20, width: 26, height: 40, rx: 5, fill: '#c8102e' });
      add(svg, 'rect', { x: 334, y: y - 20, width: 26, height: 40, rx: 5, fill: '#0b5fa5' });
      add(svg, 'rect', { x: 70, y: y - 26, width: 110, height: 52, rx: 12, fill: LP.BASE_COLOUR[a] });
      add(svg, 'rect', { x: 220, y: y - 26, width: 110, height: 52, rx: 12, fill: LP.BASE_COLOUR[b] });
      const ta = add(svg, 'text', { x: 125, y: y + 9, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: '#fff', 'font-family': 'Recursive, monospace' }); ta.textContent = a;
      const tb = add(svg, 'text', { x: 275, y: y + 9, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: '#fff', 'font-family': 'Recursive, monospace' }); tb.textContent = b;
      for (let k = 0; k < n; k++) { const yy = y - (n - 1) * 8 + k * 16; add(svg, 'line', { x1: 184, x2: 216, y1: yy, y2: yy, stroke: '#13223b', 'stroke-width': 3, 'stroke-dasharray': '4 4' }); }
      const t = add(svg, 'text', { x: 200, y: y + 44, 'text-anchor': 'middle', 'font-size': 13, fill: '#44546f' }); t.textContent = n + ' hydrogen bonds';
    };
    pair(90, 'A', 'T', 2); pair(210, 'G', 'C', 3);
    const t1 = add(svg, 'text', { x: 53, y: 290, 'text-anchor': 'middle', 'font-size': 12, fill: '#44546f' }); t1.textContent = 'backbone';
    const t2 = add(svg, 'text', { x: 347, y: 290, 'text-anchor': 'middle', 'font-size': 12, fill: '#44546f' }); t2.textContent = 'backbone';
  }
})();
