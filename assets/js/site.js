/* Shared by every page: settings, the menu on small screens, small helpers, and the progress kept in this browser. */
(function () {
  'use strict';
  const LP = (window.LP = window.LP || {});

  /* Settings that you may want to change. */
  LP.config = Object.assign({
    contactEmail: 'tjh70@cam.ac.uk',            // where the contact links on the site send email
    coordinator: 'Dr Tim Hearn',                  // signs the certificate
    certificateIssuer: 'Launchpad for Next Generation Medicine',
    siteName: 'Launchpad for Next Generation Medicine'
  }, LP.config || {});

  /* The path from the current page to the root of the site (pages in launchpad/ set data-root="../"). */
  LP.root = document.documentElement.getAttribute('data-root') || '';

  LP.h = function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return el;
  };

  LP.chips = function chips(list) {
    const ul = LP.h('ul', { class: 'chips' });
    for (const s of list) ul.append(LP.h('li', { class: 'chip ' + s }, LP.subjects[s].name));
    return ul;
  };

  /* "Medical student" -> "medical student", but "PhD student" stays as it is. */
  LP.lower = (t) => /^[A-Z][a-z]*[A-Z]/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);

  LP.reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Progress is kept in this browser only (localStorage), under one key per module. Nothing is sent anywhere. */
  const KEY = 'launchpad:';
  LP.store = {
    get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(KEY + k); } catch (e) { /* storage unavailable */ } }
  };
  /* A module's progress: { done: fraction 0..1, finished: bool, visited: bool } as saved by the course pages. */
  LP.moduleProgress = (slug) => LP.store.get('progress:' + slug, { done: 0, finished: false, visited: false });

  /* The menu button on small screens. */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.nav-toggle');
    if (!t) return;
    const nav = document.getElementById(t.getAttribute('aria-controls'));
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    t.setAttribute('aria-expanded', String(open));
  });

  /* Email links are written by the script so that the address is not sitting in the page for harvesters. */
  document.addEventListener('DOMContentLoaded', () => {
    for (const a of document.querySelectorAll('[data-email]')) {
      const subject = a.getAttribute('data-email');
      a.href = 'mailto:' + LP.config.contactEmail + (subject ? '?subject=' + encodeURIComponent(subject) : '');
      if (!a.textContent.trim()) a.textContent = LP.config.contactEmail;
    }
    for (const y of document.querySelectorAll('[data-year]')) y.textContent = new Date().getFullYear();
    for (const c of document.querySelectorAll('[data-coordinator]')) c.textContent = LP.config.coordinator;
    for (const n of document.querySelectorAll('[data-sitename]')) n.textContent = LP.config.siteName;
  });
})();
