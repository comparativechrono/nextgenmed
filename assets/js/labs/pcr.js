/* Lab "pcr": a thermal cycler. Each cycle has three temperatures; the number of copies doubles (if the reaction is
   perfect) every cycle. Plot the copies on a normal or a logarithmic scale, and see how real-time PCR measures
   how much DNA a sample started with. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const STEPS = [
    { name: 'Denature', t: 95, s: 'At 95 °C the hydrogen bonds between the strands break and the two strands separate.' },
    { name: 'Anneal', t: 58, s: 'At about 58 °C the short primers bind (anneal) to their complementary sequences on each single strand.' },
    { name: 'Extend', t: 72, s: 'At 72 °C Taq DNA polymerase adds nucleotides to the end of each primer, copying the strand.' }
  ];

  LP.Labs.register('pcr', function (el, cfg, api) {
    const view = h('div');
    const seg = LP.segmented([['cycler', 'The thermal cycler'], ['qpcr', 'Real-time PCR']], 'cycler', (v) => show(v), 'Part');
    el.append(seg, view);
    const a = cycler(api, cfg), b = qpcr(api);
    function show(v) { view.innerHTML = ''; view.append(v === 'cycler' ? a.el : b.el); (v === 'cycler' ? a : b).draw(); }
    show('cycler');
    return { onShow: () => { a.draw(); b.draw(); } };
  });

  function cycler(api, cfg) {
    const el = h('div');
    el.append(h('h3', { style: 'margin-top:1rem' }, 'Run a PCR'),
      h('p', { class: 'lab-intro' }, 'Start with a few copies of a gene. Each cycle heats and cools the tube three times. Run one cycle slowly to see what happens, then run lots.'));
    let cycles = 0, step = -1, copies0 = cfg.start || 1, eff = 1, anim = null, logScale = false;
    const history = [[0, copies0]];
    const tube = h('canvas', { class: 'plot', role: 'img', 'aria-label': 'Molecules in the tube' });
    const temp = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Temperature of the tube' });
    const chart = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Copies against cycle number' });
    const status = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    const one = h('button', { class: 'btn', type: 'button' }, 'Run 1 cycle, slowly');
    const five = h('button', { class: 'btn ghost', type: 'button' }, 'Run 5 cycles');
    const thirty = h('button', { class: 'btn ghost', type: 'button' }, 'Run to 30 cycles');
    const reset = h('button', { class: 'btn ghost small', type: 'button' }, 'New tube');
    const effIn = h('input', { type: 'range', min: 50, max: 100, step: 5, value: 100, 'aria-label': 'Efficiency' });
    const effOut = h('strong', null, '100%');
    const startSel = h('select', { 'aria-label': 'Starting copies' }, ...[1, 10, 100, 1000].map((n) => h('option', { value: n, selected: n === copies0 }, String(n))));
    const scale = LP.segmented([['lin', 'Normal scale'], ['log', 'Log scale']], 'lin', (v) => { logScale = v === 'log'; drawChart(); if (logScale) api.emit('pcr:log', 1); }, 'Scale');
    el.append(h('div', { class: 'two' }, h('div', null, h('div', { class: 'stage' }, tube), status), h('div', null, h('div', { class: 'stage' }, temp))),
      h('div', { class: 'controls' }, one, five, thirty, reset),
      h('div', { class: 'controls' }, h('label', null, 'Efficiency ', effIn, effOut), h('label', null, 'Starting copies ', startSel), scale),
      h('div', { class: 'stage' }, chart),
      h('p', { class: 'small muted' }, 'Copies after n cycles = starting copies × (1 + efficiency)ⁿ. Real reactions slow down after 25 to 35 cycles as the primers and nucleotides run out.'));
    effIn.addEventListener('input', () => { eff = +effIn.value / 100; effOut.textContent = effIn.value + '%'; });
    startSel.addEventListener('change', () => { copies0 = +startSel.value; newTube(); });
    reset.addEventListener('click', newTube);
    function newTube() { stopAnim(); cycles = 0; step = -1; history.length = 0; history.push([0, copies0]); draw(); }
    function copiesAt(c) { return history[history.length - 1][1]; }
    function addCycle() {
      const prev = history[history.length - 1][1];
      // the reaction runs out of steam near 10^12 copies (primers and nucleotides are used up)
      const room = Math.max(0, 1 - prev / 2e12);
      const next = prev * (1 + eff * room);
      cycles += 1; history.push([cycles, next]);
      api.emit('pcr:cycles', cycles);
    }
    function stopAnim() { if (anim) { clearTimeout(anim); anim = null; } if (raf) { cancelAnimationFrame(raf); raf = null; } [one, five, thirty].forEach((b) => (b.disabled = false)); }
    // One cycle, slowly, on a single molecule: the strands part, a primer lands on each, Taq extends each primer
    // towards its 3′ end, and there are two molecules where there was one.
    let prog = 1, raf = null;
    function animate(ms, done) {
      if (LP.reducedMotion()) { prog = 1; draw(); anim = setTimeout(done, 400); return; }
      const t0 = performance.now();
      const frame = (t) => { prog = Math.min(1, (t - t0) / ms); drawTube(); if (prog < 1) raf = requestAnimationFrame(frame); else anim = setTimeout(done, 900); };
      raf = requestAnimationFrame(frame);
    }
    one.addEventListener('click', () => {
      stopAnim(); [one, five, thirty].forEach((b) => (b.disabled = true));
      step = 0; prog = 0; draw();
      animate(900, () => { step = 1; prog = 0; draw();
        animate(700, () => { step = 2; prog = 0; draw();
          animate(1400, () => { step = 3; prog = 1; draw();
            anim = setTimeout(() => { step = -1; addCycle(); draw(); stopAnim(); }, LP.reducedMotion() ? 600 : 2200); }); }); });
    });
    five.addEventListener('click', () => { stopAnim(); for (let i = 0; i < 5; i++) addCycle(); draw(); });
    thirty.addEventListener('click', () => { stopAnim(); while (cycles < 30) addCycle(); draw(); });

    const copyWord = (n) => LP.sf(n) + (Math.round(n) === 1 ? ' copy' : ' copies');
    function drawTube() {
      const { ctx, w } = LP.fitCanvas(tube, 230);
      ctx.clearRect(0, 0, w, 230);
      if (step >= 0) drawMolecule(ctx, w);
      else drawCopies(ctx, w);
      const st = STEPS[Math.min(step, 2)];
      status.textContent = step < 0 ? `Cycle ${cycles}: ${copyWord(copiesAt())}`
        : step < 3 ? `Cycle ${cycles + 1}, step ${step + 1} of 3: ${st.name.toLowerCase()}. ${st.s}`
        : `End of cycle ${cycles + 1}: two molecules where there was one. Each new strand starts at a primer.`;
    }
    function drawCopies(ctx, w) {
      const n = Math.round(copiesAt());
      const shown = Math.min(n, 32);
      const cols = shown <= 2 ? 1 : shown <= 8 ? 2 : 4, rows = Math.ceil(shown / cols), cellW = (w - 20) / cols, cellH = Math.min(shown <= 2 ? 60 : 26, 200 / Math.max(rows, 1));
      for (let i = 0; i < shown; i++) {
        const x = 10 + (i % cols) * cellW + 6, y = 18 + Math.floor(i / cols) * cellH, len = cellW - 16;
        ctx.lineWidth = shown <= 8 ? 5 : 4; ctx.lineCap = 'round';
        ctx.strokeStyle = '#c8102e'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
        ctx.strokeStyle = '#0b5fa5'; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x + len, y + 6); ctx.stroke();
      }
      if (n > shown) { ctx.fillStyle = '#13223b'; ctx.font = '600 13px system-ui'; ctx.textAlign = 'left'; ctx.fillText('… and ' + LP.sf(n - shown) + ' more', 12, 222); }
    }
    function drawMolecule(ctx, w) {
      const xL = 34, xR = w - 34, len = xR - xL, tL = xL + 0.2 * len, tR = xR - 0.2 * len, pw = 0.13 * len;
      const RED = '#c8102e', BLUE = '#0b5fa5', NEW_RED = '#f0a3ae', NEW_BLUE = '#8fc3ef', GREEN = '#17803a';
      const sep = step === 0 ? 18 + prog * 48 : 66;          // how far each strand sits from the middle
      const yT = 118 - sep, yB = 118 + sep;
      // the target: the stretch between the two primers
      ctx.fillStyle = 'rgba(224,138,0,.10)'; ctx.fillRect(tL, 22, tR - tL, 196);
      ctx.fillStyle = '#9a5300'; ctx.font = '700 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('the target', (tL + tR) / 2, 16);
      const ln = (x1, y, x2, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw || 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); };
      const end = (x, y, t, col, al) => { ctx.fillStyle = col; ctx.font = '800 12px system-ui'; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); ctx.textBaseline = 'alphabetic'; };
      const arrow = (x, y, dir, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + dir * 9, y); ctx.lineTo(x - dir * 2, y - 7); ctx.lineTo(x - dir * 2, y + 7); ctx.closePath(); ctx.fill(); };
      // the two template strands
      ln(xL, yT, xR, RED); end(xL - 8, yT, '5′', RED, 'right'); end(xR + 8, yT, '3′', RED, 'left');
      ln(xL, yB, xR, BLUE); end(xL - 8, yB, '3′', BLUE, 'right'); end(xR + 8, yB, '5′', BLUE, 'left');
      if (step === 0) {
        ctx.strokeStyle = '#44546f'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
        for (const x of [xL + len * 0.35, xL + len * 0.65]) { ctx.beginPath(); ctx.moveTo(x, yT + 8); ctx.lineTo(x, yB - 8); ctx.stroke(); }
        ctx.setLineDash([]);
        ctx.fillStyle = '#44546f'; ctx.font = '12px system-ui'; ctx.textAlign = 'center'; ctx.fillText('hydrogen bonds break', (xL + xR) / 2, 122);
        return;
      }
      // primers: the forward primer pairs with the bottom strand and points right; the reverse primer pairs with
      // the top strand and points left. Each points towards its own 3′ end, the only end polymerase can extend.
      const land = step === 1 ? prog : 1;
      const fy = yB - 12 - (1 - land) * 30, ry = yT + 12 + (1 - land) * 30;
      // extension, made by Taq from each primer's 3′ end
      const g = step === 2 ? prog : 1;
      if (step >= 2) {
        const fx = tL + pw + g * (xR - tL - pw), rx = tR - pw - g * (tR - pw - xL);
        ln(tL + pw, yB - 12, fx, NEW_RED, 5);
        ln(rx, yT + 12, tR - pw, NEW_BLUE, 5);
        if (step === 2 && g < 1) {
          for (const [x, y] of [[fx, yB - 12], [rx, yT + 12]]) {
            ctx.fillStyle = 'rgba(23,128,58,.9)'; ctx.beginPath(); ctx.ellipse(x, y, 17, 11, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = '700 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Taq', x, y + 3.5);
          }
        } else {
          end(xR + 8, yB - 12, '3′', '#c0606f', 'left'); end(xL - 8, yT + 12, '3′', '#4f8fc4', 'right');
        }
      }
      ln(tL, fy, tL + pw, GREEN, 6); if (step < 2) arrow(tL + pw, fy, 1, GREEN);
      ln(tR - pw, ry, tR, GREEN, 6); if (step < 2) arrow(tR - pw, ry, -1, GREEN);
      if (step === 1) {
        ctx.fillStyle = GREEN; ctx.font = '700 11px system-ui'; ctx.textAlign = 'center';
        ctx.fillText('forward primer', tL + pw / 2, fy - 12);
        ctx.fillText('reverse primer', tR - pw / 2, ry + 20);
      }
      if (step === 3) {
        ctx.fillStyle = '#13223b'; ctx.font = '700 12px system-ui'; ctx.textAlign = 'center';
        ctx.fillText('molecule 1', (xL + xR) / 2, yT - 14);
        ctx.fillText('molecule 2', (xL + xR) / 2, yB + 24);
      }
    }
    // the trace up to now, without the change of temperature that has not happened yet
    function upTo(pts, x) {
      const out = pts.filter((p) => p[0] <= x + 0.01);
      while (out.length > 1 && Math.abs(out[out.length - 1][0] - out[out.length - 2][0]) < 0.01) out.pop();
      return out;
    }
    function drawTemp() {
      const pts = [];
      const t0 = Math.max(0, cycles - 3);
      for (let c = t0; c <= cycles + (step >= 0 ? 1 : 0); c++) {
        const base = (c - t0) * 3;
        pts.push([base, 95], [base + 1, 95], [base + 1, 58], [base + 2, 58], [base + 2, 72], [base + 3, 72]);
      }
      const s3 = Math.min(step, 2), nowX = (cycles - t0) * 3 + (step >= 0 ? (step >= 3 ? 3 : s3 + 1) : 0);
      LP.chart(temp, { width: 360, height: 230, margin: { l: 44, b: 34 }, x: { min: 0, max: Math.max(9, nowX + 1), label: 'time (one step per temperature)', ticks: [] }, y: { min: 40, max: 100, label: '°C', ticks: [58, 72, 95] },
        series: [{ points: upTo(pts, nowX), colour: '#c8102e', width: 3 }], vlines: step >= 0 && step < 3 ? [{ x: nowX - 0.5, label: STEPS[s3].name, colour: '#13223b' }] : [] });
    }
    function drawChart() {
      const maxC = Math.max(10, cycles + 2), maxY = Math.max(10, ...history.map((p) => p[1]));
      LP.chart(chart, { width: 640, height: 260, x: { min: 0, max: maxC, label: 'cycle number' },
        y: logScale ? { min: 1, max: Math.pow(10, Math.ceil(Math.log10(maxY * 1.2))), log: true, label: 'copies (log scale)' } : { min: 0, max: maxY * 1.1, label: 'copies' },
        series: [{ points: history, colour: '#0b5fa5', dots: history.length < 40 }] });
    }
    function draw() { drawTube(); drawTemp(); drawChart(); }
    return { el, draw };
  }

  /* Real-time (quantitative) PCR: fluorescence rises as product builds up. The cycle at which it crosses a threshold
     (Ct) is earlier when there was more DNA at the start: each cycle earlier means twice as much. */
  function qpcr(api) {
    const el = h('div');
    el.append(h('h3', { style: 'margin-top:1rem' }, 'Real-time PCR: how much did we start with?'),
      h('p', { class: 'lab-intro' }, 'A dye glows when it binds double-stranded DNA, so the machine measures how much product there is after every cycle. The Ct value is the cycle where the glow crosses the threshold line. Change how much DNA sample B starts with and watch its Ct.'));
    let ratio = 8; // how many times more target sample B has than A
    const svg = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Fluorescence against cycle number' });
    const sl = h('input', { type: 'range', min: -3, max: 6, step: 1, value: 3, 'aria-label': 'Starting amount of sample B' });
    const lab = h('strong');
    const out = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    el.append(h('div', { class: 'stage' }, svg), h('div', { class: 'controls' }, h('label', null, 'Sample B starts with ', lab, ' sample A\'s amount ', sl)), out);
    sl.addEventListener('input', () => { ratio = Math.pow(2, +sl.value); draw(); api.emit('qpcr:changed', 1); });
    const curve = (n0) => { const pts = []; for (let c = 0; c <= 40; c += 0.25) { const x = n0 * Math.pow(2, c); pts.push([c, 100 * x / (x + 1e10) + 1.5]); } return pts; };
    const ct = (n0) => Math.log2((0.085e10 / 0.915) / n0); // where 100x/(x+1e10) + 1.5 = 10, with x = n0 × 2^cycle
    function draw() {
      lab.textContent = ratio >= 1 ? ratio + ' ×' : '1/' + (1 / ratio) + ' of';
      const a = 1000, b = 1000 * ratio;
      LP.chart(svg, { width: 640, height: 280, x: { min: 0, max: 40, label: 'cycle number' }, y: { min: 0, max: 105, label: 'fluorescence' },
        series: [{ points: curve(a), colour: '#0b5fa5', label: 'Sample A' }, { points: curve(b), colour: '#e08a00', label: 'Sample B' }], legend: true,
        hlines: [{ y: 10, label: 'threshold', colour: '#c8102e' }], vlines: [{ x: ct(a), colour: '#0b5fa5', label: 'Ct A' }, { x: ct(b), colour: '#e08a00', label: 'Ct B' }] });
      const ca = ct(a), cb = ct(b);
      out.textContent = `Ct of A = ${ca.toFixed(1)}   Ct of B = ${cb.toFixed(1)}   Difference = ${(ca - cb).toFixed(1)} cycles, so B started with 2^${(ca - cb).toFixed(0)} = ${LP.sf(Math.pow(2, ca - cb), 3)} times as much as A.`;
    }
    return { el, draw };
  }
})();
