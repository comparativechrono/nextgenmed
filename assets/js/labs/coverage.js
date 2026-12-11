/* Lab "coverage": short-read sequencing reads millions of random 150-base pieces at once. How many reads do you
   need before every base has been read? And how sure can you be of each base? (Phred quality scores.)
   Lab "costchart": the falling cost of sequencing a human genome (NHGRI figures, 2001 to 2022). */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  LP.Labs.register('coverage', function (el, cfg, api) {
    const view = h('div');
    const seg = LP.segmented([['cov', 'Coverage'], ['phred', 'Quality scores']], 'cov', (v) => show(v), 'Part');
    el.append(seg, view);
    const a = covPart(api), b = phredPart(api);
    function show(v) { view.innerHTML = ''; view.append(v === 'cov' ? a.el : b.el); (v === 'cov' ? a : b).draw(); }
    show('cov');
    return { onShow: () => { a.draw(); } };
  });

  function covPart(api) {
    const L = 2000, R = 100;
    const el = h('div');
    el.append(h('h3', { style: 'margin-top:1rem' }, 'Sequence a small genome'),
      h('p', { class: 'lab-intro' }, 'This "genome" is a circle of 2,000 bases, like a tiny bacterial chromosome. Each read is 100 bases from a random place. Add reads and watch the depth (how many reads cover each base) build up. A red mark under the line shows bases that no read has covered yet.'));
    const canvas = h('canvas', { class: 'plot', role: 'img', 'aria-label': 'Reads and depth of coverage' });
    const stats = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    const add = (n) => h('button', { class: n === 10 ? 'btn' : 'btn ghost', type: 'button', onclick: () => addReads(n) }, 'Add ' + n + ' reads');
    const reset = h('button', { class: 'btn ghost small', type: 'button', onclick: () => { reads.length = 0; draw(); } }, 'Start again');
    el.append(h('div', { class: 'stage' }, canvas), h('div', { class: 'controls' }, add(10), add(100), add(500), reset), stats,
      h('p', { class: 'small muted' }, 'Depth = number of reads × read length ÷ genome length. If reads land at random, the fraction of bases missed is close to e^(−depth), a result from probability (the Poisson distribution).'));
    const reads = [];
    function addReads(n) { for (let i = 0; i < n; i++) reads.push(Math.floor(Math.random() * L)); draw(); api.emit('cov:reads', reads.length); const d = reads.length * R / L; api.emit('cov:depth', d); }
    function draw() {
      const narrow = (canvas.parentElement.clientWidth || 600) < 560, H = narrow ? 290 : 270, { ctx, w } = LP.fitCanvas(canvas, H);
      ctx.clearRect(0, 0, w, H);
      const depth = new Array(L).fill(0);
      for (const s of reads) for (let i = s; i < s + R; i++) depth[i % L]++;
      const x0 = 14, sx = (w - 28) / L, X = (i) => x0 + i * sx;
      ctx.font = '12px system-ui, sans-serif'; ctx.textBaseline = 'alphabetic';
      // the reads, piled up in rows: sorted by where they start and packed into the first row with room. A read that
      // runs past base 2,000 carries on from base 1, because the genome is a circle.
      const LANES = 11, laneEnd = new Array(LANES).fill(-1e9), firstStart = new Array(LANES).fill(1e9);
      let drawn = 0;
      ctx.fillStyle = '#0b5fa5';
      for (const s of reads.slice().sort((a, b) => a - b)) {
        const wrap = s + R - L;
        const lane = laneEnd.findIndex((end, k) => end < s - 3 && (wrap <= 0 || wrap < firstStart[k] - 3));
        if (lane < 0) continue;
        laneEnd[lane] = s + R; firstStart[lane] = Math.min(firstStart[lane], s); drawn++;
        const y = 22 + lane * 8;
        ctx.fillRect(X(s), y, Math.min(R, L - s) * sx, 5);
        if (wrap > 0) { ctx.fillRect(X(0), y, wrap * sx, 5); firstStart[lane] = Math.min(firstStart[lane], 0); }
      }
      ctx.fillStyle = '#44546f';
      ctx.fillText(reads.length ? (drawn < reads.length ? `reads, 100 bases each (${drawn} of ${reads.length} drawn)` : 'reads, 100 bases each') : 'no reads yet: add some', x0, 14);
      // depth of coverage, with bases no read has covered marked by a red strip under the line
      const maxD = Math.max(5, ...depth), base = 222, hgt = 92;
      for (let i = 0; i < L; i++) {
        if (depth[i] === 0) { ctx.fillStyle = 'rgba(200,16,46,.08)'; ctx.fillRect(X(i), base - hgt, Math.max(1, sx), hgt); ctx.fillStyle = '#c8102e'; ctx.fillRect(X(i), base + 2, Math.max(1, sx), 8); }
        else { ctx.fillStyle = '#17803a'; const y = (depth[i] / maxD) * hgt; ctx.fillRect(X(i), base - y, Math.max(1, sx), y); }
      }
      ctx.strokeStyle = '#9fb2c8'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x0, base + .5); ctx.lineTo(w - 14, base + .5); ctx.moveTo(x0, base - hgt + .5); ctx.lineTo(w - 14, base - hgt + .5); ctx.stroke();
      ctx.fillStyle = '#44546f';
      ctx.fillText('depth of coverage', x0, base - hgt - 6);
      ctx.textAlign = 'right'; ctx.fillText(maxD + ' reads deep', w - 14, base - hgt - 6); ctx.textAlign = 'left';
      // the genome, cut open and laid flat: base numbers along the bottom
      for (const t of [0, 500, 1000, 1500, 2000]) { ctx.textAlign = t === 0 ? 'left' : t === 2000 ? 'right' : 'center'; ctx.fillText(t.toLocaleString('en-GB'), X(t), base + 26); }
      ctx.textAlign = 'center'; ctx.fillText('position in the circular genome, opened out', w / 2, base + 44); ctx.textAlign = 'left';
      const missed = depth.filter((d) => d === 0).length, mean = reads.length * R / L;
      if (missed) { ctx.fillStyle = '#c8102e'; ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = narrow ? 'center' : 'right'; ctx.fillText('red: not read yet', narrow ? w / 2 : w - 14, base + (narrow ? 62 : 44)); ctx.textAlign = 'left'; }
      stats.textContent = `${reads.length} reads   mean depth ${mean.toFixed(1)}×   bases not covered: ${missed} of ${L} (${(100 * missed / L).toFixed(1)}%)   e^(−depth) predicts ${(100 * Math.exp(-mean)).toFixed(1)}%`;
    }
    return { el, draw };
  }

  function phredPart(api) {
    const el = h('div');
    el.append(h('h3', { style: 'margin-top:1rem' }, 'Phred quality scores'),
      h('p', { class: 'lab-intro' }, 'Every base a sequencer reads comes with a quality score, Q, that says how likely it is to be wrong: Q = −10 log₁₀(P), where P is the probability of an error. Try some values.'));
    const qIn = h('input', { type: 'range', min: 0, max: 50, step: 1, value: 30, 'aria-label': 'Quality score Q' });
    const out = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
    el.append(h('div', { class: 'controls' }, h('label', null, 'Q ', qIn)), out);
    qIn.addEventListener('input', () => { draw(); api.emit('phred:used', 1); });
    el.append(h('h3', { style: 'margin-top:1.2rem' }, 'Decode a FASTQ record'),
      h('p', { class: 'lab-intro' }, 'Sequencers store reads in FASTQ files. The fourth line holds one character per base: its ASCII code minus 33 is the quality score. So "I" (ASCII 73) means Q = 40. Click a character to decode it.'));
    const rec = ['@read_17 beta-globin', 'CTGACTCCTGAGGAGAAGTCTGCC', '+', 'IIIIIIHHHGGF?:5IIIIHH#5I'];
    const box = h('div', { class: 'fastq' });
    rec.forEach((line, i) => {
      const row = h('div', { class: 'fq-line' });
      if (i === 3) for (let k = 0; k < line.length; k++) { const c = line[k]; row.append(h('button', { type: 'button', class: 'fq-q', title: 'Decode ' + c, onclick: () => decode(c, k) }, c)); }
      else if (i === 1) row.append(LP.colourSeq(line));
      else row.textContent = line;
      box.append(row);
    });
    const dec = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' }, 'Click a quality character on the last line.');
    el.append(box, dec);
    function decode(c, k) {
      const a = c.charCodeAt(0), q = a - 33, p = Math.pow(10, -q / 10);
      dec.textContent = `Base ${k + 1} (${rec[1][k]}): '${c}' is ASCII ${a}, so Q = ${a} − 33 = ${q}, and the chance it is wrong is 10^(−${q}/10) = ${p >= 0.001 ? p.toPrecision(2) : LP.sf(p, 2)}` + (q < 20 ? '. That is a low-quality base: software may ignore it.' : '.');
      api.emit('phred:decode', 1);
    }
    function draw() {
      const q = +qIn.value, p = Math.pow(10, -q / 10);
      out.textContent = `Q = ${q}: P(error) = 10^(−${q}/10) = ${p >= 0.001 ? p.toPrecision(3) : LP.sf(p, 3)}, about 1 in ${LP.sf(1 / p, 3)}. Accuracy ${(100 * (1 - p)).toFixed(q >= 30 ? 3 : 1)}%.`;
    }
    draw();
    return { el, draw };
  }

  /* The cost per genome. Figures from the NHGRI Genome Sequencing Program (2001 to 2022), as collected in
     github.com/comparativechrono/sequencing-cost-visualisation: production costs, in US dollars. */
  const NHGRI = [[2001, 95263072], [2002, 70175437], [2003, 20442576], [2004, 14570807], [2005, 9413940], [2006, 8549122], [2007, 6547572], [2008, 342502], [2009, 108065], [2010, 54191], [2011, 10497], [2012, 7666], [2013, 5671], [2014, 4905], [2015, 1245], [2016, 1110], [2017, 1100], [2018, 1050], [2019, 942], [2020, 689], [2021, 562], [2022, 525]];
  LP.Labs.register('costchart', function (el, cfg, api) {
    el.append(h('h3', null, 'The cost of sequencing a human genome'),
      h('p', { class: 'lab-intro' }, 'Each point is the cost of sequencing one human genome, measured by the US National Human Genome Research Institute. The dashed line is Moore\'s law: the cost halving every two years, as computer chips did. Switch between a normal and a logarithmic scale.'));
    let log = false;
    const svg = LP.svg('svg', { class: 'plot', role: 'img', 'aria-label': 'Cost per genome by year' });
    const tip = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' }, 'Move over the chart to read the values.');
    const seg = LP.segmented([['lin', 'Normal scale'], ['log', 'Log scale']], 'lin', (v) => { log = v === 'log'; draw(); if (log) api.emit('cost:log', 1); }, 'Scale');
    el.append(h('div', { class: 'controls' }, seg), h('div', { class: 'stage' }, svg), tip,
      h('p', { class: 'small muted' }, 'Source: NHGRI Genome Sequencing Program (genome.gov), 2001 to 2022, as collected in the sequencing cost visualisation by Tim Hearn. Costs are in US dollars for a genome at about 30× depth.'));
    const moore = NHGRI.map(([y]) => [y, NHGRI[0][1] * Math.pow(0.5, (y - 2001) / 2)]);
    let ax = null;
    function draw() {
      ax = LP.chart(svg, { width: 680, height: 330, x: { min: 2000.5, max: 2022.5, label: 'year', ticks: [2001, 2004, 2007, 2010, 2013, 2016, 2019, 2022], fmt: String },
        y: log ? { min: 100, max: 1e9, log: true, label: 'US dollars per genome (log scale)' } : { min: 0, max: 1e8, label: 'US dollars per genome', fmt: (v) => v ? '$' + (v / 1e6) + 'm' : '0' },
        series: [{ points: moore, colour: '#9fb2c8', dash: '6 5', width: 2, label: "Moore's law" }, { points: NHGRI, colour: '#c8102e', dots: true, label: 'Cost per genome' }], legend: 'right',
        vlines: [{ x: 2008, label: 'short-read machines arrive', colour: '#6b46c1' }] });
    }
    svg.addEventListener('mousemove', (e) => {
      if (!ax) return;
      const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * (680 / r.width);
      const year = Math.round(ax.X.inv(x)); const pt = NHGRI.find((p) => p[0] === year);
      if (pt) tip.textContent = `${year}: $${pt[1].toLocaleString('en-GB')} per genome (Moore's law would predict $${Math.round(NHGRI[0][1] * Math.pow(0.5, (year - 2001) / 2)).toLocaleString('en-GB')})`;
    });
    draw();
    return { onShow: draw };
  });
})();
