/* Lab "mol3d": real molecules from the Protein Data Bank in 3D, with NGL. Each module gives a list of scenes:
   which structure to show, how to draw it, and what to look at. Drag to rotate, scroll or pinch to zoom. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  LP.Labs.register('mol3d', async function (el, cfg, api) {
    el.classList.add('mol-lab');
    el.append(h('h3', null, cfg.title || '3D viewer'), h('p', { class: 'lab-intro' }, cfg.intro || 'Drag to turn the molecule, scroll or pinch to zoom, and choose a view below.'));
    const sceneBar = h('div', { class: 'scene-bar', role: 'group', 'aria-label': 'Views' });
    const view = h('div', { class: 'mol-view', 'aria-label': '3D view of the molecule', role: 'img' });
    const text = h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    const spin = h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': 'false' }, 'Spin');
    const reset = h('button', { class: 'btn ghost small', type: 'button' }, 'Centre');
    const credit = h('p', { class: 'small muted' }, (cfg.credit || '') + ' Drawn with NGL Viewer.');
    el.append(sceneBar, view, h('div', { class: 'controls' }, spin, reset), text, credit);
    const loadingNote = h('p', { class: 'lab-loading' }, 'Loading the 3D viewer…');
    view.append(loadingNote);
    try { await LP.load(LP.root + 'assets/vendor/ngl/ngl.js'); }
    catch (e) { loadingNote.remove(); view.append(h('p', { class: 'lab-error' }, 'The 3D viewer could not be loaded. Check your internet connection and reload the page.')); return {}; }
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) { loadingNote.remove(); view.append(h('p', { class: 'lab-error' }, 'This browser cannot draw 3D graphics (WebGL is switched off). Try another browser or computer.')); return {}; }
    loadingNote.remove();
    const NGL = window.NGL;
    // colour schemes that match the rest of the site: the four bases, and the four kinds of amino acid side chain
    const SCHEMES = {
      bases: NGL.ColormakerRegistry.addSelectionScheme([['#17803a', 'DA or A'], ['#1f5fd1', 'DC or C'], ['#e08a00', 'DG or G'], ['#c8102e', 'DT or U'], ['#9aa8bb', '*']], 'lp-bases'),
      aaclass: NGL.ColormakerRegistry.addSelectionScheme([['#e08a00', 'ALA or VAL or LEU or ILE or MET or PHE or TRP or PRO or GLY'], ['#17803a', 'SER or THR or CYS or TYR or ASN or GLN'],
        ['#c8102e', 'ASP or GLU'], ['#1f5fd1', 'LYS or ARG or HIS'], ['#9aa8bb', '*']], 'lp-aaclass')
    };
    const stage = new window.NGL.Stage(view, { backgroundColor: cfg.background || 'white', tooltip: true, fogNear: 60, fogFar: 100 });
    const comps = {};
    let current = -1, spinning = false;
    async function structure(key) {
      if (comps[key]) return comps[key];
      const s = cfg.structures.find((x) => x.key === key);
      const url = LP.root + 'assets/data/' + s.file;
      const ext = s.file.replace(/\.gz$/, '').split('.').pop();
      comps[key] = stage.loadFile(url, { ext, compressed: /\.gz$/.test(s.file) ? 'gz' : false, defaultRepresentation: false, name: s.label })
        .then((c) => { if (s.turn) { const [x, y, z, deg] = s.turn; c.setRotation(new window.NGL.Quaternion().setFromAxisAngle(new window.NGL.Vector3(x, y, z), deg * Math.PI / 180)); } return c; });
      return comps[key];
    }
    async function scene(i) {
      current = i;
      const sc = cfg.scenes[i];
      [...sceneBar.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      text.textContent = 'Loading…';
      try {
        const comp = await structure(sc.structure);
        for (const k in comps) { const c = await comps[k]; c.setVisibility(k === sc.structure); if (k === sc.structure) c.removeAllRepresentations(); }
        for (const r of sc.reps) {
          const params = Object.assign({}, r); delete params.type;
          if (params.sele == null) params.sele = 'all';
          if (params.color && SCHEMES[params.color]) params.color = SCHEMES[params.color];
          comp.addRepresentation(r.type, params);
        }
        comp.autoView(sc.focus || undefined, 900);
        text.innerHTML = sc.text || '';
        api.emit('mol:scene', i + 1);
        if (sc.event) api.emit(sc.event, 1);
      } catch (e) { console.error(e); text.textContent = 'This structure could not be loaded: ' + e.message; }
    }
    cfg.scenes.forEach((sc, i) => sceneBar.append(h('button', { class: 'btn ghost small', type: 'button', 'aria-pressed': 'false', onclick: () => scene(i) }, sc.label)));
    spin.addEventListener('click', () => { spinning = !spinning; stage.setSpin(spinning); spin.setAttribute('aria-pressed', String(spinning)); });
    reset.addEventListener('click', async () => { if (current >= 0) { const sc = cfg.scenes[current]; (await structure(sc.structure)).autoView(sc.focus || undefined, 600); } });
    window.addEventListener('resize', () => stage.handleResize());
    await scene(0);
    // when the bench is shown the viewer may have changed size: fit the molecule to the new size again
    return { onShow() { setTimeout(async () => { stage.handleResize(); if (current >= 0) { const sc = cfg.scenes[current]; (await structure(sc.structure)).autoView(sc.focus || undefined, 0); } }, 30); } };
  });
})();
