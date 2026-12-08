/* Lab "dnabuilder": build the complementary strand of a piece of DNA, and count its hydrogen bonds. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  LP.Labs.register('dnabuilder', function (el, cfg, api) {
    const template = (cfg.template || 'ATGGTGCATCTGACTCCTGAGGAG').toUpperCase();
    const n = template.length;
    let built = new Array(n).fill('');
    let pos = 0;
    el.append(h('h3', null, cfg.title || 'Build the other strand'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'The top strand is the start of the human beta-globin gene. Fill in the bottom strand one base at a time: choose the base that pairs with the one above. Watch the hydrogen bonds appear.'));
    const wrap = h('div', { class: 'stage builder' });
    const svg = LP.svg('svg', { class: 'builder-svg', role: 'img', 'aria-label': 'The two strands of DNA' });
    wrap.append(svg);
    const keys = h('div', { class: 'controls base-keys' });
    for (const b of 'ACGT') keys.append(h('button', { class: 'basekey base-' + b, type: 'button', 'data-b': b, 'aria-label': 'Add ' + b }, b));
    const undo = h('button', { class: 'btn ghost small', type: 'button' }, 'Undo');
    const reset = h('button', { class: 'btn ghost small', type: 'button' }, 'Start again');
    keys.append(undo, reset);
    const stats = h('div', { class: 'readout' });
    const msg = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    el.append(wrap, keys, stats, msg);

    keys.addEventListener('click', (e) => {
      const b = e.target.closest('[data-b]'); if (!b || pos >= n) return;
      put(b.dataset.b);
    });
    el.addEventListener('keydown', (e) => { const k = e.key.toUpperCase(); if ('ACGT'.includes(k) && k.length === 1) put(k); if (e.key === 'Backspace') { e.preventDefault(); back(); } });
    el.tabIndex = 0;
    undo.addEventListener('click', back);
    reset.addEventListener('click', () => { built = new Array(n).fill(''); pos = 0; draw(); });
    function put(b) {
      built[pos] = b;
      const ok = LP.COMP[template[pos]] === b;
      msg.className = 'msg ' + (ok ? 'ok' : 'no');
      msg.textContent = ok ? (b === 'G' || b === 'C' ? b + ' pairs with ' + template[pos] + ': three hydrogen bonds.' : b + ' pairs with ' + template[pos] + ': two hydrogen bonds.')
        : b + ' cannot pair with ' + template[pos] + '. Their shapes and hydrogen-bonding groups do not match. Try again.';
      if (ok) pos++; else built[pos] = '';
      draw();
      if (pos === n) { api.emit('dna:built', 1); msg.className = 'msg ok'; msg.textContent = 'Complete. Read the new strand from left to right: it runs 3′ to 5′, the opposite direction to the top strand.'; }
    }
    function back() { if (pos > 0) { pos--; built[pos] = ''; draw(); } }

    function draw() {
      const cw = 34, W = n * cw + 70, H = 210;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = '';
      const S = LP.svg, add = (t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; svg.append(e); return e; };
      add('text', { x: 6, y: 42, 'font-size': 13, 'font-weight': 700, fill: '#c8102e' }, '5′');
      add('text', { x: W - 22, y: 42, 'font-size': 13, 'font-weight': 700, fill: '#c8102e' }, '3′');
      add('text', { x: 6, y: 182, 'font-size': 13, 'font-weight': 700, fill: '#0b5fa5' }, '3′');
      add('text', { x: W - 22, y: 182, 'font-size': 13, 'font-weight': 700, fill: '#0b5fa5' }, '5′');
      add('line', { x1: 30, x2: W - 30, y1: 38, y2: 38, stroke: '#c8102e', 'stroke-width': 6, 'stroke-linecap': 'round' });
      const filled = built.filter(Boolean).length;
      if (filled) add('line', { x1: 30, x2: 35 + filled * cw, y1: 178, y2: 178, stroke: '#0b5fa5', 'stroke-width': 6, 'stroke-linecap': 'round' });
      let hb = 0, gc = 0;
      for (let i = 0; i < n; i++) {
        const x = 35 + i * cw + cw / 2;
        const t = template[i];
        add('rect', { x: x - 13, y: 46, width: 26, height: 36, rx: 5, fill: LP.BASE_COLOUR[t] });
        add('text', { x, y: 70, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#fff', 'font-family': 'Recursive, monospace' }, t);
        if (built[i]) {
          const b = built[i]; const bonds = (b === 'G' || b === 'C') ? 3 : 2; hb += bonds; if (bonds === 3) gc++;
          add('rect', { x: x - 13, y: 134, width: 26, height: 36, rx: 5, fill: LP.BASE_COLOUR[b] });
          add('text', { x, y: 158, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#fff', 'font-family': 'Recursive, monospace' }, b);
          for (let k = 0; k < bonds; k++) { const xx = x - (bonds - 1) * 4.5 + k * 9; add('line', { x1: xx, x2: xx, y1: 88, y2: 128, stroke: '#13223b', 'stroke-width': 2, 'stroke-dasharray': '3 4' }); }
        } else if (i === pos) {
          add('rect', { x: x - 13, y: 134, width: 26, height: 36, rx: 5, fill: 'none', stroke: '#0b5fa5', 'stroke-width': 2.5, 'stroke-dasharray': '4 3', class: 'pulse' });
        }
      }
      stats.textContent = `Bases paired: ${filled} of ${n}   Hydrogen bonds: ${hb}   G–C pairs: ${gc} (${filled ? Math.round(100 * gc / filled) : 0}% GC)`;
    }
    draw();
    return { onShow: draw };
  });
})();
