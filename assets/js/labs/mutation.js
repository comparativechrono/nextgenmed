/* Lab "mutation": change one base of the beta-globin coding sequence and see what happens to the protein.
   The change is named the way a laboratory report names it (HGVS nomenclature), counting from the A of ATG. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const A3 = (a) => (a === '*' ? 'Ter' : LP.AA3[a]);

  LP.Labs.register('mutation', async function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'Spot the mutation'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'The coding sequence of beta-globin, codon by codon, with the amino acid under each. Click a base, then change, delete or add one. Or try one of the real variants below.'));
    let d;
    try { d = await LP.data('hbb.json'); } catch (e) { el.append(h('p', { class: 'lab-error' }, 'The gene could not be loaded.')); return {}; }
    const mrna = d.exons.map(([a, b]) => d.gene.slice(a, b + 1)).join('');
    const REF = mrna.slice(d.cdsStart);                 // coding sequence and the 3′ untranslated region after it
    const CDS = (d.protein.length + 1) * 3;             // 147 codons and the stop codon: 444 bases
    const tr = (s) => { let p = ''; for (let i = 0; i + 2 < s.length; i += 3) p += LP.CODE[s.slice(i, i + 3)] || 'X'; return p; };
    const refP = tr(REF);                               // read on past the stop, for comparison

    const presets = cfg.presets || [
      { key: 'sickle', label: 'Sickle cell', pos: 20, del: 1, ins: 'T', note: 'The sickle cell variant, HbS.' },
      { key: 'hbc', label: 'Haemoglobin C', pos: 19, del: 1, ins: 'A', note: 'Haemoglobin C, HbC: the same codon, a different change.' },
      { key: 'thal-ns', label: 'Beta-thalassaemia: a stop', pos: 118, del: 1, ins: 'T', note: 'A common cause of beta-thalassaemia around the Mediterranean.' },
      { key: 'thal-fs', label: 'Beta-thalassaemia: four bases lost', pos: 126, del: 4, ins: '', note: 'A common cause of beta-thalassaemia in China and South-East Asia.' }
    ];
    const box = h('div', { class: 'codons', role: 'group', 'aria-label': 'Coding sequence, codon by codon' });
    const where = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' }, 'Click a base to choose it.');
    const subBtns = 'ACGT'.split('').map((b) => h('button', { class: 'btn small base-' + b, type: 'button', disabled: true, onclick: () => apply(sel, 1, b) }, b));
    const delBtn = h('button', { class: 'btn ghost small', type: 'button', disabled: true, onclick: () => apply(sel, 1, '') }, 'Delete it');
    const insSel = h('select', { 'aria-label': 'Base to add' }, ...'ACGT'.split('').map((b) => h('option', { value: b }, b)));
    const insBtn = h('button', { class: 'btn ghost small', type: 'button', disabled: true, onclick: () => apply(sel + 1, 0, insSel.value) }, 'Add a base after it:');
    const resetBtn = h('button', { class: 'btn ghost small', type: 'button', onclick: () => { variant = null; sel = -1; render(); where.textContent = 'Back to the normal sequence. Click a base to choose it.'; } }, 'Back to normal');
    const result = h('div');
    el.append(h('p', { class: 'small', style: 'margin:.2rem 0 .4rem' }, h('b', null, 'Real variants: ')),
      h('div', { class: 'controls', style: 'margin-top:0' }, ...presets.map((p) => h('button', { class: 'btn ghost small', type: 'button', onclick: () => { sel = p.pos - 1; apply(p.pos - 1, p.del, p.ins, p); } }, p.label))),
      box, where,
      h('div', { class: 'controls' }, h('span', { class: 'small' }, 'Change it to'), ...subBtns, delBtn, insBtn, insSel, resetBtn), result);

    let variant = null, sel = -1;
    const cur = () => (variant ? REF.slice(0, variant.pos) + variant.ins + REF.slice(variant.pos + variant.del) : REF);
    // the position in the normal sequence of base i of the current sequence
    const toRef = (i) => (!variant || i < variant.pos ? i : i < variant.pos + variant.ins.length ? variant.pos : i - variant.ins.length + variant.del);

    function render() {
      const s = cur(), p = tr(s);
      const stop = p.indexOf('*'), show = Math.min(Math.floor(s.length / 3), Math.max(CDS / 3, stop + 1));
      box.innerHTML = '';
      for (let j = 0; j < show; j++) {
        const cod = s.slice(3 * j, 3 * j + 3), aa = p[j];
        const c = h('div', { class: 'codon' });
        if (stop >= 0 && j > stop) c.classList.add('off');
        else if (aa === '*') c.classList.add('stop');
        else if (variant && aa !== refP[j]) c.classList.add('diff');
        if (3 * j >= CDS) c.classList.add('utr');
        const bases = h('span', { class: 'bases' });
        for (let k = 0; k < 3; k++) {
          const i = 3 * j + k, inCDS = toRef(i) < CDS;
          const b = h('button', { type: 'button', class: 'base-' + cod[k], 'aria-label': `Base ${i + 1}, ${cod[k]}` }, cod[k]);
          if (variant && i >= variant.pos && i < variant.pos + variant.ins.length) b.classList.add('chg');
          if (!variant && i === sel) b.classList.add('sel');
          if (!inCDS) b.disabled = true;
          b.addEventListener('click', () => choose(toRef(i)));
          bases.append(b);
        }
        c.append(bases, h('span', { class: 'aa' }, aa === '*' ? 'Stop' : LP.AA3[aa] || '?'));
        box.append(c);
      }
      for (const b of [...subBtns, delBtn, insBtn]) b.disabled = sel < 0;
      if (sel >= 0) subBtns.forEach((b, k) => { b.disabled = 'ACGT'[k] === REF[sel]; });
      showResult();
    }
    function choose(i) {
      if (variant) variant = null;
      sel = i; render();
      const j = Math.floor(i / 3);
      where.textContent = `Base c.${i + 1}: ${REF[i]}, position ${i % 3 + 1} of codon ${j + 1} (${REF.slice(3 * j, 3 * j + 3)}, ${LP.AANAME[refP[j]] || 'stop'}). Now choose a change.`;
      const btn = box.querySelectorAll('.codon')[j].querySelectorAll('button')[i % 3]; if (btn) btn.focus();
    }
    function apply(pos, del, ins, preset) {
      if (pos < 0) return;
      variant = { pos, del, ins, preset };
      sel = -1; render();
      where.textContent = preset ? preset.note : 'Here is the effect of your change.';
    }

    /* Name and classify the variant. */
    function describe(v) {
      const s = cur(), p = tr(s), pStop = p.indexOf('*');
      let { pos, del, ins } = v, cdot;
      const net = ins.length - del;
      if (del === 1 && ins.length === 1) cdot = `c.${pos + 1}${REF[pos]}>${ins}`;
      else if (ins === '') { // deletion: name it at the most 3′ position possible
        while (REF[pos] === REF[pos + del]) pos++;
        cdot = del === 1 ? `c.${pos + 1}del` : `c.${pos + 1}_${pos + del}del`;
      } else if (del === 0 && ins.length === 1) {
        while (REF[pos] === ins) pos++;
        cdot = REF[pos - 1] === ins ? `c.${pos}dup` : `c.${pos}_${pos + 1}ins${ins}`;
      } else cdot = `c.${pos + 1}_${pos + del}delins${ins}`;
      const first = [...p].findIndex((a, k) => a !== refP[k]);
      const n = first + 1;
      const out = { cdot };
      if (first < 0 || first > CDS / 3 - 1) { // no amino acid changes before the normal stop
        const j = Math.floor(v.pos / 3);
        return Object.assign(out, { type: 'silent', pdot: `p.${A3(refP[j])}${j + 1}=`, text: refP[j] === '*' ? 'Silent: the stop codon is still a stop codon, so the protein is unchanged.' : `Silent: the codon still codes for ${LP.AANAME[refP[j]]}, because the genetic code has more than one codon for most amino acids. The protein is unchanged.` });
      }
      if (first === 0) return Object.assign(out, { type: 'startloss', pdot: 'p.Met1?', text: 'The start codon is lost. The ribosome cannot start reading here, so probably no beta-globin is made.' });
      if (net % 3 !== 0) {
        const ext = pStop >= first ? `Ter${pStop - first + 1}` : 'Ter?';
        if (p[first] === '*') return Object.assign(out, { type: 'frameshift', pdot: `p.${A3(refP[first])}${n}Ter`, text: `Frameshift: the reading frame shifts and the very next codon is a stop. The protein would be cut short after ${first} amino acids.` });
        return Object.assign(out, { type: 'frameshift', pdot: `p.${A3(refP[first])}${n}${A3(p[first])}fs${ext}`, text: `Frameshift: ${Math.abs(net)} base${Math.abs(net) === 1 ? '' : 's'} ${net > 0 ? 'added' : 'lost'}, which is not a multiple of three, so every codon after the change is read in the wrong frame. ${pStop >= 0 ? `Wrong amino acids are added until a stop codon turns up by chance, ${pStop - first + 1} codons later.` : ''} Instead of 147 amino acids the protein has ${first} right ones${pStop > first ? ` and ${pStop - first} wrong ones` : ''}.` });
      }
      if (p[first] === '*') return Object.assign(out, { type: 'nonsense', pdot: `p.${A3(refP[first])}${n}Ter`, text: `Nonsense: codon ${n} now reads as a stop codon, so the protein would end after ${first} of its 147 amino acids. In the cell, an mRNA with an early stop like this is usually destroyed before much protein is made.` });
      if (refP[first] === '*') return Object.assign(out, { type: 'stoploss', pdot: `p.Ter${n}${A3(p[first])}ext${pStop > first ? 'Ter' + (pStop - first) : 'Ter?'}`, text: 'The stop codon is lost, so the ribosome reads on into the next part of the mRNA and the protein is made too long.' });
      if (net !== 0) return Object.assign(out, { type: 'inframe', pdot: `p.${A3(refP[first])}${n}…`, text: 'An in-frame change: whole codons are added or lost, so the frame is kept. The protein gains or loses amino acids but the rest is read correctly.' });
      const a = refP[first], b = p[first];
      return Object.assign(out, { type: 'missense', pdot: `p.${A3(a)}${n}${A3(b)}`, text: `Missense: amino acid ${n} changes from ${LP.AANAME[a]} (${LP.AACLASS[a]}) to ${LP.AANAME[b]} (${LP.AACLASS[b]}). Whether this matters depends on where it is in the protein and how different the two amino acids are.` });
    }
    const NAMES = { silent: 'Silent (synonymous)', missense: 'Missense', nonsense: 'Nonsense', frameshift: 'Frameshift', startloss: 'Start lost', stoploss: 'Stop lost', inframe: 'In-frame' };
    function showResult() {
      result.innerHTML = '';
      if (!variant) return;
      const r = describe(variant);
      result.append(h('div', { class: 'mut-result ' + r.type },
        h('p', { class: 'verdict-big' }, NAMES[r.type]),
        h('p', { class: 'hgvs' }, r.cdot + '   ' + r.pdot),
        h('p', null, r.text)));
      api.emit('mut:' + r.type, 1);
      if (variant.preset) api.emit('mut:' + variant.preset.key, 1);
    }
    render();
    return {};
  });
})();
