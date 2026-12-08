/* The teachers page: the specification matrix. Every specification point each module is matched to, filterable by
   specification, and printable. Built from the same data the modules use, so it cannot drift out of step. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const box = document.getElementById('matrix');
  if (!box) return;
  const bar = document.getElementById('spec-filter');
  let current = 'all';

  const rows = [];
  for (const m of LP.modules) for (const [key, ref, topic] of m.spec) rows.push({ m, key, ref, topic });

  function draw() {
    box.innerHTML = '';
    const specs = current === 'all' ? Object.keys(LP.specs) : [current];
    for (const key of specs) {
      const s = LP.specs[key], mine = rows.filter((r) => r.key === key);
      if (!mine.length) continue;
      const t = h('table');
      t.append(h('thead', null, h('tr', null, h('th', { scope: 'col', style: 'width:5.5rem' }, 'Module'), h('th', { scope: 'col', style: 'width:9rem' }, 'Reference'), h('th', { scope: 'col' }, 'Content'))));
      const tb = h('tbody');
      for (const r of mine) tb.append(h('tr', null,
        h('td', null, h('a', { href: 'launchpad/' + r.m.slug + '.html' }, String(r.m.n))),
        h('td', null, h('code', null, r.ref)),
        h('td', null, r.topic)));
      t.append(tb);
      box.append(h('section', { class: 'spec-block ' + s.strand },
        h('h3', null, s.board + ' ' + s.subject + ' ', h('span', null, s.code)),
        h('p', { class: 'small muted' }, 'Checked against the published specification, ' + s.version + '. Always check the current version on the board’s website.'),
        h('div', { class: 'table' }, t)));
    }
  }
  if (bar) {
    const make = (key, label) => {
      const b = h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': String(key === 'all') }, label);
      b.addEventListener('click', () => { current = key; for (const x of bar.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b)); draw(); });
      return b;
    };
    bar.append(make('all', 'All specifications'), ...Object.entries(LP.specs).map(([k, s]) => make(k, s.board === 'All boards' ? 'Maths' : s.board + ' ' + s.subject.replace(' A', ''))));
  }
  draw();

  /* A summary table: which module covers which subject, for planning. */
  const plan = document.getElementById('plan');
  if (plan) {
    const t = h('table');
    t.append(h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Module'), h('th', { scope: 'col' }, 'Title'), h('th', { scope: 'col' }, 'Subjects'), h('th', { scope: 'col', class: 'num' }, 'About'))));
    const tb = h('tbody');
    for (const m of LP.modules) {
      const subs = [...new Set(m.chapters.flatMap((c) => c[2]))].map((s) => LP.subjects[s].short).join(', ');
      tb.append(h('tr', null, h('td', null, String(m.n)), h('td', null, h('a', { href: 'launchpad/' + m.slug + '.html' }, m.title)), h('td', null, subs), h('td', { class: 'num' }, '90 min')));
    }
    t.append(tb);
    plan.append(t);
  }
})();
