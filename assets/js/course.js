/* The engine of a module page.
   The page holds the chapters (section.chapter) and the labs (div.lab); this script builds everything else:
   the top bar, the chapter buttons, the guide's speech bubbles, the questions and the steps that tick themselves,
   the videos, the lab tabs, and the progress saved in this browser. See README.md, "Writing a module". */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  /* ---------- a tiny event bus: the labs tell the page what the student has done ---------- */
  const listeners = {};
  LP.bus = {
    on(name, fn) { (listeners[name] = listeners[name] || []).push(fn); },
    emit(name, value) { for (const fn of (listeners[name] || []).concat(listeners['*'] || [])) { try { fn(value, name); } catch (e) { console.error(e); } } }
  };

  /* ---------- loading scripts once, when a lab first needs them ---------- */
  const loading = {};
  LP.load = function (src) {
    if (!loading[src]) loading[src] = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = res; s.onerror = () => { delete loading[src]; rej(new Error('Could not load ' + src)); };
      document.head.append(s);
    });
    return loading[src];
  };

  /* ---------- the lab registry ---------- */
  const kinds = {};
  LP.Labs = { register(kind, fn) { kinds[kind] = fn; }, kinds };

  /* A seeded shuffle, so a question's options are in the same (non-obvious) order every time. */
  function seeded(str) { let x = 2166136261; for (const c of str) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return () => ((x = Math.imul(x ^ (x >>> 15), 2246822507) ^ Math.imul(x ^ (x >>> 13), 3266489909)) >>> 0) / 4294967296; }
  function shuffle(arr, key) { const r = seeded(key); const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const ICON = {
    home: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#65c9ff"/><path d="M10.5 5C21.5 9.5 21.5 12 16 16S10.5 22.5 21.5 27" fill="none" stroke="#c8102e" stroke-width="2.8" stroke-linecap="round"/><path d="M21.5 5C10.5 9.5 10.5 12 16 16S21.5 22.5 10.5 27" fill="none" stroke="#0b5fa5" stroke-width="2.8" stroke-linecap="round"/><path d="M19.44 10.69C20.13 12.38 18.75 14 16 16S11.88 19.63 12.56 21.31" fill="none" stroke="#c8102e" stroke-width="2.8" stroke-linecap="round"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.9 2.9 0 0 1 5.6 1c0 2-2.8 2.6-2.8 4M12 17.5h.01"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/></svg>'
  };

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    const slug = document.body.getAttribute('data-module');
    const mod = LP.moduleBySlug[slug];
    if (!mod) { console.error('Unknown module', slug); return; }
    const guide = LP.careerById[mod.guide];
    const tut = document.querySelector('.tut');
    const chapters = [...tut.querySelectorAll('section.chapter')];
    const answers = LP.store.get('answers:' + slug, {});
    const tasks = LP.store.get('tasks:' + slug, {});
    const seen = LP.store.get('seen:' + slug, {});

    /* the top bar */
    const bar = h('i');
    const pct = h('span', { class: 'pct' }, '0% done');
    const topbar = h('header', { class: 'topbar' },
      h('a', { class: 'home', href: LP.root + 'launchpad/', title: 'All the modules', html: ICON.home }),
      h('img', { class: 'who', src: LP.avatar(guide.id, 160), alt: '' }),
      h('div', { class: 'titles' }, h('h1', { class: 't1' }, 'Module ' + mod.n + ': ' + mod.title), h('span', { class: 't2' }, 'With the ' + LP.lower(guide.title) + '. Launchpad for Next Generation Medicine')),
      h('span', { class: 'spacer' }),
      h('span', { class: 'prog', title: 'Steps done and questions answered, saved in this browser' }, pct, h('span', { class: 'bar' }, bar)),
      h('a', { class: 'tb-btn', href: LP.root + 'launchpad/', html: ICON.map + '<span class="lbl">All modules</span>' }),
      h('button', { class: 'tb-btn', type: 'button', id: 'answersBtn', html: ICON.down + '<span class="lbl">My answers</span>' }),
      h('button', { class: 'tb-btn', type: 'button', id: 'helpBtn', html: ICON.help + '<span class="lbl">Help</span>' }));
    document.querySelector('.app').prepend(topbar);

    /* the chapter buttons */
    const inner = h('div', { class: 'tut-in' });
    while (tut.firstChild) inner.append(tut.firstChild);
    const nav = h('nav', { class: 'ch-nav', 'aria-label': 'Chapters' });
    tut.append(nav, inner);
    const navBtns = chapters.map((sec, i) => {
      const meta = mod.chapters.find((c) => c[0] === sec.id);
      const title = (meta && meta[1]) || (sec.querySelector('h2') || {}).textContent || ('Chapter ' + (i + 1));
      sec.dataset.title = title;
      const b = h('button', { type: 'button', 'data-ch': sec.id, title }, h('span', { class: 'n' }, i === chapters.length - 1 ? '★' : String(i)), shortTitle(title));
      b.addEventListener('click', () => show(sec.id, true));
      nav.append(b);
      // chips, the time, and (in the first chapter) the specification points
      const head = sec.querySelector('h2');
      if (head && meta) {
        const metaRow = h('div', { class: 'meta' }, LP.chips(meta[2]));
        if (sec.dataset.time) metaRow.append(h('span', { class: 'time' }, 'About ' + sec.dataset.time + ' minutes'));
        head.after(metaRow);
        if (i === 0) metaRow.after(specBox(mod));
      }
      // previous / next at the end of the chapter
      const prev = chapters[i - 1], next = chapters[i + 1];
      const foot = h('div', { class: 'next-ch' });
      foot.append(prev ? h('button', { class: 'btn ghost small', type: 'button', onclick: () => show(prev.id, true) }, 'Back: ' + chapterTitle(prev, i - 1)) : h('span'));
      if (next) foot.append(h('button', { class: 'btn', type: 'button', onclick: () => show(next.id, true) }, 'Next: ' + chapterTitle(next, i + 1)));
      else foot.append(h('a', { class: 'btn', href: LP.root + 'launchpad/' }, 'Back to all the modules'));
      sec.append(foot);
      return b;
    });
    function chapterTitle(sec, i) { const m = mod.chapters.find((c) => c[0] === sec.id); return m ? m[1] : 'chapter ' + (i + 1); }
    function shortTitle(t) { return t.replace(/^Ethics lab: .*/, 'Ethics lab').replace(/^Career file: .*/, 'Career file'); }

    /* the guide speaks */
    for (const g of document.querySelectorAll('.guide[data-who]')) {
      const c = LP.careerById[g.dataset.who] || guide;
      const bubble = h('div', { class: 'bubble' }, h('span', { class: 'name' }, 'The ' + LP.lower(c.title)));
      while (g.firstChild) bubble.append(g.firstChild);
      g.append(h('img', { src: LP.avatar(c.id, 160), alt: '' }), bubble);
    }

    /* videos */
    for (const v of document.querySelectorAll('.video[data-video]')) renderVideo(v, guide);

    /* glossary pop-ups */
    let pop = null;
    const showDef = (d) => { hideDef(); pop = h('div', { class: 'def-pop', role: 'tooltip' }, d.dataset.def); document.body.append(pop);
      const r = d.getBoundingClientRect(), pr = pop.getBoundingClientRect();
      pop.style.left = Math.max(8, Math.min(window.innerWidth - pr.width - 8, r.left)) + 'px';
      pop.style.top = (r.bottom + pr.height + 12 > window.innerHeight ? r.top - pr.height - 8 : r.bottom + 8) + 'px'; };
    const hideDef = () => { if (pop) { pop.remove(); pop = null; } };
    for (const d of document.querySelectorAll('dfn[data-def]')) {
      d.tabIndex = 0;
      d.addEventListener('mouseenter', () => showDef(d)); d.addEventListener('mouseleave', hideDef);
      d.addEventListener('focus', () => showDef(d)); d.addEventListener('blur', hideDef);
    }
    tut.addEventListener('scroll', hideDef, { passive: true });

    /* questions */
    const questions = [...document.querySelectorAll('.q[data-q]')];
    for (const q of questions) buildQuestion(q, answers, save);

    /* steps */
    const steps = [...document.querySelectorAll('.steps li[data-task]')];
    for (const li of steps) {
      const tick = h('button', { class: 'tick', type: 'button', 'aria-label': 'Mark this step done' });
      const body = h('div');
      while (li.firstChild) body.append(li.firstChild);
      body.append(h('span', { class: 'spotted' }, '✓ done'));
      li.append(tick, body);
      if (tasks[li.dataset.task]) li.classList.add('done');
      tick.setAttribute('aria-pressed', String(li.classList.contains('done')));
      tick.addEventListener('click', () => { const on = !li.classList.contains('done'); setTask(li, on); });
    }
    function setTask(li, on) {
      li.classList.toggle('done', on); li.querySelector('.tick').setAttribute('aria-pressed', String(on));
      if (on) tasks[li.dataset.task] = 1; else delete tasks[li.dataset.task];
      LP.store.set('tasks:' + slug, tasks); save();
    }
    LP.bus.on('*', (value, name) => {
      for (const li of steps) {
        if (li.classList.contains('done') || !li.dataset.auto) continue;
        for (const cond of li.dataset.auto.split('|')) {
          const m = cond.trim().match(/^([\w:.-]+)\s*(>=|<=|==|=|>|<)?\s*(.*)$/);
          if (!m || m[1] !== name) continue;
          let ok = true;
          if (m[2]) { const a = typeof value === 'number' ? value : parseFloat(value), b = parseFloat(m[3]);
            ok = Number.isFinite(a) && ({ '>=': a >= b, '<=': a <= b, '>': a > b, '<': a < b, '=': a === b, '==': a === b })[m[2]]; }
          if (ok) { setTask(li, true); break; }
        }
      }
    });

    /* buttons in the reading that open a lab */
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-open-lab]');
      if (b) { e.preventDefault(); openLab(b.getAttribute('data-open-lab'), true); }
    });

    /* the bench */
    const bench = document.querySelector('.bench');
    const labs = [...bench.querySelectorAll('.lab')];
    const tabs = h('div', { class: 'bench-tabs', role: 'tablist', 'aria-label': 'Labs' });
    const labsBox = h('div', { class: 'labs' });
    for (const l of labs) labsBox.append(l);
    bench.prepend(tabs); bench.append(labsBox);
    const mounted = {};
    const tabBtns = labs.map((l) => {
      l.id = l.id || 'lab-' + l.dataset.lab; l.setAttribute('role', 'tabpanel'); l.hidden = true; l.tabIndex = -1;
      const b = h('button', { type: 'button', role: 'tab', 'aria-controls': l.id, 'aria-selected': 'false', 'data-lab': l.dataset.lab }, l.dataset.title || l.dataset.lab);
      b.addEventListener('click', () => openLab(l.dataset.lab, false));
      tabs.append(b);
      return b;
    });
    tabs.append(h('button', { class: 'close-lab', type: 'button', onclick: closeSheet }, '← Reading'));
    const fab = h('button', { class: 'btn open-lab-fab', type: 'button', onclick: () => openLab(currentLab || (labs[0] && labs[0].dataset.lab), true) }, 'Open the lab');
    document.body.append(fab);
    let currentLab = null;
    function openLab(name, sheet) {
      const l = labs.find((x) => x.dataset.lab === name);
      if (!l) return;
      currentLab = name;
      for (const x of labs) x.hidden = x !== l;
      for (const b of tabBtns) b.setAttribute('aria-selected', String(b.dataset.lab === name));
      if (!mounted[name]) mounted[name] = mountLab(l);
      Promise.resolve(mounted[name]).then((api) => { if (api && api.onShow) api.onShow(); });
      if (sheet && window.matchMedia('(max-width: 1000px)').matches) document.body.classList.add('lab-open');
      fab.textContent = 'Open the lab: ' + (l.dataset.title || name);
    }
    function closeSheet() { document.body.classList.remove('lab-open'); }
    function mountLab(l) {
      const kind = l.dataset.kind || l.dataset.lab;
      let cfg = {};
      const js = l.querySelector('script[type="application/json"]');
      try { cfg = js ? JSON.parse(js.textContent) : (l.dataset.config ? JSON.parse(l.dataset.config) : {}); } catch (e) { console.error('Bad configuration for lab', l.dataset.lab, e); }
      if (js) js.remove();
      const fn = kinds[kind];
      if (!fn) { l.append(h('p', { class: 'lab-error' }, 'This lab (' + kind + ') could not be loaded.')); return null; }
      try {
        return Promise.resolve(fn(l, cfg, { emit: LP.bus.emit, h, root: LP.root, slug,
          state: (k, v) => { const key = 'lab:' + slug + ':' + l.dataset.lab + ':' + k; if (v === undefined) return LP.store.get(key, null); LP.store.set(key, v); } }))
          .catch((e) => { console.error(e); l.append(h('p', { class: 'lab-error' }, 'This lab stopped with an error: ' + e.message)); return null; });
      } catch (e) { console.error(e); l.append(h('p', { class: 'lab-error' }, 'This lab stopped with an error: ' + e.message)); return null; }
    }

    /* the divider */
    const divider = document.querySelector('.divider');
    const savedW = LP.store.get('tut-width', null);
    if (savedW) tut.style.width = savedW + 'px';
    if (divider) {
      divider.addEventListener('pointerdown', (e) => {
        divider.setPointerCapture(e.pointerId); divider.classList.add('drag');
        const move = (ev) => { const w = Math.max(320, Math.min(window.innerWidth - 360, ev.clientX)); tut.style.width = w + 'px'; };
        const up = () => { divider.classList.remove('drag'); divider.removeEventListener('pointermove', move); divider.removeEventListener('pointerup', up);
          LP.store.set('tut-width', parseInt(tut.style.width, 10)); window.dispatchEvent(new Event('resize')); };
        divider.addEventListener('pointermove', move); divider.addEventListener('pointerup', up);
      });
    }

    /* chapters */
    function show(id, scroll) {
      const sec = chapters.find((s) => s.id === id) || chapters[0];
      for (const s of chapters) s.hidden = s !== sec;
      navBtns.forEach((b) => b.setAttribute('aria-current', String(b.dataset.ch === sec.id)));
      if (history.replaceState) history.replaceState(null, '', '#' + sec.id);
      seen[sec.id] = 1; LP.store.set('seen:' + slug, seen);
      if (scroll) tut.scrollTop = 0;
      if (sec.dataset.lab) openLab(sec.dataset.lab, false);
      LP.store.set('last:' + slug, sec.id);
      save();
    }
    const startId = (location.hash || '').slice(1) || LP.store.get('last:' + slug, null);
    show(chapters.some((c) => c.id === startId) ? startId : chapters[0].id, true);
    // (the browser may have scrolled to the #chapter anchor before the script ran)
    window.scrollTo(0, 0); requestAnimationFrame(() => { tut.scrollTop = 0; });
    window.addEventListener('load', () => { tut.scrollTop = 0; setTimeout(() => { tut.scrollTop = 0; }, 60); });
    if (!currentLab && labs[0]) openLab(labs[0].dataset.lab, false);

    /* progress */
    function save() {
      const req = questions.filter((q) => !q.closest('[data-optional]'));
      const reqSteps = steps.filter((s) => !s.closest('[data-optional]'));
      const done = req.filter((q) => answers[q.dataset.q] && answers[q.dataset.q].done).length + reqSteps.filter((s) => s.classList.contains('done')).length;
      const total = req.length + reqSteps.length;
      const frac = total ? done / total : 0;
      pct.textContent = Math.round(frac * 100) + '% done'; bar.style.width = (frac * 100) + '%';
      for (const b of navBtns) {
        const sec = chapters.find((s) => s.id === b.dataset.ch);
        const qs = req.filter((q) => sec.contains(q)), ss = reqSteps.filter((s) => sec.contains(s));
        const complete = (qs.length + ss.length) > 0 ? qs.every((q) => answers[q.dataset.q] && answers[q.dataset.q].done) && ss.every((s) => s.classList.contains('done')) : !!seen[sec.id];
        b.classList.toggle('done', complete);
      }
      const prev = LP.moduleProgress(slug);
      const finished = frac >= 0.999 || prev.finished;
      LP.store.set('progress:' + slug, { done: frac, finished, visited: true, when: Date.now() });
      if (finished && !prev.finished) celebrate();
    }
    LP.saveProgress = save;
    function celebrate() {
      const d = dialog('Module ' + mod.n + ' complete', h('div', null,
        h('div', { class: 'finish' }, h('img', { src: LP.avatar(guide.id, 480), alt: '' }), h('h3', null, 'You finished ' + mod.title + '.'),
          h('p', null, 'It\'s ticked off on your course map. When you\'ve finished all twelve modules, you can print your Launchpad certificate.'))),
        [h('a', { class: 'btn ghost', href: LP.root + 'launchpad/certificate.html' }, 'See your certificate progress'), h('a', { class: 'btn', href: LP.root + 'launchpad/' }, 'Choose the next module')]);
      d.showModal();
    }

    /* my answers */
    document.getElementById('answersBtn').addEventListener('click', () => {
      const name = LP.store.get('name', '');
      const input = h('input', { type: 'text', value: name, placeholder: 'Your name (optional)', 'aria-label': 'Your name' });
      const d = dialog('My answers', h('div', null,
        h('p', null, 'Download your answers to this module as a web page you can keep, print or send to your teacher. Your name, if you give it, goes at the top.'),
        h('label', null, 'Your name ', input)),
        [h('button', { class: 'btn', type: 'button', onclick: () => { LP.store.set('name', input.value.trim()); downloadAnswers(mod, questions, answers, input.value.trim()); } }, 'Download my answers')]);
      d.showModal();
    });
    document.getElementById('helpBtn').addEventListener('click', () => {
      dialog('How this page works', h('div', null,
        h('p', null, 'The reading is on the left and the lab is on the right. Use the numbered buttons to move between chapters. On a phone, the lab opens over the reading with the "Open the lab" button.'),
        h('p', null, 'Steps tick themselves when the lab sees you have done them, or you can tick them yourself. Questions are marked straight away, and the model answer appears once you have had a go.'),
        h('p', null, 'Everything is saved in this browser on this device. If you use another computer, you start again there. Clearing your browser\'s data also clears your progress.'),
        h('p', null, 'You can drag the line between the two halves to make either side wider.'))).showModal();
    });
  }

  /* ---------- the specification box ---------- */
  function specBox(mod) {
    const d = h('details', { class: 'spec' }, h('summary', null, 'Where this module is in your A levels'));
    const tb = h('tbody');
    for (const [key, ref, what] of mod.spec) {
      const s = LP.specs[key];
      tb.append(h('tr', null, h('td', null, h('span', { class: 'strand-dot', style: 'background:var(--' + s.strand + ')' }), s.board + ' ' + s.subject + (s.code && !/content/.test(s.code) ? ' (' + s.code + ')' : '')),
        h('td', null, ref), h('td', null, what)));
    }
    d.append(h('div', { class: 'spec-body' }, h('div', { class: 'table' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Specification'), h('th', null, 'Reference'), h('th', null, 'Topic'))), tb)),
      h('p', { class: 'small muted' }, 'Maths references are the Department for Education content codes, which every exam board uses (OCR writes them with an M in front, so F7 is MF7). ', h('a', { href: LP.root + 'teachers.html' }, 'The full map for teachers'))));
    return d;
  }

  /* ---------- videos ----------
     Nothing is fetched until the student presses play: the box holds a poster frame and a button.
     Every film has a caption file, and the transcript below it is built from the same file. */
  function clock(s) { s = Math.round(s || 0); return s ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : ''; }

  function renderVideo(box, guide) {
    const id = box.dataset.video;
    const v = (LP.videos || {})[id] || {};
    const who = LP.careerById[v.who || box.dataset.who] || guide;
    const title = v.title || box.dataset.title || 'Video';
    const len = clock(v.seconds);
    box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Video: ' + title);
    if (v.youtube || v.file) {
      const play = h('button', { class: 'play', type: 'button', 'aria-label': 'Play the film: ' + title + (len ? ', ' + len : '') },
        h('span', null, '▶ Play', h('b', null, title), len ? h('i', null, len) : null));
      box.append(h('img', { class: 'poster', src: v.poster ? LP.root + v.poster : LP.avatar(who.id, 480), alt: '',
        style: 'object-fit:' + (v.poster ? 'cover' : 'contain') }), play);
      play.addEventListener('click', () => {
        box.innerHTML = '';
        if (v.youtube) box.append(h('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.youtube) + '?autoplay=1&rel=0', title, allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: true }));
        else {
          const vid = h('video', { src: LP.root + v.file, controls: true, autoplay: true, playsinline: true, preload: 'auto',
            poster: v.poster ? LP.root + v.poster : null, 'aria-label': title });
          if (v.captions) vid.append(h('track', { kind: 'captions', src: LP.root + v.captions, srclang: 'en-GB', label: 'English', default: true }));
          box.append(vid);
          vid.focus();
        }
      });
      if (v.youtube) box.append(h('span', { class: 'vcap' }, 'Plays from YouTube (privacy-enhanced mode) when you press play.'));
      if (v.file && v.captions) addTranscript(box, v, title);
    } else {
      box.classList.add('placeholder');
      box.append(h('div', { class: 'ph' }, h('img', { src: LP.avatar(who.id, 160), alt: '' }),
        h('div', null, h('h3', null, title), h('p', null, v.brief || box.dataset.brief || 'A short film for this chapter.'),
          h('span', { class: 'soon' }, 'Video coming soon' + (v.minutes ? ', about ' + v.minutes + ' minutes' : '')))));
    }
  }

  /* The transcript, read from the film's caption file the first time it is opened.
     Short caption cues are joined back into sentences, and each paragraph keeps the time it starts at. */
  function addTranscript(box, v, title) {
    const body = h('div', { class: 'vt-body' }, h('p', { class: 'muted' }, 'Loading the transcript\u2026'));
    const d = h('details', { class: 'vt' }, h('summary', null, 'Read the transcript'), body);
    box.after(d);
    let done = false;
    d.addEventListener('toggle', () => {
      if (!d.open || done) return;
      done = true;
      fetch(LP.root + v.captions).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(txt => {
        const paras = vttParagraphs(txt);
        body.innerHTML = '';
        if (!paras.length) { body.append(h('p', { class: 'muted' }, 'No transcript is available for this film.')); return; }
        for (const p of paras) body.append(h('p', null, h('span', { class: 'vt-t' }, clock(p.at) || '0:00'), p.text));
        body.append(h('p', { class: 'muted vt-note' }, 'Transcript of \u201c' + title + '\u201d, from the film\u2019s captions.'));
      }).catch(() => {
        body.innerHTML = '';
        body.append(h('p', { class: 'muted' }, 'The transcript could not be loaded. The captions still work in the player.'));
      });
    });
  }

  function vttTime(s) {
    const m = /(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/.exec(s);
    return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4]) / 1000 : 0;
  }

  function vttParagraphs(txt) {
    const out = [];
    let at = null, buf = [];
    const flush = () => { if (buf.length) out.push({ at, text: buf.join(' ') }); buf = []; at = null; };
    for (const block of txt.replace(/\r/g, '').split(/\n{2,}/)) {
      const lines = block.split('\n').filter(Boolean);
      const i = lines.findIndex(l => l.includes('-->'));
      if (i < 0) continue;
      const start = vttTime(lines[i].split('-->')[0]);
      const text = lines.slice(i + 1).join(' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
      if (!text) continue;
      if (at === null) at = start;
      buf.push(text);
      if (/[.!?\u2026][\u201d')\]]?$/.test(text) && buf.join(' ').length > 180) flush();
    }
    flush();
    return out;
  }

  /* ---------- questions ---------- */
  function buildQuestion(q, answers, save) {
    const id = q.dataset.q;
    const type = q.dataset.type || (q.querySelector('.opts') ? 'mcq' : (q.dataset.answer ? 'num' : (q.dataset.accept ? 'short' : 'text')));
    q.dataset.type = type;
    const model = q.querySelector('.q-model'), hint = q.querySelector('.q-hint');
    const actions = h('div', { class: 'q-actions' });
    const verdict = h('span', { class: 'verdict', role: 'status', 'aria-live': 'polite' });
    const showBtn = model ? h('button', { class: 'btn ghost small', type: 'button', hidden: true }, 'Show the model answer') : null;
    const hintBtn = hint ? h('button', { class: 'btn ghost small', type: 'button' }, 'Hint') : null;
    let getValue, check, restore;
    const saved = answers[id];

    if (type === 'mcq' || type === 'multi') {
      const ul = q.querySelector('.opts');
      const items = [...ul.children];
      const order = q.hasAttribute('data-keep-order') ? items : shuffle(items, id);
      ul.innerHTML = '';
      const inputs = order.map((li, i) => {
        const inp = h('input', { type: type === 'mcq' ? 'radio' : 'checkbox', name: 'q-' + id, value: String(items.indexOf(li)) });
        const lab = h('label', null, inp, h('span', { html: li.innerHTML }));
        lab.dataset.correct = li.hasAttribute('data-correct') ? '1' : '';
        if (li.dataset.why) lab.dataset.why = li.dataset.why;
        ul.append(h('li', null, lab));
        return inp;
      });
      getValue = () => inputs.filter((x) => x.checked).map((x) => +x.value);
      check = (vals) => {
        const correctSet = items.map((li, i) => li.hasAttribute('data-correct') ? i : -1).filter((i) => i >= 0);
        for (const inp of inputs) {
          const lab = inp.closest('label'); lab.classList.remove('right', 'wrong');
          const old = lab.querySelector('.why'); if (old) old.remove();
          const chosen = vals.includes(+inp.value);
          if (chosen) { lab.classList.add(lab.dataset.correct ? 'right' : 'wrong'); if (lab.dataset.why) lab.append(h('span', { class: 'why' }, lab.dataset.why)); }
        }
        return vals.length === correctSet.length && vals.every((v) => correctSet.includes(v));
      };
      restore = (vals) => { for (const inp of inputs) inp.checked = vals.includes(+inp.value); };
      ul.addEventListener('change', () => { if (type === 'mcq') submit(); });
      if (type === 'multi') actions.append(h('button', { class: 'btn small', type: 'button', onclick: submit }, 'Check'));
    } else if (type === 'text') {
      const ta = h('textarea', { 'aria-label': 'Your answer', placeholder: q.dataset.placeholder || 'Write your answer here' });
      q.querySelector('.q-text').after(ta);
      getValue = () => ta.value;
      check = () => null;
      restore = (v) => { ta.value = v || ''; };
      actions.append(h('button', { class: 'btn small', type: 'button', onclick: submit }, 'Save my answer'));
    } else {
      const inp = h('input', { type: 'text', inputmode: type === 'num' ? 'decimal' : 'text', 'aria-label': 'Your answer', placeholder: q.dataset.placeholder || (type === 'num' ? 'A number' : 'Your answer'), autocomplete: 'off', spellcheck: 'false' });
      const row = h('div', { class: 'row' }, inp);
      if (q.dataset.unit) row.append(h('span', { class: 'unit' }, q.dataset.unit));
      q.querySelector('.q-text').after(row);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      getValue = () => inp.value;
      restore = (v) => { inp.value = v || ''; };
      check = (v) => {
        if (type === 'num') {
          const x = parseNumber(v), a = parseFloat(q.dataset.answer);
          if (!Number.isFinite(x)) return false;
          const tol = q.dataset.tolpct ? Math.abs(a) * parseFloat(q.dataset.tolpct) / 100 : parseFloat(q.dataset.tol || '0');
          return Math.abs(x - a) <= tol + 1e-12;
        }
        const s = String(v).trim().replace(/\s+/g, ' ');
        return q.dataset.accept.split('||').some((re) => new RegExp(re, 'i').test(s));
      };
      actions.append(h('button', { class: 'btn small', type: 'button', onclick: submit }, 'Check'));
    }
    if (hintBtn) { actions.append(hintBtn); hintBtn.addEventListener('click', () => hint.classList.toggle('show')); }
    if (showBtn) { actions.append(showBtn); showBtn.addEventListener('click', () => { model.classList.toggle('show'); showBtn.textContent = model.classList.contains('show') ? 'Hide the model answer' : 'Show the model answer'; }); }
    actions.append(verdict);
    if (hint || model) (hint || model).before(actions); else q.append(actions);

    function submit() {
      const v = getValue();
      if ((Array.isArray(v) && !v.length) || (!Array.isArray(v) && !String(v).trim())) { verdict.className = 'verdict no'; verdict.textContent = 'Have a go first.'; return; }
      if (type === 'text' && String(v).trim().length < 12) { verdict.className = 'verdict no'; verdict.textContent = 'Write a little more: a sentence or two.'; return; }
      const ok = check(v);
      answers[id] = { v, ok, done: type === 'text' ? true : true, t: Date.now() };
      LP.store.set('answers:' + document.body.getAttribute('data-module'), answers);
      show(ok);
      LP.bus.emit('q:' + id, ok ? 1 : 0);
      save();
    }
    function show(ok) {
      q.classList.add('answered'); q.classList.toggle('correct', ok === true);
      if (ok === null) { verdict.className = 'verdict saved'; verdict.textContent = 'Saved.'; }
      else if (ok) { verdict.className = 'verdict ok'; verdict.textContent = type === 'mcq' ? 'Right.' : 'Correct.'; }
      else { verdict.className = 'verdict no'; verdict.textContent = type === 'mcq' ? 'Not that one. Read why, then try again.' : 'Not quite. Try again, or look at the model answer.'; }
      if (showBtn) showBtn.hidden = false;
    }
    if (saved) { restore(saved.v); if (type === 'mcq' || type === 'multi') check(saved.v); show(saved.ok); }
  }

  /* "1.2 × 10^9", "1.2x10^9", "1,200,000", "1.2e9" and "3/4" all become numbers. */
  function parseNumber(s) {
    let t = String(s).trim().replace(/,/g, '').replace(/\s+/g, '').replace(/[−–]/g, '-');
    t = t.replace(/(?:×|x|\*)10\^?\(?(-?\d+)\)?/i, 'e$1').replace(/%$/, '');
    const frac = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
    if (frac) return parseFloat(frac[1]) / parseFloat(frac[2]);
    return /^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(t) ? parseFloat(t) : NaN;
  }
  LP.parseNumber = parseNumber;

  /* ---------- dialogs ---------- */
  function dialog(title, body, actions) {
    const d = h('dialog', { class: 'lp-dialog' },
      h('div', { class: 'd-in' }, h('h2', null, title), body),
      h('div', { class: 'd-actions' }, ...(actions || []), h('button', { class: 'btn ghost', type: 'button', onclick: () => d.close() }, 'Close')));
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    return d;
  }
  LP.dialog = dialog;

  function downloadAnswers(mod, questions, answers, name) {
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    let html = '<!doctype html><meta charset="utf-8"><title>' + esc('My answers: ' + mod.title) + '</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:760px;margin:2rem auto;padding:0 1rem;color:#13223b}h1{font-size:1.5rem}.q{border:1px solid #d3dfeb;border-radius:8px;padding:.7rem 1rem;margin:1rem 0}.a{background:#eef4fa;padding:.5rem .7rem;border-radius:6px;white-space:pre-wrap}.ok{color:#17803a}.no{color:#b3261e}small{color:#44546f}</style>';
    html += '<h1>Launchpad module ' + mod.n + ': ' + esc(mod.title) + '</h1><p>' + (name ? esc(name) + '<br>' : '') + '<small>Downloaded ' + new Date().toLocaleString('en-GB') + '</small></p>';
    for (const q of questions) {
      const a = answers[q.dataset.q];
      const text = q.querySelector('.q-text') ? q.querySelector('.q-text').textContent.trim() : q.dataset.q;
      let shown = '<em>Not answered</em>';
      if (a) {
        if (Array.isArray(a.v)) { const labels = [...q.querySelectorAll('.opts label')]; shown = labels.filter((l) => a.v.includes(+l.querySelector('input').value)).map((l) => esc(l.textContent.trim())).join('<br>'); }
        else shown = esc(a.v);
      }
      const mark = !a ? '' : a.ok === true ? ' <span class="ok">✓ correct</span>' : a.ok === false ? ' <span class="no">✗ not yet right</span>' : '';
      html += '<div class="q"><p><strong>' + esc(text) + '</strong>' + mark + '</p><div class="a">' + shown + '</div></div>';
    }
    const blob = new Blob([html], { type: 'text/html' });
    const a = h('a', { href: URL.createObjectURL(blob), download: 'Launchpad module ' + mod.n + ' answers.html' });
    document.body.append(a); a.click(); a.remove();
  }
})();
