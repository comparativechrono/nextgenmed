/* The course map: the twelve modules, each with its guide, its subjects and how far you have got. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const list = document.getElementById('module-list');
  if (!list) return;
  const bar = document.getElementById('overall');
  let done = 0;
  for (const m of LP.modules) {
    const prog = LP.moduleProgress(m.slug), p = Math.round((prog.done || 0) * 100);
    done += p;
    const c = LP.careerById[m.guide] || {};
    const subjects = [...new Set(m.chapters.flatMap((ch) => ch[2]))];
    list.append(h('li', null, h('a', { class: 'mcard' + (p >= 100 ? ' complete' : p > 0 ? ' started' : ''), href: m.slug + '.html' },
      h('img', { class: 'avatar', src: LP.avatar(m.guide, 160), alt: '', loading: 'lazy', width: 160, height: 160 }),
      h('div', { class: 'mcard-body' },
        h('p', { class: 'mcard-who' }, 'Module ' + m.n + ', with the ' + LP.lower(c.title || m.guide)),
        h('h3', null, m.title),
        h('p', { class: 'mcard-line' }, m.line),
        LP.chips(subjects),
        h('p', { class: 'mcard-prog' }, h('span', { class: 'bar' }, h('i', { style: 'width:' + p + '%' })), h('b', null, p >= 100 ? 'Finished' : p > 0 ? p + '% done' : 'Not started'))))));
  }
  const overall = Math.round(done / LP.modules.length);
  if (bar) {
    bar.querySelector('i').style.width = overall + '%';
    document.getElementById('overall-text').textContent = overall === 0
      ? 'You haven\'t started yet. Module 1 is a good place to begin.'
      : overall >= 100 ? 'You\'ve finished the whole course, so you can now print your certificate.' : overall + '% of the course done. Your progress is saved in this browser.';
  }
  const cert = document.getElementById('cert-link');
  if (cert && overall > 0) cert.hidden = false;
})();
