/* Lab "membrane": a model of the surface of an airway cell. Chloride ions are pumped into the cell by active
   transport, then leave through CFTR channels (facilitated diffusion); water follows them by osmosis, keeping the
   airway surface wet so the cilia can beat. Oxygen crosses the lipid bilayer anywhere (simple diffusion). */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const MODES = {
    normal: { label: 'Working CFTR', present: 6, open: 0.6, text: 'Six channels in the membrane, opening and closing all the time. Chloride leaves the cell, water follows by osmosis, and the cilia beat in a deep layer of liquid.' },
    f508: { label: 'F508del: misfolded', present: 1, open: 0.5, text: 'Missing one amino acid, most CFTR protein misfolds and is destroyed before it reaches the membrane. Only one channel in six makes it. Little chloride leaves, the liquid layer thins, and the mucus sticks to the cilia.' },
    gating: { label: 'G551D: stuck shut', present: 6, open: 0.03, text: 'The channels reach the membrane but hardly ever open: a gating variant. The result is much the same as having no channels.' },
    meds: { label: 'F508del with modulators', present: 5, open: 0.5, text: 'Correctors help more F508del protein fold and reach the membrane; a potentiator helps the channels open. Chloride flows again and the liquid layer recovers.' }
  };

  LP.Labs.register('membrane', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'The surface of an airway cell'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'A model of the membrane between an airway cell (below) and the air passage (above). Green dots are chloride ions; grey dots are oxygen molecules. Choose a version of CFTR and watch what happens to the liquid on top of the cell.'));
    let mode = 'normal';
    const bar = LP.segmented(Object.entries(MODES).map(([k, m]) => [k, m.label]), mode, (v) => { setMode(v); }, 'Version of CFTR');
    const canvas = h('canvas', { class: 'plot', role: 'img', 'aria-label': 'Animated model of chloride ions crossing a cell membrane through CFTR channels' });
    const play = h('button', { class: 'btn ghost small', type: 'button' }, 'Pause');
    const reset = h('button', { class: 'btn ghost small', type: 'button' }, 'Start again');
    const stats = h('div', { class: 'readout', role: 'status' });
    const say = h('div', { class: 'msg' });
    el.append(bar, h('div', { class: 'stage' }, canvas), h('div', { class: 'controls' }, play, reset), stats, say,
      h('details', { class: 'small', style: 'margin-top:.6rem' }, h('summary', null, 'What this model leaves out'),
        h('p', null, 'Every model is an abstraction: it keeps the details that matter for the question and leaves out the rest. Here, sodium ions (which follow chloride), water molecules (shown only as the depth of the liquid), the electrical charge across the membrane, other channels, and the true numbers and speeds of everything are all left out.')));
    const W = 640, H = 340, MT = 168, MB = 186;   // membrane top and bottom
    let fit = null, parts = [], chans = [], running = !LP.reducedMotion(), raf = 0, t = 0, out = 0, flux = [], depth = 30;
    function size() { const w = canvas.parentElement.clientWidth || 600; fit = LP.fitCanvas(canvas, Math.round(H * w / W)); }
    function setMode(v) { mode = v; say.textContent = MODES[v].text; chans = []; for (let i = 0; i < 6; i++) chans.push({ x: 70 + i * 100, present: i < MODES[v].present ? true : false, open: false }); if (MODES[v].present === 1) chans.forEach((c, i) => { c.present = i === 2; }); if (MODES[v].present === 5) chans.forEach((c, i) => { c.present = i !== 4; }); api.emit('membrane:' + v, 1); t = 0; }
    function start() {
      parts = [];
      for (let i = 0; i < 55; i++) parts.push({ k: 'cl', x: 20 + Math.random() * 600, y: MB + 10 + Math.random() * 130, vx: 0, vy: 0 });
      for (let i = 0; i < 12; i++) parts.push({ k: 'cl', x: 20 + Math.random() * 600, y: 20 + Math.random() * 130, vx: 0, vy: 0 });
      for (let i = 0; i < 26; i++) parts.push({ k: 'o2', x: 20 + Math.random() * 600, y: 10 + Math.random() * 140, vx: 0, vy: 0 });
      for (let i = 0; i < 4; i++) parts.push({ k: 'o2', x: 20 + Math.random() * 600, y: MB + 10 + Math.random() * 130, vx: 0, vy: 0 });
      out = 0; flux = []; depth = 30;
    }
    function chanAt(x) { return chans.find((c) => c.present && Math.abs(x - c.x) < 12); }
    function step() {
      t++;
      for (const c of chans) if (c.present && Math.random() < 0.02) c.open = Math.random() < MODES[mode].open;
      let crossed = 0;
      for (const p of parts) {
        p.vx = (p.vx + (Math.random() - 0.5) * 0.9) * 0.9; p.vy = (p.vy + (Math.random() - 0.5) * 0.9) * 0.9;
        const nx = Math.max(6, Math.min(W - 6, p.x + p.vx * 2.6)), ny = p.y + p.vy * 2.6;
        const MID = (MT + MB) / 2, up = p.y > MID && ny <= MID, down = p.y < MID && ny >= MID;
        if (up || down) {
          const c = chanAt(nx);
          const ok = p.k === 'o2' ? Math.random() < 0.5 : !!(c && c.open);
          if (!ok) { p.x = nx; p.vy = -p.vy; continue; }
          if (p.k === 'cl' && up) crossed++;
          if (p.k === 'cl' && down) crossed--;
        }
        p.x = nx; p.y = Math.max(6, Math.min(H - 6, ny));
        if (p.x <= 6 || p.x >= W - 6) p.vx = -p.vx;
        if (p.y <= 6 || p.y >= H - 6) p.vy = -p.vy;
      }
      // active transport: the cell takes in chloride from the blood side, using ATP
      const inside = parts.filter((p) => p.k === 'cl' && p.y > MB).length;
      if (inside < 60 && t % 9 === 0) parts.push({ k: 'cl', x: 20 + Math.random() * 600, y: H - 12, vx: 0, vy: -1 });
      // chloride in the airway liquid is slowly cleared away
      parts = parts.filter((p) => !(p.k === 'cl' && p.y < MT && Math.random() < 0.0005));
      out += Math.max(0, crossed); flux.push(Math.max(0, crossed)); if (flux.length > 600) flux.shift();
      const above = parts.filter((p) => p.k === 'cl' && p.y < MT).length;
      depth += ((16 + 2.4 * Math.min(above, 38)) - depth) * 0.04;
      if (t === 600) api.emit('membrane:watched', 1);
    }
    function draw() {
      if (!fit) return;
      const ctx = fit.ctx, k = fit.w / W, dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // airway: mucus on top of the watery layer
      ctx.fillStyle = '#f4f8fb'; ctx.fillRect(0, 0, W, MT);
      const top = MT - depth;
      ctx.fillStyle = '#cfe8ff'; ctx.fillRect(0, top, W, depth);
      ctx.fillStyle = '#d8d49a'; ctx.fillRect(0, Math.max(0, top - 34), W, 34);
      ctx.fillStyle = '#6b6a3a'; ctx.font = '600 12px system-ui, sans-serif'; ctx.fillText('mucus', 10, Math.max(14, top - 14));
      ctx.fillStyle = '#0b5fa5'; ctx.fillText('watery layer', 10, Math.min(MT - 6, top + 15));
      // cilia: they beat only when the watery layer is deep enough
      ctx.strokeStyle = '#7a8ba3'; ctx.lineWidth = 2;
      const beat = depth > 44;
      for (let x = 30; x < W; x += 24) {
        const sway = beat ? Math.sin(t / 6 + x / 30) * 7 : 10;
        ctx.beginPath(); ctx.moveTo(x, MT); ctx.quadraticCurveTo(x + sway * 0.4, MT - 14, x + sway, beat ? MT - 28 : MT - 10); ctx.stroke();
      }
      // the membrane: a phospholipid bilayer
      ctx.fillStyle = '#fff3d6'; ctx.fillRect(0, MT, W, MB - MT);
      ctx.fillStyle = '#d99a00';
      for (let x = 4; x < W; x += 8) { ctx.beginPath(); ctx.arc(x, MT + 2.5, 2.5, 0, 7); ctx.arc(x, MB - 2.5, 2.5, 0, 7); ctx.fill(); }
      // the cell
      ctx.fillStyle = '#fbfdff'; ctx.fillRect(0, MB, W, H - MB);
      ctx.fillStyle = '#44546f'; ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillText('inside the airway cell', 10, MB + 18);
      ctx.fillText('↑ active transport brings chloride in from the blood (uses ATP)', 10, H - 8);
      // CFTR channels
      for (const c of chans) {
        if (!c.present) { ctx.setLineDash([3, 3]); ctx.strokeStyle = '#9aa8bb'; ctx.strokeRect(c.x - 14, MT - 6, 28, MB - MT + 12); ctx.setLineDash([]); continue; }
        ctx.fillStyle = '#6b46c1'; const g = c.open ? 5 : 0;
        ctx.fillRect(c.x - 14 - g, MT - 8, 10, MB - MT + 16); ctx.fillRect(c.x + 4 + g, MT - 8, 10, MB - MT + 16);
      }
      // particles
      for (const p of parts) { ctx.fillStyle = p.k === 'cl' ? '#17803a' : '#8d99ab'; ctx.beginPath(); ctx.arc(p.x, p.y, p.k === 'cl' ? 4 : 3, 0, 7); ctx.fill(); }
    }
    function loop() { if (running) { step(); step(); step(); } draw(); stats.textContent = `Chloride ions that have left through CFTR: ${out}. In the last few seconds: ${flux.slice(-300).reduce((a, b) => a + b, 0)}. Watery layer: ${depth > 70 ? 'deep, cilia beating' : depth > 44 ? 'medium, cilia beating' : 'thin, cilia flattened and mucus stuck'}.`; raf = requestAnimationFrame(loop); }
    play.addEventListener('click', () => { running = !running; play.textContent = running ? 'Pause' : 'Play'; });
    reset.addEventListener('click', () => { start(); setMode(mode); });
    if (!running) play.textContent = 'Play';
    window.addEventListener('resize', size);
    start(); setMode('normal');
    return { onShow() { size(); if (!raf) loop(); } };
  });
})();
