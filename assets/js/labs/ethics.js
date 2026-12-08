/* Lab "ethics": a real dilemma, your first view, the arguments of different ethical theories one at a time,
   and your view at the end. Nothing is right or wrong here: the point is to reason well. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  /* The theories, as A-level philosophy and religious studies teach them. */
  LP.THEORIES = {
    utilitarian: { name: 'Utilitarianism', who: 'Bentham and Mill', line: 'The right action is the one that produces the most happiness or well-being overall, counting everyone affected equally.' },
    kant: { name: 'Kantian ethics', who: 'Kant', line: 'Act only on a rule that you could want everyone to follow, and always treat people as ends in themselves, never merely as a means to something else.' },
    virtue: { name: 'Virtue ethics', who: 'Aristotle', line: 'Ask what a good person would do: someone with virtues such as honesty, courage, compassion and practical wisdom.' },
    naturallaw: { name: 'Natural law', who: 'Aquinas', line: 'Actions are right when they fit the purposes built into human nature, such as preserving life, reproducing, learning and living well with others.' },
    situation: { name: 'Situation ethics', who: 'Fletcher', line: 'There are no fixed rules except love: in each situation, do whatever is the most loving thing for the people involved.' },
    principles: { name: 'The four principles of medical ethics', who: 'Beauchamp and Childress', line: 'Doctors weigh respect for autonomy (people decide for themselves), beneficence (do good), non-maleficence (do no harm) and justice (be fair).' }
  };

  LP.Labs.register('ethics', function (el, cfg, api) {
    const saved = api.state('choices') || {};
    const choices = cfg.choices || ['Yes', 'No', 'It depends'];
    el.classList.add('ethics-lab');
    el.append(h('h3', null, cfg.title || 'Ethics lab'));
    const sc = h('div', { class: 'scenario' }); sc.innerHTML = cfg.scenario || '';
    el.append(sc, h('p', { class: 'dilemma' }, cfg.question));

    const step1 = h('div', { class: 'eth-step' }, h('h4', null, '1. What do you think, right now?'));
    const first = h('div', { class: 'eth-choices' });
    choices.forEach((c, i) => first.append(h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': String(saved.first === i), onclick: () => pick('first', i, first) }, c)));
    step1.append(first);
    const step2 = h('div', { class: 'eth-step' }, h('h4', null, '2. Look at it through different theories'), h('p', { class: 'small muted' }, 'Open each one. Notice where they agree and where they pull apart.'));
    const lensBox = h('div', { class: 'lenses' });
    cfg.lenses.forEach((L, i) => {
      const T = LP.THEORIES[L.theory] || { name: L.name || L.theory, who: '', line: '' };
      const body = h('div', { class: 'lens-body', hidden: !(saved.open || []).includes(i) },
        h('p', { class: 'lens-theory' }, T.line + (T.who ? ' (' + T.who + ')' : '')), h('p', { html: L.text }));
      const btn = h('button', { class: 'lens-btn', type: 'button', 'aria-expanded': String(!body.hidden) }, h('span', { class: 'lens-name' }, T.name), h('span', { class: 'lens-hint' }, body.hidden ? 'Open' : 'Close'));
      btn.addEventListener('click', () => {
        body.hidden = !body.hidden; btn.setAttribute('aria-expanded', String(!body.hidden)); btn.querySelector('.lens-hint').textContent = body.hidden ? 'Open' : 'Close';
        const open = new Set(saved.open || []); if (!body.hidden) open.add(i); saved.open = [...open]; api.state('choices', saved);
        api.emit('ethics:lenses', saved.open.length);
        if (saved.open.length >= cfg.lenses.length) step3.hidden = false;
      });
      lensBox.append(h('div', { class: 'lens lens-' + L.theory }, btn, body));
    });
    step2.append(lensBox);
    const step3 = h('div', { class: 'eth-step', hidden: (saved.open || []).length < cfg.lenses.length && saved.final == null });
    const strongest = h('select', { 'aria-label': 'The strongest argument' }, h('option', { value: '' }, 'Choose one'), ...cfg.lenses.map((L, i) => h('option', { value: String(i), selected: saved.strongest === i }, (LP.THEORIES[L.theory] || {}).name || L.theory)));
    strongest.addEventListener('change', () => { saved.strongest = strongest.value === '' ? null : +strongest.value; api.state('choices', saved); check(); });
    const last = h('div', { class: 'eth-choices' });
    choices.forEach((c, i) => last.append(h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': String(saved.final === i), onclick: () => pick('final', i, last) }, c)));
    const result = h('p', { class: 'msg', hidden: true });
    step3.append(h('h4', null, '3. Which argument was strongest, and what do you think now?'), h('label', null, 'The strongest argument ', strongest), h('div', { style: 'margin-top:.6rem' }, last), result);
    el.append(step1, step2, step3);
    if (cfg.after) el.append(h('p', { class: 'small muted', html: cfg.after }));

    function pick(which, i, box) {
      saved[which] = i; api.state('choices', saved);
      [...box.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      if (which === 'first') api.emit('ethics:start', 1);
      check();
    }
    function check() {
      if (saved.final == null || saved.strongest == null) return;
      result.hidden = false;
      const changed = saved.first != null && saved.first !== saved.final;
      result.textContent = changed ? 'You changed your mind, from "' + choices[saved.first] + '" to "' + choices[saved.final] + '". Changing your mind for a good reason is what careful thinking looks like. Now write down why, in the question in the reading.'
        : 'You kept your view: "' + choices[saved.final] + '". Can you answer the strongest argument against it? Write your reasons in the question in the reading.';
      api.emit('ethics:done', 1);
    }
    check();
    return {};
  });

  /* Lab "career": the career file of a guide, from data.js. */
  LP.Labs.register('career', function (el, cfg, api) {
    const c = LP.careerById[cfg.id];
    if (!c) return {};
    el.append(h('div', { class: 'career-card' },
      h('img', { src: LP.avatar(c.id, 480), alt: '', width: 160, height: 160 }),
      h('div', null, h('h3', null, c.title), h('p', null, c.line), LP.chips(c.subjects))),
      h('h4', null, 'What they do'), h('p', null, c.about),
      h('h4', null, 'A day might include'), h('ul', null, ...c.day.map((d) => h('li', null, d))),
      h('h4', null, 'How to get there'), h('ol', { class: 'route' }, ...c.route.map((d) => h('li', null, d))),
      h('h4', null, 'Find out more'), h('ul', null, ...c.links.map(([t, u]) => h('li', null, h('a', { href: u, target: '_blank', rel: 'noopener' }, t)))),
      h('p', null, h('a', { href: LP.root + 'careers.html#' + c.id }, 'This career on the careers page')), h('p', null, h('a', { href: LP.root + 'next-steps.html' }, 'Routes after school: university, apprenticeships and more')));
    api.emit('career:viewed', 1);
    return {};
  });
})();
