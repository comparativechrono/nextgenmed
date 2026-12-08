/* Lab "excel": what happens when a spreadsheet guesses what your data mean. Gene symbols such as SEPT2 and MARCH1
   look like dates; identifiers such as 2310009E13 look like numbers in scientific notation. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const MONTHS = { JAN: 'Jan', FEB: 'Feb', MAR: 'Mar', MARCH: 'Mar', APR: 'Apr', MAY: 'May', JUN: 'Jun', JUL: 'Jul', AUG: 'Aug', SEP: 'Sep', SEPT: 'Sep', OCT: 'Oct', NOV: 'Nov', DEC: 'Dec' };
  const NEW = { SEPT: 'SEPTIN', MARCH: 'MARCHF', DEC1: 'DELEC1' };
  /* Imitates a spreadsheet's automatic conversion on import. */
  function guess(s) {
    const t = s.trim();
    let m = t.match(/^(JAN|FEB|MARCH|MAR|APR|MAY|JUN|JUL|AUG|SEPT|SEP|OCT|NOV|DEC)(\d{1,2})$/i);
    if (m && +m[2] >= 1 && +m[2] <= 31) return { v: `${+m[2]}-${MONTHS[m[1].toUpperCase()]}`, why: 'read as a date' };
    m = t.match(/^(\d+)E(\d+)$/i);
    if (m) { const x = Number(m[1]) * Math.pow(10, +m[2]); return { v: x.toExponential(2).replace('e+', 'E+').toUpperCase(), why: 'read as a number in scientific notation' }; }
    if (/^0\d+$/.test(t)) return { v: String(+t), why: 'read as a number: the leading zeros are lost' };
    return null;
  }
  const rename = (g) => { const m = g.match(/^(SEPT|MARCH)(\d+)$/i); if (m) return NEW[m[1].toUpperCase()] + m[2]; if (/^DEC1$/i.test(g)) return NEW.DEC1; return null; };

  LP.Labs.register('excel', function (el, cfg, api) {
    el.append(h('h3', null, cfg.title || 'Open a gene list in a spreadsheet'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'Here is part of a list of genes from an experiment, as a scientist might save it. Open it the way a spreadsheet does by default, guessing the type of each cell, and see what happens. You can edit the list.'));
    const list = cfg.genes || ['TP53', 'SEPT2', 'BRCA1', 'MARCH1', 'CFTR', 'DEC1', 'SEPT9', 'HBB', 'MARCH5', 'OCT4', '2310009E13', '00451', 'APOE', 'SEPT7'];
    const ta = h('textarea', { class: 'seq-input', rows: 7, 'aria-label': 'Gene list, one per line', spellcheck: 'false' }, list.join('\n'));
    const open = h('button', { class: 'btn', type: 'button' }, 'Open in a spreadsheet');
    const asText = h('button', { class: 'btn ghost', type: 'button' }, 'Import every column as text');
    const out = h('div', { style: 'overflow-x:auto' });
    const say = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' }, 'Press "Open in a spreadsheet".');
    el.append(ta, h('div', { class: 'controls' }, open, asText), out, say);
    function show(mode) {
      const genes = ta.value.split(/\n+/).map((x) => x.trim()).filter(Boolean);
      const t = h('table', { class: 'chi-table xl' }, h('tr', null, h('th', null, 'Row'), h('th', null, 'What was saved'), h('th', null, 'What the spreadsheet shows'), h('th', null, 'What happened'), h('th', null, 'Name since 2020')));
      let bad = 0;
      genes.forEach((g, i) => {
        const r = mode === 'text' ? null : guess(g); if (r) bad++;
        const nn = rename(g);
        t.append(h('tr', { class: r ? 'bad' : '' }, h('td', null, String(i + 2)), h('td', null, h('code', null, g)), h('td', null, h('code', null, r ? r.v : g)), h('td', null, r ? r.why : 'unchanged'), h('td', null, nn ? h('code', null, nn) : '')));
      });
      out.innerHTML = ''; out.append(t);
      if (mode === 'text') { say.textContent = 'Imported as text, every symbol is kept exactly as it was saved. Since 2023, some spreadsheet programs also let you switch automatic conversion off.'; api.emit('excel:fixed', 1); }
      else { say.textContent = `${bad} of ${genes.length} entries were changed without any warning. Worse, the spreadsheet stores a date as a number, so the original symbol is lost: once the file has been saved and shared, the change cannot always be undone.`; api.emit('excel:convert', bad); }
    }
    open.addEventListener('click', () => show('guess'));
    asText.addEventListener('click', () => show('text'));
    return {};
  });
})();
