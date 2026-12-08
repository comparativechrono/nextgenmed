/* Lab "align": global alignment by dynamic programming (Needleman–Wunsch), filled in cell by cell, then the same
   alignment from the real program (seq-align, compiled to WebAssembly). */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  function nw(a, b, M, X, G) {
    const n = a.length, m = b.length, S = [], T = [];
    for (let i = 0; i <= n; i++) { S.push(new Array(m + 1).fill(0)); T.push(new Array(m + 1).fill('')); }
    for (let i = 1; i <= n; i++) { S[i][0] = i * G; T[i][0] = 'u'; }
    for (let j = 1; j <= m; j++) { S[0][j] = j * G; T[0][j] = 'l'; }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const d = S[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? M : X), u = S[i - 1][j] + G, l = S[i][j - 1] + G;
      const best = Math.max(d, u, l); S[i][j] = best; T[i][j] = best === d ? 'd' : best === u ? 'u' : 'l';
    }
    let i = n, j = m, ta = '', tb = '', path = [[n, m]];
    while (i > 0 || j > 0) {
      const t = T[i][j];
      if (t === 'd') { ta = a[i - 1] + ta; tb = b[j - 1] + tb; i--; j--; }
      else if (t === 'u') { ta = a[i - 1] + ta; tb = '-' + tb; i--; }
      else { ta = '-' + ta; tb = b[j - 1] + tb; j--; }
      path.push([i, j]);
    }
    return { S, T, ta, tb, score: S[n][m], path };
  }
  LP.nw = nw;

  LP.Labs.register('align', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'Align two sequences'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'Each cell holds the best score for aligning the start of one sequence with the start of the other. A cell is filled from its three neighbours: diagonal (match or mismatch), above or left (a gap). Fill the grid, then trace back from the bottom-right corner to read the alignment.'));
    const aIn = h('input', { type: 'text', value: cfg.a || 'GATTACA', spellcheck: 'false', 'aria-label': 'Sequence 1', class: 'seq-in' });
    const bIn = h('input', { type: 'text', value: cfg.b || 'GCATGCA', spellcheck: 'false', 'aria-label': 'Sequence 2', class: 'seq-in' });
    const num = (v, label) => h('input', { type: 'number', value: v, step: 1, style: 'width:4.5rem', 'aria-label': label });
    const mIn = num(cfg.match != null ? cfg.match : 1, 'Match score'), xIn = num(cfg.mismatch != null ? cfg.mismatch : -1, 'Mismatch score'), gIn = num(cfg.gap != null ? cfg.gap : -1, 'Gap score');
    const grid = h('div', { class: 'dp-wrap' });
    const play = h('button', { class: 'btn', type: 'button' }, 'Fill the grid');
    const stepB = h('button', { class: 'btn ghost', type: 'button' }, 'Fill one cell');
    const trace = h('button', { class: 'btn ghost', type: 'button' }, 'Trace back');
    const info = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    const result = h('div', { class: 'aln-out' });
    const realB = h('button', { class: 'btn ghost', type: 'button' }, 'Check with the real program');
    const realOut = h('pre', { class: 'py-out', hidden: true });
    el.append(h('div', { class: 'controls' }, h('label', null, 'Sequence 1 ', aIn), h('label', null, 'Sequence 2 ', bIn)),
      h('div', { class: 'controls' }, h('label', null, 'Match ', mIn), h('label', null, 'Mismatch ', xIn), h('label', null, 'Gap ', gIn)),
      grid, h('div', { class: 'controls' }, play, stepB, trace), info, result, h('div', { class: 'controls' }, realB), realOut);
    let A, B, R, filled = 0, timer = null, traced = false;
    function setup() {
      clearInterval(timer); timer = null;
      A = aIn.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 14); B = bIn.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 14);
      R = nw(A, B, +mIn.value, +xIn.value, +gIn.value); filled = 0; traced = false; result.innerHTML = ''; realOut.hidden = true;
      render();
    }
    const total = () => A.length * B.length;
    function render() {
      const n = A.length, m = B.length;
      const t = h('table', { class: 'dp' });
      const head = h('tr', null, h('th'), h('th', null, '–'), ...[...B].map((c) => h('th', { class: 'base-' + c }, c)));
      t.append(head);
      const onPath = new Set(traced ? R.path.map(([i, j]) => i + ',' + j) : []);
      for (let i = 0; i <= n; i++) {
        const tr = h('tr', null, h('th', { class: i ? 'base-' + A[i - 1] : '' }, i ? A[i - 1] : '–'));
        for (let j = 0; j <= m; j++) {
          const k = i && j ? (i - 1) * m + (j - 1) : -1;
          const shown = i === 0 || j === 0 || k < filled;
          const td = h('td', { class: (onPath.has(i + ',' + j) ? 'path ' : '') + (k === filled - 1 ? 'now' : '') }, shown ? String(R.S[i][j]) : '');
          if (shown && i && j) td.title = { d: 'from the diagonal', u: 'from above (gap in sequence 2)', l: 'from the left (gap in sequence 1)' }[R.T[i][j]];
          tr.append(td);
        }
        t.append(tr);
      }
      grid.innerHTML = ''; grid.append(t);
      if (filled > 0 && filled <= total()) {
        const i = Math.floor((filled - 1) / m) + 1, j = ((filled - 1) % m) + 1;
        const d = R.S[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? +mIn.value : +xIn.value), u = R.S[i - 1][j] + +gIn.value, l = R.S[i][j - 1] + +gIn.value;
        info.textContent = `Cell (${A[i - 1]}, ${B[j - 1]}): diagonal ${R.S[i - 1][j - 1]} ${A[i - 1] === B[j - 1] ? '+ match' : '+ mismatch'} = ${d}; from above ${u}; from the left ${l}. The best is ${Math.max(d, u, l)}.`;
      } else info.textContent = `The grid has ${n + 1} × ${m + 1} = ${(n + 1) * (m + 1)} cells. Filling it takes time proportional to n × m: the algorithm is O(nm).`;
    }
    function stepOnce() { if (filled < total()) { filled++; render(); if (filled === total()) api.emit('align:filled', 1); } }
    play.addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; play.textContent = 'Fill the grid'; return; } play.textContent = 'Pause'; timer = setInterval(() => { stepOnce(); if (filled >= total()) { clearInterval(timer); timer = null; play.textContent = 'Fill the grid'; } }, LP.reducedMotion() ? 10 : 140); });
    stepB.addEventListener('click', stepOnce);
    trace.addEventListener('click', () => {
      if (filled < total()) { filled = total(); api.emit('align:filled', 1); }
      traced = true; render();
      const mid = [...R.ta].map((c, k) => (c === R.tb[k] ? '|' : c === '-' || R.tb[k] === '-' ? ' ' : '·')).join('');
      result.innerHTML = '';
      result.append(h('pre', { class: 'aln' }, R.ta + '\n' + mid + '\n' + R.tb), h('p', { class: 'small' }, `Score ${R.score}. A line (|) is a match, a dot (·) a mismatch, and a dash (-) a gap.`));
      api.emit('align:traced', 1);
    });
    realB.addEventListener('click', async () => {
      realOut.hidden = false; realOut.textContent = 'Starting the program (compiled from C to WebAssembly)…';
      try {
        const g = +gIn.value;
        const cmd = `needleman_wunsch --printscores --match ${+mIn.value} --mismatch ${+xIn.value} --gapopen 0 --gapextend ${g} ${A} ${B}`;
        const r = await LP.bioRun(cmd);
        const m = (r.stdout || '').match(/score:\s*(-?\d+)/);
        realOut.textContent = '$ ' + cmd + '\n' + (r.stdout || r.stderr || '(no output)') + '\n' + (m ? (+m[1] === R.score ? `The program's best score, ${m[1]}, is the same as your grid's. If its alignment looks different from yours, both are equally good: two sequences can have more than one best alignment.` : `The program's score is ${m[1]}; your grid's is ${R.score}. Check the scores you chose.`) : '');
        api.emit('align:real', 1);
      } catch (e) { realOut.textContent = 'The program could not be started: ' + e.message; }
    });
    for (const x of [aIn, bIn, mIn, xIn, gIn]) x.addEventListener('change', setup);
    setup();
    return {};
  });
})();
