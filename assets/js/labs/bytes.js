/* Lab "bytes": a genome as data. Two bits for each base; how much space a genome takes; run length encoding. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const CODE2 = { A: '00', C: '01', G: '10', T: '11' };

  LP.Labs.register('bytes', function (el, cfg, api) {
    el.append(h('h3', null, 'Turn DNA into bits'),
      h('p', { class: 'lab-intro' }, 'A computer stores everything as bits, 0s and 1s. With four bases, two bits are enough for each one: A = 00, C = 01, G = 10, T = 11. Type some DNA and watch it turn into bits, bytes and hexadecimal.'));
    const input = h('textarea', { class: 'seq-input', rows: 3, spellcheck: 'false', 'aria-label': 'DNA sequence' });
    input.value = cfg.start || 'ATGGTGCATCTGACTCCTGAGGAG';
    const out = h('div', { class: 'bits-out' });
    el.append(input, out);

    el.append(h('h3', { style: 'margin-top:1.4rem' }, 'How big is a genome?'));
    const nIn = h('input', { type: 'text', value: '3.1e9', inputmode: 'decimal', 'aria-label': 'Number of bases' });
    const bitsSel = h('select', { 'aria-label': 'Bits for each base' }, h('option', { value: '2' }, '2 bits a base (A, C, G, T)'), h('option', { value: '8' }, '8 bits a base (one ASCII character)'));
    const sizeOut = h('div', { class: 'readout' });
    el.append(h('div', { class: 'controls' }, h('label', null, 'Bases ', nIn), h('label', null, 'Code ', bitsSel)), sizeOut,
      h('p', { class: 'small muted' }, 'Type 3.1e9 (or 3.1×10^9) for one set of human chromosomes, 6.2e9 for both sets. A gigabyte (GB) here is 10⁹ bytes.'));

    el.append(h('h3', { style: 'margin-top:1.4rem' }, 'Squash it: run length encoding'),
      h('p', { class: 'lab-intro' }, 'Run length encoding replaces a run of the same base with a count and the base, so AAAAAAA becomes 7A. Try a sequence full of runs, then a normal one.'));
    const rleIn = h('input', { type: 'text', value: cfg.rle || 'AAAAAAAAAAAACCCCCGGGGGGGGTTTT', spellcheck: 'false', 'aria-label': 'Sequence to compress', style: 'width:100%;font-family:var(--mono)' });
    const rleOut = h('div', { class: 'readout' });
    el.append(rleIn, rleOut);

    const clean = (s) => s.toUpperCase().replace(/[^ACGT]/g, '');
    function render() {
      const s = clean(input.value).slice(0, 96);
      out.innerHTML = '';
      if (!s) { out.append(h('p', { class: 'msg' }, 'Type some A, C, G and T.')); return; }
      const bits = s.split('').map((c) => CODE2[c]).join('');
      const rows = h('div', { class: 'bit-rows' });
      for (let i = 0; i < s.length; i += 4) {
        const chunk = s.slice(i, i + 4);
        const b = chunk.split('').map((c) => CODE2[c]).join('').padEnd(8, '0');
        const hex = parseInt(b, 2).toString(16).toUpperCase().padStart(2, '0');
        rows.append(h('div', { class: 'byte' }, LP.colourSeq(chunk), h('code', { title: chunk.length < 4 ? 'The last byte is padded with zeros' : '' }, b), h('span', { class: 'hex' }, '0x' + hex)));
      }
      out.append(rows, h('p', { class: 'readout' }, `${s.length} bases → ${bits.length} bits → ${Math.ceil(bits.length / 8)} bytes (packing 4 bases into each byte)`));
      api.emit('bytes:encoded', s.length);
    }
    function size() {
      const n = LP.parseNumber(nIn.value), b = +bitsSel.value;
      if (!Number.isFinite(n) || n <= 0) { sizeOut.textContent = 'Type a number of bases, such as 3.1e9.'; return; }
      const bits = n * b, bytes = bits / 8;
      sizeOut.innerHTML = '';
      sizeOut.append(`${LP.sf(n)} bases × ${b} bits = ${LP.sf(bits)} bits = ${LP.sf(bytes)} bytes ≈ ${LP.sf(bytes / 1e6, 3)} MB ≈ ${LP.sf(bytes / 1e9, 3)} GB`);
      if (n >= 3e9) api.emit('bytes:genome', b);
    }
    function rle() {
      const s = clean(rleIn.value);
      let enc = '';
      for (let i = 0; i < s.length;) { let j = i; while (j < s.length && s[j] === s[i]) j++; enc += (j - i) + s[i]; i = j; }
      const verdict = enc.length < s.length ? 'shorter: it saved ' + (s.length - enc.length) + ' characters' : enc.length === s.length ? 'the same length' : 'longer! Normal DNA has few long runs, so this code does not help';
      rleOut.innerHTML = '';
      rleOut.append(h('div', null, 'Encoded: ', h('code', null, enc || '–')), h('div', null, `${s.length} characters → ${enc.length} characters: ${verdict}.`));
      if (s.length) api.emit('bytes:rle', enc.length < s.length ? 1 : 0);
    }
    input.addEventListener('input', render); nIn.addEventListener('input', size); bitsSel.addEventListener('change', size); rleIn.addEventListener('input', rle);
    render(); size(); rle();
    return {};
  });
})();
