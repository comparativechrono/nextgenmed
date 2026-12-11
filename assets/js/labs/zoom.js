/* Lab "zoom": from a person down to a single base pair, one power of ten at a time. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  const LEVELS = [
    { name: 'You', size: 1.7, unit: '1.7 m', exp: 0, text: 'Your body is built from about thirty to forty trillion cells. We will zoom into one cell from the inside of your cheek.', draw: body },
    { name: 'A cheek cell', size: 5e-5, unit: 'about 50 µm', exp: -5, text: 'A cheek cell is about 50 micrometres across, a little narrower than a human hair. The dark circle is the nucleus.', draw: cell },
    { name: 'The nucleus', size: 6e-6, unit: 'about 6 µm', exp: -6, text: 'The nucleus holds 46 chromosomes: 23 from each parent. Most of the time they are loose threads, but each one keeps to its own region, packed into a space less than a hundredth of a millimetre wide behind a double membrane with pores in it.', draw: nucleus },
    { name: 'A chromosome', size: 5e-6, unit: 'a few µm', exp: -6, text: 'Before a cell divides, every chromosome is copied, then coils up tightly enough to see under a microscope. The two identical copies, called sister chromatids, stay joined at the centromere, and each is one enormously long molecule of DNA wrapped around proteins. This is chromosome 11, which carries the beta-globin gene near the tip of its short arm.', draw: chromosome },
    { name: 'The double helix', size: 2e-9, unit: '2 nm wide', exp: -9, text: 'Unwound, the DNA is a double helix 2 nanometres wide: two strands twisted around each other, making one full turn every 3.4 nanometres, about 10.5 base pairs. The strands are not opposite each other, so the twist leaves a wide major groove and a narrow minor groove.', draw: helix },
    { name: 'A base pair', size: 3.4e-10, unit: '0.34 nm apart', exp: -10, text: 'The rungs are pairs of bases, 0.34 nanometres apart. A and G are purines, with two rings; C and T are pyrimidines, with one. Every pair has one of each, so every rung is the same width. A pairs with T using two hydrogen bonds; C pairs with G using three. Your genome has about 3.1 billion of these pairs in each set of chromosomes.', draw: basepair }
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
      const focus = L.draw(svg);
      // zoom into the marked box, not into the middle of the picture
      if (focus) svg.style.transformOrigin = (focus[0] / 4).toFixed(1) + '% ' + (focus[1] / 3).toFixed(1) + '%';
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
        ratio && ratio > 1.5 ? h('span', { class: 'muted' }, ', about ' + LP.sf(ratio, 2) + ' times smaller than the level above') : '');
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
  /* ---------- the six pictures ----------
     Each draws into a 400 x 300 box and returns the point the next zoom goes into. */
  function add(svg, tag, a) { const e = S(tag, a); svg.append(e); return e; }
  function txt(svg, x, y, str, a) {
    const t = add(svg, 'text', Object.assign({ x, y, 'font-size': 13, fill: '#13223b' }, a || {}));
    t.textContent = str; return t;
  }
  function lead(svg, x1, y1, x2, y2, col) { add(svg, 'line', { x1, y1, x2, y2, stroke: col || '#44546f', 'stroke-width': 1.5 }); }
  function poly(pts) { return 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z'; }
  let uid = 0;

  /* 0. You, with the inside of the cheek marked: that is where a swab collects cells. */
  function body(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#dcf2ff' });
    add(svg, 'path', { d: 'M92 300 C96 238 128 212 172 204 L228 204 C272 212 304 238 308 300 Z', fill: '#0b5fa5' });
    add(svg, 'path', { d: 'M182 160 L218 160 L222 208 C210 218 190 218 178 208 Z', fill: '#d9a57b' });
    add(svg, 'ellipse', { cx: 155, cy: 116, rx: 8, ry: 13, fill: '#dfa982' });
    add(svg, 'ellipse', { cx: 245, cy: 116, rx: 8, ry: 13, fill: '#dfa982' });
    add(svg, 'ellipse', { cx: 200, cy: 112, rx: 46, ry: 54, fill: '#e8b98f' });
    add(svg, 'path', { d: 'M154 106 C148 60 180 46 204 46 C234 46 254 68 247 106 C242 88 232 76 216 74 C196 82 172 84 158 96 Z', fill: '#4a3022' });
    add(svg, 'circle', { cx: 183, cy: 112, r: 4, fill: '#2b2a29' });
    add(svg, 'circle', { cx: 217, cy: 112, r: 4, fill: '#2b2a29' });
    add(svg, 'path', { d: 'M186 140 Q200 150 214 140', fill: 'none', stroke: '#8a4b3a', 'stroke-width': 3, 'stroke-linecap': 'round' });
    add(svg, 'rect', { x: 214, y: 124, width: 16, height: 16, fill: 'none', stroke: '#c8102e', 'stroke-width': 3, rx: 3 });
    lead(svg, 231, 127, 268, 98, '#c8102e');
    txt(svg, 272, 96, 'cheek cells', { 'font-size': 14, fill: '#c8102e', 'font-weight': 700 });
    txt(svg, 272, 112, 'from the inside', { 'font-size': 11, fill: '#c8102e' });
    txt(svg, 272, 125, 'of the cheek', { 'font-size': 11, fill: '#c8102e' });
    return [222, 132];
  }

  /* 1. One cheek cell: flat and many-sided, like a paving stone, with its neighbours at the edges. */
  function cell(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#f6e9ef' });
    for (const d of ['M0 34 L44 18 L62 70 L34 118 L0 112 Z', 'M356 0 L400 0 L400 84 L370 72 Z', 'M330 300 L360 238 L400 250 L400 300 Z', 'M0 210 L40 222 L70 300 L0 300 Z'])
      add(svg, 'path', { d, fill: '#f9dbe6', stroke: '#d8a3b7', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    add(svg, 'path', { d: 'M80 128 L120 54 L226 36 L318 72 L350 150 L318 234 L214 266 L120 246 L74 196 Z', fill: '#fbe4ec', stroke: '#c07a95', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    for (const [x, y, rot] of [[130, 118, 30], [282, 212, 10], [290, 110, -20], [152, 212, -30], [234, 82, 15]]) {
      add(svg, 'ellipse', { cx: x, cy: y, rx: 15, ry: 7, fill: '#e7a1b9', transform: `rotate(${rot} ${x} ${y})` });
      add(svg, 'path', { d: `M${x - 9} ${y} q3 -5 6 0 q3 5 6 0 q3 -5 6 0`, fill: 'none', stroke: '#c07a95', 'stroke-width': 1.3, transform: `rotate(${rot} ${x} ${y})` });
    }
    add(svg, 'circle', { cx: 208, cy: 152, r: 38, fill: '#7b4a8f' });
    add(svg, 'circle', { cx: 219, cy: 146, r: 10, fill: '#5d3570' });
    add(svg, 'circle', { cx: 208, cy: 152, r: 45, fill: 'none', stroke: '#c8102e', 'stroke-width': 3, 'stroke-dasharray': '6 5' });
    lead(svg, 240, 120, 286, 34, '#c8102e');
    txt(svg, 290, 32, 'nucleus', { 'font-size': 14, fill: '#c8102e', 'font-weight': 700 });
    lead(svg, 97, 222, 60, 270);
    txt(svg, 12, 286, 'cell membrane', { 'font-size': 12, fill: '#44546f' });
    lead(svg, 236, 87, 262, 22);
    txt(svg, 196, 18, 'mitochondrion', { 'font-size': 12, fill: '#44546f' });
    return [208, 152];
  }

  /* 2. The nucleus: a double membrane with pores, a nucleolus, and each chromosome keeping to its own region.
        Everything inside is clipped to the nucleus, so no thread can stray outside it. */
  function nucleus(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#efe6f4' });
    const cx = 200, cy = 150, R = 128, id = 'nuc' + (++uid);
    const defs = add(svg, 'defs', {}), cp = S('clipPath', { id });
    cp.append(S('circle', { cx, cy, r: R - 7 })); defs.append(cp);
    add(svg, 'circle', { cx, cy, r: R, fill: '#e4d3ee' });
    const cols = ['#c8102e', '#0b5fa5', '#17803a', '#e08a00', '#6b46c1', '#0f7d7d', '#b0367a', '#5a6b8a'];
    let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const centres = [];
    for (let k = 0; k < 2000 && centres.length < 23; k++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (R - 26);
      const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
      if (Math.hypot(x - 236, y - 172) > 40 && centres.every(([px, py]) => Math.hypot(px - x, py - y) > 38)) centres.push([x, y]);
    }
    const g = add(svg, 'g', { 'clip-path': `url(#${id})` });
    centres.forEach(([tx, ty], k) => {
      const col = cols[k % cols.length];
      g.append(S('circle', { cx: tx, cy: ty, r: 22, fill: col, opacity: 0.1 }));
      let x = tx, y = ty, d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
      for (let j = 0; j < 16; j++) {
        const nx = tx + (rnd() - 0.5) * 36, ny = ty + (rnd() - 0.5) * 36;
        d += ` Q${((x + nx) / 2 + (rnd() - 0.5) * 16).toFixed(1)} ${((y + ny) / 2 + (rnd() - 0.5) * 16).toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`;
        x = nx; y = ny;
      }
      g.append(S('path', { d, fill: 'none', stroke: col, 'stroke-width': 1.7, opacity: 0.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    });
    g.append(S('ellipse', { cx: 236, cy: 172, rx: 25, ry: 19, fill: '#8d5fa6', opacity: 0.9 }));
    add(svg, 'circle', { cx, cy, r: R, fill: 'none', stroke: '#7b4a8f', 'stroke-width': 3 });
    add(svg, 'circle', { cx, cy, r: R - 7, fill: 'none', stroke: '#7b4a8f', 'stroke-width': 2 });
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * Math.PI * 2 + 0.12;
      add(svg, 'circle', { cx: cx + (R - 3.5) * Math.cos(a), cy: cy + (R - 3.5) * Math.sin(a), r: 4.2, fill: '#efe6f4', stroke: '#7b4a8f', 'stroke-width': 1.5 });
    }
    // the chromosome we are about to zoom into: the territory nearest the upper left
    let pick = centres[0];
    for (const c of centres) if (Math.hypot(c[0] - 150, c[1] - 112) < Math.hypot(pick[0] - 150, pick[1] - 112)) pick = c;
    add(svg, 'circle', { cx: pick[0], cy: pick[1], r: 26, fill: 'none', stroke: '#c8102e', 'stroke-width': 3, 'stroke-dasharray': '6 5' });
    const pa = Math.atan2(pick[1] - cy, pick[0] - cx);
    lead(svg, pick[0] - 26, pick[1], 66, 40, '#c8102e');
    txt(svg, 8, 30, 'chromosome 11', { 'font-size': 13, fill: '#c8102e', 'font-weight': 700 });
    void pa;
    const pore = [cx + R * Math.cos(0.12 + Math.PI * 1.8), cy + R * Math.sin(0.12 + Math.PI * 1.8)];
    lead(svg, pore[0] + 4, pore[1] - 2, 330, 32);
    txt(svg, 312, 26, 'nuclear pore', { 'font-size': 12, fill: '#44546f' });
    lead(svg, 258, 182, 334, 236);
    txt(svg, 318, 252, 'nucleolus', { 'font-size': 12, fill: '#44546f' });
    lead(svg, cx - R * 0.71, cy + R * 0.71, 54, 262);
    txt(svg, 8, 280, 'double membrane', { 'font-size': 12, fill: '#44546f' });
    return pick;
  }

  /* 3. Chromosome 11, copied and condensed: two sister chromatids joined at the centromere, the short arm (p)
        above it and the long arm (q) below. The bands are the same on both chromatids, because they are copies. */
  const BANDS = [
    [0.000, 0.025, 0], [0.025, 0.050, 2], [0.050, 0.075, 0], [0.075, 0.095, 1], [0.095, 0.115, 0],
    [0.115, 0.175, 2], [0.175, 0.215, 0], [0.215, 0.265, 2], [0.265, 0.315, 0], [0.315, 0.355, 1], [0.355, 0.400, 0],
    [0.400, 0.440, 0], [0.440, 0.490, 1], [0.490, 0.530, 0], [0.530, 0.600, 2], [0.600, 0.630, 0],
    [0.630, 0.700, 2], [0.700, 0.780, 0], [0.780, 0.860, 2], [0.860, 1.000, 0]
  ];
  function chromosome(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#f4efe6' });
    const top = 18, bot = 284, L = bot - top, cenY = top + L * 0.40, CX = 200, W = 16, CAP = 16;
    const half = (y) => { const span = y < cenY ? cenY - top : bot - cenY; return 10 + 15 * Math.pow(Math.min(1, Math.abs(y - cenY) / span), 0.45); };
    const wid = (y) => { const d = y - cenY; return W - 6 * Math.exp(-d * d / 40); };
    const capk = (y) => {
      if (y < top + CAP) return Math.sqrt(Math.max(0, 1 - Math.pow((top + CAP - y) / CAP, 2)));
      if (y > bot - CAP) return Math.sqrt(Math.max(0, 1 - Math.pow((y - (bot - CAP)) / CAP, 2)));
      return 1;
    };
    const outline = (side) => {
      const a = [], b = [];
      for (let y = top; y <= bot + 0.01; y += 1.5) {
        const c = CX + side * half(y), w = wid(y) * capk(y);
        a.push([c - w, y]); b.push([c + w, y]);
      }
      return poly(a.concat(b.reverse()));
    };
    const id = 'chr' + (++uid), defs = add(svg, 'defs', {}), cp = S('clipPath', { id });
    const dl = outline(-1), dr = outline(1);
    cp.append(S('path', { d: dl }), S('path', { d: dr })); defs.append(cp);
    const g = add(svg, 'g', { 'clip-path': `url(#${id})` });
    const SHADE = ['#d7c8ec', '#9579c2', '#4b2e7a'];
    for (const [f0, f1, sh] of BANDS) g.append(S('rect', { x: 140, y: top + f0 * L, width: 120, height: (f1 - f0) * L + 0.6, fill: SHADE[sh] }));
    add(svg, 'path', { d: dl, fill: 'none', stroke: '#3a2160', 'stroke-width': 2 });
    add(svg, 'path', { d: dr, fill: 'none', stroke: '#3a2160', 'stroke-width': 2 });
    add(svg, 'ellipse', { cx: CX, cy: cenY, rx: 11, ry: 5, fill: '#3a2160' });
    // labels
    const edgeL = (y) => CX - half(y) - wid(y) * capk(y);
    const edgeR = (y) => CX + half(y) + wid(y) * capk(y);
    const yp = top + 0.21 * L, yq = top + 0.70 * L;
    lead(svg, edgeL(yp) - 3, yp, 72, yp); txt(svg, 20, yp - 4, 'p arm', { 'font-weight': 700 }); txt(svg, 20, yp + 12, '(short)', { 'font-size': 11, fill: '#44546f' });
    lead(svg, edgeL(yq) - 3, yq, 72, yq); txt(svg, 20, yq - 4, 'q arm', { 'font-weight': 700 }); txt(svg, 20, yq + 12, '(long)', { 'font-size': 11, fill: '#44546f' });
    lead(svg, edgeR(cenY) + 3, cenY, 262, cenY); txt(svg, 268, cenY + 4, 'centromere', { 'font-weight': 700 });
    const ys = top + 0.84 * L;
    lead(svg, edgeR(ys) + 3, ys, 262, ys); txt(svg, 268, ys - 4, 'sister chromatids:', { 'font-size': 12, fill: '#44546f' }); txt(svg, 268, ys + 11, 'two identical copies', { 'font-size': 12, fill: '#44546f' });
    // the beta-globin gene, near the tip of the short arm at 11p15.4
    const yh = top + 0.0375 * L, x0 = CX + half(yh) - wid(yh) * capk(yh) - 4, x1 = edgeR(yh) + 4;
    add(svg, 'rect', { x: x0, y: yh - 8, width: x1 - x0, height: 16, fill: 'none', stroke: '#c8102e', 'stroke-width': 3, rx: 3 });
    lead(svg, x1, yh, 262, yh + 18, '#c8102e');
    txt(svg, 268, yh + 18, 'beta-globin gene', { 'font-size': 13, fill: '#c8102e', 'font-weight': 700 });
    txt(svg, 268, yh + 33, 'band 11p15.4', { 'font-size': 11, fill: '#c8102e' });
    return [(x0 + x1) / 2, yh];
  }

  /* 4. The double helix from the side. The two backbones sit 140 degrees apart around the axis, not opposite,
        so the twist leaves a wide major groove and a narrow minor groove. To scale: 2 nm across, 3.4 nm a turn.
        Right-handed, like B-DNA: the axis runs across the page, the angle grows to the right, a strand is nearest
        you where cos = 1, and y = cy + R sin(a), so a strand in front falls as it goes right (from upper left to
        lower right), which is how a right-handed helix looks lying on its side. */
  function helix(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#eef4fa' });
    const seq = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC', comp = { A: 'T', T: 'A', C: 'G', G: 'C' };
    const X0 = 46, X1 = 384, cy = 134, R = 56, P = 190, k = 2 * Math.PI / P, PHI = 2.44;
    const a1 = (x) => k * (x - X0), a2 = (x) => k * (x - X0) + PHI;
    const yOf = (a) => cy + R * Math.sin(a), front = (a) => Math.cos(a) >= 0;
    const seg = (af, wantFront) => {
      let d = '', on = false;
      for (let x = X0; x <= X1 + 0.01; x += 1) {
        const a = af(x);
        if (front(a) === wantFront) { d += (on ? ' L' : ' M') + x.toFixed(1) + ' ' + yOf(a).toFixed(1); on = true; } else on = false;
      }
      return d;
    };
    const RED = '#c8102e', BLUE = '#0b5fa5';
    add(svg, 'path', { d: seg(a1, false), fill: 'none', stroke: RED, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.32 });
    add(svg, 'path', { d: seg(a2, false), fill: 'none', stroke: BLUE, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.32 });
    const step = P / 10.5;
    let focus = null, best = 0;
    for (let i = 0, x = X0 + step / 2; x < X1 - 2; i++, x += step) {
      const p = a1(x), q = a2(x), y1 = yOf(p), y2 = yOf(q), mid = (y1 + y2) / 2;
      const back = Math.cos(p) + Math.cos(q) < 0, b = seq[i % seq.length];
      add(svg, 'line', { x1: x, x2: x, y1, y2: mid, stroke: LP.BASE_COLOUR[b], 'stroke-width': 4.5, opacity: back ? 0.4 : 1 });
      add(svg, 'line', { x1: x, x2: x, y1: mid, y2, stroke: LP.BASE_COLOUR[comp[b]], 'stroke-width': 4.5, opacity: back ? 0.4 : 1 });
      if (!back && x > 140 && x < 300 && Math.abs(y1 - y2) > best) { best = Math.abs(y1 - y2); focus = [x, mid, Math.min(y1, y2), Math.max(y1, y2)]; }
    }
    add(svg, 'path', { d: seg(a1, true), fill: 'none', stroke: RED, 'stroke-width': 8, 'stroke-linecap': 'round' });
    add(svg, 'path', { d: seg(a2, true), fill: 'none', stroke: BLUE, 'stroke-width': 8, 'stroke-linecap': 'round' });
    // grooves: centred halfway between the places where each strand passes the front
    const major = X0 + (2 * Math.PI - PHI) / 2 / k, minor = X0 + (2 * Math.PI - PHI / 2) / k;
    lead(svg, major, cy - R - 8, major - 10, 40); txt(svg, major - 48, 34, 'major groove', { 'font-size': 12, 'font-weight': 700 });
    lead(svg, minor, cy - R - 8, minor + 8, 40); txt(svg, minor - 10, 34, 'minor groove', { 'font-size': 12, 'font-weight': 700 });
    // scale bars
    add(svg, 'path', { d: `M24 ${cy - R} h8 M28 ${cy - R} V${cy + R} M24 ${cy + R} h8`, stroke: '#44546f', 'stroke-width': 1.5, fill: 'none' });
    txt(svg, 16, cy, '2 nm', { 'font-size': 12, fill: '#44546f', 'text-anchor': 'middle', transform: `rotate(-90 16 ${cy})` });
    const xs = X0, xe = X0 + P, yb = cy + R + 26;
    add(svg, 'path', { d: `M${xs} ${yb - 5} v10 M${xs} ${yb} H${xe} M${xe} ${yb - 5} v10`, stroke: '#44546f', 'stroke-width': 1.5, fill: 'none' });
    txt(svg, (xs + xe) / 2, yb + 18, 'one full turn: 3.4 nm, about 10.5 base pairs', { 'font-size': 12, fill: '#44546f', 'text-anchor': 'middle' });
    if (focus) add(svg, 'rect', { x: focus[0] - 9, y: focus[2] - 9, width: 18, height: focus[3] - focus[2] + 18, fill: 'none', stroke: '#13223b', 'stroke-width': 2.5, 'stroke-dasharray': '6 5', rx: 4 });
    return focus ? [focus[0], focus[1]] : [200, cy];
  }

  /* 5. Two base pairs drawn with their rings. A and G are purines (two rings), C and T pyrimidines (one ring).
        Each pair has one of each, so both pairs are the same width and the two backbones stay parallel. */
  function basepair(svg) {
    add(svg, 'rect', { x: 0, y: 0, width: 400, height: 300, fill: '#fbfdff' });
    const RED = '#c8102e', BLUE = '#0b5fa5', r = 27, s = r;
    const HEXW = Math.sqrt(3) * r, PENT_A = 0.6882 * s, PENT_R = 0.8507 * s, PURW = HEXW + PENT_A + PENT_R, PYRW = HEXW, GAP = 30;
    const SPAN = PURW + GAP + PYRW, LEFT = 200 - SPAN / 2, RIGHT = 200 + SPAN / 2;
    const hex = (cx, cy) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    const pent = (edgeX, cy, dir) => {
      const pcx = edgeX + dir * PENT_A;
      const angs = dir > 0 ? [144, 216, 288, 0, 72] : [36, 324, 252, 180, 108];
      return angs.map((d) => [pcx + PENT_R * Math.cos(d * Math.PI / 180), cy + PENT_R * Math.sin(d * Math.PI / 180)]);
    };
    // a base: the hexagon always faces the partner; a purine has a five-sided ring on the backbone side
    const base = (letter, purine, x0, cy, facing) => {
      const col = LP.BASE_COLOUR[letter], w = purine ? PURW : PYRW;
      let hx;
      if (facing > 0) { hx = x0 + w - HEXW / 2; if (purine) add(svg, 'path', { d: poly(pent(hx - HEXW / 2, cy, -1)), fill: col, stroke: '#fff', 'stroke-width': 2 }); }
      else { hx = x0 + HEXW / 2; if (purine) add(svg, 'path', { d: poly(pent(hx + HEXW / 2, cy, 1)), fill: col, stroke: '#fff', 'stroke-width': 2 }); }
      add(svg, 'path', { d: poly(hex(hx, cy)), fill: col, stroke: '#fff', 'stroke-width': 2 });
      txt(svg, hx, cy + 9, letter, { 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 800, fill: '#fff', 'font-family': 'Recursive, monospace' });
      txt(svg, x0 + w / 2, cy - r - 9, purine ? 'purine' : 'pyrimidine', { 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' });
    };
    const backbone = (x, cy, col, light, phosUp) => {
      const sx = x, sy = cy;
      add(svg, 'path', { d: poly(Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [sx + 13 * Math.cos(a), sy + 13 * Math.sin(a)]; })), fill: light, stroke: col, 'stroke-width': 2 });
      const py = cy + (phosUp ? -38 : 38);
      add(svg, 'line', { x1: sx, y1: sy + (phosUp ? -13 : 13), x2: sx, y2: py + (phosUp ? 10 : -10), stroke: col, 'stroke-width': 3 });
      add(svg, 'circle', { cx: sx, cy: py, r: 10, fill: col });
      txt(svg, sx, py + 4, 'P', { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#fff' });
      return py;
    };
    const SX_L = LEFT - 22, SX_R = RIGHT + 22;
    const pair = (cy, left, right, n) => {
      const lp = 'AG'.includes(left), rp = 'AG'.includes(right);
      backbone(SX_L, cy, RED, '#f6d0d7', true);
      backbone(SX_R, cy, BLUE, '#cfe0f1', false);
      add(svg, 'line', { x1: SX_L + 13, y1: cy, x2: LEFT, y2: cy, stroke: '#44546f', 'stroke-width': 2 });
      add(svg, 'line', { x1: RIGHT, y1: cy, x2: SX_R - 13, y2: cy, stroke: '#44546f', 'stroke-width': 2 });
      const lw = lp ? PURW : PYRW;
      base(left, lp, LEFT, cy, 1);
      base(right, rp, LEFT + lw + GAP, cy, -1);
      const gx0 = LEFT + lw + 3, gx1 = LEFT + lw + GAP - 3;
      for (let i = 0; i < n; i++) { const yy = cy - (n - 1) * 7 + i * 14; add(svg, 'line', { x1: gx0, x2: gx1, y1: yy, y2: yy, stroke: '#13223b', 'stroke-width': 3, 'stroke-dasharray': '3 3' }); }
      txt(svg, LEFT + lw + GAP / 2, cy + r + 22, `${n} hydrogen bonds`, { 'text-anchor': 'middle', 'font-size': 13, fill: '#13223b', 'font-weight': 700 });
    };
    pair(92, 'A', 'T', 2);
    pair(212, 'C', 'G', 3);
    // the two backbones, running in opposite directions
    add(svg, 'line', { x1: SX_L, y1: 92 + 13, x2: SX_L, y2: 212 - 48, stroke: RED, 'stroke-width': 3 });
    add(svg, 'line', { x1: SX_R, y1: 92 + 48, x2: SX_R, y2: 212 - 13, stroke: BLUE, 'stroke-width': 3 });
    add(svg, 'line', { x1: SX_L, y1: 12, x2: SX_L, y2: 92 - 48, stroke: RED, 'stroke-width': 3 });
    add(svg, 'line', { x1: SX_L, y1: 212 + 13, x2: SX_L, y2: 272, stroke: RED, 'stroke-width': 3 });
    add(svg, 'line', { x1: SX_R, y1: 12, x2: SX_R, y2: 92 - 13, stroke: BLUE, 'stroke-width': 3 });
    add(svg, 'line', { x1: SX_R, y1: 212 + 48, x2: SX_R, y2: 272, stroke: BLUE, 'stroke-width': 3 });
    txt(svg, SX_L - 12, 22, '5′', { 'text-anchor': 'end', 'font-weight': 800, fill: RED });
    txt(svg, SX_L - 12, 272, '3′', { 'text-anchor': 'end', 'font-weight': 800, fill: RED });
    txt(svg, SX_R + 12, 22, '3′', { 'font-weight': 800, fill: BLUE });
    txt(svg, SX_R + 12, 272, '5′', { 'font-weight': 800, fill: BLUE });
    txt(svg, 200, 292, 'Each strand is a sugar–phosphate backbone; the two run in opposite directions.', { 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' });
    return null;
  }
})();
