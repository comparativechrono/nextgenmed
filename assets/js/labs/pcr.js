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
    function stopAnim() { if (anim) { clearTimeout(anim); anim = null; } [one, five, thirty].forEach((b) => (b.disabled = false)); }
    one.addEventListener('click', () => {
      stopAnim(); [one, five, thirty].forEach((b) => (b.disabled = true));
      let k = 0;
      const next = () => { step = k; draw(); k++; if (k <= 3) anim = setTimeout(next, LP.reducedMotion() ? 200 : 1500); else { step = -1; addCycle(); draw(); stopAnim(); } };
      next();
    });
    five.addEventListener('click', () => { stopAnim(); for (let i = 0; i < 5; i++) addCycle(); draw(); });
    thirty.addEventListener('click', () => { stopAnim(); while (cycles < 30) addCycle(); draw(); });

    function drawTube() {
      const { ctx, w } = LP.fitCanvas(tube, 230);
      ctx.clearRect(0, 0, w, 230);
      const n = Math.round(copiesAt());
      const shown = Math.min(n, 32);
      const cols = 4, rows = Math.ceil(shown / cols), cellW = (w - 20) / cols, cellH = Math.min(26, 200 / Math.max(rows, 1));
      for (let i = 0; i < shown; i++) {
        const x = 10 + (i % cols) * cellW + 6, y = 14 + Math.floor(i / cols) * cellH, len = cellW - 16;
        const sep = step === 0 || step === 1 || step === 2 ? 5 : 0;
        ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.strokeStyle = '#0b5fa5'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
        ctx.strokeStyle = '#c8102e'; ctx.beginPath(); ctx.moveTo(x, y + 6 + sep); ctx.lineTo(x + len, y + 6 + sep); ctx.stroke();
        if (step >= 1) { ctx.strokeStyle = '#17803a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + len - 12, y + 3 + sep / 2 + 1); ctx.lineTo(x + len, y + 3 + sep / 2 + 1); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y + 3 + sep / 2 - 1); ctx.lineTo(x + 12, y + 3 + sep / 2 - 1); ctx.stroke(); }
        if (step === 2) { ctx.strokeStyle = 'rgba(23,128,58,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 12, y + 3); ctx.lineTo(x + len * 0.7, y + 3); ctx.stroke(); }
      }
      if (n > shown) { ctx.fillStyle = '#13223b'; ctx.font = '600 13px system-ui'; ctx.fillText('… and ' + LP.sf(n - shown) + ' more', 12, 222); }
      status.textContent = `Cycle ${cycles}${step >= 0 ? ' — ' + STEPS[Math.min(step, 2)].name + ' at ' + STEPS[Math.min(step, 2)].t + ' °C' : ''}: ${LP.sf(copiesAt())} copies` + (step >= 0 ? '\n' + STEPS[Math.min(step, 2)].s : '');
    }
    function drawTemp() {
      const pts = [];
      const t0 = Math.max(0, cycles - 3);
      for (let c = t0; c <= cycles + (step >= 0 ? 1 : 0); c++) {
        const base = (c - t0) * 3;
        pts.push([base, 95], [base + 1, 95], [base + 1, 58], [base + 2, 58], [base + 2, 72], [base + 3, 72]);
      }
      const nowX = (cycles - t0) * 3 + (step >= 0 ? step + 0.5 : 0);
      LP.chart(temp, { width: 360, height: 230, margin: { l: 44, b: 34 }, x: { min: 0, max: Math.max(9, nowX + 1), label: 'time (steps)', ticks: [] }, y: { min: 40, max: 100, label: '°C', ticks: [55, 72, 95] },
        series: [{ points: pts.filter((p) => p[0] <= nowX + 0.01), colour: '#c8102e', width: 3 }], vlines: step >= 0 ? [{ x: nowX, label: STEPS[step].name, colour: '#13223b' }] : [] });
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
