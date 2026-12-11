/* Lab "membrane": a model of the surface of an airway cell. Chloride ions are pumped into the cell by active
   transport, then leave through CFTR channels (facilitated diffusion); water follows them by osmosis, keeping the
   airway surface wet so the cilia can beat. Oxygen crosses the lipid bilayer anywhere (simple diffusion). */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const MODES = {
    normal: { label: 'Working CFTR', present: 6, open: 0.6, text: 'Six channels in the membrane, opening and closing all the time. Chloride leaves the cell, water follows by osmosis, and the cilia beat in a deep layer of liquid.' },
    f508: { label: 'F508del: misfolded', present: 1, open: 0.5, text: 'Missing one amino acid, most CFTR protein misfolds and is destroyed before it reaches the membrane. Only one channel in six makes it. Little chloride leaves, the liquid layer thins, and the mucus sticks to the cilia.' },
    gating: { label: 'G551D: stuck shut', present: 6, open: 0.03, text: 'The channels reach the membrane but hardly ever open. This is called a gating variant, and the effect is much the same as having no channels.' },
    meds: { label: 'F508del with modulators', present: 5, open: 0.6, text: 'Correctors help more F508del protein fold and reach the membrane; a potentiator helps the channels open. Chloride flows again and the liquid layer recovers.' }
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
    const W = 640, H = 340, MT = 168, MB = 190, MUCUS = 30, CILIUM = 44;   // membrane top and bottom; mucus and cilia in px
    let fit = null, parts = [], chans = [], running = !LP.reducedMotion(), raf = 0, t = 0, out = 0, flux = [], depth = 30, beating = true;
    function size() { const w = canvas.parentElement.clientWidth || 600; fit = LP.fitCanvas(canvas, Math.round(H * w / W)); }
    function setMode(v) { mode = v; say.textContent = MODES[v].text; chans = []; for (let i = 0; i < 6; i++) chans.push({ x: 70 + i * 100, present: i < MODES[v].present ? true : false, open: false }); if (MODES[v].present === 1) chans.forEach((c, i) => { c.present = i === 2; }); if (MODES[v].present === 5) chans.forEach((c, i) => { c.present = i !== 4; }); api.emit('membrane:' + v, 1); t = 0; }
    function start() {
      parts = [];
      for (let i = 0; i < 55; i++) parts.push({ k: 'cl', x: 20 + Math.random() * 600, y: MB + 10 + Math.random() * 130, vx: 0, vy: 0 });
      // a healthy airway to start from: a watery layer as deep as the cilia, holding the chloride that keeps it so
      for (let i = 0; i < 16; i++) parts.push({ k: 'cl', x: 20 + Math.random() * 600, y: MT - 6 - Math.random() * 34, vx: 0, vy: 0 });
      for (let i = 0; i < 26; i++) parts.push({ k: 'o2', x: 20 + Math.random() * 600, y: 10 + Math.random() * 140, vx: 0, vy: 0 });
      for (let i = 0; i < 4; i++) parts.push({ k: 'o2', x: 20 + Math.random() * 600, y: MB + 10 + Math.random() * 130, vx: 0, vy: 0 });
      out = 0; flux = []; depth = CILIUM; beating = true;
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
        const liquidTop = MT - depth - MUCUS + 4;
        if (p.k === 'cl' && p.y < MT && p.y < liquidTop) { p.y = liquidTop + (liquidTop - p.y); p.vy = Math.abs(p.vy); }
      }
      // active transport: the cell takes in chloride from the blood side, using ATP
      const inside = parts.filter((p) => p.k === 'cl' && p.y > MB).length;
      if (inside < 60 && t % 9 === 0) parts.push({ k: 'cl', x: 20 + Math.random() * 600, y: H - 12, vx: 0, vy: -1 });
      // chloride in the airway liquid is slowly cleared away
      parts = parts.filter((p) => !(p.k === 'cl' && p.y < MT && Math.random() < 0.001));
      out += Math.max(0, crossed); flux.push(Math.max(0, crossed)); if (flux.length > 600) flux.shift();
      const above = parts.filter((p) => p.k === 'cl' && p.y < MT).length;
      // water follows the chloride by osmosis, so the depth of the watery layer follows the chloride in it. At most it
      // is as deep as the cilia are long: then they stand up, beat, and their tips sweep the mucus along.
      depth += (Math.min(CILIUM, 14 + 3.2 * above) - depth) * 0.004;
      if (beating && depth < CILIUM - 18) beating = false; else if (!beating && depth >= CILIUM - 4) beating = true;
      if (t === 600) api.emit('membrane:watched', 1);
    }
    function draw() {
      if (!fit) return;
      const ctx = fit.ctx, k = fit.w / W, dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const wTop = MT - depth, mTop = wTop - MUCUS;
      // air, then mucus resting on the watery layer
      ctx.fillStyle = '#f4f8fb'; ctx.fillRect(0, 0, W, MT);
      ctx.fillStyle = '#cfe8ff'; ctx.fillRect(0, wTop, W, depth);
      ctx.fillStyle = '#ddd89e'; ctx.fillRect(0, mTop, W, MUCUS);
      ctx.fillStyle = 'rgba(107,106,58,.18)'; for (let x = 8; x < W; x += 22) { ctx.beginPath(); ctx.ellipse(x + (x % 3) * 3, mTop + 10 + (x % 5) * 2, 6, 2.5, 0.3, 0, 7); ctx.fill(); }
      // cilia: a fixed length. In a deep enough watery layer they stand up and beat, their tips just reaching the
      // mucus; when the layer is too thin the mucus squashes them flat.
      const beat = beating;
      ctx.strokeStyle = '#6f7f98'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      for (let x = 22; x < W; x += 18) {
        const sway = beat ? Math.sin(t / 6 + x / 28) * 10 : 0;
        const reach = beat ? depth + 3 : Math.max(6, depth - 2), lean = beat ? sway : Math.sqrt(Math.max(0, CILIUM * CILIUM - reach * reach));
        ctx.beginPath(); ctx.moveTo(x, MT); ctx.quadraticCurveTo(x + lean * 0.3, MT - reach * 0.6, x + lean, MT - reach); ctx.stroke();
      }
      // the membrane: a phospholipid bilayer, heads outside and tails pointing in
      ctx.fillStyle = '#fff6e0'; ctx.fillRect(0, MT, W, MB - MT);
      ctx.strokeStyle = '#d6a238'; ctx.lineWidth = 1.2;
      for (let x = 5; x < W; x += 9) {
        ctx.beginPath(); ctx.moveTo(x - 1.5, MT + 6); ctx.lineTo(x - 1.5, MT + 10); ctx.moveTo(x + 1.5, MT + 6); ctx.lineTo(x + 1.5, MT + 10);
        ctx.moveTo(x - 1.5, MB - 6); ctx.lineTo(x - 1.5, MB - 10); ctx.moveTo(x + 1.5, MB - 6); ctx.lineTo(x + 1.5, MB - 10); ctx.stroke();
      }
      ctx.fillStyle = '#e0a21a';
      for (let x = 5; x < W; x += 9) { ctx.beginPath(); ctx.arc(x, MT + 3.5, 3.4, 0, 7); ctx.arc(x, MB - 3.5, 3.4, 0, 7); ctx.fill(); }
      // the cell
      ctx.fillStyle = '#fbfdff'; ctx.fillRect(0, MB, W, H - MB);
      // CFTR channels: one protein each, with a pore down the middle that is open or shut
      for (const c of chans) {
        if (!c.present) { ctx.setLineDash([3, 3]); ctx.strokeStyle = '#9aa8bb'; ctx.lineWidth = 1.5; ctx.strokeRect(c.x - 14, MT - 8, 28, MB - MT + 16); ctx.setLineDash([]); continue; }
        ctx.fillStyle = '#6b46c1'; roundRect(ctx, c.x - 15, MT - 9, 30, MB - MT + 18, 7); ctx.fill();
        ctx.fillStyle = c.open ? '#cfe8ff' : '#4b2e7a'; ctx.fillRect(c.x - (c.open ? 4 : 1.5), MT - 9, c.open ? 8 : 3, MB - MT + 18);
      }
      // particles
      for (const p of parts) { ctx.fillStyle = p.k === 'cl' ? '#17803a' : '#8d99ab'; ctx.beginPath(); ctx.arc(p.x, p.y, p.k === 'cl' ? 4 : 3, 0, 7); ctx.fill(); }
      // labels last, on a pale backing, so the moving dots never hide them
      tag(ctx, 'air', 10, 20, '#44546f');
      tag(ctx, 'mucus', 10, mTop + MUCUS / 2 + 4, '#6b6a3a');
      if (depth > 18) tag(ctx, 'watery layer', 10, wTop + Math.min(depth, 30) / 2 + 4, '#0b5fa5');
      tag(ctx, 'cell membrane', W - 10, MB + 24, '#9a6a00', 'right');
      tag(ctx, 'inside the airway cell', 10, MB + 46, '#44546f');
      const firstChan = chans.find((c) => c.present);
      if (firstChan) tag(ctx, 'CFTR', firstChan.x, MB + 24, '#6b46c1', 'center');
      tag(ctx, '↑ active transport brings chloride in from the blood (uses ATP)', 10, H - 10, '#44546f');
    }
    function roundRect(ctx, x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function tag(ctx, text, x, y, col, align) {
      const fs = Math.max(12, 10 / (fit.w / W));   // at least 10 screen pixels, however small the picture is drawn
      ctx.font = `600 ${fs.toFixed(1)}px system-ui, sans-serif`; ctx.textAlign = align || 'left';
      const w = ctx.measureText(text).width, x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
      ctx.fillStyle = 'rgba(251,253,255,.82)'; roundRect(ctx, x0 - 4, y - fs, w + 8, fs + 4, 4); ctx.fill();
      ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.textAlign = 'left';
    }
    function loop() { if (running) { step(); step(); step(); } draw(); stats.textContent = `Chloride ions that have left through CFTR: ${out}. In the last few seconds: ${flux.slice(-300).reduce((a, b) => a + b, 0)}. Watery layer: ${beating ? 'as deep as the cilia are long, so they beat and sweep the mucus along' : depth > 28 ? 'thinning: the mucus is starting to squash the cilia' : 'thin: the mucus presses the cilia flat and stays stuck'}.`; raf = requestAnimationFrame(loop); }
    play.addEventListener('click', () => { running = !running; play.textContent = running ? 'Pause' : 'Play'; });
    reset.addEventListener('click', () => { start(); setMode(mode); });
    if (!running) play.textContent = 'Play';
    window.addEventListener('resize', size);
    start(); setMode('normal');
    return { onShow() { size(); if (!raf) loop(); } };
  });
})();
