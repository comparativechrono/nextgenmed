/* The careers page: twelve profiles, a filter by subject, and a short quiz that suggests where to start. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const list = document.getElementById('career-list');
  if (!list) return;

  /* --- the profiles --- */
  function card(c) {
    const m = LP.modules.find((x) => x.n === c.module);
    return h('article', { class: 'career', id: c.id, 'data-subjects': c.subjects.join(' ') },
      h('div', { class: 'career-top' },
        h('img', { class: 'avatar', src: LP.avatar(c.id, 480), alt: '', width: 200, height: 200, loading: 'lazy' }),
        h('div', null,
          h('h2', null, c.title),
          h('p', { class: 'lede' }, c.line),
          LP.chips(c.subjects))),
      h('p', null, c.about),
      h('h3', null, 'A day might include'),
      h('ul', null, ...c.day.map((d) => h('li', null, d))),
      h('h3', null, 'How you get there'),
      h('ol', { class: 'route' }, ...c.route.map((r) => h('li', null, r))),
      h('p', { class: 'career-links' }, ...c.links.map(([t, u]) => h('a', { href: u, rel: 'noopener' }, t)),
        m ? h('a', { href: 'launchpad/' + m.slug + '.html', class: 'go' }, 'Meet them in module ' + m.n) : ''));
  }
  for (const c of LP.careers) list.append(card(c));

  /* --- filter by subject --- */
  const filter = document.getElementById('subject-filter');
  if (filter) {
    const count = h('p', { class: 'small muted', role: 'status', 'aria-live': 'polite' });
    const make = (key, label) => {
      const b = h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': String(key === 'all') }, label);
      b.addEventListener('click', () => {
        for (const x of filter.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
        let n = 0;
        for (const el of list.children) {
          const show = key === 'all' || el.dataset.subjects.split(' ').includes(key);
          el.hidden = !show; if (show) n++;
        }
        count.textContent = key === 'all' ? '' : n + ' of the twelve use ' + LP.subjects[key].name.toLowerCase() + ' a lot.';
      });
      return b;
    };
    filter.append(make('all', 'All twelve'), ...Object.entries(LP.subjects).map(([k, s]) => make(k, s.name)), count);
  }

  /* --- the quiz --- */
  const quiz = document.getElementById('quiz');
  if (!quiz) return;
  const Q = [
    { q: 'Which of these would you rather spend a morning doing?', a: [
      ['Talking with people and explaining things', { 'genetic-counsellor': 3, 'science-communicator': 3, 'medical-student': 2, 'consultant-geneticist': 2 }],
      ['Making something work at a bench', { 'laboratory-technician': 3, 'phd-student': 2, 'drug-discovery-scientist': 2, 'laboratory-manager': 1 }],
      ['Writing code to answer a question', { bioinformatician: 3, biocurator: 2, 'clinical-scientist': 1 }],
      ['Working out why the numbers do not add up', { 'clinical-scientist': 3, bioinformatician: 2, biocurator: 2, 'drug-discovery-scientist': 1 }]] },
    { q: 'Which subject do you enjoy most?', a: [
      ['Biology', { 'medical-student': 2, 'laboratory-technician': 2, 'clinical-scientist': 2, 'consultant-geneticist': 2, 'phd-student': 1 }],
      ['Chemistry', { 'drug-discovery-scientist': 3, 'clinical-lecturer': 1, 'laboratory-technician': 1 }],
      ['Computer science', { bioinformatician: 3, biocurator: 3 }],
      ['Maths', { bioinformatician: 2, 'clinical-scientist': 2, 'genetic-counsellor': 1, 'science-communicator': 1 }]] },
    { q: 'How close to patients would you like to be?', a: [
      ['In the room with them', { 'medical-student': 3, 'genetic-counsellor': 3, 'consultant-geneticist': 3, 'clinical-lecturer': 2 }],
      ['Behind the scenes, but working on their samples', { 'laboratory-technician': 3, 'clinical-scientist': 3, 'laboratory-manager': 2 }],
      ['Working on things that will help patients in years to come', { 'phd-student': 3, 'drug-discovery-scientist': 3, 'biocurator': 2, 'clinical-lecturer': 2 }],
      ['Helping everyone understand it', { 'science-communicator': 3, 'genetic-counsellor': 1 }]] },
    { q: 'What sort of plan appeals to you?', a: [
      ['Start earning and training at the same time', { 'laboratory-technician': 3, 'laboratory-manager': 1, 'science-communicator': 1 }],
      ['A degree, then a paid NHS training scheme', { 'clinical-scientist': 3, bioinformatician: 2, 'genetic-counsellor': 2 }],
      ['A long training with a lot of responsibility at the end', { 'medical-student': 3, 'consultant-geneticist': 3, 'clinical-lecturer': 3 }],
      ['A degree, then research, and see where the questions lead', { 'phd-student': 3, 'drug-discovery-scientist': 2, biocurator: 2 }]] },
    { q: 'Finish the sentence: the best thing about science is…', a: [
      ['…the moment something finally works', { 'phd-student': 3, 'laboratory-technician': 2, 'drug-discovery-scientist': 2 }],
      ['…that it helps real people, today', { 'medical-student': 2, 'clinical-scientist': 2, 'genetic-counsellor': 2, 'consultant-geneticist': 2 }],
      ['…puzzles, patterns and tidy answers', { bioinformatician: 3, biocurator: 3, 'clinical-scientist': 1 }],
      ['…that there is always more to find out, and to tell people about', { 'science-communicator': 3, 'clinical-lecturer': 2, 'phd-student': 1 }]] }
  ];
  let step = 0; const score = {};
  const body = h('div');
  const out = h('div', { class: 'quiz-out', role: 'status', 'aria-live': 'polite' });
  quiz.append(body, out);
  function ask() {
    body.innerHTML = ''; out.innerHTML = '';
    if (step >= Q.length) return result();
    const q = Q[step];
    body.append(h('p', { class: 'quiz-n' }, 'Question ' + (step + 1) + ' of ' + Q.length), h('h3', null, q.q),
      h('div', { class: 'quiz-opts' }, ...q.a.map(([text, pts]) => h('button', { class: 'btn ghost', type: 'button', onclick: () => { for (const k in pts) score[k] = (score[k] || 0) + pts[k]; step++; ask(); } }, text))));
  }
  function result() {
    const best = Object.entries(score).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => LP.careerById[id]);
    body.append(h('h3', null, 'Three to look at first'),
      h('ul', { class: 'quiz-res' }, ...best.map((c) => {
        const m = LP.modules.find((x) => x.n === c.module);
        return h('li', null, h('a', { href: '#' + c.id }, h('img', { src: LP.avatar(c.id, 160), alt: '', width: 72, height: 72 }), h('b', null, c.title)), h('span', null, c.line),
          h('a', { class: 'go', href: 'launchpad/' + m.slug + '.html' }, 'Module ' + m.n + ': ' + m.title));
      })),
      h('p', { class: 'small muted' }, 'This is a conversation starter, not a test. Nobody has to decide now, and most people in these jobs did not plan them at your age.'),
      h('p', null, h('button', { class: 'btn ghost small', type: 'button', onclick: () => { step = 0; for (const k in score) delete score[k]; ask(); } }, 'Start again')));
  }
  ask();
})();
