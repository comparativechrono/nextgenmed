/* Lab "resistance": natural selection in a patient. An infection of about a hundred million bacteria, a few of them
   resistant by chance. The numbers follow a simple model of growth, killing by the antibiotic and clearance by the
   immune system; the dish shows the infection as dots, the chart shows the numbers on a log scale. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h, S = LP.svg;
  // The model, one step = 2 hours (12 a day). Without the antibiotic both kinds grow, up to a limit K; resistance
  // costs a little (rR < rS). With it, sensitive bacteria are killed fast and resistant ones slowly. The immune system
  // clears bacteria at a rate that only matters when there are few of them (below about a thousand).
  const M = { K: 1e9, N0: 1e8, rS: 0.3, rR: 0.27, dS: 0.5, dR: 0.04, imax: 0.6, h: 1e3, mu: 1e-8, start: 24, end: 240 };
  const PLANS = { full: 144, short: 60, none: 0 };   // the step at which the antibiotic stops
  const DOTS = 400;                                    // the dish holds 400 dots when the infection is at its limit
  const sig2 = (x) => +x.toPrecision(2);
  const word = (n) => { const v = sig2(n); return v >= 1e9 ? `${sig2(v / 1e9)} billion` : v >= 1e6 ? `${sig2(v / 1e6)} million` : v.toLocaleString('en-GB'); };
  const oneIn = (e) => '1 in ' + Math.pow(10, e).toLocaleString('en-GB');

  LP.Labs.register('resistance', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'Why antibiotics stop working'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'An infection of about a hundred million bacteria. A few of them already carry a chance mutation that makes them harder to kill with this antibiotic: the mutation was there before any antibiotic arrived. Choose a course of treatment and watch.'));
    const startRes = h('input', { type: 'range', min: 2, max: 7, step: 1, value: 4, 'aria-label': 'How many bacteria are resistant at the start: 1 in 10 to the power of this' });
    startRes.style.direction = 'rtl';   // left is rarer, right is commoner
    const rOut = h('b');
    const canvas = h('canvas', { class: 'plot', role: 'img', 'aria-label': 'The infection as dots: blue for sensitive bacteria, red for resistant ones' });
    const chart = S('svg', { class: 'plot', role: 'img', 'aria-label': 'Numbers of sensitive and resistant bacteria over 20 days, on a log scale' });
    const full = h('button', { class: 'btn', type: 'button' }, 'Give the full course');
    const short = h('button', { class: 'btn ghost', type: 'button' }, 'Stop the antibiotic early');
    const none = h('button', { class: 'btn ghost', type: 'button' }, 'Give no antibiotic');
    const say = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' }, 'Choose a treatment.');
    const stats = h('div', { class: 'readout' });
    el.append(h('div', { class: 'controls' }, h('label', null, 'Resistant at the start: rarer ', startRes, ' commoner'), rOut),
      h('div', { class: 'stage' }, canvas), h('div', { class: 'controls' }, full, short, none), stats, say,
      h('div', { class: 'stage', style: 'margin-top:.6rem' }, chart, h('p', { class: 'small muted', style: 'margin:.2rem 0 0' }, 'Blue: sensitive bacteria. Red: resistant bacteria. Shaded: the days the antibiotic is given. The scale is logarithmic: each step up is a thousand times more.')));

    let Sn = 0, Rn = 0, t = 0, plan = null, hist = [], dots = [], raf = 0, last = 0, acc = 0, fit = null;
    const f = () => Math.pow(10, -startRes.value);
    function size() { const w = canvas.parentElement.clientWidth || 600; fit = LP.fitCanvas(canvas, Math.round(Math.min(300, w * 0.42))); }
    function reset() {
      rOut.textContent = ' ' + oneIn(+startRes.value);
      Sn = M.N0 * (1 - f()); Rn = M.N0 * f(); t = 0; hist = [[0, Sn, Rn, false]]; dots = []; plan = null;
      syncDots(true); draw();
    }
    const drugOn = (s) => !!plan && s >= M.start && s < PLANS[plan];
    function step() {
      t++;
      const drug = drugOn(t), N = Sn + Rn, room = Math.max(0, 1 - N / M.K), imm = M.imax * M.h / (N + M.h);
      if (drug) { Sn *= Math.exp(-M.dS - imm); Rn *= Math.exp(-M.dR - imm); }
      else { const bS = M.rS * Sn * room; Sn += bS - Sn * imm - M.mu * bS; Rn += M.rR * Rn * room + M.mu * bS - Rn * imm; }
      if (Sn < 1) Sn = 0; if (Rn < 1) Rn = 0;
      hist.push([t, Sn, Rn, drug]);
      syncDots(false);
    }
    // the dish: one dot for every 2.5 million bacteria. New dots appear beside one of their own kind, as a colony grows.
    function syncDots(fresh) {
      for (const [kind, n] of [[false, Sn], [true, Rn]]) {
        const want = Math.round(DOTS * n / M.K), have = dots.filter((d) => d.r === kind);
        for (let i = have.length; i < want; i++) {
          const near = have.length && !fresh && Math.random() < 0.8 ? have[Math.floor(Math.random() * have.length)] : null;
          const d = near ? { x: near.x + (Math.random() - 0.5) * 0.12, y: near.y + (Math.random() - 0.5) * 0.12, r: kind } : { x: Math.random(), y: Math.random(), r: kind };
          d.x = Math.min(1, Math.max(0, d.x)); d.y = Math.min(1, Math.max(0, d.y)); dots.push(d); have.push(d);
        }
        for (let i = want; i < have.length; i++) dots.splice(dots.indexOf(have[i]), 1);
      }
      for (const d of dots) { d.x = Math.min(1, Math.max(0, d.x + (Math.random() - 0.5) * 0.004)); d.y = Math.min(1, Math.max(0, d.y + (Math.random() - 0.5) * 0.004)); }
    }
    function draw() {
      if (!fit) return;
      const { ctx, w, h: hh } = fit, drug = drugOn(t);
      ctx.clearRect(0, 0, w, hh);
      ctx.fillStyle = drug ? '#fff3d6' : '#fbfdff'; ctx.fillRect(0, 0, w, hh);
      const dh = hh - 26;   // the dots keep clear of the key along the bottom
      for (const d of dots) { ctx.fillStyle = d.r ? '#c8102e' : '#1f5fd1'; ctx.beginPath(); ctx.ellipse(10 + d.x * (w - 20), 10 + d.y * (dh - 16), 4.5, 3, (d.x * 7) % 3, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.fillRect(0, dh, w, hh - dh); ctx.fillStyle = '#e2ecf6'; ctx.fillRect(0, dh, w, 1);
      ctx.font = '600 13px system-ui, sans-serif'; ctx.fillStyle = '#13223b';
      if (drug) ctx.fillText('antibiotic', 12, 22);
      if (!dots.length && t > M.start) { ctx.textAlign = 'center'; ctx.fillText(Sn + Rn > 0 ? 'too few bacteria to show as dots' : 'the infection has been cleared', w / 2, dh / 2); ctx.textAlign = 'left'; }
      ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#44546f'; ctx.textAlign = 'right';
      ctx.fillText('one dot: 2.5 million bacteria', w - 10, hh - 10); ctx.textAlign = 'left';
      ctx.fillStyle = '#1f5fd1'; ctx.fillText('● sensitive', 12, hh - 10); ctx.fillStyle = '#c8102e'; ctx.fillText('● resistant', 92, hh - 10);
      const N = Sn + Rn;
      stats.textContent = `Day ${(t / 12).toFixed(1)}: ${N ? 'about ' + word(N) + ' bacteria, ' + (Rn / N < 0.001 && Rn > 0 ? 'fewer than 0.1%' : Math.round(100 * Rn / N) + '%') + ' resistant' : 'no bacteria left'}.`;
      drawChart();
    }
    function drawChart() {
      const series = (k) => { const pts = []; for (const p of hist) { if (p[k] > 0) pts.push([p[0] / 12, p[k]]); else { if (pts.length && pts[pts.length - 1][1] > 1) pts.push([p[0] / 12, 1]); break; } } return pts; };
      LP.chart(chart, { width: 640, height: 260, margin: { l: 78 }, x: { min: 0, max: 20, label: 'days', ticks: [0, 5, 10, 15, 20], fmt: String },
        y: { min: 1, max: 2e9, log: true, label: 'bacteria', ticks: [1, 1e3, 1e6, 1e9], fmt: (v) => ({ 1: '1', 1000: '1,000', 1000000: '1 million', 1000000000: '1 billion' })[v] },
        series: [{ points: series(1), colour: '#1f5fd1' }, { points: series(2), colour: '#c8102e' }],
        hlines: [{ y: 1.2e3, label: 'the immune system can clear fewer than this', colour: '#17803a', dash: '3 4' }] });
      // the days the antibiotic was given, shaded behind the lines
      const days = hist.filter((p) => p[3]);
      if (days.length) {
        const x0 = 78 + (days[0][0] / 12) * (640 - 78 - 16) / 20, x1 = 78 + (days[days.length - 1][0] / 12) * (640 - 78 - 16) / 20;
        const band = S('rect', { x: x0, y: 16, width: Math.max(1, x1 - x0), height: 260 - 16 - 46, fill: '#fff3d6' });
        const tag = S('text', { x: x0 + 4, y: 260 - 46 - 6, 'font-size': 12, fill: '#9a5300', 'font-weight': 700, stroke: '#fff3d6', 'stroke-width': 4, 'paint-order': 'stroke' }); tag.textContent = 'antibiotic';
        chart.firstChild.after(band); band.after(tag);
      }
    }
    function loop(now) {
      if (plan && t < M.end) {
        acc += Math.min(200, now - (last || now)) * 18 / 1000;
        while (acc >= 1 && t < M.end) { step(); acc--; }
        if (t >= M.end) verdict();
      }
      last = now; draw(); raf = requestAnimationFrame(loop);
    }
    function go(name, msg) {
      reset(); plan = name; acc = 0; last = 0;
      say.className = 'msg'; say.textContent = msg;
      api.emit('res:' + name, 1);
      if (LP.reducedMotion()) { while (t < M.end) step(); verdict(); }
    }
    function verdict() {
      const name = plan, N = Sn + Rn, pct = N ? Math.round(100 * Rn / N) : 0, start = oneIn(+startRes.value);
      plan = name + ':done';
      let text, good;
      if (name === 'none') { good = false; text = `Untreated, the infection stays at its peak. The resistant bacteria stay rare (${Rn / N < 0.001 ? 'fewer than 0.1%' : pct + '%'}): resistance costs them a little, so it does not spread unless an antibiotic gives it an advantage.`; }
      else if (!N) {
        good = true;
        text = name === 'full'
          ? `The full course cleared the infection. The sensitive bacteria were gone within a few days. The resistant ones (${start} at the start) are harder to kill, but not impossible: by the end of the course too few were left to grow back, and the immune system cleared the rest.`
          : `This time even stopping early cleared the infection, because with resistance as rare as ${start}, too few resistant bacteria were left to grow back. Try again with resistance commoner at the start.`;
      } else {
        good = false;
        text = name === 'short'
          ? `Stopping early killed the sensitive bacteria but left the resistant ones, which are harder to kill. With no competition, they grew back, so the infection has returned and ${pct}% of it is now resistant. The antibiotic didn't create the resistance, but it gave the resistant bacteria an advantage. Next time, this antibiotic will work less well.`
          : `Even the full course failed: with ${start} resistant at the start, too many survived it, and they grew back. Doctors would test which antibiotics still work on these bacteria, and switch to another one.`;
      }
      say.className = 'msg ' + (good ? 'ok' : 'no'); say.textContent = text;
    }
    full.addEventListener('click', () => go('full', 'The antibiotic is given for the full ten-day course.'));
    short.addEventListener('click', () => go('short', 'The antibiotic is stopped after three days, as soon as the patient feels better.'));
    none.addEventListener('click', () => go('none', 'No antibiotic.'));
    startRes.addEventListener('input', () => reset());
    window.addEventListener('resize', () => { size(); draw(); });
    return { onShow() { size(); if (!raf) { reset(); raf = requestAnimationFrame(loop); } else draw(); } };
  });
})();
