/* The home page: the title that types itself, the helix carrying the twelve avatars, and the lists built from data.js. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  /* "Who will you become?" is typed in the monospace of DNA sequences, then relaxes into the casual face. */
  function typeTitle() {
    const h1 = document.querySelector('[data-typed]');
    if (!h1) return;
    const text = h1.textContent.trim();
    h1.setAttribute('aria-label', text);
    const out = h('span', { class: 'typed-text', 'aria-hidden': 'true' });
    const caret = h('span', { class: 'caret', 'aria-hidden': 'true' });
    h1.textContent = ''; h1.append(out, caret);
    if (LP.reducedMotion()) { out.textContent = text; h1.classList.add('typed-done'); return; }
    h1.classList.add('typing');
    let i = 0;
    const step = () => {
      out.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(step, text[i - 1] === ' ' ? 110 : 62);
      else setTimeout(() => { h1.classList.remove('typing'); h1.classList.add('typed-done'); }, 450);
    };
    const go = () => setTimeout(step, 250);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go, go);
  }

  /* The double helix. The two strands are red and blue, like the helix of the 2020 Launchpad syllabus. The bases
     are the start of the human beta-globin gene (HBB), the gene behind sickle cell disease (module 5).
     It is right-handed, like B-DNA. The angle a grows down the page and a strand is nearest you where cos(a) = 1, so
     with x = cx - R sin(a) a strand in front moves left as it goes down: the strands in front rise from lower left
     to upper right. (With + instead of -, the helix would be left-handed.) */
  const HBB = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGG';
  const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
  const BASE_COLOUR = { A: '#17803a', C: '#1f5fd1', G: '#e08a00', T: '#c8102e' };

  function helix(box) {
    const canvas = box.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const beads = LP.careers.map((c, i) => {
      const a = h('a', { class: 'bead', href: 'careers.html#' + c.id, 'aria-label': c.title + ': ' + c.line },
        h('img', { src: LP.avatar(c.id, 160), alt: '', width: 160, height: 160, decoding: 'async' }),
        h('span', { class: 'bead-tag' }, c.title));
      box.append(a);
      return { el: a, i, strand: i % 2, frac: (i + 0.5) / LP.careers.length };
    });
    const pause = box.parentElement.querySelector('.helix-pause');
    let W = 0, H = 0, dpr = 1, t = 0.6, last = 0, hover = false, stopped = LP.reducedMotion(), running = false;
    const speed = 0.32; // radians per second

    function resize() {
      const r = box.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function geometry() {
      const R = Math.min(W * 0.3, 150), top = 34, bottom = H - 34, turns = Math.max(1.6, (bottom - top) / 260);
      return { R, top, bottom, turns, cx: W / 2 };
    }
    const angleAt = (g, y) => ((y - g.top) / (g.bottom - g.top)) * g.turns * Math.PI * 2 + t;

    function draw() {
      if (!W) return;
      const g = geometry();
      ctx.clearRect(0, 0, W, H);
      const prims = [];
      const step = 4;
      for (let y = g.top; y < g.bottom; y += step) {
        for (let s = 0; s < 2; s++) {
          const a0 = angleAt(g, y) + s * Math.PI, a1 = angleAt(g, y + step) + s * Math.PI;
          const z = Math.cos((a0 + a1) / 2);
          prims.push({ z, kind: 'seg', s, x0: g.cx - g.R * Math.sin(a0), y0: y, x1: g.cx - g.R * Math.sin(a1), y1: y + step });
        }
      }
      const rungGap = 15, n = Math.floor((g.bottom - g.top) / rungGap);
      for (let k = 0; k <= n; k++) {
        const y = g.top + k * rungGap, a = angleAt(g, y);
        const b = HBB[k % HBB.length];
        prims.push({ z: Math.cos(a) * 0.2 + Math.cos(a + Math.PI) * 0.2 - 0.05, kind: 'rung', y, xa: g.cx - g.R * Math.sin(a), xb: g.cx - g.R * Math.sin(a + Math.PI), za: Math.cos(a), ba: b, bb: PAIR[b] });
      }
      prims.sort((p, q) => p.z - q.z);
      ctx.lineCap = 'round';
      for (const p of prims) {
        if (p.kind === 'seg') {
          const depth = (p.z + 1) / 2; // 0 back, 1 front
          ctx.strokeStyle = p.s ? `rgba(11,95,165,${0.25 + 0.75 * depth})` : `rgba(200,16,46,${0.25 + 0.75 * depth})`;
          ctx.lineWidth = 3 + 5 * depth;
          ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x1, p.y1); ctx.stroke();
        } else {
          const mid = (p.xa + p.xb) / 2, fade = 0.35 + 0.45 * (1 - Math.abs(p.za));
          ctx.lineWidth = 3.2;
          ctx.globalAlpha = fade;
          ctx.strokeStyle = BASE_COLOUR[p.ba]; ctx.beginPath(); ctx.moveTo(p.xa, p.y); ctx.lineTo(mid, p.y); ctx.stroke();
          ctx.strokeStyle = BASE_COLOUR[p.bb]; ctx.beginPath(); ctx.moveTo(mid, p.y); ctx.lineTo(p.xb, p.y); ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      const size = Math.max(52, Math.min(86, W / 5.2));
      for (const b of beads) {
        const y = g.top + b.frac * (g.bottom - g.top);
        const a = angleAt(g, y) + b.strand * Math.PI;
        const z = Math.cos(a), depth = (z + 1) / 2;
        const x = g.cx - (g.R + size * 0.18) * Math.sin(a);
        const sc = 0.62 + 0.42 * depth;
        b.el.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scale(${sc})`;
        b.el.style.width = b.el.style.height = size + 'px';
        b.el.style.zIndex = String(Math.round(depth * 100));
        b.el.style.opacity = String(0.35 + 0.65 * depth);
        b.el.classList.toggle('back', depth < 0.35);
      }
    }

    function frame(now) {
      if (!last) last = now;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!hover && !stopped) t += dt * speed;
      draw();
      if (!stopped || hover) requestAnimationFrame(frame); else running = false;
    }
    function start() { if (running) return; running = true; last = 0; requestAnimationFrame(frame); }

    box.addEventListener('pointerenter', () => { hover = true; });
    box.addEventListener('pointerleave', () => { hover = false; if (!stopped) start(); });
    box.addEventListener('focusin', () => { hover = true; });
    box.addEventListener('focusout', () => { hover = false; });
    if (pause) {
      const label = () => { pause.textContent = stopped ? 'Play the helix' : 'Pause the helix'; pause.setAttribute('aria-pressed', String(stopped)); };
      pause.addEventListener('click', () => { stopped = !stopped; label(); if (!stopped) start(); });
      label();
    }
    new ResizeObserver(resize).observe(box);
    resize();
    if (!stopped) start();
    // keep the helix still while it is off screen
    new IntersectionObserver((es) => { for (const e of es) { if (e.isIntersecting && !stopped) start(); else if (!e.isIntersecting) running = false; } }).observe(box);
  }

  function people() {
    const ul = document.getElementById('people-list');
    if (!ul) return;
    for (const c of LP.careers) {
      ul.append(h('li', null, h('a', { class: 'person', href: 'careers.html#' + c.id },
        h('img', { class: 'avatar', src: LP.avatar(c.id, 480), alt: '', width: 240, height: 240, loading: 'lazy' }),
        h('strong', null, c.title), h('span', null, 'Module ' + c.module))));
    }
  }

  function course() {
    const ol = document.getElementById('module-list');
    if (!ol) return;
    for (const m of LP.modules) {
      const g = LP.careerById[m.guide];
      // the sciences a module uses most (every module has an ethics lab, so ethics is not listed here)
      const count = {};
      for (const c of m.chapters) for (const s of c[2]) if (s !== 'ethics') count[s] = (count[s] || 0) + 1;
      const order = Object.keys(LP.subjects);
      const strands = Object.keys(count).sort((a, b) => count[b] - count[a] || order.indexOf(a) - order.indexOf(b)).slice(0, 3).sort((a, b) => order.indexOf(a) - order.indexOf(b));
      const p = LP.moduleProgress(m.slug);
      ol.append(h('li', { class: 'mod' + (p.finished ? ' finished' : '') },
        h('a', { href: 'launchpad/' + m.slug + '.html' },
          h('span', { class: 'mod-n', 'aria-hidden': 'true' }, String(m.n)),
          h('img', { src: LP.avatar(g.id, 160), alt: '', width: 72, height: 72, loading: 'lazy' }),
          h('span', { class: 'mod-body' },
            h('strong', null, h('span', { class: 'visually-hidden' }, 'Module ' + m.n + ': '), m.title),
            h('span', { class: 'mod-guide' }, 'with the ' + LP.lower(g.title)),
            h('span', { class: 'mod-line' }, m.line))),
        LP.chips(strands)));
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    typeTitle();
    const box = document.querySelector('.helix');
    if (box) helix(box);
    people();
    course();
  });
})();
