/* Launchpad avatar maker — part of a GPL-3.0 work. See LICENSE in this folder.
   The drawings are from favrora/Avatar-Maker; this builder is ours. No network,
   no storage, no analytics: everything happens in the page and then you download. */
(function () {
  'use strict';

  var VIEW = {                      /* what a thumbnail zooms in on, per layer */
    clothes: '40 240 280 120', badge: '110 245 140 110', accessories: '82 74 196 168',
    eyebrows: '120 140 120 56', eyes: '118 158 124 56', mouth: '140 196 80 48',
    hair: '46 26 268 206', facialhair: '112 158 136 104', glasses: '108 150 144 80'
  };

  var PRESETS = [
    { label: 'In the laboratory', set: { clothes: 'c_labcoat', badge: 'badge_on' } },
    { label: 'In the clinic', set: { clothes: 'c_scrubs', badge: 'badge_on' } },
    { label: 'At a desk', set: { clothes: 'c_sweater', badge: 'badge_off' } },
    { label: 'Surprise me', random: true }
  ];

  var state = {};                   /* layer id -> option id */
  var skin = AM.skinTones[1].value, hairCol = AM.hairColours[0].value, clothCol = AM.clothColours[0].value;
  var face = document.getElementById('face');
  var choices = document.getElementById('choices');

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { n.append(c); });
    return n;
  }
  function byId(id) { for (var i = 0; i < AM.layers.length; i++) if (AM.layers[i].id === id) return AM.layers[i]; }
  function optSvg(layerId, optId) {
    var l = byId(layerId); if (!l || !l.options) return '';
    for (var i = 0; i < l.options.length; i++) if (l.options[i].id === optId) return l.options[i].svg;
    return '';
  }

  /* The whole avatar as one SVG string, drawn back to front. */
  function avatarSvg(size) {
    var inner = '';
    AM.layers.forEach(function (l) {
      inner += l.draw != null ? l.draw : optSvg(l.id, state[l.id]);
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" id="av"' +
      (size ? ' width="' + size + '" height="' + size + '"' : '') +
      ' role="img" aria-label="The avatar you are making">' +
      '<style>#av .skin{fill:' + skin + '}' +
      '#av .l-hair .tinted,#av .l-facialhair .tinted{fill:' + hairCol + '}' +
      '#av .l-clothes .tinted{fill:' + clothCol + '}</style>' +
      '<g class="l-skin">' + (byId('skin').draw) + '</g>' +
      AM.layers.filter(function (l) { return l.options; }).map(function (l) {
        return '<g class="l-' + l.id + '">' + optSvg(l.id, state[l.id]) + '</g>';
      }).join('') + '</svg>';
  }

  function draw() {
    face.innerHTML = avatarSvg();
    choices.querySelectorAll('button[data-layer]').forEach(function (b) {
      b.setAttribute('aria-pressed', state[b.dataset.layer] === b.dataset.opt ? 'true' : 'false');
    });
  }

  /* A thumbnail: the chosen skin plus this one option, zoomed to where it sits. */
  var thumbSeq = 0;
  function thumb(layer, opt, id) {
    var tint = layer.id === 'hair' || layer.id === 'facialhair' ? hairCol : clothCol;
    var tid = id || ('t' + (++thumbSeq));
    return '<svg id="' + tid + '" viewBox="' + (VIEW[layer.id] || '0 0 360 360') + '" aria-hidden="true">' +
      '<style>#' + tid + ' .skin{fill:' + skin + '}#' + tid + ' .tinted{fill:' + tint + '}</style>' +
      byId('skin').draw + opt.svg + '</svg>';
  }

  function buildLayer(layer) {
    var box = el('div', { class: 'opts' });
    layer.options.forEach(function (o) {
      var b = el('button', {
        type: 'button', 'data-layer': layer.id, 'data-opt': o.id,
        'aria-pressed': 'false', title: o.label, 'aria-label': layer.label + ': ' + o.label,
        class: o.label === 'None' ? 'none' : null
      });
      b.dataset.tid = 't-' + layer.id + '-' + o.id;
      b.innerHTML = o.label === 'None' ? 'None' : thumb(layer, o, b.dataset.tid);
      b.addEventListener('click', function () { state[layer.id] = o.id; draw(); });
      box.append(b);
    });
    return el('section', { class: 'layer' }, [el('h2', null, [layer.label]), box]);
  }

  function swatchRow(title, list, get, set, after) {
    var box = el('div', { class: 'swatches' });
    list.forEach(function (c) {
      var b = el('button', { type: 'button', style: 'background:' + c.value, title: c.label,
        'aria-label': title + ': ' + c.label, 'aria-pressed': get() === c.value ? 'true' : 'false' });
      b.addEventListener('click', function () {
        set(c.value);
        box.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        if (after) after();
        draw();
      });
      box.append(b);
    });
    return el('section', { class: 'layer' }, [el('h2', null, [title]), box]);
  }

  /* Redraw every thumbnail after a colour change, so the swatches stay honest. */
  function refreshThumbs() {
    choices.querySelectorAll('button[data-layer]').forEach(function (b) {
      if (b.classList.contains('none')) return;
      var layer = byId(b.dataset.layer);
      var opt = layer.options.filter(function (o) { return o.id === b.dataset.opt; })[0];
      if (opt) b.innerHTML = thumb(layer, opt, b.dataset.tid);
    });
  }

  function randomise() {
    AM.layers.forEach(function (l) {
      if (!l.options) return;
      state[l.id] = l.options[Math.floor(Math.random() * l.options.length)].id;
    });
    skin = AM.skinTones[Math.floor(Math.random() * AM.skinTones.length)].value;
    hairCol = AM.hairColours[Math.floor(Math.random() * AM.hairColours.length)].value;
    clothCol = AM.clothColours[Math.floor(Math.random() * AM.clothColours.length)].value;
    choices.querySelectorAll('.swatches button').forEach(function (b) {
      var bg = b.style.background;
      b.setAttribute('aria-pressed', 'false');
      void bg;
    });
    refreshThumbs();
  }

  /* Download: the live SVG painted onto a canvas, transparent behind. */
  function download() {
    var svg = avatarSvg(1200);
    var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = c.height = 1200;
      c.getContext('2d').drawImage(img, 0, 0, 1200, 1200);
      var a = el('a', { href: c.toDataURL('image/png'), download: 'launchpad-avatar.png' });
      document.body.append(a); a.click(); a.remove();
      document.getElementById('sent').hidden = false;
    };
    img.onerror = function () {
      document.getElementById('sent').hidden = false;
      document.getElementById('sent').textContent =
        'The picture could not be saved in this browser. Try a screenshot instead, and send us that.';
    };
    img.src = url;
  }

  /* ---------- build ---------- */
  AM.layers.forEach(function (l) {
    if (l.id === 'skin') {
      choices.append(swatchRow('Skin', AM.skinTones, function () { return skin; },
        function (v) { skin = v; }, refreshThumbs));
      return;
    }
    choices.append(buildLayer(l));
    if (l.id === 'clothes') choices.append(swatchRow('Colour of what you wear', AM.clothColours,
      function () { return clothCol; }, function (v) { clothCol = v; }, refreshThumbs));
    if (l.id === 'hair') choices.append(swatchRow('Hair colour', AM.hairColours,
      function () { return hairCol; }, function (v) { hairCol = v; }, refreshThumbs));
  });

  var presetBox = document.getElementById('presets');
  PRESETS.forEach(function (p) {
    var b = el('button', { type: 'button' }, [p.label]);
    b.addEventListener('click', function () {
      if (p.random) randomise();
      else for (var k in p.set) state[k] = p.set[k];
      draw();
    });
    presetBox.append(b);
  });

  document.getElementById('download').addEventListener('click', download);

  /* a sensible starting face */
  state = { clothes: 'c_labcoat', badge: 'badge_on', accessories: 'g_none', eyebrows: 'eb_default',
            eyes: 'e_default', mouth: 'm_smile', hair: 'h_shorthairwaved', facialhair: 'f_none',
            glasses: 'g_none' };
  draw();
})();
