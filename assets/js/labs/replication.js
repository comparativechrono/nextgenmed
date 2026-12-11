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

  /* Part 1: one replication fork, drawn the right way round.
     The top strand runs 5′→3′ left to right, the bottom strand the other way. Helicase opens the fork from left to
     right. DNA polymerase only adds to a 3′ end, so on the bottom template the new strand grows towards the fork in
     one piece (the leading strand), and on the top template it has to grow away from the fork, in short Okazaki
     fragments that DNA ligase then joins. */
  function forkPart(api) {
    const seqTop = 'ATGGTGCATCTGACTCCTGAGGAGAAG';
    const n = seqTop.length, F = 6;
    const RED = '#a30d24', BLUE = '#0b3d6e', PALE_RED = '#f0a3ae', PALE_BLUE = '#8fc3ef';
    const el = h('div');
    el.append(h('h3', { style: 'margin-top:1rem' }, 'Copying a molecule of DNA'),
      h('p', { class: 'lab-intro' }, 'The original strands are dark; the new strands are pale. Watch which way each new strand grows, and why one of them has to be made in pieces.'));
    const canvas = h('canvas', { class: 'plot', role: 'img', 'aria-label': 'Animation of a DNA replication fork' });
    const stage = h('div', { class: 'stage' }, canvas);
    const caption = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    const play = h('button', { class: 'btn', type: 'button' }, 'Play');
    const step = h('button', { class: 'btn ghost', type: 'button' }, 'Step');
    const reset = h('button', { class: 'btn ghost', type: 'button' }, 'Start again');
    el.append(stage, h('div', { class: 'controls' }, play, step, reset), caption);

    // the lagging strand's fragments, left to right: [start, end)
    const frags = [];
    for (let a = 0; a < n; a += F) frags.push([a, Math.min(n, a + F)]);
    let pos, lead, lag, sealed, sealing, timer = null;
    function init() { pos = 0; lead = 0; lag = frags.map(() => 0); sealed = frags.map(() => false); sealing = -1; }
    init();
    const fragDone = (k) => lag[k] >= frags[k][1] - frags[k][0];
    // the fork runs three places past the end so that the two new molecules come fully apart
    const allDone = () => pos >= n + 3 && lead >= n && frags.every((_, k) => fragDone(k)) && sealed.slice(1).every(Boolean);
    function tick() {
      sealing = -1;
      if (pos < n + 3) pos += 1;
      if (lead < n && (lead < pos - 2 || pos >= n)) lead += 1;
      // one lagging fragment at a time, each started once the fork has moved past its far end
      const k = frags.findIndex((f, i) => !fragDone(i));
      if (k >= 0 && (pos > frags[k][1] || pos >= n)) lag[k] += 1;
      // ligase seals one nick at a time, between two finished fragments
      const s = frags.findIndex((f, i) => i > 0 && !sealed[i] && fragDone(i) && fragDone(i - 1));
      if (s > 0) { sealed[s] = true; sealing = s; }
      if (allDone()) sealing = -1;
      draw();
      if (allDone()) { stop(); api.emit('rep:done', 1); }
    }
    function stop() { clearInterval(timer); timer = null; play.textContent = 'Play'; }
    play.addEventListener('click', () => {
      if (timer) return stop();
      if (allDone()) init();
      play.textContent = 'Pause'; timer = setInterval(tick, LP.reducedMotion() ? 40 : 300);
    });
    step.addEventListener('click', () => { stop(); if (allDone()) init(); for (let i = 0; i < 3; i++) tick(); });
    reset.addEventListener('click', () => { stop(); init(); draw(); });

    function stageText() {
      if (allDone()) return 'Finished: two molecules, each with one original strand and one new strand. That is semi-conservative replication.';
      if (pos === 0) return 'A double helix, ready to copy. The top strand runs 5′ to 3′ from left to right and the bottom strand runs the other way: the strands are antiparallel. Press Step to start.';
      if (lead === 0) return 'DNA helicase moves along the molecule, breaking the hydrogen bonds between the bases and unwinding the two strands.';
      if (lag.every((v) => v === 0)) return 'Free nucleotides pair with the exposed bases, A with T and C with G, and DNA polymerase joins them. It can only add to the 3′ end, so on the bottom template the new strand grows towards the fork, in one piece: the leading strand.';
      if (!sealed.some(Boolean)) return 'On the top template the 3′ end of the new strand points away from the fork, so polymerase has to work backwards in short pieces, each started near the fork. These are Okazaki fragments.';
      return 'DNA ligase joins each fragment to the next, making one continuous lagging strand.';
    }

    function draw() {
      const { ctx, w } = LP.fitCanvas(canvas, 300);
      ctx.clearRect(0, 0, w, 300);
      const cw = Math.min(30, (w - 92) / n), x0 = (w - cw * n) / 2;
      const X = (i) => x0 + i * cw + cw / 2;
      const spreadAt = (i) => (i < pos ? Math.min(1, (pos - i) / 3) : 0);
      const yTopT = (i) => 150 - 26 - spreadAt(i) * 60;     // top template tile (points down)
      const yBotT = (i) => 150 + 26 + spreadAt(i) * 60;     // bottom template tile (points up)
      const comp = (b) => LP.COMP[b];
      // which lagging positions are made yet
      const lagHas = new Array(n).fill(false);
      frags.forEach(([a, b], k) => { for (let j = 0; j < lag[k]; j++) lagHas[b - 1 - j] = true; });

      // bases and hydrogen bonds
      for (let i = 0; i < n; i++) {
        const x = X(i), yt = yTopT(i), yb = yBotT(i);
        tile(ctx, x, yt, seqTop[i], 1, cw, 'down');
        tile(ctx, x, yb, comp(seqTop[i]), 1, cw, 'up');
        if (i >= pos) { hbonds(ctx, x, yt + 12, yb - 12, seqTop[i]); continue; }
        if (lagHas[i]) { tile(ctx, x, yt + 42, comp(seqTop[i]), 0.8, cw, 'up'); hbonds(ctx, x, yt + 12, yt + 30, seqTop[i]); }
        if (i < lead) { tile(ctx, x, yb - 42, seqTop[i], 0.8, cw, 'down'); hbonds(ctx, x, yb - 30, yb - 12, seqTop[i]); }
      }
      // backbones of the two originals
      strand(ctx, 0, n, X, (i) => yTopT(i) - 13, RED, 6, cw);
      strand(ctx, 0, n, X, (i) => yBotT(i) + 13, BLUE, 6, cw);
      // leading strand: one piece, from the left
      if (lead > 0) strand(ctx, 0, lead, X, (i) => yBotT(i) - 55, PALE_RED, 5, cw);
      // lagging strand: a piece per fragment, with a nick between pieces until ligase seals it
      frags.forEach(([a, b], k) => {
        if (!lag[k]) return;
        const from = b - lag[k];
        const gapL = k > 0 && !sealed[k] && from === a ? 2.5 : 0;
        const gapR = k < frags.length - 1 && !sealed[k + 1] ? 2.5 : 0;
        strand(ctx, from, b, X, (i) => yTopT(i) + 55, PALE_BLUE, 5, cw, gapL, gapR);
      });

      // helicase at the fork
      if (pos > 0 && pos < n) blob(ctx, x0 + pos * cw + 4, 150, 30, 17, '#6b46c1', ['helicase']);
      // polymerase on the leading strand, at its 3′ end
      if (lead > 0 && lead < n) blob(ctx, X(lead - 1) + 12, yBotT(lead - 1) - 48, 36, 18, 'rgba(23,128,58,.92)', ['DNA', 'polymerase']);
      // polymerase on the lagging strand, at the 3′ end of the fragment being made
      const kGrow = frags.findIndex((f, i) => lag[i] > 0 && !fragDone(i));
      if (kGrow >= 0) { const i = frags[kGrow][1] - lag[kGrow]; blob(ctx, X(i) - 12, yTopT(i) + 48, 36, 18, 'rgba(23,128,58,.92)', ['DNA', 'polymerase']); }
      // ligase, sealing a nick
      if (sealing > 0) { const i = frags[sealing][0]; blob(ctx, x0 + i * cw, yTopT(i) + 55, 24, 13, '#e08a00', ['ligase']); }

      // ends: 5′ and 3′ on every strand
      ctx.font = '800 12px system-ui'; ctx.textBaseline = 'middle';
      const L = x0 - 8, R = x0 + n * cw + 8;
      endLabel(ctx, L, yTopT(0) - 13, '5′', RED, 'right'); endLabel(ctx, L, yBotT(0) + 13, '3′', BLUE, 'right');
      endLabel(ctx, R, yTopT(n - 1) - 13, '3′', RED, 'left'); endLabel(ctx, R, yBotT(n - 1) + 13, '5′', BLUE, 'left');
      if (lead > 0) endLabel(ctx, L, yBotT(0) - 55, '5′', '#c0606f', 'right');
      if (lead >= n) endLabel(ctx, R, yBotT(n - 1) - 55, '3′', '#c0606f', 'left');
      if (lagHas[0]) endLabel(ctx, L, yTopT(0) + 55, '3′', '#4f8fc4', 'right');
      if (lagHas[n - 1]) endLabel(ctx, R, yTopT(n - 1) + 55, '5′', '#4f8fc4', 'left');
      ctx.textBaseline = 'alphabetic';

      // which new strand is which
      // only once the fork has moved on, so the labels sit in the opened-out part and clear of the enzymes
      ctx.font = '700 12px system-ui'; ctx.textAlign = 'left';
      if (pos >= 12 && lagHas.some(Boolean)) { ctx.fillStyle = '#2f6fa8'; ctx.fillText(sealed.slice(1).every(Boolean) && fragDone(frags.length - 1) ? 'lagging strand, now in one piece' : 'lagging strand: Okazaki fragments', x0, 141); }
      if (pos >= 12 && lead > 0) { ctx.fillStyle = '#b5485a'; ctx.fillText('leading strand: one piece', x0, 166); }

      // key
      ctx.font = '12px system-ui'; ctx.fillStyle = '#44546f';
      ctx.fillRect(8, 10, 14, 6); ctx.fillStyle = RED; ctx.fillRect(8, 10, 7, 6); ctx.fillStyle = BLUE; ctx.fillRect(15, 10, 7, 6);
      ctx.fillStyle = '#44546f'; ctx.fillText('original strands', 28, 17);
      ctx.fillStyle = PALE_RED; ctx.fillRect(130, 10, 7, 6); ctx.fillStyle = PALE_BLUE; ctx.fillRect(137, 10, 7, 6);
      ctx.fillStyle = '#44546f'; ctx.fillText('new strands', 150, 17);
      caption.textContent = stageText();
    }
    function strand(ctx, a, b, X, yf, col, lw, cw, gapL, gapR) {
      if (b <= a) return;
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(X(a) - cw / 2 + lw / 2 + (gapL || 0), yf(a));
      for (let i = a; i < b; i++) ctx.lineTo(X(i), yf(i));
      ctx.lineTo(X(b - 1) + cw / 2 - lw / 2 - (gapR || 0), yf(b - 1));
      ctx.stroke();
    }
    function blob(ctx, x, y, rx, ry, fill, lines) {
      ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '700 9.5px system-ui';
      lines.forEach((t, j) => ctx.fillText(t, x, y + 3.5 + (j - (lines.length - 1) / 2) * 10.5));
    }
    function endLabel(ctx, x, y, t, col, align) { ctx.fillStyle = col; ctx.textAlign = align; ctx.fillText(t, x, y); }
    function tile(ctx, x, y, b, alpha, cw, dir) {
      const wv = Math.max(10, cw - 6);
      ctx.fillStyle = LP.BASE_COLOUR[b]; ctx.globalAlpha = alpha;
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
