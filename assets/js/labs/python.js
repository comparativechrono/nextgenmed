/* Lab "python": real Python (Pyodide) running in the browser, with exercises that check themselves.
   Python runs in a worker, so a program that never stops can be stopped without freezing the page.
   cfg = { title, intro, exercises: [{ id, title, task (HTML), starter, check (Python that prints PASS), hint, solution }] } */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/';

  const WORKER_SRC = `
    let py = null;
    async function boot() {
      importScripts('${PYODIDE}pyodide.js');
      py = await loadPyodide({ indexURL: '${PYODIDE}' });
    }
    let ready = null;
    self.onmessage = async (e) => {
      const m = e.data;
      try {
        if (!ready) ready = boot();
        await ready;
        if (m.cmd === 'boot') { postMessage({ id: m.id, ok: true }); return; }
        let out = '';
        py.setStdout({ batched: (s) => { out += s + '\\n'; } });
        py.setStderr({ batched: (s) => { out += s + '\\n'; } });
        const ns = py.globals.get('dict')();
        let error = null, passed = false;
        try { await py.runPythonAsync(m.code, { globals: ns }); }
        catch (err) { error = String(err.message || err); }
        if (!error && m.check) {
          let checkOut = '';
          py.setStdout({ batched: (s) => { checkOut += s + '\\n'; } });
          try { await py.runPythonAsync(m.check, { globals: ns }); passed = /PASS/.test(checkOut); if (!passed) checkOut = checkOut || 'Not yet.'; }
          catch (err) { checkOut = String(err.message || err).split('\\n').filter((l) => /Error|assert/i.test(l)).slice(-1)[0] || 'Not yet.'; }
          postMessage({ id: m.id, out, error, passed, checkOut });
        } else postMessage({ id: m.id, out, error, passed: false });
        ns.destroy();
      } catch (err) { postMessage({ id: m.id, fatal: String(err.message || err) }); }
    };`;

  let worker = null, nextId = 1;
  const pending = {};
  function getWorker() {
    if (worker) return worker;
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
    worker = new Worker(url);
    worker.onmessage = (e) => { const p = pending[e.data.id]; if (p) { delete pending[e.data.id]; clearTimeout(p.timer); p.resolve(e.data); } };
    worker.onerror = (e) => { for (const k in pending) { pending[k].resolve({ fatal: 'Python stopped: ' + (e.message || 'unknown error') }); delete pending[k]; } worker = null; };
    return worker;
  }
  function call(msg, timeout) {
    return new Promise((resolve) => {
      const id = nextId++;
      const timer = setTimeout(() => { if (worker) { worker.terminate(); worker = null; } delete pending[id]; resolve({ timeout: true }); }, timeout);
      pending[id] = { resolve, timer };
      getWorker().postMessage(Object.assign({ id }, msg));
    });
  }

  LP.Labs.register('python', function (el, cfg, api) {
    el.classList.add('py-lab');
    const exs = cfg.exercises || [];
    let cur = 0;
    const saved = api.state('code') || {};
    const passedSet = new Set(api.state('passed') || []);
    el.append(h('h3', null, cfg.title || 'Python'), h('p', { class: 'lab-intro', html: cfg.intro || 'This is real Python, running in your browser. Write your code and press Run (or Ctrl and Enter) to try it, then press Check.' }));
    const tabs = h('div', { class: 'py-tabs', role: 'tablist' });
    const task = h('div', { class: 'py-task' });
    const ed = h('textarea', { class: 'py-code', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Python code' });
    const gutter = h('div', { class: 'py-gutter', 'aria-hidden': 'true' });
    const edWrap = h('div', { class: 'py-editor' }, gutter, ed);
    const run = h('button', { class: 'btn', type: 'button' }, 'Run');
    const check = h('button', { class: 'btn ghost', type: 'button' }, 'Check');
    const hintB = h('button', { class: 'btn ghost small', type: 'button' }, 'Hint');
    const solB = h('button', { class: 'btn ghost small', type: 'button' }, 'Show a solution');
    const resetB = h('button', { class: 'btn ghost small', type: 'button' }, 'Start again');
    const status = h('span', { class: 'py-status', role: 'status', 'aria-live': 'polite' });
    const out = h('pre', { class: 'py-out', 'aria-live': 'polite' });
    const extra = h('div', { class: 'msg', hidden: true });
    el.append(tabs, task, edWrap, h('div', { class: 'controls' }, run, check, hintB, solB, resetB, status), extra, out);

    exs.forEach((x, i) => tabs.append(h('button', { type: 'button', role: 'tab', onclick: () => select(i) }, (passedSet.has(x.id) ? '✓ ' : '') + (i + 1) + '. ' + x.title)));
    function select(i) {
      store(); cur = i; const x = exs[i];
      [...tabs.children].forEach((b, j) => b.setAttribute('aria-selected', String(j === i)));
      task.innerHTML = x.task; ed.value = saved[x.id] != null ? saved[x.id] : x.starter; extra.hidden = true; out.textContent = ''; lines();
    }
    function store() { if (exs[cur]) { saved[exs[cur].id] = ed.value; api.state('code', saved); } }
    function lines() { const n = ed.value.split('\n').length; gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); gutter.scrollTop = ed.scrollTop; }
    ed.addEventListener('input', () => { lines(); store(); });
    ed.addEventListener('scroll', () => { gutter.scrollTop = ed.scrollTop; });
    ed.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const s = ed.selectionStart; ed.setRangeText('    ', s, ed.selectionEnd, 'end'); lines(); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(false); }
      else if (e.key === 'Enter') {
        const s = ed.selectionStart, lineStart = ed.value.lastIndexOf('\n', s - 1) + 1, line = ed.value.slice(lineStart, s);
        const indent = (line.match(/^\s*/) || [''])[0] + (/:\s*$/.test(line) ? '    ' : '');
        e.preventDefault(); ed.setRangeText('\n' + indent, s, ed.selectionEnd, 'end'); lines();
      }
    });
    let booted = false;
    async function go(withCheck) {
      store();
      const x = exs[cur];
      run.disabled = check.disabled = true;
      status.textContent = booted ? 'Running…' : 'Starting Python (the first time takes a few seconds)…';
      const r = await call({ cmd: 'run', code: ed.value, check: withCheck ? x.check : null }, booted ? 15000 : 90000);
      booted = true;
      run.disabled = check.disabled = false; status.textContent = '';
      if (r.timeout) { out.textContent = 'Your program ran for too long and was stopped. Is there a loop that never ends?'; return; }
      if (r.fatal) { out.textContent = 'Python could not start: ' + r.fatal + '\nPython is downloaded from cdn.jsdelivr.net the first time: check your internet connection.'; return; }
      out.textContent = (r.out || '') + (r.error ? '\n' + tidy(r.error) : '') || '(Your program printed nothing.)';
      api.emit('py:run', 1);
      if (withCheck) {
        extra.hidden = false;
        if (r.error) { extra.className = 'msg no'; extra.textContent = 'Fix the error first, then check again.'; }
        else if (r.passed) { extra.className = 'msg ok'; extra.textContent = 'Correct! ' + (x.well || ''); passedSet.add(x.id); api.state('passed', [...passedSet]); api.emit('py:' + x.id, 1); tabs.children[cur].textContent = '✓ ' + (cur + 1) + '. ' + x.title; }
        else { extra.className = 'msg no'; extra.textContent = 'Not yet: ' + (r.checkOut || '').trim(); }
      }
    }
    function tidy(err) { const L = err.split('\n'); const i = L.findIndex((l) => /File "<exec>"/.test(l)); return (i >= 0 ? L.slice(i) : L.slice(-3)).join('\n').replace(/File "<exec>", /g, ''); }
    run.addEventListener('click', () => go(false));
    check.addEventListener('click', () => go(true));
    hintB.addEventListener('click', () => { extra.hidden = false; extra.className = 'msg'; extra.innerHTML = exs[cur].hint || 'Read the task again, one sentence at a time.'; });
    solB.addEventListener('click', () => { extra.hidden = false; extra.className = 'msg'; extra.innerHTML = ''; extra.append('One way to do it (there are others):', h('pre', null, exs[cur].solution || '')); });
    resetB.addEventListener('click', () => { ed.value = exs[cur].starter; store(); lines(); });
    select(0);
    return { onShow: lines };
  });
})();
