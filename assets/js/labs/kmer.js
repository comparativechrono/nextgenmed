/* Lab "search": finding a short read in a long sequence. A linear search compares the read with every position;
   an index (a hash table of every k-mer and where it occurs) finds candidate positions at once. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  LP.Labs.register('search', async function (el, cfg, api) {
    el.append(h('h3', null, 'Find a read in a gene'),
      h('p', { class: 'lab-intro' }, 'The text is the first 600 bases of the human beta-globin gene. The read is a short piece from a patient. Find where it came from: first by checking every position in turn, then with an index.'));
    let gene = '';
    try { gene = (await LP.data('hbb.json')).gene.slice(0, 600); } catch (e) { gene = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGG'; }
    const readIn = h('input', { type: 'text', value: cfg.read || 'GAGGAGAAGTCTG', spellcheck: 'false', class: 'seq-in', 'aria-label': 'Read' });
    const view = h('div', { class: 'seqbox search-box' });
    const linB = h('button', { class: 'btn', type: 'button' }, 'Linear search');
    const fastB = h('button', { class: 'btn ghost small', type: 'button' }, 'Skip to the end');
    const kIn = h('input', { type: 'number', min: 3, max: 12, value: 8, style: 'width:4.5rem', 'aria-label': 'k' });
    const idxB = h('button', { class: 'btn', type: 'button' }, 'Build the index and look up');
    const out = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    const idxOut = h('div', { class: 'idx-out' });
    el.append(h('div', { class: 'controls' }, h('label', null, 'Read ', readIn)), view,
      h('h4', null, '1. Linear search'), h('div', { class: 'controls' }, linB, fastB),
      h('h4', null, '2. Search with an index'), h('p', { class: 'small muted' }, 'Split the gene into every overlapping piece of length k (its k-mers) and store each one in a dictionary (a hash table) with the positions where it occurs. Then look up the first k bases of the read.'),
      h('div', { class: 'controls' }, h('label', null, 'k = ', kIn), idxB), out, idxOut);
    let timer = null, pos = -1, comps = 0, hits = [];
    const read = () => readIn.value.toUpperCase().replace(/[^ACGT]/g, '');
    function paint(highlight, len, found) {
      view.innerHTML = '';
      const span = h('span', { class: 'seq' });
      for (let i = 0; i < gene.length; i++) {
        const b = h('b', { class: gene[i] }, gene[i]);
        if (found.some((f) => i >= f && i < f + len)) b.classList.add('mark');
        else if (highlight >= 0 && i >= highlight && i < highlight + len) b.classList.add('cur');
        span.append(b);
      }
      view.append(span);
    }
    function reset() { clearInterval(timer); timer = null; pos = -1; comps = 0; hits = []; paint(-1, 0, []); out.textContent = ''; idxOut.innerHTML = ''; linB.textContent = 'Linear search'; }
    function stepLinear() {
      const r = read(); pos++;
      if (pos > gene.length - r.length) { clearInterval(timer); timer = null; linB.textContent = 'Linear search'; done(); return; }
      let k = 0; while (k < r.length && gene[pos + k] === r[k]) { k++; comps++; } if (k < r.length) comps++;
      if (k === r.length) hits.push(pos);
      paint(pos, r.length, hits);
      out.textContent = `Position ${pos + 1}: ${k === r.length ? 'match!' : 'no match after ' + (k + 1) + ' comparison' + (k ? 's' : '')}. Comparisons so far: ${comps}.`;
    }
    function done() {
      const r = read();
      out.textContent = `Finished: ${gene.length - r.length + 1} positions checked, ${comps} letter comparisons, ${hits.length} match${hits.length === 1 ? '' : 'es'}${hits.length ? ' at position ' + hits.map((x) => x + 1).join(', ') : ''}. For a whole genome of 3.1 × 10⁹ bases this is billions of comparisons for every read, and a patient has hundreds of millions of reads.`;
      api.emit('search:linear', 1);
    }
    linB.addEventListener('click', () => {
      if (timer) { clearInterval(timer); timer = null; linB.textContent = 'Linear search'; return; }
      if (pos >= gene.length - read().length) reset();
      linB.textContent = 'Pause'; timer = setInterval(stepLinear, LP.reducedMotion() ? 5 : 35);
    });
    fastB.addEventListener('click', () => { clearInterval(timer); timer = null; linB.textContent = 'Linear search'; while (pos <= gene.length - read().length) stepLinear(); });
    idxB.addEventListener('click', () => {
      const k = Math.max(3, Math.min(12, +kIn.value || 8)), r = read();
      if (r.length < k) { out.textContent = 'The read must be at least k bases long.'; return; }
      const index = new Map();
      for (let i = 0; i + k <= gene.length; i++) { const w = gene.slice(i, i + k); if (!index.has(w)) index.set(w, []); index.get(w).push(i); }
      const seed = r.slice(0, k), cand = index.get(seed) || [];
      const confirmed = cand.filter((p) => gene.slice(p, p + r.length) === r);
      paint(-1, r.length, confirmed);
      out.textContent = `The index holds ${index.size} different ${k}-mers (there are 4^${k} = ${LP.sf(Math.pow(4, k))} possible). Looking up "${seed}" gives ${cand.length} candidate position${cand.length === 1 ? '' : 's'}; checking ${cand.length === 1 ? 'it' : 'them'} confirms ${confirmed.length}: ${confirmed.map((p) => p + 1).join(', ') || 'none'}. One look-up instead of hundreds of comparisons.`;
      idxOut.innerHTML = '';
      const sample = [...index.entries()].slice(0, 12);
      idxOut.append(h('p', { class: 'small muted' }, 'The first entries of the index:'), h('pre', { class: 'aln' }, sample.map(([w, ps]) => w + '  →  ' + ps.map((p) => p + 1).join(', ')).join('\n') + '\n…'));
      api.emit('search:index', 1);
    });
    readIn.addEventListener('change', reset);
    reset();
    return {};
  });
})();
