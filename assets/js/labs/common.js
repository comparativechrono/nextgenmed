/* Helpers shared by the labs: numbers in standard form, small SVG charts, canvases that stay sharp, DNA helpers. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const SVGNS = 'http://www.w3.org/2000/svg';

  LP.BASE_COLOUR = { A: '#17803a', C: '#1f5fd1', G: '#e08a00', T: '#c8102e', U: '#c8102e' };
  LP.COMP = { A: 'T', T: 'A', C: 'G', G: 'C', N: 'N' };
  LP.revcomp = (s) => s.split('').reverse().map((c) => LP.COMP[c] || 'N').join('');

  /* The standard genetic code (DNA codons). */
  const B = 'TCAG', AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  LP.CODE = {}; let k = 0;
  for (const a of B) for (const b of B) for (const c of B) LP.CODE[a + b + c] = AA[k++];
  LP.AA3 = { A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu', G: 'Gly', H: 'His', I: 'Ile', L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe', P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val', '*': 'Stop' };
  LP.AANAME = { A: 'alanine', R: 'arginine', N: 'asparagine', D: 'aspartic acid', C: 'cysteine', Q: 'glutamine', E: 'glutamic acid', G: 'glycine', H: 'histidine', I: 'isoleucine', L: 'leucine', K: 'lysine', M: 'methionine', F: 'phenylalanine', P: 'proline', S: 'serine', T: 'threonine', W: 'tryptophan', Y: 'tyrosine', V: 'valine', '*': 'stop' };
  /* What kind of side chain each amino acid has (used to colour proteins). */
  LP.AACLASS = { A: 'nonpolar', V: 'nonpolar', L: 'nonpolar', I: 'nonpolar', M: 'nonpolar', F: 'nonpolar', W: 'nonpolar', P: 'nonpolar', G: 'nonpolar',
    S: 'polar', T: 'polar', C: 'polar', Y: 'polar', N: 'polar', Q: 'polar', D: 'acidic', E: 'acidic', K: 'basic', R: 'basic', H: 'basic' };
  LP.translate = (dna) => { let p = ''; for (let i = 0; i + 2 < dna.length; i += 3) p += LP.CODE[dna.slice(i, i + 3)] || 'X'; return p; };

  /* 1234567 -> "1,234,567"; 3.1e9 -> "3.1 × 10⁹" (when big or small). */
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  LP.sup = (n) => String(n).split('').map((c) => SUP[c] || c).join('');
  LP.sf = function (x, sig = 3) {
    if (!Number.isFinite(x)) return '–';
    if (x === 0) return '0';
    const ax = Math.abs(x);
    if (ax >= 1e6 || ax < 1e-3) { const e = Math.floor(Math.log10(ax)); const m = x / Math.pow(10, e); return (+m.toPrecision(sig)) + ' × 10' + LP.sup(e); }
    if (ax >= 1000) return Math.round(x).toLocaleString('en-GB');
    return String(+x.toPrecision(sig));
  };

  /* A canvas the size of its box, sharp on high-density screens. Returns the 2D context (in CSS pixels). */
  LP.fitCanvas = function (canvas, height) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.parentElement.clientWidth || 600;
    const hgt = height || canvas.clientHeight || 300;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(hgt * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = hgt + 'px';
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h: hgt };
  };

  function s(tag, attrs) { const el = document.createElementNS(SVGNS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); return el; }
  LP.svg = s;

  /* A small line/scatter chart in SVG.
     opt = { width, height, x: {min, max, label, log, ticks, fmt}, y: {...}, series: [{ points: [[x,y]...], colour, width, dash, dots, label }], vlines, hlines, title } */
  LP.chart = function (svg, opt) {
    const W = opt.width || 640, H = opt.height || 320, m = Object.assign({ l: 62, r: 16, t: 16, b: 46 }, opt.margin || {});
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'plot'); svg.innerHTML = '';
    const X = axis(opt.x, m.l, W - m.r), Y = axis(opt.y, H - m.b, m.t);
    const g = s('g', { 'font-family': 'Atkinson Hyperlegible Next, system-ui, sans-serif', 'font-size': '12', fill: '#44546f' });
    svg.append(g);
    // grid and ticks
    for (const t of X.ticks) { g.append(s('line', { x1: X(t), x2: X(t), y1: m.t, y2: H - m.b, stroke: '#e2ecf6' })); const tx = s('text', { x: X(t), y: H - m.b + 17, 'text-anchor': 'middle' }); tx.textContent = X.fmt(t); g.append(tx); }
    for (const t of Y.ticks) { g.append(s('line', { x1: m.l, x2: W - m.r, y1: Y(t), y2: Y(t), stroke: '#e2ecf6' })); const ty = s('text', { x: m.l - 8, y: Y(t) + 4, 'text-anchor': 'end' }); ty.textContent = Y.fmt(t); g.append(ty); }
    g.append(s('line', { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, stroke: '#6b7a92' }));
    g.append(s('line', { x1: m.l, x2: m.l, y1: m.t, y2: H - m.b, stroke: '#6b7a92' }));
    if (opt.x.label) { const lx = s('text', { x: (m.l + W - m.r) / 2, y: H - 8, 'text-anchor': 'middle', fill: '#13223b', 'font-weight': '700' }); lx.textContent = opt.x.label; g.append(lx); }
    if (opt.y.label) { const ly = s('text', { x: 14, y: (m.t + H - m.b) / 2, 'text-anchor': 'middle', fill: '#13223b', 'font-weight': '700', transform: `rotate(-90 14 ${(m.t + H - m.b) / 2})` }); ly.textContent = opt.y.label; g.append(ly); }
    // labels of reference lines are drawn last, on a white halo, so no data line runs through the words
    const top = s('g', { 'font-family': 'Atkinson Hyperlegible Next, system-ui, sans-serif', 'font-size': '12', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round', 'paint-order': 'stroke' });
    for (const v of opt.vlines || []) { g.append(s('line', { x1: X(v.x), x2: X(v.x), y1: m.t, y2: H - m.b, stroke: v.colour || '#6b7a92', 'stroke-dasharray': v.dash || '4 4', 'stroke-width': v.width || 1.5 })); if (v.label) { const t = s('text', { x: X(v.x) + 5, y: v.bottom ? H - m.b - 8 : m.t + 12, fill: v.colour || '#44546f' }); t.textContent = v.label; top.append(t); } }
    for (const v of opt.hlines || []) { g.append(s('line', { x1: m.l, x2: W - m.r, y1: Y(v.y), y2: Y(v.y), stroke: v.colour || '#6b7a92', 'stroke-dasharray': v.dash || '4 4', 'stroke-width': v.width || 1.5 })); if (v.label) { const t = s('text', { x: W - m.r - 4, y: Y(v.y) - 6, 'text-anchor': 'end', fill: v.colour || '#44546f' }); t.textContent = v.label; top.append(t); } }
    const clip = 'clip' + Math.random().toString(36).slice(2);
    const defs = s('defs', {}); const cp = s('clipPath', { id: clip }); cp.append(s('rect', { x: m.l, y: m.t - 4, width: W - m.l - m.r, height: H - m.t - m.b + 8 })); defs.append(cp); svg.append(defs);
    for (const se of opt.series || []) {
      const pts = se.points.filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]) && (!opt.y.log || p[1] > 0) && (!opt.x.log || p[0] > 0));
      if (se.line !== false && pts.length > 1) svg.append(s('polyline', { points: pts.map((p) => X(p[0]) + ',' + Y(p[1])).join(' '), fill: 'none', stroke: se.colour || '#0b5fa5', 'stroke-width': se.width || 2.5, 'stroke-dasharray': se.dash || '', 'stroke-linejoin': 'round', 'clip-path': `url(#${clip})` }));
      if (se.dots) for (const p of pts) svg.append(s('circle', { cx: X(p[0]), cy: Y(p[1]), r: se.r || 4, fill: se.fill || se.colour || '#0b5fa5', stroke: '#fff', 'stroke-width': 1.2 }));
      if (se.labels) for (const p of pts) if (p[2]) { const t = s('text', { x: X(p[0]) + 6, y: Y(p[1]) - 6, 'font-size': '11', fill: '#13223b' }); t.textContent = p[2]; svg.append(t); }
    }
    svg.append(top);
    // the key sits on a pale card: in a row at the top left, or (legend: 'right') stacked at the top right
    if (opt.legend) {
      const items = opt.series.filter((se) => se.label), wOf = (se) => 32 + se.label.length * 6.4, stacked = opt.legend === 'right';
      const bw = stacked ? Math.max(...items.map(wOf)) + 6 : items.reduce((a, se) => a + wOf(se), 0) + 2, bh = stacked ? items.length * 18 + 6 : 22;
      const bx = stacked ? W - m.r - bw - 4 : m.l + 4, by = m.t;
      svg.append(s('rect', { x: bx, y: by, width: bw, height: bh, rx: 6, fill: '#fff', 'fill-opacity': 0.92, stroke: '#e2ecf6' }));
      let lx = bx + 8, ly = by + 11;
      for (const se of items) {
        svg.append(s('line', { x1: lx, x2: lx + 18, y1: ly, y2: ly, stroke: se.colour, 'stroke-width': 3, 'stroke-dasharray': se.dash || '' }));
        const t = s('text', { x: lx + 23, y: ly + 4, 'font-size': '12', fill: '#13223b' }); t.textContent = se.label; svg.append(t);
        if (stacked) ly += 18; else lx += wOf(se);
      }
    }
    return { X, Y };
    function axis(a, p0, p1) {
      const log = !!a.log;
      const t = (v) => (log ? Math.log10(v) : v);
      const lo = t(a.min), hi = t(a.max);
      const f = (v) => p0 + ((t(v) - lo) / (hi - lo)) * (p1 - p0);
      let ticks = a.ticks;
      if (!ticks) {
        if (log) { ticks = []; for (let e = Math.ceil(lo); e <= Math.floor(hi); e += Math.max(1, Math.ceil((hi - lo) / 7))) ticks.push(Math.pow(10, e)); }
        else { const span = hi - lo, raw = span / 6, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map((q) => q * mag).find((q) => span / q <= 7);
          ticks = []; for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) ticks.push(+v.toFixed(10)); }
      }
      f.ticks = ticks; f.fmt = a.fmt || ((v) => (log ? '10' + LP.sup(Math.round(Math.log10(v))) : LP.sf(v, 3)));
      f.inv = (px) => { const v = lo + ((px - p0) / (p1 - p0)) * (hi - lo); return log ? Math.pow(10, v) : v; };
      return f;
    }
  };

  /* A row of buttons where one is chosen. */
  LP.segmented = function (options, value, onChange, label) {
    const box = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label || '' });
    const btns = options.map(([v, text]) => {
      const b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === value) }, text);
      b.addEventListener('click', () => { for (const x of btns) x.setAttribute('aria-checked', String(x === b)); onChange(v); });
      box.append(b); return b;
    });
    return box;
  };

  /* Show a sequence with coloured bases. */
  LP.colourSeq = function (seq, opts = {}) {
    const span = h('span', { class: 'seq' });
    for (let i = 0; i < seq.length; i++) { const c = seq[i]; const b = h('b', { class: c }, c); if (opts.mark && opts.mark(i)) b.classList.add('mark'); span.append(b); }
    return span;
  };

  /* Fetch a file from assets/data. */
  LP.data = (name, as) => fetch(LP.root + 'assets/data/' + name).then((r) => { if (!r.ok) throw new Error('Could not load ' + name); return as === 'text' ? r.text() : r.json(); });
})();
