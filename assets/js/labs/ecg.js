/* Lab "ecg": real ECGs on ECG paper, with calipers.

   The recordings are one-lead excerpts of open-access PhysioNet databases, as the BMS workbench's recorder keeps them
   (github.com/comparativechrono/BMS-workbench, recordings/): assets/recordings/<id>.json says what a recording is (its
   sampling rate, its channel, the beats labelled by cardiologists, its rhythms, where it comes from and how to cite it)
   and <id>.bin holds its samples, little-endian 16-bit integers; a sample's value is raw × scale + offset (mV), and
   −32768 is a gap.

   The trace is drawn as on paper at 25 mm/s and 10 mm/mV: a small square is 0.04 s and 0.1 mV, a large square 0.2 s
   and 0.5 mV. Drag the trace to move along it. With the calipers on, drag either line (or press [ or ] to pick one and
   the arrow keys to move it) to measure an interval; the lab shows it in seconds, in small squares, and as a rate.

   Configuration: { recordings: [{ id, name }], title, intro }
   Events: ecg:open:<id> 1 (a recording is shown); ecg:calipers:<id> n (how many intervals have been measured on it);
   ecg:rr:<id> n (how many different R–R intervals the calipers have been put on: both lines within 0.05 s of neighbouring R waves) */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const PXMM = 5;                    // screen pixels per millimetre of paper
  const PXS = 25 * PXMM;             // pixels per second (25 mm/s)
  // (10 mm/mV, or 5 mm/mV for a recording too tall for the paper, as an ECG machine halves its gain)

  LP.Labs.register('ecg', async function (el, cfg, api) {
    el.classList.add('ecg-lab');
    const recs = cfg.recordings && cfg.recordings.length ? cfg.recordings : [{ id: 'ecg-healthy', name: 'A healthy heart' }];
    el.append(h('h3', null, cfg.title || 'The ECG'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'Drag the trace to move along it. Switch on the calipers and drag their two lines to measure the time between two points.'));

    let rec = null, t0 = 0, calOn = false, cal = [0, 0], sel = 0, showLabels = false, measured = {}, rrs = {};
    const cache = {};

    /* ---------- the page ---------- */
    const recSeg = (() => {
      const box = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Recording' });
      const btns = recs.map((r) => {
        const b = h('button', { type: 'button', role: 'radio', 'aria-checked': 'false' }, r.name);
        b.addEventListener('click', () => open(r.id));
        box.append(b);
        return [r.id, b];
      });
      return { el: box, set: (id) => { for (const [x, b] of btns) b.setAttribute('aria-checked', String(x === id)); } };
    })();
    const calBtn = h('button', { type: 'button', class: 'btn ghost small', 'aria-pressed': 'false' }, 'Calipers');
    calBtn.addEventListener('click', () => setCal(!calOn));
    const labBtn = h('button', { type: 'button', class: 'btn ghost small', 'aria-pressed': 'false' }, 'Labels');
    labBtn.addEventListener('click', () => { showLabels = !showLabels; labBtn.setAttribute('aria-pressed', String(showLabels)); draw(); });
    const canvas = h('canvas', { class: 'ecg-paper', tabindex: '0', role: 'img',
      'aria-label': 'The ECG trace on ECG paper. Arrow keys move along it. With the calipers on, [ and ] choose a caliper and the arrow keys move it.' });
    const slider = h('input', { type: 'range', class: 'ecg-slider', min: '0', max: '1', step: '0.01', value: '0', 'aria-label': 'Position in the recording (seconds)' });
    slider.addEventListener('input', () => { t0 = +slider.value; draw(); });
    slider.addEventListener('change', () => { keepCal(); draw(); });
    const readout = h('div', { class: 'msg ecg-read', role: 'status', 'aria-live': 'polite' });
    const about = h('p', { class: 'small ecg-about' });
    const credit = h('p', { class: 'small muted ecg-credit' });
    const cite = h('details', { class: 'small muted ecg-cite' });
    el.append(h('div', { class: 'controls' }, recSeg.el), h('div', { class: 'controls' }, calBtn, labBtn), canvas, slider, readout, about, credit, cite);

    /* ---------- loading ---------- */
    async function load(id) {
      if (cache[id]) return cache[id];
      const base = api.root + 'assets/recordings/';
      const R = await (await fetch(base + id + '.json')).json();
      const buf = await (await fetch(base + (R.file || id + '.bin'))).arrayBuffer();
      const raw = new Int16Array(buf, 0, R.n), c = R.channels[0];
      const a = new Float32Array(R.n);
      for (let i = 0; i < R.n; i++) a[i] = raw[i] === -32768 ? NaN : raw[i] * c.scale + c.offset;
      R.data = a;
      let lo = Infinity, hi = -Infinity;
      for (const v of a) if (v === v) { if (v < lo) lo = v; if (v > hi) hi = v; }
      R.lo = lo; R.hi = hi;
      // the R waves: the highest point within 0.1 s of each beat the database marks
      const w = Math.round(0.1 * R.fs);
      R.r = ((R.beats && R.beats.t) || []).map((t) => {
        const i = Math.round(t * R.fs); let best = i, top = -Infinity;
        for (let j = Math.max(0, i - w); j <= Math.min(R.n - 1, i + w); j++) if (a[j] > top) { top = a[j]; best = j; }
        return best / R.fs;
      });
      return (cache[id] = R);
    }
    async function open(id) {
      recSeg.set(id);
      let R;
      try { R = await load(id); } catch (e) { readout.textContent = 'This recording could not be loaded. Check your internet connection and try again.'; return; }
      rec = R;
      const v = R.view || {};
      t0 = Math.max(0, v.t0 || 0);
      slider.max = String(Math.max(0, R.duration - viewSpan()));
      slider.value = String(t0);
      placeCal();
      about.textContent = R.description || '';
      const s = R.source || {};
      credit.innerHTML = ''; cite.innerHTML = '';
      credit.append(R.title + ': ' + (s.excerpt ? s.excerpt + ' ' : 'from ') + (s.record ? 'record ' + s.record + ' of ' : '') + 'the ', h('a', { href: s.url }, s.database), ', on PhysioNet, under the ',
        h('a', { href: s.licence_url }, s.licence || 'Open Data Commons Attribution License v1.0'), '. ', s.changes || '');
      cite.append(h('summary', null, 'How to cite this recording'), ...[s.cite_original, s.cite_database, s.cite_physionet].filter(Boolean).map((c) => h('p', null, c)));
      labBtn.hidden = !(R.beats && R.beats.code) && !(R.rhythms && R.rhythms.length);
      api.state('rec', id);
      draw();
      api.emit('ecg:open:' + id.replace(/^ecg-/, ''), 1);
    }
    const viewSpan = () => (canvas.clientWidth || 600) / PXS;
    function placeCal() {
      // the calipers start a little apart, in the view, for the student to put where they want
      const a = t0 + Math.min(viewSpan() * 0.3, 1.5);
      cal = [a, a + Math.min(viewSpan() * 0.25, 0.6)];
    }

    /* ---------- drawing ---------- */
    function draw() {
      if (!rec) return;
      const W = canvas.clientWidth || 600, H = 260, dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.height = H + 'px'; }
      const g = canvas.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = '#fff8f6'; g.fillRect(0, 0, W, H);
      // the paper: small squares (1 mm) and large squares (5 mm), lined up with whole seconds of the recording
      const off = (-(t0 * PXS) % PXMM + PXMM) % PXMM;
      const offBig = (-(t0 * PXS) % (5 * PXMM) + 5 * PXMM) % (5 * PXMM);
      g.lineWidth = 1;
      g.strokeStyle = '#f6c9c4';
      g.beginPath();
      for (let x = off; x < W; x += PXMM) { g.moveTo(Math.round(x) + 0.5, 0); g.lineTo(Math.round(x) + 0.5, H); }
      for (let y = 0; y < H; y += PXMM) { g.moveTo(0, Math.round(y) + 0.5); g.lineTo(W, Math.round(y) + 0.5); }
      g.stroke();
      g.strokeStyle = '#ea8f86';
      g.beginPath();
      for (let x = offBig; x < W; x += 5 * PXMM) { g.moveTo(Math.round(x) + 0.5, 0); g.lineTo(Math.round(x) + 0.5, H); }
      for (let y = 0; y < H; y += 5 * PXMM) { g.moveTo(0, Math.round(y) + 0.5); g.lineTo(W, Math.round(y) + 0.5); }
      g.stroke();
      // the rhythm, along the top
      const X = (t) => (t - t0) * PXS;
      const gain = (rec.hi - rec.lo) * 10 * PXMM > H - 50 ? 5 : 10, PXMV = gain * PXMM;
      const mid = (rec.hi + rec.lo) / 2, Y = (v) => H * 0.55 - (v - mid) * PXMV;
      if (showLabels && rec.rhythms) {
        g.font = '600 11px system-ui, sans-serif';
        for (const r of rec.rhythms) {
          const a = Math.max(0, X(r.t0)), b = Math.min(W, X(r.t1));
          if (b <= a) continue;
          g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(a, 0, b - a, 16);
          g.fillStyle = '#44546f'; g.fillText(r.text, a + 4, 12);
        }
      }
      // the trace
      g.strokeStyle = '#111'; g.lineWidth = 1.4; g.beginPath();
      const fs = rec.fs, i0 = Math.max(0, Math.floor(t0 * fs)), i1 = Math.min(rec.n - 1, Math.ceil((t0 + W / PXS) * fs));
      let pen = false;
      for (let i = i0; i <= i1; i++) {
        const v = rec.data[i];
        if (v !== v) { pen = false; continue; }
        const x = X(i / fs), y = Y(v);
        if (pen) g.lineTo(x, y); else { g.moveTo(x, y); pen = true; }
      }
      g.stroke();
      // the beats the cardiologists labelled
      if (showLabels && rec.beats && rec.beats.code) {
        const code = rec.beats.code;
        g.font = '700 12px system-ui, sans-serif'; g.textAlign = 'center';
        rec.beats.t.forEach((t, k) => {
          const x = X(t);
          if (x < -10 || x > W + 10) return;
          const c = code[k] || 'N';
          g.fillStyle = c === 'V' ? '#c8102e' : '#1f5fd1';
          g.fillText(c, x, 32);
        });
        g.textAlign = 'start';
      }
      // the scale: one large square (under the calipers, whose handles go over it)
      g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(6, H - 22, 150, 18);
      g.fillStyle = '#44546f'; g.font = '11px system-ui, sans-serif';
      g.fillText('1 large square = 0.2 s, ' + (gain === 10 ? '0.5' : '1') + ' mV', 10, H - 9);
      // the calipers
      if (calOn) {
        const [a, b] = cal;
        g.lineWidth = 2;
        [a, b].forEach((t, k) => {
          const x = Math.round(X(t)) + 0.5;
          g.strokeStyle = k === sel ? '#0b5fa5' : '#5b86b0';
          g.setLineDash(k === sel ? [] : [6, 4]);
          g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
          g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(x, H - 10, 6, 0, 2 * Math.PI); g.fill();
        });
        g.setLineDash([]);
        const xa = X(Math.min(a, b)), xb = X(Math.max(a, b)), y = H - 30;
        g.strokeStyle = '#0b5fa5'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(xa, y); g.lineTo(xb, y); g.stroke();
      }
      slider.value = String(t0);
      say();
    }
    function say() {
      if (!rec) return;
      if (!calOn) { readout.textContent = 'Showing ' + t0.toFixed(1) + ' to ' + (t0 + viewSpan()).toFixed(1) + ' s of ' + rec.duration.toFixed(0) + ' s. Switch on the calipers to measure.'; return; }
      const dt = Math.abs(cal[1] - cal[0]);
      readout.textContent = 'Between the calipers: ' + dt.toFixed(2) + ' s, which is ' + (dt / 0.04).toFixed(1) + ' small squares.' + (rrPair() === null ? '' :
        ' They are on two neighbouring R waves, so this is one R–R interval, and the heart rate is 60 ÷ ' + dt.toFixed(2) + ' = ' + Math.round(60 / dt) + ' beats a minute.');
    }
    function setCal(on) {
      calOn = !!on;
      calBtn.setAttribute('aria-pressed', String(calOn));
      if (calOn && (cal[0] < t0 || cal[1] > t0 + viewSpan())) placeCal();
      draw();
    }
    // which R–R interval the calipers are on (the index of its first beat), if they are each within 0.05 s of neighbouring R waves
    function rrPair() {
      if (!rec || !rec.r.length) return null;
      const near = (t) => { let k = -1, d = Infinity; rec.r.forEach((r, j) => { const e = Math.abs(r - t); if (e < d) { d = e; k = j; } }); return d <= 0.05 ? k : -1; };
      const i = near(cal[0]), j = near(cal[1]);
      return i >= 0 && j >= 0 && Math.abs(i - j) === 1 ? Math.min(i, j) : null;
    }
    function measuredNow() {
      if (!rec || !calOn) return;
      const key = rec.id, short = key.replace(/^ecg-/, ''), d = Math.round(Math.abs(cal[1] - cal[0]) * 100), k = rrPair();
      measured[key] = measured[key] || new Set();
      if (!measured[key].has(d)) { measured[key].add(d); api.emit('ecg:calipers:' + short, measured[key].size); }
      if (k !== null) {
        rrs[key] = rrs[key] || new Set();
        if (!rrs[key].has(k)) { rrs[key].add(k); api.emit('ecg:rr:' + short, rrs[key].size); }
      }
    }

    /* ---------- dragging and keys ---------- */
    let drag = null;
    const capture = (e) => { try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* the pointer has already gone */ } };
    // after a move along the trace, calipers left behind out of view come back into it
    const keepCal = () => { if (calOn && cal.every((t) => t < t0 || t > t0 + viewSpan())) placeCal(); };
    canvas.addEventListener('pointerdown', (e) => {
      if (!rec) return;
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left;
      const tx = t0 + x / PXS;
      if (calOn) {
        const d0 = Math.abs((cal[0] - tx) * PXS), d1 = Math.abs((cal[1] - tx) * PXS);
        if (Math.min(d0, d1) < 14) { sel = d0 <= d1 ? 0 : 1; drag = { kind: 'cal' }; capture(e); draw(); return; }
      }
      drag = { kind: 'pan', x0: e.clientX, t: t0 };
      capture(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag || !rec) return;
      if (drag.kind === 'cal') {
        const r = canvas.getBoundingClientRect();
        cal[sel] = Math.max(0, Math.min(rec.duration, t0 + (e.clientX - r.left) / PXS));
      } else {
        t0 = Math.max(0, Math.min(rec.duration - viewSpan(), drag.t - (e.clientX - drag.x0) / PXS));
      }
      draw();
    });
    const end = () => { if (drag && drag.kind === 'cal') measuredNow(); else if (drag) { keepCal(); draw(); } drag = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('keydown', (e) => {
      if (!rec) return;
      if (e.key === '[' || e.key === ']') { sel = e.key === '[' ? 0 : 1; if (!calOn) setCal(true); else draw(); e.preventDefault(); return; }
      const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      if (!dir) return;
      e.preventDefault();
      if (calOn && !e.altKey) { cal[sel] = Math.max(0, Math.min(rec.duration, cal[sel] + dir * (e.shiftKey ? 0.1 : 0.01))); measuredNow(); }
      else { t0 = Math.max(0, Math.min(rec.duration - viewSpan(), t0 + dir * (e.shiftKey ? 2 : 0.5))); keepCal(); }
      draw();
    });
    if (window.ResizeObserver) new ResizeObserver(() => { if (rec) { slider.max = String(Math.max(0, rec.duration - viewSpan())); draw(); } }).observe(canvas);

    await open(api.state('rec') && recs.some((r) => r.id === api.state('rec')) ? api.state('rec') : recs[0].id);
    return { onShow() { setTimeout(draw, 30); } };
  });
})();
