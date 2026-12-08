/* Lab "chiral": two molecules of alanine that are mirror images. Turn them any way you like: you cannot make one
   fit exactly on the other. Swap any two groups and they become the same. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  const GROUPS = [['NH₂', '#1f5fd1', 15], ['COOH', '#c8102e', 17], ['CH₃', '#6b7a90', 14], ['H', '#ffffff', 10]];
  const r = 0.943, L = [[0, r, 1 / 3], [r * Math.cos(7 * Math.PI / 6), r * Math.sin(7 * Math.PI / 6), 1 / 3], [r * Math.cos(-Math.PI / 6), r * Math.sin(-Math.PI / 6), 1 / 3], [0, 0, -1]];
  const mul = (A, v) => [0, 1, 2].map((i) => A[i][0] * v[0] + A[i][1] * v[1] + A[i][2] * v[2]);
  const mm = (A, B) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]));
  const rotY = (a) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
  const rotX = (a) => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
  const norm = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function frame(a, b) { const u = norm(a), v = norm(b.map((x, i) => x - dot(b, u) * u[i])); return [u, v, cross(u, v)]; }

  LP.Labs.register('chiral', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'Mirror-image molecules'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'Alanine has a chiral carbon: four different groups around one carbon atom. On the left is L-alanine, the form found in proteins; on the right, its mirror image, D-alanine. Drag either molecule to turn it.'));
    const svg = S('svg', { class: 'plot', viewBox: '0 0 640 300', role: 'img', 'aria-label': 'Two alanine molecules that are mirror images' });
    const align = h('button', { class: 'btn', type: 'button' }, 'Line them up');
    const swap = h('button', { class: 'btn ghost', type: 'button' }, 'Swap CH₃ and H on the right');
    const reset = h('button', { class: 'btn ghost small', type: 'button' }, 'Start again');
    const say = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' }, 'Try to turn the right-hand molecule so that it matches the left-hand one exactly.');
    el.append(h('div', { class: 'stage' }, svg), h('div', { class: 'controls' }, align, swap, reset), say);
    let mols;
    function start() {
      mols = [{ cx: 165, vecs: L.map((v) => v.slice()), R: rotY(-0.35), name: 'L-alanine' }, { cx: 475, vecs: L.map((v) => [-v[0], v[1], v[2]]), R: rotY(0.35), name: 'D-alanine' }];
      draw();
    }
    function draw() {
      svg.innerHTML = '';
      add(svg, 'line', { x1: 320, x2: 320, y1: 20, y2: 270, stroke: '#9aa8bb', 'stroke-dasharray': '6 5' });
      add(svg, 'text', { x: 320, y: 292, 'text-anchor': 'middle', 'font-size': 12, fill: '#44546f' }, 'mirror');
      for (const m of mols) {
        add(svg, 'text', { x: m.cx, y: 292, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#13223b' }, m.name);
        const g = add(svg, 'g', { style: 'cursor:grab' });
        const pts = m.vecs.map((v, i) => { const p = mul(m.R, v); return { i, x: m.cx + p[0] * 95, y: 140 - p[1] * 95, z: p[2] }; });
        const items = pts.map((p) => ({ z: p.z, draw: () => {
          add(g, 'line', { x1: m.cx, y1: 140, x2: p.x, y2: p.y, stroke: '#44546f', 'stroke-width': 6 });
          const [lab, col, rad] = GROUPS[p.i], k = 1 + p.z * 0.18;
          add(g, 'circle', { cx: p.x, cy: p.y, r: (rad + 6) * k, fill: col, stroke: '#13223b', 'stroke-width': 1.5 });
          add(g, 'text', { x: p.x, y: p.y + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: p.i === 3 ? '#13223b' : '#fff' }, lab);
        } }));
        items.push({ z: 0, draw: () => { add(g, 'circle', { cx: m.cx, cy: 140, r: 14, fill: '#13223b' }); add(g, 'text', { x: m.cx, y: 144, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#fff' }, 'C'); } });
        items.sort((a, b) => a.z - b.z).forEach((it) => it.draw());
      }
    }
    let drag = null;
    svg.style.touchAction = 'none';
    svg.addEventListener('pointerdown', (e) => { const rc = svg.getBoundingClientRect(), x = (e.clientX - rc.left) * 640 / rc.width; drag = { m: x < 320 ? mols[0] : mols[1], x: e.clientX, y: e.clientY }; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m.R = mm(mm(rotY(dx * 0.012), rotX(dy * 0.012)), drag.m.R); draw(); api.emit('chiral:rotate', 1); });
    const stop = () => { drag = null; };
    svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
    function add(p, t, a, txt) { const e = S(t, a); if (txt != null) e.textContent = txt; p.append(e); return e; }
    align.addEventListener('click', () => {
      // turn the right molecule so its NH₂ and COOH point the same way as the left molecule's
      const [a, b] = mols, A = frame(mul(a.R, a.vecs[0]), mul(a.R, a.vecs[1])), B = frame(b.vecs[0], b.vecs[1]);
      const R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[0][i] * B[0][j] + A[1][i] * B[1][j] + A[2][i] * B[2][j]));
      b.R = R; draw();
      const ch3 = Math.hypot(...mul(a.R, a.vecs[2]).map((x, i) => x - mul(b.R, b.vecs[2])[i]));
      if (ch3 < 0.05) { say.textContent = 'They match exactly: every group is in the same place. The two molecules are now the same compound.'; api.emit('chiral:same', 1); }
      else { say.textContent = 'With NH₂ and COOH lined up, CH₃ and H are in each other\'s places. However you turn them, mirror images cannot be superimposed: they are enantiomers.'; }
      api.emit('chiral:align', 1);
    });
    swap.addEventListener('click', () => { const v = mols[1].vecs; [v[2], v[3]] = [v[3], v[2]]; mols[1].name = mols[1].name === 'D-alanine' ? 'L-alanine' : 'D-alanine'; draw(); say.textContent = 'Swapping any two groups turns one enantiomer into the other. Now try lining them up again.'; api.emit('chiral:swap', 1); });
    reset.addEventListener('click', () => { start(); say.textContent = 'Try to turn the right-hand molecule so that it matches the left-hand one exactly.'; });
    start();
    return {};
  });
})();
