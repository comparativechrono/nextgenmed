/* Lab "gel": agarose gel electrophoresis. DNA is negatively charged, so it moves towards the positive electrode;
   smaller pieces move further through the gel. A ladder of known sizes lets you draw a standard curve
   (log of size against distance) and read off the size of an unknown band.
   cfg = { lanes: [{ label, bands: [sizes in base pairs] }], ladder: [sizes], unknowns: 'text' } */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  LP.Labs.register('gel', function (el, cfg, api) {
    const ladder = cfg.ladder || [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1500];
    const lanes = [{ label: 'Ladder', bands: ladder, ladder: true }].concat(cfg.lanes || [
      { label: 'Mum', bands: [500, 300] }, { label: 'Dad', bands: [500, 300] }, { label: 'Leo', bands: [300] }, { label: 'Baby', bands: [500, 300] }, { label: 'Water', bands: [] }]);
    el.append(h('h3', null, cfg.title || 'Run a gel'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'The PCR products are loaded into wells at the top. Switch on the current and let the DNA run, then stop it before the smallest band runs off the end. Click a band to measure how far it moved.'));
    const canvas = h('canvas', { class: 'plot gel-canvas', role: 'img', 'aria-label': 'Agarose gel' });
    const runB = h('button', { class: 'btn', type: 'button' }, 'Switch on the current');
    const resetB = h('button', { class: 'btn ghost small', type: 'button' }, 'New gel');
    const volt = h('input', { type: 'range', min: 60, max: 150, step: 10, value: 100, 'aria-label': 'Voltage' });
    const voltOut = h('strong', null, '100 V');
    const readout = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' }, 'Click a band to measure it.');
    const curveB = h('button', { class: 'btn ghost', type: 'button', disabled: true }, 'Draw the standard curve');
    const chart = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Standard curve' });
    const chartBox = h('div', { class: 'stage', hidden: true }, chart);
    const estIn = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'distance in mm', style: 'width:9rem', 'aria-label': 'Distance' });
    const estOut = h('span', { class: 'readout' });
    const est = h('div', { class: 'controls', hidden: true }, h('label', null, 'Read a size off the curve: distance ', estIn, ' mm'), estOut);
    el.append(h('div', { class: 'stage dark' }, canvas), h('div', { class: 'controls' }, runB, h('label', null, 'Voltage ', volt, voltOut), resetB), readout, curveB, chartBox, est);

    // distance travelled (mm) when the run is complete: a straight line against log10(size)
    const dist = (bp) => 8 + 52 * (Math.log10(1500) - Math.log10(bp)) + 6;
    let t = 0, running = false, raf = null, measured = [];
    volt.addEventListener('input', () => { voltOut.textContent = volt.value + ' V'; });
    runB.addEventListener('click', () => {
      if (running) { running = false; runB.textContent = 'Switch on the current'; cancelAnimationFrame(raf); return; }
      running = true; runB.textContent = 'Switch off'; let last = 0;
      if (measured.length) { measured = []; curveB.disabled = true; chartBox.hidden = true; est.hidden = true; readout.textContent = 'The bands are moving again, so measure them again when you stop.'; }
      const frame = (now) => {
        if (!running) return;
        if (!last) last = now;
        t = Math.min(1.45, t + ((now - last) / 1000) * (+volt.value / 100) * 0.22); last = now;
        draw();
        if (t >= 0.7 && t < 1.45) api.emit('gel:run', 1);
        if (t >= 1.45) { running = false; runB.textContent = 'Switch on the current'; readout.textContent = 'You ran it too long: the smallest bands have run off the bottom of the gel. Make a new gel.'; }
        else raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    });
    resetB.addEventListener('click', () => { running = false; cancelAnimationFrame(raf); t = 0; measured = []; curveB.disabled = true; chartBox.hidden = true; est.hidden = true; runB.textContent = 'Switch on the current'; readout.textContent = 'Click a band to measure it.'; draw(); });

    let geom = null;
    function draw() {
      const H = 360;
      const { ctx, w } = LP.fitCanvas(canvas, H);
      const lw = Math.min(70, (w - 70) / lanes.length), x0 = 50 + ((w - 60) - lw * lanes.length) / 2, top = 40, mm = (H - top - 20) / 100; // 100 mm of gel
      geom = { lw, x0, top, mm };
      ctx.fillStyle = '#0f1b31'; ctx.fillRect(0, 0, w, H);
      ctx.fillStyle = '#1c2c4b'; ctx.fillRect(x0 - 10, top - 10, lw * lanes.length + 20, 100 * mm + 18);
      // electrodes
      ctx.fillStyle = '#e4ecf7'; ctx.font = '600 12px system-ui'; ctx.textAlign = 'left';
      ctx.fillText('− negative electrode', 10, 18); ctx.fillText('+ positive electrode', 10, H - 4);
      // ruler
      ctx.strokeStyle = '#6b7a92'; ctx.fillStyle = '#9fb2c8'; ctx.font = '10px system-ui'; ctx.textAlign = 'right';
      for (let d = 0; d <= 100; d += 10) { const y = top + d * mm; ctx.beginPath(); ctx.moveTo(x0 - 16, y); ctx.lineTo(x0 - 11, y); ctx.stroke(); ctx.fillText(String(d), x0 - 19, y + 3); }
      lanes.forEach((L, i) => {
        const cx = x0 + i * lw + lw / 2;
        ctx.fillStyle = '#0a1324'; ctx.fillRect(cx - lw * 0.32, top - 6, lw * 0.64, 6);
        ctx.fillStyle = '#e4ecf7'; ctx.font = '600 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(L.label, cx, top - 12);
        for (const bp of L.bands) {
          const d = Math.min(dist(bp) * t, 104);
          if (d > 100) continue;
          const y = top + d * mm;
          const bright = L.ladder ? (bp === 500 || bp === 1000 ? 1 : 0.7) : 0.95;
          ctx.fillStyle = `rgba(120, 220, 255, ${bright})`; ctx.shadowColor = '#65c9ff'; ctx.shadowBlur = 8;
          ctx.fillRect(cx - lw * 0.32, y - 2.5, lw * 0.64, 5); ctx.shadowBlur = 0;
          if (measured.some((m) => m.lane === i && m.bp === bp)) { ctx.strokeStyle = '#ffd24d'; ctx.lineWidth = 2; ctx.strokeRect(cx - lw * 0.36, y - 5, lw * 0.72, 10); }
        }
      });
      if (t === 0) { ctx.fillStyle = '#9fb2c8'; ctx.font = '13px system-ui'; ctx.textAlign = 'center'; ctx.fillText('The samples are in the wells. Switch on the current.', w / 2, top + 50 * mm); }
    }
    canvas.addEventListener('click', (e) => {
      if (!geom || t === 0) return;
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const i = Math.floor((x - geom.x0) / geom.lw); if (i < 0 || i >= lanes.length) return;
      const L = lanes[i]; let best = null;
      for (const bp of L.bands) { const yy = geom.top + Math.min(dist(bp) * t, 104) * geom.mm; if (Math.abs(yy - y) < 10 && (!best || Math.abs(yy - y) < Math.abs(best.y - y))) best = { bp, y: yy }; }
      if (!best) { readout.textContent = 'No band there. Click on a glowing band.'; return; }
      const d = Math.round(dist(best.bp) * t * 10) / 10;
      if (!measured.some((m) => m.lane === i && m.bp === best.bp)) measured.push({ lane: i, bp: best.bp, d });
      readout.textContent = L.ladder ? `Ladder band: ${best.bp} base pairs, ${d} mm from the well.` : `${L.label}: a band ${d} mm from the well. Use the standard curve to work out its size.`;
      const ladderMeasured = measured.filter((m) => m.lane === 0).length;
      curveB.disabled = ladderMeasured < 3;
      if (ladderMeasured < 3 && L.ladder) readout.textContent += ` Measure ${3 - ladderMeasured} more ladder band${3 - ladderMeasured === 1 ? '' : 's'} to draw a standard curve.`;
      api.emit('gel:measure', measured.length);
      draw();
    });
    curveB.addEventListener('click', () => {
      const pts = measured.filter((m) => m.lane === 0).map((m) => [m.d, m.bp]);
      // least-squares line of log10(size) against distance
      const n = pts.length, xs = pts.map((p) => p[0]), ys = pts.map((p) => Math.log10(p[1]));
      const mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
      const m = xs.reduce((a, x, k) => a + (x - mx) * (ys[k] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0), c = my - m * mx;
      const sizeAt = (d) => Math.pow(10, m * d + c);
      const unknown = measured.filter((q) => q.lane !== 0).map((q) => [q.d, sizeAt(q.d), lanes[q.lane].label]);
      const xmax = Math.max(...xs, ...unknown.map((u) => u[0]), 10) * 1.15;
      chartBox.hidden = false; est.hidden = false;
      LP.chart(chart, { width: 600, height: 300, x: { min: 0, max: xmax, label: 'distance from the well (mm)' }, y: { min: 50, max: 3000, log: true, label: 'size (base pairs, log scale)', ticks: [100, 200, 500, 1000, 2000], fmt: (v) => String(v) },
        series: [{ points: [[0, sizeAt(0)], [xmax, sizeAt(xmax)]], colour: '#9fb2c8', dash: '6 5', width: 2 }, { points: pts, colour: '#0b5fa5', dots: true, line: false }, { points: unknown, colour: '#e08a00', dots: true, line: false, labels: true }] });
      estOut.textContent = `The line: log₁₀(size) = ${m.toFixed(4)} × distance + ${c.toFixed(3)}`;
      estIn.oninput = () => { const d = LP.parseNumber(estIn.value); estOut.textContent = Number.isFinite(d) ? `At ${d} mm the curve gives about ${Math.round(sizeAt(d) / 10) * 10} base pairs.` : ''; };
      api.emit('gel:curve', 1);
    });
    draw();
    return { onShow: draw };
  });
})();
