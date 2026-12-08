/* Lab "replication": DNA replication step by step, and the Meselson–Stahl experiment that showed it is semi-conservative. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  LP.Labs.register('replication', function (el, cfg, api) {
    const view = h('div');
    const seg = LP.segmented([['fork', 'Copying a molecule'], ['ms', 'The Meselson–Stahl experiment']], 'fork', (v) => show(v), 'Part');
    el.append(seg, view);
    const fork = forkPart(api), ms = msPart(api);
    function show(v) { view.innerHTML = ''; view.append(v === 'fork' ? fork.el : ms.el); (v === 'fork' ? fork : ms).draw(); }
    show('fork');
    return { onShow: () => { fork.draw(); ms.draw(); } };
  });

  /* Part 1: helicase unzips, free nucleotides pair with each exposed base, DNA polymerase joins them. */
  function forkPart(api) {
    const seqTop = 'ATGGTGCATCTGACTCCTGAGGAGAAG';
    const n = seqTop.length;
    const el = h('div');
    el.append(h('h3', { style: 'margin-top:1rem' }, 'Copying a molecule of DNA'),
      h('p', { class: 'lab-intro' }, 'The original strands are dark; new strands are pale. Step through, or play it. Watch which strands end up in each new molecule.'));
    const canvas = h('canvas', { class: 'plot', role: 'img', 'aria-label': 'Animation of DNA replication' });
    const stage = h('div', { class: 'stage' }, canvas);
    const caption = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    const play = h('button', { class: 'btn', type: 'button' }, 'Play');
    const step = h('button', { class: 'btn ghost', type: 'button' }, 'Step');
    const reset = h('button', { class: 'btn ghost', type: 'button' }, 'Start again');
    el.append(stage, h('div', { class: 'controls' }, play, step, reset), caption);
    let pos = 0, filled = 0, timer = null; // pos: how far helicase has unzipped; filled: how many new bases are joined
    const STAGES = [
      () => 'A double helix, ready to copy. Press Step to start.',
      () => 'DNA helicase moves along the molecule, breaking the hydrogen bonds between the bases and unwinding the two strands.',
      () => 'Free DNA nucleotides are attracted to the exposed bases and pair up with them: A with T, C with G.',
      () => 'DNA polymerase joins the new nucleotides together in condensation reactions, making the sugar–phosphate backbone of the new strand.',
      () => 'Finished: two molecules, each with one original strand and one new strand. That is semi-conservative replication.'
    ];
    function stageText() { if (filled >= n) return STAGES[4](); if (pos === 0) return STAGES[0](); if (filled === 0) return STAGES[1](); return filled < pos - 3 ? STAGES[2]() : STAGES[3](); }
    function tick() {
      if (pos < n) pos += 1;
      if (pos > 3 && filled < pos - 2) filled += 1;
      if (pos >= n && filled < n) filled += 1;
      draw();
      if (filled >= n) { stop(); api.emit('rep:done', 1); }
    }
    function stop() { clearInterval(timer); timer = null; play.textContent = 'Play'; }
    play.addEventListener('click', () => { if (timer) return stop(); if (filled >= n) { pos = 0; filled = 0; } play.textContent = 'Pause'; timer = setInterval(tick, LP.reducedMotion() ? 30 : 260); });
    step.addEventListener('click', () => { stop(); for (let i = 0; i < 3; i++) tick(); });
    reset.addEventListener('click', () => { stop(); pos = 0; filled = 0; draw(); });
    function draw() {
      const { ctx, w } = LP.fitCanvas(canvas, 300);
      ctx.clearRect(0, 0, w, 300);
      const cw = Math.min(30, (w - 60) / n), x0 = (w - cw * n) / 2;
      const comp = (b) => LP.COMP[b];
      for (let i = 0; i < n; i++) {
        const x = x0 + i * cw + cw / 2;
        const open = i < pos;
        const spread = open ? Math.min(1, (pos - i) / 3) : 0;
        const yTop = 150 - 26 - spread * 60, yBot = 150 + 26 + spread * 60;
        // original strands
        base(ctx, x, yTop, seqTop[i], true, cw, 'down');
        base(ctx, x, yBot, comp(seqTop[i]), true, cw, 'up');
        if (!open) { hbonds(ctx, x, yTop + 12, yBot - 12, seqTop[i]); }
        else if (i < filled) {
          // new strands paired with each original
          base(ctx, x, yTop + 42, comp(seqTop[i]), false, cw, 'up');
          base(ctx, x, yBot - 42, seqTop[i], false, cw, 'down');
          hbonds(ctx, x, yTop + 12, yTop + 30, seqTop[i]); hbonds(ctx, x, yBot - 30, yBot - 12, seqTop[i]);
        }
      }
      // backbones
      backbone(ctx, x0, cw, pos, 150, -1, '#0b3d6e');
      backbone(ctx, x0, cw, pos, 150, 1, '#7a0a1c');
      if (filled > 0) {
        ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.strokeStyle = '#8fc3ef'; line(ctx, x0 + cw / 2, 150 - 26 - 60 + 54, x0 + (filled - 0.5) * cw, 150 - 26 - 60 + 54, filled, pos, x0, cw, -1);
        ctx.strokeStyle = '#f0a3ae'; line(ctx, x0 + cw / 2, 150 + 26 + 60 - 54, x0 + (filled - 0.5) * cw, 150 + 26 + 60 - 54, filled, pos, x0, cw, 1);
      }
      if (pos > 0 && pos < n) { // helicase
        const x = x0 + pos * cw;
        ctx.fillStyle = '#6b46c1'; ctx.beginPath(); ctx.moveTo(x + 22, 150); ctx.arc(x + 4, 150, 22, 0.55, Math.PI * 2 - 0.55); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '700 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('helicase', x - 2, 154);
      }
      if (filled > 0 && filled < n) { // DNA polymerase on the top new strand
        const x = x0 + (filled - 0.5) * cw;
        for (const yy of [150 - 26 - 60 + 42, 150 + 26 + 60 - 42]) { ctx.fillStyle = 'rgba(23,128,58,.85)'; ctx.beginPath(); ctx.ellipse(x + 8, yy, 20, 13, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#fff'; ctx.font = '700 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText('polymerase', x + 8, 150 - 26 - 60 + 45);
      }
      ctx.fillStyle = '#44546f'; ctx.font = '12px system-ui'; ctx.textAlign = 'left';
      ctx.fillText('original strand', 6, 20); ctx.fillStyle = '#8fc3ef'; ctx.fillRect(110, 11, 18, 6); ctx.fillStyle = '#44546f'; ctx.fillText('new strand', 134, 20);
      caption.textContent = stageText();
    }
    function line(ctx, xa, ya, xb, yb) { ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.stroke(); }
    function backbone(ctx, x0, cw, pos, mid, dir, col) {
      ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i < n; i++) { const x = x0 + i * cw + cw / 2; const spread = i < pos ? Math.min(1, (pos - i) / 3) : 0; const y = mid + dir * (26 + spread * 60) + dir * 13; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    }
    function base(ctx, x, y, b, old, cw, dir) {
      const wv = Math.max(10, cw - 6);
      ctx.fillStyle = LP.BASE_COLOUR[b]; ctx.globalAlpha = old ? 1 : 0.75;
      ctx.fillRect(x - wv / 2, dir === 'down' ? y : y - 12, wv, 12);
      ctx.globalAlpha = 1;
      if (cw >= 18) { ctx.fillStyle = '#fff'; ctx.font = '700 10px Recursive, monospace'; ctx.textAlign = 'center'; ctx.fillText(b, x, (dir === 'down' ? y : y - 12) + 10); }
    }
    function hbonds(ctx, x, ya, yb, b) {
      const k = (b === 'G' || b === 'C') ? 3 : 2; ctx.strokeStyle = '#13223b'; ctx.lineWidth = 1.2; ctx.setLineDash([2, 3]);
      for (let j = 0; j < k; j++) { const xx = x - (k - 1) * 2.5 + j * 5; ctx.beginPath(); ctx.moveTo(xx, ya); ctx.lineTo(xx, yb); ctx.stroke(); }
      ctx.setLineDash([]);
    }
    return { el, draw };
  }

  /* Part 2: Meselson and Stahl grew bacteria on heavy nitrogen (15N), moved them to normal nitrogen (14N), and spun
     their DNA in a density gradient after each generation. */
  function msPart(api) {
    const el = h('div');
    el.append(h('h3', { style: 'margin-top:1rem' }, 'The Meselson–Stahl experiment (1958)'),
      h('p', { class: 'lab-intro' }, 'Bacteria grown for many generations on heavy nitrogen (¹⁵N) have heavy DNA. They are moved to normal nitrogen (¹⁴N) and allowed to divide. After each generation, their DNA is spun in a tube where heavier DNA settles lower. Choose a hypothesis and see what it predicts; then compare it with the real result.'));
    const hyp = { semi: 'Semi-conservative', cons: 'Conservative', disp: 'Dispersive' };
    let model = 'semi', gen = 0, real = false;
    const seg = LP.segmented(Object.entries(hyp), 'semi', (v) => { model = v; draw(); }, 'Hypothesis');
    const slider = h('input', { type: 'range', min: 0, max: 3, step: 1, value: 0, 'aria-label': 'Generations in normal nitrogen' });
    const genOut = h('strong', null, '0');
    const realB = h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': 'false' }, 'Show the real result');
    const svg = LP.svg('svg', { class: 'plot', viewBox: '0 0 560 300', role: 'img', 'aria-label': 'Centrifuge tubes' });
    const note = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    el.append(h('div', { class: 'controls' }, seg), h('div', { class: 'controls' }, h('label', null, 'Generations in ¹⁴N: ', slider, genOut), realB), h('div', { class: 'stage' }, svg), note);
    slider.addEventListener('input', () => { gen = +slider.value; genOut.textContent = gen; draw(); api.emit('ms:gen', gen); });
    realB.addEventListener('click', () => { real = !real; realB.setAttribute('aria-pressed', String(real)); realB.textContent = real ? 'Hide the real result' : 'Show the real result'; draw(); if (real) api.emit('ms:real', 1); });
    const Y = { heavy: 220, hybrid: 160, light: 100 };
    function bands(m, g) {
      if (g === 0) return [[Y.heavy, 1]];
      if (m === 'semi') return g === 1 ? [[Y.hybrid, 1]] : [[Y.hybrid, Math.pow(2, 1 - g)], [Y.light, 1 - Math.pow(2, 1 - g)]];
      if (m === 'cons') return [[Y.heavy, Math.pow(2, -g)], [Y.light, 1 - Math.pow(2, -g)]];
      // dispersive: every molecule has the same, falling share of heavy nitrogen
      const heavyShare = Math.pow(2, -g); return [[Y.light + (Y.heavy - Y.light) * heavyShare, 1]];
    }
    function tube(x, label, bs, colour) {
      const S = LP.svg;
      svg.append(S('rect', { x: x - 34, y: 30, width: 68, height: 230, rx: 30, fill: '#f6f9fc', stroke: '#9fb2c8', 'stroke-width': 2 }));
      for (const [y, f] of bs) if (f > 0.001) svg.append(S('rect', { x: x - 28, y: y - 4, width: 56, height: 8, rx: 3, fill: colour, opacity: 0.25 + 0.75 * f }));
      const t = S('text', { x, y: 285, 'text-anchor': 'middle', 'font-size': 13, fill: '#13223b', 'font-weight': 700 }); t.textContent = label; svg.append(t);
    }
    function draw() {
      svg.innerHTML = '';
      const S = LP.svg;
      for (const [k, y] of Object.entries(Y)) { const t = S('text', { x: 12, y: y + 4, 'font-size': 12, fill: '#44546f' }); t.textContent = { heavy: '¹⁵N/¹⁵N', hybrid: '¹⁵N/¹⁴N', light: '¹⁴N/¹⁴N' }[k]; svg.append(t); }
      tube(200, 'Predicted: ' + hyp[model].toLowerCase(), bands(model, gen), '#6b46c1');
      if (real) tube(400, 'Real result', bands('semi', gen), '#13223b');
      const parts = bands(model, gen).map(([y, f]) => Math.round(f * 100) + '% ' + (y === Y.heavy ? 'heavy' : y === Y.hybrid ? 'hybrid' : y === Y.light ? 'light' : 'in between'));
      note.textContent = 'After ' + gen + ' generation' + (gen === 1 ? '' : 's') + ', ' + hyp[model].toLowerCase() + ' replication predicts: ' + parts.join(', ') + '.' + (real && gen > 0 ? (model === 'semi' ? ' The prediction matches the real result.' : ' This prediction does not match the real result.') : '');
    }
    draw();
    return { el, draw };
  }
})();
