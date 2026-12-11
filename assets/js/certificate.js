/* The certificate. Everything here comes from this browser's own record of your progress: nothing is sent anywhere,
   and nothing is verified by anyone. Put your name in and print it, or save it as a PDF. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const box = document.getElementById('cert');
  if (!box) return;
  const nameIn = document.getElementById('cert-name');
  const who = document.getElementById('cert-who');
  const list = document.getElementById('cert-list');
  const sum = document.getElementById('cert-sum');
  const dateEl = document.getElementById('cert-date');

  const saved = LP.store.get('name', '');
  if (saved && nameIn) { nameIn.value = saved; who.textContent = saved; }
  if (nameIn) nameIn.addEventListener('input', () => { who.textContent = nameIn.value.trim() || 'your name'; LP.store.set('name', nameIn.value.trim()); });

  let n = 0, hours = 0;
  for (const m of LP.modules) {
    const p = LP.moduleProgress(m.slug), done = p.finished || p.done >= 0.999;
    if (done) { n++; hours += 1.5; }
    list.append(h('li', { class: done ? '' : 'not' }, m.n + '. ' + m.title));
  }
  sum.textContent = n === 0 ? 'You haven\'t finished any modules yet. Come back when you\'ve finished one.'
    : n === LP.modules.length ? 'has completed all twelve modules of Launchpad for Next Generation Medicine, about 18 hours of study.'
      : 'has completed ' + n + ' of the twelve modules of Launchpad for Next Generation Medicine, about ' + hours.toFixed(0) + ' hours of study.';
  dateEl.textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const printBtn = document.getElementById('cert-print');
  if (printBtn) printBtn.addEventListener('click', () => window.print());
})();
