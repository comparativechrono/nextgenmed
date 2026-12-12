/* Lab "scope": a light microscope with real slides of human tissue.

   The slides and the way they are stored come from the BMS workbench (github.com/comparativechrono/BMS-workbench).
   Each slide is a folder assets/slides/<id>/ holding an image pyramid of WebP tiles packed into one file (tiles.pack),
   a list of where each tile is in it (tiles.idx: an offset and a length per tile, as little-endian 32-bit numbers),
   and slide.json, which gives the slide's size, the size of its pixels in micrometres (mpp), where it comes from, its
   licence and labels for its structures. OpenSeadragon draws the slide and fetches each tile with an HTTP range
   request into tiles.pack, so a student downloads only the parts of the slide they look at.

   The microscope has three objectives, 4×, 10× and 40×, and nothing in between, like a school microscope. As in
   digital microscopy, the magnification is tied to the screen: at 20× one screen pixel would show 0.5 µm of the slide,
   so at 4× a pixel shows 2.5 µm, at 10× 1 µm and at 40× 0.25 µm. The eyepiece graticule has 100 divisions of 4 screen
   pixels, so one division covers 10 µm at 4×, 4 µm at 10× and 1 µm at 40×. Students find these numbers for themselves
   by lining the graticule up with the stage micrometer (1 mm in 100 divisions of 10 µm).

   Configuration (JSON in the lab's div):
     slides  [{ id, name }]          the slides on offer, from assets/slides/
     start   { slide, obj, x, y }    where to begin (x and y in mm from the top left of the slide)
     starts  { <slide>: { obj, x, y } } where each slide begins, the first time it is opened
     labels  true                    offer a Labels button that shows the labels that come with the slide
     find    [{ key, text, slide }]  structures to find: the labels with that key (on that slide, if given)
     count   [{ key, name }]         offer a Count tool, with these categories (a click marks a cell; a click on a mark removes it)
     title, intro                    the heading and the line under it

   Events, for the steps that tick themselves:
     scope:open:<slide>                       1         a slide is opened
     scope:mag, scope:mag:<slide>             4, 10, 40 the objective in use
     scope:eyepiece                           1         the eyepiece view is switched on
     scope:eye:<slide>:<objective>            1         the eyepiece view is on, at that objective, on that slide
     scope:measure, scope:measure:<slide>     n         how many measurements the student has made (in all; on that slide)
     scope:find:<key>                         1         the student found a structure
     scope:count:<slide>, scope:count:<slide>:<category key>   n   how many things the student has marked on that slide */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  const OBJ = [4, 10, 40];
  const umPerPx = (m) => 10 / m; // µm of the slide in one screen pixel (0.5 µm at 20×)
  const DIV = 4, NDIV = 100;     // the eyepiece graticule: 100 divisions of 4 screen pixels
  const SVGNS = 'http://www.w3.org/2000/svg';

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const fmtLen = (um) => (um >= 1000 ? (um / 1000).toFixed(um >= 10000 ? 1 : 2) + ' mm' : um >= 100 ? Math.round(um) + ' µm' : um.toFixed(1) + ' µm');
  const fmtPair = (w, hh) => (Math.max(w, hh) >= 1000 ? (w / 1000).toFixed(2) + ' × ' + (hh / 1000).toFixed(2) + ' mm' : Math.round(w) + ' × ' + Math.round(hh) + ' µm');
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function svgEl(tag, attrs) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }

  /* a row of choices whose choice can also be set from outside */
  function seg(options, value, onChange, label) {
    const box = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label });
    const btns = options.map(([v, text]) => {
      const b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === value) }, text);
      b.addEventListener('click', () => { set(v); onChange(v); });
      box.append(b);
      return [v, b];
    });
    function set(v) { for (const [x, b] of btns) b.setAttribute('aria-checked', String(x === v)); }
    function enable(v, on) { for (const [x, b] of btns) if (x === v) b.disabled = !on; }
    return { el: box, set, enable };
  }

  /* ---------- reading tiles out of tiles.pack ---------- */
  const whole = {}; // url → a promise of the whole file, from a server that does not answer range requests
  async function fetchRange(url, a, b, signal) {
    if (whole[url]) return (await whole[url]).slice(a, b + 1);
    const r = await fetch(url, { headers: { Range: 'bytes=' + a + '-' + b }, signal });
    if (r.status === 206) return r.arrayBuffer();
    if (r.status === 200) { whole[url] = r.arrayBuffer(); return (await whole[url]).slice(a, b + 1); }
    throw new Error('HTTP ' + r.status);
  }
  function tileSource(OSD, info, base, idx) {
    const ts = new OSD.TileSource({ width: info.width, height: info.height, tileSize: info.tileSize, tileOverlap: info.overlap, minLevel: info.minLevel, maxLevel: info.maxLevel });
    const levels = {};
    for (const L of info.levels) levels[L.level] = L;
    const pack = base + 'tiles.pack';
    ts.getTileUrl = (level, x, y) => pack + '#' + level + '/' + x + '/' + y;
    ts.downloadTileStart = (ctx) => {
      const m = /#(\d+)\/(\d+)\/(\d+)$/.exec(ctx.src);
      const L = m && levels[+m[1]];
      if (!L) return ctx.finish(null, null, 'No such tile');
      const k = L.first + +m[3] * L.cols + +m[2];
      const ctrl = new AbortController();
      ctx.userData.ctrl = ctrl;
      fetchRange(pack, idx[2 * k], idx[2 * k] + idx[2 * k + 1] - 1, ctrl.signal)
        .then((buf) => {
          const url = URL.createObjectURL(new Blob([buf], { type: info.tileType || 'image/webp' }));
          const img = new Image();
          ctx.userData.img = img;
          img.onload = () => { URL.revokeObjectURL(url); ctx.finish(img, null); };
          img.onerror = () => { URL.revokeObjectURL(url); ctx.finish(null, null, 'The tile could not be decoded'); };
          img.src = url;
        })
        .catch((e) => ctx.finish(null, null, String((e && e.message) || e)));
    };
    ts.downloadTileAbort = (ctx) => {
      if (ctx.userData.ctrl) ctx.userData.ctrl.abort();
      if (ctx.userData.img) ctx.userData.img.onload = ctx.userData.img.onerror = null;
    };
    return ts;
  }

  /* ---------- the labels that come with a slide: circles (r) or polygons (poly), in image pixels ---------- */
  function inPoly(p, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > p.y) !== (yj > p.y) && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  const inLabel = (p, L) => (L.poly ? inPoly(p, L.poly) : L.r ? Math.hypot(p.x - L.x, p.y - L.y) <= L.r : false);
  function nearLabel(p, L, tol) { // a small structure is fiddly to hit at low power
    if (inLabel(p, L)) return true;
    if (L.r) return Math.hypot(p.x - L.x, p.y - L.y) <= L.r + tol;
    if (!L.poly) return false;
    for (let i = 0, j = L.poly.length - 1; i < L.poly.length; j = i++) {
      const [x1, y1] = L.poly[j], [x2, y2] = L.poly[i];
      const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / len2));
      if (Math.hypot(p.x - (x1 + t * dx), p.y - (y1 + t * dy)) <= tol) return true;
    }
    return false;
  }

  LP.Labs.register('scope', async function (el, cfg, api) {
    el.classList.add('scope-lab');
    const slides = cfg.slides && cfg.slides.length ? cfg.slides : [{ id: 'liver', name: 'Liver' }];
    const reduced = LP.reducedMotion();
    const base = (id) => api.root + 'assets/slides/' + id + '/';

    /* ---------- the page ---------- */
    el.append(h('h3', null, cfg.title || 'The microscope'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'Drag the slide to move it, and choose an objective lens to change the magnification.'));
    const slideSeg = seg(slides.map((s) => [s.id, s.name]), null, (v) => open(v), 'Slide');
    const objSeg = seg(OBJ.map((o) => [o, o + '×']), null, (v) => setObj(v, true), 'Objective lens');
    const cats = Array.isArray(cfg.count) ? cfg.count.slice(0, 3) : [];
    const CAT_COL = ['#17803a', '#1f5fd1', '#e08a00'];
    const toolSeg = seg([['move', 'Move'], ['measure', 'Measure']].concat(cats.length ? [['count', 'Count']] : []), 'move', (v) => setTool(v), 'Tool');
    let cat = cats.length ? cats[0].key : null;
    const catSeg = seg(cats.map((c) => [c.key, c.name]), cat, (v) => { cat = v; }, 'What to count');
    const eyeBtn = h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': 'false', title: 'Look through the eyepiece, with its graticule (key E)' }, 'Eyepiece');
    eyeBtn.addEventListener('click', () => setEye(!eyeOn));
    const labelBtn = cfg.labels ? h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': 'false', title: 'Show the labels that come with the slide' }, 'Labels') : null;
    if (labelBtn) labelBtn.addEventListener('click', () => setLabels(!labelsOn));
    const field = (label, ctl) => h('div', { class: 'scope-field' }, h('span', { class: 'scope-k' }, label), ctl);
    const rows = [
      h('div', { class: 'controls scope-row' }, slides.length > 1 ? field('Slide', slideSeg.el) : null, field('Objective', objSeg.el)),
      h('div', { class: 'controls scope-row' }, field('Tool', toolSeg.el), eyeBtn, labelBtn)
    ];
    const catRow = cats.length ? h('div', { class: 'controls scope-row', hidden: true }, field('Counting', catSeg.el)) : null;
    if (catRow) rows.push(catRow);
    if (cfg.find && cfg.find.length) {
      rows.push(h('div', { class: 'controls scope-row' }, h('span', { class: 'scope-k' }, 'Find'),
        ...cfg.find.map((f) => h('button', { class: 'btn ghost small', type: 'button', onclick: () => startFind(f) }, f.text))));
    }
    const osdEl = h('div', { class: 'scope-osd' });
    const over = svgEl('svg', { class: 'scope-over', 'aria-hidden': 'true' });
    const eye = svgEl('svg', { class: 'scope-eye', 'aria-hidden': 'true' });
    const scaleBar = h('div', { class: 'scope-scale', 'aria-hidden': 'true' }, h('span'), h('i'));
    const readout = h('div', { class: 'scope-readout' });
    const note = h('div', { class: 'scope-note' }, h('p', { class: 'lab-loading' }, 'Loading the microscope…'));
    const view = h('div', { class: 'scope-view', tabindex: '0', role: 'group', 'aria-roledescription': 'microscope',
      'aria-label': 'The slide. Arrow keys move it; 1, 2 and 3 choose the 4×, 10× and 40× objectives; E switches the eyepiece view on and off; M switches between moving and measuring.' },
    osdEl, over, eye, scaleBar, readout, note);
    const msg = h('div', { class: 'msg scope-msg', role: 'status', 'aria-live': 'polite' });
    const list = h('ol', { class: 'scope-list' });
    const measBox = h('div', { class: 'scope-meas', hidden: true }, h('h4', null, 'Your measurements on this slide'), list,
      h('button', { class: 'btn ghost small', type: 'button', onclick: clearMeasures }, 'Clear them'));
    const countSum = h('p', { class: 'scope-countsum' });
    const countBox = h('div', { class: 'scope-meas', hidden: true }, h('h4', null, 'Your count on this slide'), countSum,
      h('button', { class: 'btn ghost small', type: 'button', onclick: clearCounts }, 'Clear the count'));
    const credit = h('p', { class: 'small muted scope-credit' });
    el.append(...rows, view, msg, measBox, countBox, credit);
    function fail(text) { note.hidden = false; note.replaceChildren(h('p', { class: 'lab-error' }, text)); }

    try { await LP.load(api.root + 'assets/vendor/openseadragon/openseadragon.min.js'); }
    catch (e) { fail('The microscope could not be loaded. Check your internet connection and reload the page.'); return {}; }
    const OSD = window.OpenSeadragon;

    const viewer = OSD({
      element: osdEl, prefixUrl: '', showNavigationControl: false, tabIndex: -1,
      showNavigator: true, navigatorPosition: 'TOP_RIGHT', navigatorSizeRatio: 0.2, navigatorAutoFade: false,
      drawer: 'canvas', crossOriginPolicy: false, background: '#f4f4f4',
      maxZoomPixelRatio: 2.5, minZoomImageRatio: 0.15, visibilityRatio: 0.25, constrainDuringPan: true,
      animationTime: reduced ? 0 : 0.45, springStiffness: 8, blendTime: reduced ? 0 : 0.1, immediateRender: false,
      imageLoaderLimit: 6, maxImageCacheCount: 400, tileRetryMax: 2, tileRetryDelay: 1200, timeout: 60000,
      // (a microscope changes magnification with its objectives, not by scrolling or pinching)
      gestureSettingsMouse: { scrollToZoom: false, clickToZoom: false, dblClickToZoom: false, pinchToZoom: false, flickEnabled: false },
      gestureSettingsTouch: { scrollToZoom: false, clickToZoom: false, dblClickToZoom: false, pinchToZoom: false, flickEnabled: false, pinchRotate: false },
      gestureSettingsPen: { scrollToZoom: false, clickToZoom: false, dblClickToZoom: false, pinchToZoom: false, flickEnabled: false },
      keyboardNavEnabled: false
    });
    // (the mouse wheel scrolls the page, as everywhere else: it never reaches OpenSeadragon)
    view.addEventListener('wheel', (e) => e.stopPropagation(), { capture: true });

    /* ---------- state ---------- */
    const views = api.state('views') || {};       // slide id → { obj, x, y }: the objective and the middle of the view
    let measures = api.state('measures') || [];   // [{ slide, a, b, um, obj }], a and b in image pixels
    let counts = api.state('counts') || [];       // [{ slide, k, x, y }]: the marks of the Count tool, in image pixels
    let cur = null;                                // the open slide: { id, info, mpp, labels }
    let obj = 10, tool = 'move', eyeOn = false, labelsOn = false;
    let centre = null;                             // the middle of the view, in image pixels of the open slide
    let pending = null, findTask = null, opening = 0, placed = false; // placed: the view shows the kept place at its present size
    const loaded = {};                             // slide id → a promise of { info, idx }

    const vp = () => viewer.viewport;
    const ti = () => (viewer.world.getItemCount() ? viewer.world.getItemAt(0) : null);
    const zoomFor = (m) => ti().imageToViewportZoom(cur.mpp / umPerPx(m));
    const toScreen = (x, y) => ti().imageToViewerElementCoordinates(new OSD.Point(x, y));
    const toImage = (pos) => ti().viewerElementToImageCoordinates(pos);
    function sized() { // does OpenSeadragon know the size of the view? (it notices a new size only at its next frame)
      const W = osdEl.clientWidth, H = osdEl.clientHeight;
      if (!W || !H || !viewer.viewport) return false;
      const cs = vp().getContainerSize();
      return Math.abs(cs.x - W) < 1 && Math.abs(cs.y - H) < 1;
    }
    function whenSized(maxMs = 1500) {
      if (sized()) return Promise.resolve(true);
      if (!osdEl.clientWidth || !osdEl.clientHeight) return Promise.resolve(false);
      return new Promise((res) => {
        const t0 = performance.now();
        (function check() { if (sized()) res(true); else if (performance.now() - t0 > maxMs) res(false); else requestAnimationFrame(check); })();
      });
    }
    /* put the open slide in the view at the objective and the place that we keep */
    function place() {
      if (!cur || !ti() || !sized()) return;
      vp().zoomTo(zoomFor(obj), null, true);
      vp().panTo(ti().imageToViewportCoordinates(centre.x, centre.y), true);
      placed = true;
      draw();
    }
    let saveTimer = 0;
    function save() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { if (cur && centre) { views[cur.id] = { obj, x: Math.round(centre.x), y: Math.round(centre.y) }; api.state('views', views); } }, 300);
    }

    /* ---------- opening a slide ---------- */
    function loadSlide(id) {
      return Promise.all([fetch(base(id) + 'slide.json'), fetch(base(id) + 'tiles.idx')]).then(async ([r1, r2]) => {
        if (!r1.ok || !r2.ok) throw new Error('HTTP ' + (r1.ok ? r2.status : r1.status));
        return { info: await r1.json(), idx: new Uint32Array(await r2.arrayBuffer()) };
      });
    }
    function startFor(id, info) {
      const st = (cfg.starts && cfg.starts[id]) || (cfg.start && cfg.start.slide === id ? cfg.start : {});
      return { obj: OBJ.includes(st.obj) ? st.obj : 4, x: st.x != null ? (st.x * 1000) / info.mpp : info.width / 2, y: st.y != null ? (st.y * 1000) / info.mpp : info.height / 2 };
    }
    async function open(id) {
      const s = slides.find((x) => x.id === id) || slides[0];
      const ticket = ++opening;
      slideSeg.set(s.id);
      stopFind(true);
      pending = null;
      if (!cur) { note.hidden = false; note.replaceChildren(h('p', { class: 'lab-loading' }, 'Loading the slide…')); }
      let data;
      try { data = await (loaded[s.id] = loaded[s.id] || loadSlide(s.id)); }
      catch (e) { delete loaded[s.id]; fail('The slide could not be loaded (' + e.message + '). Check your internet connection, then choose the slide again.'); return; }
      if (ticket !== opening) return;
      await new Promise((res) => {
        const done = () => { viewer.removeHandler('open', done); viewer.removeHandler('open-failed', done); res(); };
        viewer.addHandler('open', done); viewer.addHandler('open-failed', done);
        viewer.open(tileSource(OSD, data.info, base(s.id), data.idx));
      });
      if (ticket !== opening) return;
      placed = false;
      const v = views[s.id] || startFor(s.id, data.info);
      cur = { id: s.id, info: data.info, mpp: data.info.mpp, labels: data.info.labels || [] };
      obj = OBJ.includes(v.obj) ? v.obj : 4;
      centre = { x: v.x, y: v.y };
      objSeg.set(obj);
      note.hidden = true;
      credit.innerHTML = creditFor(data.info);
      api.state('slide', s.id);
      if (await whenSized()) place();
      listMeasures();
      listCounts();
      draw();
      api.emit('scope:open:' + s.id, 1);
      emitView();
    }
    function creditFor(info) {
      const src = info.source || {};
      let t = esc(src.credit || '');
      if (src.licence && src.licence_url) t = t.replace(esc(src.licence), '<a href="' + esc(src.licence_url) + '">' + esc(src.licence) + '</a>');
      if (src.changes) t += ' ' + esc(src.changes);
      return t + ' The slides come from the <a href="https://github.com/comparativechrono/BMS-workbench">BMS workbench</a> and are drawn with <a href="https://openseadragon.github.io/">OpenSeadragon</a>.';
    }

    /* ---------- objectives, the eyepiece, the tools ---------- */
    function setObj(m, user) {
      if (!OBJ.includes(m)) return;
      obj = m;
      objSeg.set(m);
      if (cur && ti() && sized()) {
        vp().zoomTo(zoomFor(m), null, !user || reduced);
        vp().applyConstraints(!user || reduced);
      }
      save(); draw(); emitView();
    }
    function emitView() {
      if (!cur) return;
      api.emit('scope:mag', obj);
      api.emit('scope:mag:' + cur.id, obj);
      if (eyeOn) api.emit('scope:eye:' + cur.id + ':' + obj, 1);
    }
    function setEye(on) {
      eyeOn = !!on;
      eyeBtn.setAttribute('aria-pressed', String(eyeOn));
      view.classList.toggle('eyepiece', eyeOn);
      draw();
      if (eyeOn && cur) {
        api.emit('scope:eyepiece', 1);
        api.emit('scope:eye:' + cur.id + ':' + obj, 1);
        say('You are looking through the eyepiece. The graticule is the scale across the middle: move the slide to lay it along what you want to measure, and count the divisions.');
      } else if (!findTask) say('');
    }
    function setLabels(on) {
      labelsOn = !!on;
      if (labelBtn) labelBtn.setAttribute('aria-pressed', String(labelsOn));
      drawOver();
    }
    function setTool(t) {
      tool = t;
      toolSeg.set(t);
      pending = null;
      view.classList.toggle('measuring', t === 'measure' || t === 'count');
      if (catRow) catRow.hidden = t !== 'count';
      if (t === 'measure') { stopFind(true); say('Drag across what you want to measure. To move the slide again, choose Move.'); }
      else if (t === 'count') { stopFind(true); say('Click on each one you count. Click on a mark again to remove it. You can still drag to move the slide.'); }
      else if (!findTask) say('');
      drawOver();
    }

    /* ---------- messages under the view (with buttons, for the find tasks) ---------- */
    function say(text, kind, actions) {
      msg.className = 'msg scope-msg' + (kind ? ' ' + kind : '');
      msg.replaceChildren();
      if (!text) return;
      msg.append(h('span', null, text));
      for (const [label, fn] of actions || []) msg.append(h('button', { class: 'btn ghost small', type: 'button', onclick: fn }, label));
    }

    /* ---------- measuring ---------- */
    viewer.addHandler('canvas-press', (e) => {
      if (tool !== 'measure' || !cur || !ti()) return;
      const p = toImage(e.position);
      pending = { a: p, b: p, moved: false };
    });
    viewer.addHandler('canvas-drag', (e) => {
      if (tool !== 'measure' || !pending) return;
      e.preventDefaultAction = true;
      pending.b = toImage(e.position);
      pending.moved = true;
      drawOver();
    });
    viewer.addHandler('canvas-release', () => {
      if (tool !== 'measure' || !pending) return;
      const P = pending;
      pending = null;
      if (P.moved && dist(toScreen(P.a.x, P.a.y), toScreen(P.b.x, P.b.y)) > 6) addMeasure(P.a, P.b);
      else drawOver();
    });
    function mine() { return cur ? measures.filter((m) => m.slide === cur.id) : []; }
    function addMeasure(a, b) {
      const um = dist(a, b) * cur.mpp;
      measures.push({ slide: cur.id, a: { x: Math.round(a.x * 10) / 10, y: Math.round(a.y * 10) / 10 }, b: { x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10 }, um: Math.round(um * 100) / 100, obj });
      // (keep the last 25 on each slide)
      const own = mine();
      if (own.length > 25) measures = measures.filter((m) => m !== own[0]);
      api.state('measures', measures);
      listMeasures();
      drawOver();
      say('That line is ' + fmtLen(um) + ' long.', 'ok');
      api.emit('scope:measure', measures.length);
      api.emit('scope:measure:' + cur.id, mine().length);
    }
    function listMeasures() {
      const own = mine();
      measBox.hidden = !own.length;
      list.replaceChildren(...own.map((m) => h('li', null, fmtLen(m.um) + ' ', h('span', { class: 'muted' }, '(at ' + m.obj + '×)'))));
    }
    function clearMeasures() {
      if (!cur) return;
      measures = measures.filter((m) => m.slide !== cur.id);
      api.state('measures', measures);
      listMeasures();
      drawOver();
      say('');
    }

    /* ---------- counting ---------- */
    const mineCounts = () => (cur ? counts.filter((c) => c.slide === cur.id) : []);
    function countAt(p, screenPos) {
      const near = mineCounts().find((c) => dist(toScreen(c.x, c.y), screenPos) < 9);
      if (near) counts = counts.filter((c) => c !== near);
      else counts.push({ slide: cur.id, k: cat, x: Math.round(p.x), y: Math.round(p.y) });
      api.state('counts', counts);
      listCounts();
      drawOver();
      const own = mineCounts();
      const c = cats.find((x) => x.key === cat);
      say(near ? 'Mark removed.' : c.name + ': ' + own.filter((x) => x.k === cat).length, near ? '' : 'ok');
      api.emit('scope:count:' + cur.id, own.length);
      for (const x of cats) api.emit('scope:count:' + cur.id + ':' + x.key, own.filter((m) => m.k === x.key).length);
    }
    function listCounts() {
      const own = mineCounts();
      countBox.hidden = !cats.length || !own.length;
      countSum.replaceChildren(...cats.map((c, i) => h('span', { class: 'scope-cat' }, h('i', { style: 'background:' + CAT_COL[i] }), c.name + ': ', h('b', null, String(own.filter((m) => m.k === c.key).length)))),
        h('span', { class: 'scope-cat' }, 'Total: ', h('b', null, String(own.length))));
    }
    function clearCounts() {
      if (!cur) return;
      counts = counts.filter((c) => c.slide !== cur.id);
      api.state('counts', counts);
      listCounts();
      drawOver();
      say('');
    }

    /* ---------- find tasks ---------- */
    async function startFind(f) {
      if (f.slide && (!cur || cur.id !== f.slide)) await open(f.slide);
      if (!cur) return;
      const labels = cur.labels.filter((L) => L.key === f.key && (L.r || L.poly));
      if (!labels.length) return;
      if (tool !== 'move') setTool('move');
      findTask = { key: f.key, text: f.text, labels, shown: null };
      say('Find ' + f.text + ' and click on it. Look around at low power first, then move in closer.', 'find', [['Show me', showMe], ['Stop', () => stopFind()]]);
      drawOver();
    }
    function stopFind(quiet) {
      if (!findTask) return;
      findTask = null;
      if (!quiet) say('');
      drawOver();
    }
    viewer.addHandler('canvas-click', (e) => {
      if (e.quick && cur && ti() && tool === 'count' && !findTask) { e.preventDefaultAction = true; countAt(toImage(e.position), e.position); return; }
      if (!e.quick || !cur || !findTask || !ti()) return;
      e.preventDefaultAction = true;
      const p = toImage(e.position);
      const T = findTask;
      const tol = 8 * cur.mpp / umPerPx(obj); // 8 screen pixels, in image pixels
      const hit = T.labels.find((L) => inLabel(p, L)) || T.labels.find((L) => nearLabel(p, L, tol));
      if (hit) {
        findTask = null;
        say('Yes: that is ' + T.text + '.', 'ok');
        drawOver();
        api.emit('scope:find:' + T.key, 1);
        return;
      }
      const other = cur.labels.find((L) => L.key !== T.key && inLabel(p, L));
      const acts = [['Show me', showMe], ['Stop', () => stopFind()]];
      if (other) say('You clicked on ' + (other.find || LP.lower(other.text)) + ', not ' + T.text + '. Try again.', 'no', acts);
      else say('That isn\'t one of the examples marked on this slide. Try another place, or press Show me.', 'no', acts);
    });
    function showMe() {
      const T = findTask;
      if (!T || !cur) return;
      const c = centre || { x: cur.info.width / 2, y: cur.info.height / 2 };
      const L = T.labels.slice().sort((p, q) => dist(p, c) - dist(q, c))[0];
      T.shown = L;
      if (obj === 40) setObj(10, true);
      vp().panTo(ti().imageToViewportCoordinates(L.x, L.y), reduced);
      say('There is one in the yellow circle. Click on it.', 'find', [['Stop', () => stopFind()]]);
      drawOver();
    }

    /* ---------- drawing: scale bar, readout, eyepiece, and what lies on top of the slide ---------- */
    function draw() { drawScale(); drawEye(); drawOver(); }
    function drawScale() {
      if (!cur) { scaleBar.hidden = true; readout.textContent = ''; return; }
      const u = umPerPx(obj), W = osdEl.clientWidth, H = osdEl.clientHeight;
      const target = 110 * u, p10 = Math.pow(10, Math.floor(Math.log10(target)));
      const nice = [1, 2, 5, 10].map((k) => k * p10).reduce((b, x) => (Math.abs(x - target) < Math.abs(b - target) ? x : b));
      scaleBar.hidden = eyeOn;
      scaleBar.querySelector('i').style.width = Math.round(nice / u) + 'px';
      scaleBar.querySelector('span').textContent = nice >= 1000 ? nice / 1000 + ' mm' : nice + ' µm';
      readout.textContent = obj + '× objective' + (eyeOn ? '' : ' · field of view ' + fmtPair(W * u, H * u));
    }
    function drawEye() {
      eye.replaceChildren();
      if (!eyeOn) return;
      const W = osdEl.clientWidth, H = osdEl.clientHeight;
      if (!W || !H) return;
      eye.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      const cx = W / 2, cy = H / 2, R = Math.max(80, Math.min(240, Math.min(W, H) / 2 - 8));
      eye.append(svgEl('path', { class: 'mask', d: 'M0 0H' + W + 'V' + H + 'H0Z M' + (cx - R) + ' ' + cy + 'a' + R + ' ' + R + ' 0 1 0 ' + 2 * R + ' 0a' + R + ' ' + R + ' 0 1 0 ' + -2 * R + ' 0Z' }),
        svgEl('circle', { class: 'rim', cx, cy, r: R + 2 }));
      // the graticule: a line across the middle of the field with 100 divisions hanging from it (on a small screen its
      // ends lie outside the field, as they would with a narrower field of view)
      const clip = svgEl('clipPath', { id: 'scope-field-' + api.slug }), g = svgEl('g', { 'clip-path': 'url(#scope-field-' + api.slug + ')' });
      clip.append(svgEl('circle', { cx, cy, r: R }));
      const x0 = Math.round(cx - (NDIV * DIV) / 2) + 0.5, y = Math.round(cy) + 0.5;
      let d = 'M' + x0 + ' ' + y + 'h' + NDIV * DIV;
      for (let k = 0; k <= NDIV; k++) d += 'M' + (x0 + k * DIV) + ' ' + y + 'v' + (k % 10 === 0 ? 14 : k % 5 === 0 ? 10 : 6);
      g.append(svgEl('path', { class: 'g', d }));
      for (let k = 0; k <= NDIV; k += 10) { const t = svgEl('text', { x: x0 + k * DIV, y: y + 27 }); t.textContent = k; g.append(t); }
      eye.append(clip, g);
    }
    function line(a, b, text, cls) {
      const ang = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(ang) * 5, ny = Math.cos(ang) * 5;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 14 };
      const w = text.length * 7 + 14;
      return '<g class="' + cls + '"><path class="ln-bg" d="M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y + '"/><path class="ln" d="M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y +
        'M' + (a.x - nx) + ' ' + (a.y - ny) + 'L' + (a.x + nx) + ' ' + (a.y + ny) + 'M' + (b.x - nx) + ' ' + (b.y - ny) + 'L' + (b.x + nx) + ' ' + (b.y + ny) + '"/>' +
        '<g class="tag"><rect x="' + (mid.x - w / 2) + '" y="' + (mid.y - 10) + '" width="' + w + '" height="20" rx="10"/><text x="' + mid.x + '" y="' + (mid.y + 4) + '">' + esc(text) + '</text></g></g>';
    }
    function pin(p, text, W) {
      const w = text.length * 6.8 + 14;
      const left = p.x + 14 + w > W - 4 && p.x - 14 - w >= 4, down = p.y - 26 < 2;
      const x0 = left ? p.x - 14 - w : p.x + 14, lx = left ? p.x - 14 : p.x + 14, ly = down ? p.y + 14 : p.y - 14, ry = down ? p.y + 4 : p.y - 26;
      return '<g class="pin"><circle cx="' + p.x + '" cy="' + p.y + '" r="5"/><path d="M' + p.x + ' ' + p.y + 'L' + lx + ' ' + ly + '"/><rect x="' + x0 + '" y="' + ry + '" width="' + w +
        '" height="22" rx="5"/><text x="' + (x0 + 7) + '" y="' + (ry + 15) + '">' + esc(text) + '</text></g>';
    }
    function drawOver() {
      const W = osdEl.clientWidth, H = osdEl.clientHeight;
      over.setAttribute('viewBox', '0 0 ' + (W || 1) + ' ' + (H || 1));
      if (!cur || !ti() || !W || !H) { over.innerHTML = ''; return; }
      const parts = [];
      const vis = (p) => p.x > -300 && p.y > -300 && p.x < W + 300 && p.y < H + 300;
      const shape = (L, cls) => {
        if (L.poly) return '<path class="' + cls + '" d="M' + L.poly.map(([x, y]) => { const q = toScreen(x, y); return q.x.toFixed(1) + ' ' + q.y.toFixed(1); }).join('L') + 'Z"/>';
        const p = toScreen(L.x, L.y), r = Math.max(10, Math.abs(toScreen(L.x + (L.r || 20), L.y).x - p.x));
        return '<circle class="' + cls + '" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r.toFixed(1) + '"/>';
      };
      if (labelsOn && !findTask) for (const L of cur.labels) { const p = toScreen(L.x, L.y); parts.push(shape(L, 'region')); if (vis(p)) parts.push(pin(p, L.text, W)); }
      if (findTask && findTask.shown) parts.push(shape(findTask.shown, 'hint'));
      for (const m of mine()) {
        const a = toScreen(m.a.x, m.a.y), b = toScreen(m.b.x, m.b.y);
        if (vis(a) || vis(b)) parts.push(line(a, b, fmtLen(m.um), 'meas'));
      }
      cats.forEach((c, i) => {
        for (const m of mineCounts()) {
          if (m.k !== c.key) continue;
          const q = toScreen(m.x, m.y);
          if (vis(q)) parts.push('<g class="mark"><circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="6.5" fill="' + CAT_COL[i] + '"/><path d="M' + (q.x - 3).toFixed(1) + ' ' + q.y.toFixed(1) + 'h6M' + q.x.toFixed(1) + ' ' + (q.y - 3).toFixed(1) + 'v6"/></g>');
        }
      });
      if (pending && pending.moved) parts.push(line(toScreen(pending.a.x, pending.a.y), toScreen(pending.b.x, pending.b.y), fmtLen(dist(pending.a, pending.b) * cur.mpp), 'meas live'));
      over.innerHTML = parts.join('');
    }

    /* ---------- keeping the magnification when the view changes size ---------- */
    viewer.addHandler('animation', () => { if (placed && cur && ti() && sized()) centre = ti().viewportToImageCoordinates(vp().getCenter(true)); });
    viewer.addHandler('animation-finish', () => { if (cur && sized()) save(); });
    viewer.addHandler('update-viewport', drawOver);
    viewer.addHandler('tile-load-failed', () => { if (!msg.textContent) say('Parts of the slide could not be loaded. Check your internet connection: they will load when you move the slide again.', 'no'); });
    // (OpenSeadragon keeps the zoom in proportion to the width of the view; a microscope keeps its magnification and
    // shows more or less of the slide)
    let sizeTimer = 0;
    const resized = () => { placed = false; clearTimeout(sizeTimer); sizeTimer = setTimeout(() => whenSized().then((ok) => { if (ok) place(); else draw(); }), 30); };
    if (window.ResizeObserver) new ResizeObserver(resized).observe(view); else window.addEventListener('resize', resized);

    /* ---------- the keyboard ---------- */
    view.addEventListener('keydown', (e) => {
      if (!cur || !ti() || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (/^[123]$/.test(k)) { setObj(OBJ[+k - 1], true); e.preventDefault(); return; }
      if (k === 'e' || k === 'E') { setEye(!eyeOn); e.preventDefault(); return; }
      if (k === 'm' || k === 'M') { setTool(tool === 'measure' ? 'move' : 'measure'); e.preventDefault(); return; }
      if (k === 'Escape') { if (pending) { pending = null; drawOver(); } else if (findTask) stopFind(); else return; e.preventDefault(); return; }
      const step = (e.shiftKey ? 0.4 : 0.1) / vp().getZoom(true);
      const pan = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[k];
      if (pan) { vp().panBy(new OSD.Point(pan[0], pan[1]), reduced); vp().applyConstraints(reduced); e.preventDefault(); }
    });

    setEye(false);
    await open(api.state('slide') || (cfg.start && cfg.start.slide) || slides[0].id);
    return { onShow() { setTimeout(() => { if (cur) whenSized().then((ok) => { if (ok) place(); }); viewer.forceRedraw(); }, 30); } };
  });
})();
