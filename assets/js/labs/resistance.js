/* Lab "resistance": natural selection in a dish. A population of bacteria, a few of them resistant by chance.
   Give an antibiotic and watch what happens; stop early and watch what happens then. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  LP.Labs.register('resistance', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'Why antibiotics stop working'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'A population of bacteria. A few already carry a chance mutation that makes them resistant: the mutation was there before any antibiotic arrived. Choose a course of treatment and watch.'));
    const startRes = h('input', { type: 'range', min: 0, max: 30, step: 1, value: 3, 'aria-label': 'Resistant bacteria at the start, in 1000' });
    const rOut = h('b');
    const canvas = h('canvas', { class: 'plot', role: 'img', 'aria-label': 'Animated population of sensitive and resistant bacteria' });
    const chartC = h('canvas', { class: 'plot', role: 'img', 'aria-label': 'Numbers of sensitive and resistant bacteria over time' });
    const full = h('button', { class: 'btn', type: 'button' }, 'Give the full course');
    const short = h('button', { class: 'btn ghost', type: 'button' }, 'Stop the antibiotic early');
    const none = h('button', { class: 'btn ghost', type: 'button' }, 'Give no antibiotic');
    const say = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' }, 'Choose a treatment.');
    const stats = h('div', { class: 'readout' });
    el.append(h('div', { class: 'controls' }, h('label', null, 'Resistant at the start ', startRes, rOut)),
      h('div', { class: 'stage' }, canvas), h('div', { class: 'controls' }, full, short, none), stats, say,
      h('div', { class: 'stage', style: 'margin-top:.6rem' }, chartC));
    const CAP = 900;
    let cells = [], hist = [], t = 0, drug = 0, plan = null, raf = 0, fit = null, fitC = null;
    function size() { const w = canvas.parentElement.clientWidth || 600; fit = LP.fitCanvas(canvas, Math.round(w * 0.42)); fitC = LP.fitCanvas(chartC, 150); }
    function reset() {
      const res = +startRes.value; rOut.textContent = ` ${res} in 1,000`;
      cells = []; hist = []; t = 0; drug = 0;
      for (let i = 0; i < 400; i++) cells.push({ x: Math.random(), y: Math.random(), r: Math.random() < res / 1000 });
      draw();
    }
    function step() {
      t++;
      if (plan) drug = plan(t);
      const next = [];
      for (const c of cells) {
        if (drug && !c.r && Math.random() < 0.22) continue;             // killed by the antibiotic
        if (drug && c.r && Math.random() < 0.004) continue;             // resistant cells are not immortal
        if (!drug && c.r && Math.random() < 0.012) continue;            // resistance has a small cost
        next.push(c);
        if (cells.length < CAP && Math.random() < (drug ? 0.1 : 0.14)) {
          const kid = { x: Math.min(1, Math.max(0, c.x + (Math.random() - 0.5) * 0.06)), y: Math.min(1, Math.max(0, c.y + (Math.random() - 0.5) * 0.06)), r: c.r };
          if (!kid.r && Math.random() < 0.0004) kid.r = true;           // a new mutation, rarely
          next.push(kid);
        }
      }
      cells = next.slice(0, CAP);
      hist.push([cells.filter((c) => !c.r).length, cells.filter((c) => c.r).length, drug]);
      if (hist.length > 320) hist.shift();
    }
    function draw() {
      if (!fit) return;
      const { ctx, w, h: hh } = fit;
      ctx.clearRect(0, 0, w, hh);
      ctx.fillStyle = drug ? '#fff3d6' : '#fbfdff'; ctx.fillRect(0, 0, w, hh);
      for (const c of cells) { ctx.fillStyle = c.r ? '#c8102e' : '#1f5fd1'; ctx.beginPath(); ctx.ellipse(8 + c.x * (w - 16), 8 + c.y * (hh - 16), 4.5, 3, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#13223b'; ctx.font = '600 13px system-ui, sans-serif';
      if (drug) ctx.fillText('antibiotic', 12, 20);
      const res = cells.filter((c) => c.r).length;
      stats.textContent = `Day ${(t / 12).toFixed(1)}: ${cells.length} bacteria, ${res} resistant (${cells.length ? Math.round(100 * res / cells.length) : 0}%).`;
      // the chart below
      const c2 = fitC.ctx, w2 = fitC.w, h2 = fitC.h;
      c2.clearRect(0, 0, w2, h2); c2.fillStyle = '#fff'; c2.fillRect(0, 0, w2, h2);
      const X = (i) => 30 + i * (w2 - 40) / 320, Y = (v) => h2 - 18 - (v / CAP) * (h2 - 30);
      for (let i = 0; i < hist.length; i++) if (hist[i][2]) { c2.fillStyle = '#fff3d6'; c2.fillRect(X(i), 4, (w2 - 40) / 320 + 1, h2 - 22); }
      for (const [k, col] of [[0, '#1f5fd1'], [1, '#c8102e']]) {
        c2.beginPath(); hist.forEach((p, i) => (i ? c2.lineTo(X(i), Y(p[k])) : c2.moveTo(X(i), Y(p[k]))));
        c2.strokeStyle = col; c2.lineWidth = 2; c2.stroke();
      }
      c2.fillStyle = '#44546f'; c2.font = '11px system-ui, sans-serif';
      c2.fillText('sensitive', 34, 14); c2.fillStyle = '#c8102e'; c2.fillText('resistant', 100, 14);
      c2.fillStyle = '#44546f'; c2.fillText('time', w2 / 2, h2 - 4);
    }
    function loop() { if (plan) { step(); step(); } draw(); raf = requestAnimationFrame(loop); }
    function go(name, fn, msg) {
      reset(); plan = fn;
      say.className = 'msg'; say.textContent = msg;
      api.emit('res:' + name, 1);
      setTimeout(() => { plan = null; verdict(name); }, 14000);
    }
    function verdict(name) {
      const res = cells.filter((c) => c.r).length, pct = cells.length ? Math.round(100 * res / cells.length) : 0;
      say.className = 'msg ' + (pct > 50 ? 'no' : 'ok');
      say.textContent = ({
        full: `The antibiotic killed the sensitive bacteria quickly. ${pct > 50 ? `The resistant ones survived and now make up ${pct}% of what is left, but the number of bacteria is small enough for the immune system to finish the job.` : 'Few bacteria are left.'} The antibiotic did not create resistance: it removed the competition, so the resistant bacteria could multiply. That is natural selection.`,
        short: `Stopping early left a population that is ${pct}% resistant, and it is growing again. Next time, this antibiotic will work less well. Always finish the course your doctor prescribes.`,
        none: `Without the antibiotic, the sensitive bacteria grew back and the resistant ones stayed rare: ${pct}%. Resistance costs the bacteria a little, so it does not spread unless an antibiotic gives it an advantage.`
      })[name];
    }
    full.addEventListener('click', () => go('full', (x) => (x > 36 && x < 170 ? 1 : 0), 'The antibiotic is given for the full course.'));
    short.addEventListener('click', () => go('short', (x) => (x > 36 && x < 90 ? 1 : 0), 'The antibiotic is stopped as soon as the patient feels better.'));
    none.addEventListener('click', () => go('none', () => 0, 'No antibiotic.'));
    startRes.addEventListener('input', () => { plan = null; reset(); });
    window.addEventListener('resize', size);
    return { onShow() { size(); if (!raf) { reset(); loop(); } } };
  });
})();
