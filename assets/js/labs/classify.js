/* Lab "classify": weigh the evidence about a variant the way UK laboratories do. Each piece of evidence has a
   strength worth points (ACGS 2024 guidelines, after Tavtigian and colleagues); the total gives the class. Behind the
   points is Bayes' theorem: each strength multiplies the odds that the variant causes the condition. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const PATH = [
    ['PVS1', 8, 'Very strong', 'The variant stops the gene working (a stop codon, a frameshift, or a broken splice site), in a gene where loss of function is known to cause the condition.'],
    ['PS2', 4, 'Strong', 'It is new in the patient (de novo): both parents were tested and do not have it, and the condition is not in the family.'],
    ['PS3', 4, 'Strong', 'Laboratory experiments show that the protein made from it does not work properly.'],
    ['PS4', 4, 'Strong', 'It is far more common in people with the condition than in people without it.'],
    ['PM1', 2, 'Moderate', 'It is in a key part of the protein where many other harmful variants are found (a hot spot).'],
    ['PM2', 2, 'Moderate', 'It is absent from large databases of healthy people, or extremely rare.'],
    ['PM5', 2, 'Moderate', 'A different amino acid change at the same position is known to cause the condition.'],
    ['PP1', 1, 'Supporting', 'In the family, it is passed down together with the condition.'],
    ['PP3', 1, 'Supporting', 'Computer programs predict that it damages the protein.'],
    ['PP4', 1, 'Supporting', 'The patient\'s features fit this gene very well.']
  ];
  const BEN = [
    ['BA1', null, 'Stand-alone', 'More than 5% of people in a large population database carry it: far too common to cause a rare condition.'],
    ['BS1', -4, 'Strong', 'It is more common in the population than the condition is.'],
    ['BS2', -4, 'Strong', 'It is seen in healthy adults who would certainly have the condition by now if it were harmful.'],
    ['BS3', -4, 'Strong', 'Laboratory experiments show that the protein works normally.'],
    ['BP4', -1, 'Supporting', 'Computer programs predict no effect on the protein.'],
    ['BP7', -1, 'Supporting', 'It is a silent change, predicted not to affect splicing.']
  ];
  const CLASSES = [
    { key: 'p', name: 'Pathogenic', min: 10, colour: '#c8102e', text: 'Strong enough to be used in the patient\'s care: to confirm a diagnosis, and to offer testing to relatives.' },
    { key: 'lp', name: 'Likely pathogenic', min: 6, colour: '#e08a00', text: 'Treated like pathogenic in practice: at least 90% likely to cause the condition.' },
    { key: 'vus', name: 'Uncertain significance (VUS)', min: 0, colour: '#6b7a90', text: 'Not enough evidence either way. A VUS should not be used to make decisions about care; it may be reclassified when more evidence arrives.' },
    { key: 'lb', name: 'Likely benign', min: -5, colour: '#3f8fd2', text: 'Very unlikely to cause the condition.' },
    { key: 'b', name: 'Benign', min: -Infinity, colour: '#0b5fa5', text: 'Does not cause the condition.' }
  ];

  LP.Labs.register('classify', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'Does this variant cause the condition?'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'Tick each piece of evidence that applies to the variant. Each is worth points according to its strength; the total decides the classification. Simplified from the UK guidelines (ACGS 2024), which add rules about when each piece of evidence can be used.'));
    const boxes = [];
    const group = (title, list) => h('fieldset', null, h('legend', null, title), ...list.map(([code, pts, strength, text]) => {
      const inp = h('input', { type: 'checkbox', value: code }); boxes.push([inp, code, pts]);
      inp.addEventListener('change', update);
      return h('label', { class: 'ev' }, inp, h('span', null, h('code', null, code + ', ' + strength.toLowerCase()), text), h('span', { class: 'pts ' + (pts == null || pts < 0 ? 'b' : 'p') }, pts == null ? 'benign' : (pts > 0 ? '+' : '−') + Math.abs(pts)));
    }));
    const scale = LP.svg('svg', { class: 'plot', viewBox: '0 0 640 78', role: 'img', 'aria-label': 'Points scale' });
    const verdict = h('div', { class: 'mut-result', role: 'status', 'aria-live': 'polite' });
    const clear = h('button', { class: 'btn ghost small', type: 'button', onclick: () => { boxes.forEach(([i]) => { i.checked = false; }); update(); } }, 'Clear all');
    el.append(h('div', { class: 'evidence-cols' }, group('Evidence that it causes the condition', PATH), group('Evidence that it does not', BEN)),
      h('div', { class: 'stage', style: 'margin-top:.8rem' }, scale), verdict, h('div', { class: 'controls' }, clear));

    // the points scale, from -8 to +16
    const lo = -8, hi = 16, x = (v) => 20 + (Math.max(lo, Math.min(hi, v)) - lo) * 600 / (hi - lo), S = LP.svg;
    const add = (t, a, txt) => { const e = S(t, a); if (txt != null) e.textContent = txt; scale.append(e); return e; };
    const bands = [[-8, -5.5, 4], [-5.5, -0.5, 3], [-0.5, 5.5, 2], [5.5, 9.5, 1], [9.5, 16, 0]];
    for (const [a, b, k] of bands) {
      add('rect', { x: x(a), y: 20, width: x(b) - x(a), height: 22, fill: CLASSES[k].colour, opacity: 0.85 });
      add('text', { x: (x(a) + x(b)) / 2, y: 35, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#fff' }, ['P', 'LP', 'VUS', 'LB', 'B'][k]);
    }
    for (let v = lo; v <= hi; v += 2) add('text', { x: x(v), y: 58, 'text-anchor': 'middle', 'font-size': 11, fill: '#44546f' }, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v));
    const marker = add('path', { d: 'M0 0 l-7 -11 h14 z', fill: '#13223b' });
    add('text', { x: 20, y: 74, 'font-size': 11, fill: '#44546f' }, 'points');

    function update() {
      const on = boxes.filter(([i]) => i.checked);
      const ba1 = on.some(([, c]) => c === 'BA1');
      const pts = on.reduce((t, [, , p]) => t + (p || 0), 0);
      const cls = ba1 ? CLASSES[4] : CLASSES.find((c) => pts >= c.min);
      marker.setAttribute('transform', `translate(${x(pts)},19)`);
      verdict.innerHTML = '';
      verdict.style.borderColor = cls.colour;
      if (!on.length) { verdict.append(h('p', null, 'No evidence ticked: 0 points, so a variant starts as uncertain.')); return; }
      // the Bayesian model behind the points: prior 10%; each point multiplies the odds by 350^(1/8), about 2.08
      const odds = Math.pow(350, pts / 8), prior = 0.1, post = odds * prior / ((odds - 1) * prior + 1);
      const pct = post > 0.999 ? '> 99.9' : post < 0.001 ? '< 0.1' : LP.sf(post * 100, 2);
      verdict.append(h('p', { class: 'verdict-big', style: 'color:' + cls.colour }, cls.name),
        h('p', { class: 'hgvs' }, ba1 ? 'BA1: benign on its own' : `${on.map(([, c]) => c).join(' + ')} = ${pts > 0 ? '+' : pts < 0 ? '−' : ''}${Math.abs(pts)} points`),
        h('p', null, cls.text),
        ba1 ? '' : h('p', { class: 'small muted' }, `On the probability model behind the points (a starting chance of 10%, with each point multiplying the odds by about 2.08), this evidence makes the chance that the variant causes the condition ${/^[<>]/.test(pct) ? '' : 'about '}${pct}%.`));
      api.emit('classify:' + cls.key, 1);
      api.emit('classify:points', pts);
    }
    update();
    return {};
  });
})();
