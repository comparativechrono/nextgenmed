/* Lab "organbath": a guinea-pig ileum in an organ bath, simulated.

   The model is the BMS workbench's organ bath (github.com/comparativechrono/BMS-workbench, assets/js/organbath.js;
   build/organbath/README.md explains it and where its values come from), cut down to one tissue and four drugs:
   the operational model of agonism (Black & Leff 1983), competitive antagonism at the receptors (Gaddum, Schild),
   a relaxant that acts beyond the receptors, first-order kinetics, noise and drift, and small differences between
   tissues made from a seed. The functions below, from clamp() to the Experiment class, are the workbench's own,
   unchanged except that the unknown drugs and the hand-measured rows are left out. The lab around them is new.

   Each addition brings the bath to a chosen concentration of an agonist (acetylcholine or histamine), from a stock
   about a thousand times stronger; the clock then runs until the response levels off. Responses are measured as
   the workbench measures them (the rise from the baseline before the first dose since the last wash, read when the
   next drug is added or the bath is washed). An antagonist is put in the washing solution: atropine (competitive, at
   muscarinic receptors) or papaverine (a relaxant that acts beyond the receptors).

   Events, for the steps that tick themselves:
     bath:<condition>:<agonist>   n   responses measured to that agonist in that condition (control, atropine or
                                      papaverine), e.g. data-auto="bath:control:acetylcholine>=5" */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;

  const H = 0.05; // the simulation's step (s)
  const REC = 2; // a sample of the tension every REC steps
  const DT = H * REC; // the time between two samples (s): 10 samples a second
  const RESID = 0.02; // the part of the bath's fluid left behind when it is drained

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fracOf = (c, k, nh = 1) => (c > 0 ? 1 / (1 + Math.pow(k / c, nh)) : 0);

  /* a seeded random number generator (mulberry32), a normal deviate and a hash of a string */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) {
    let u = 0;
    while (u === 0) u = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
  }
  function randomSeed() {
    try {
      return crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
    } catch (e) {
      return Math.floor(Math.random() * 1000000);
    }
  }
  function hash(s) {
    let x = 2166136261;
    for (const ch of String(s)) {
      x ^= ch.charCodeAt(0);
      x = Math.imul(x, 16777619);
    }
    return x >>> 0;
  }

  /* the drugs and the tissue (the workbench's values for the guinea-pig ileum) */
  const DRUGS = {
    acetylcholine: { name: 'Acetylcholine', short: 'ACh' },
    histamine: { name: 'Histamine', short: 'Hist' },
    atropine: { name: 'Atropine', short: 'Atr' },
    papaverine: { name: 'Papaverine', short: 'Pap' }
  };
  const lc = (d) => DRUGS[d].name.toLowerCase();
  const TISSUES = {
    ileum: {
      name: 'Guinea-pig ileum', short: 'Ileum',
      volume: 10, rest: 1.0, Em: 3.0, n: 1.2,
      kOn: 1 / 3, kOff: 1 / 7, tauUp: 2.2, tauDown: 4.5, artefact: 0.04,
      spont: 0.035, noise: 0.004, drift: 0.0012, driftTau: 300, relaxTo: 0.88, relaxTau: 1500, smooth: 3.2,
      basal: 1e-9, releaseMax: 2e-7, desens: { kd: 0.08, kr: 1 / 240 },
      recs: { M3: 'contract', H1: 'contract', Nn: 'neural' },
      act: {
        acetylcholine: { kind: 'contraction', che: true, rec: { M3: { pKA: 5.5, tau: 40 } }, stock: 1e-6 },
        histamine: { kind: 'contraction', rec: { H1: { pKA: 5.0, tau: 40 } }, stock: 1e-5 },
        atropine: { rec: { M3: { pKB: 9.0 } }, kOn: 1 / 90, kOff: 1 / 500, stock: 1e-6 },
        papaverine: { relax: { pIC50: 5.0, h: 1.2, imax: 1 }, kOn: 1 / 30, kOff: 1 / 60, stock: 1e-3 }
      }
    }
  };

  function makeParams(type, seed, opts = {}) {
    const T = TISSUES[type];
    if (!T) throw new Error('There is no tissue called ' + type + '.');
    const r = rng(hash(type + ':' + seed));
    const lv = (sd) => Math.exp(sd * gauss(r));
    const P = {
      type, seed, name: T.name, volume: Number(opts.volume) > 0 ? Number(opts.volume) : T.volume,
      Em: T.Em * lv(0.15), rest: T.rest * lv(0.06), n: T.n, kOn: T.kOn, kOff: T.kOff, tauUp: T.tauUp, tauDown: T.tauDown,
      artefact: T.artefact, spont: T.spont * lv(0.3), noise: T.noise, drift: T.drift, driftTau: T.driftTau, relaxTo: T.relaxTo,
      relaxTau: T.relaxTau, smooth: T.smooth, basal: T.basal || 0, releaseMax: (T.releaseMax || 0) * lv(0.15),
      desens: T.desens || null, recs: T.recs, rmax: T.rmax || 0, endoF: opts.endothelium === false ? 0.003 : 1, act: {}
    };
    for (const [d, a0] of Object.entries(T.act)) {
      if (a0.unknown) continue;
      const a = JSON.parse(JSON.stringify(a0));
      if (a.rec) for (const x of Object.values(a.rec)) {
        if (x.pKA != null) {
          x.pKA += 0.04 * gauss(r);
          x.tau *= lv(0.2);
        }
        if (x.pKB != null) x.pKB += 0.04 * gauss(r);
      }
      P.act[d] = a;
    }
    for (const a of Object.values(P.act)) {
      if (a.rec) for (const x of Object.values(a.rec)) {
        if (x.pKA != null) x.KA = Math.pow(10, -x.pKA);
        if (x.pKB != null) x.KB = Math.pow(10, -x.pKB);
      }
      for (const k of ['relax', 'ache', 'nos', 'ccb', 'nblock']) if (a[k]) a[k].ic50 = Math.pow(10, -a[k].pIC50);
      if (a.no) a.no.ec50 = Math.pow(10, -a.no.pEC50);
    }
    return P;
  }



  function model(P, c, st) {
    const A = P.act;
    const C = (d) => c[d] || 0;
    // an anticholinesterase lets more of the acetylcholine reach the receptors
    let g = 1;
    for (const d in A) if (A[d].ache) g *= 1 + (A[d].ache.gmax - 1) * fracOf(C(d), A[d].ache.ic50);
    /* the operational model at one receptor: the ligands compete for it (each with x = [L]/K); the stimulus is the
       sum of each agonist's efficacy × its share of the receptors, times the part of the receptors that is left */
    const at = (rec, release) => {
      let sx = 0, stim = 0;
      const occ = [];
      for (const d in A) {
        const x = A[d].rec && A[d].rec[rec];
        if (!x) continue;
        let cc = C(d);
        if (d === 'acetylcholine' && release) cc += release;
        if (A[d].che) cc *= g;
        if (!(cc > 0)) continue;
        const xi = cc / (x.KA != null ? x.KA : x.KB);
        sx += xi;
        if (x.tau) stim += x.tau * xi;
        occ.push([d, xi]);
      }
      const q = st && st.q && st.q[rec] != null ? st.q[rec] : 1;
      return { S: (q * stim) / (1 + sx), occ: occ.map(([d, xi]) => [d, xi / (1 + sx)]) };
    };
    const out = { inact: {}, occNic: 0 };
    const lose = (rec, r) => {
      for (const [d, o] of r.occ) {
        const k = A[d].irrev && A[d].irrev[rec];
        if (k) out.inact[rec] = (out.inact[rec] || 0) + k * o;
      }
    };
    // the ganglia (the ileum): the neurones' nicotinic receptors make them release acetylcholine onto the muscle
    let release = P.basal || 0;
    if (P.recs.Nn) {
      const nn = at('Nn');
      const s = nn.S * (1 - (st && st.D ? st.D : 0));
      // (a ganglion blocker such as hexamethonium blocks the receptors' channels: more nicotine doesn't overcome it)
      let open = 1;
      for (const d in A) if (A[d].nblock) open *= 1 - fracOf(C(d), A[d].nblock.ic50);
      release += P.releaseMax * (s / (1 + s)) * open;
      out.occNic = nn.occ.filter(([d]) => A[d].rec.Nn.tau).reduce((a, [, o]) => a + o, 0);
      lose('Nn', nn);
    }
    let S = 0, Se = 0;
    for (const [rec, role] of Object.entries(P.recs)) {
      if (role === 'neural') continue;
      const r = at(rec, release);
      if (role === 'contract') S += r.S;
      else if (role === 'endothelium') Se += r.S;
      lose(rec, r);
    }
    // K⁺ (KCl): depolarisation, a stimulus that bypasses the receptors
    let SK = 0;
    for (const d in A) if (A[d].kcl) {
      const z = A[d].kcl;
      const f = z.max * fracOf(z.k0 + C(d), z.ec50, z.nH);
      SK += Math.pow(f / (1 - f), 1 / P.n);
    }
    // a Ca²⁺-channel blocker cuts the entry of Ca²⁺: nearly all of the K⁺ contraction, part of the receptors'
    for (const d in A) if (A[d].ccb) {
      const z = A[d].ccb, b = fracOf(C(d), z.ic50, z.h);
      SK *= 1 - z.imaxK * b;
      S *= 1 - z.imaxR * b;
    }
    S += SK;
    // the stimulus → the response (the operational model's transducer)
    const f = S > 0 ? Math.pow(S, P.n) / (1 + Math.pow(S, P.n)) : 0;
    // relaxants that act beyond the receptors (functional antagonism)
    let m = 1;
    for (const d in A) if (A[d].relax) m *= 1 - A[d].relax.imax * fracOf(C(d), A[d].relax.ic50, A[d].relax.h);
    // nitric oxide: made by the endothelium (acetylcholine), unless NO synthase is blocked; or released by a donor
    let nos = 1;
    for (const d in A) if (A[d].nos) nos *= 1 - fracOf(C(d), A[d].nos.ic50);
    const se = Se * (P.endoF == null ? 1 : P.endoF) * nos;
    let R = P.rmax ? (P.rmax * se) / (1 + se) : 0;
    for (const d in A) if (A[d].no) {
      const z = A[d].no;
      R = 1 - (1 - R) * (1 - z.max * fracOf(C(d), z.ec50, z.h));
    }
    out.S = S;
    out.f = f;
    out.active = P.Em * f * m * (1 - R);
    out.spont = m * (1 - R) * (1 - 0.6 * f);
    return out;
  }
  /** the active tension (g) at equilibrium with these concentrations in the bath (st: the receptors left, as in model) */
  const steady = (P, c, st) => model(P, c, st || {}).active;
  class Sim {
    constructor(P, seed) {
      this.P = P;
      this.r = rng(hash('noise:' + seed));
      this.k = 0;
      this.V0 = P.volume;
      this.V = P.volume;
      this.cb = {}; // the bath: drug → concentration (M)
      this.ce = {}; // at the receptors
      this.res = {}; // the solution used for washing (its reservoir)
      this.q = {};
      for (const rec of Object.keys(P.recs)) this.q[rec] = 1;
      this.D = 0;
      this.drift = 0;
      this.level = 1;
      this.art = 0;
      this.wash = null;
      this.washDone = 0;
      this.spx = 0; // the ileum's own small movements (a lightly damped oscillator, driven by noise)
      this.spv = 0;
      this.out = model(P, {}, this);
      this.active = this.out.active;
      this.spMod = this.out.spont;
    }
    get t() {
      return this.k * H;
    }
    /** add vUL µL of a stock S (M) of drug d → the drug's concentration in the bath afterwards */
    add(d, S, vUL) {
      const v = vUL / 1000, V = this.V;
      for (const k of Object.keys(this.cb)) this.cb[k] *= V / (V + v);
      this.cb[d] = (this.cb[d] || 0) + (S * v) / (V + v);
      this.V = V + v;
      return this.cb[d];
    }
    startWash(n) {
      this.wash = { n: Math.max(1, n | 0), i: 0, ph: 'drain', t: 0 };
    }
    _washStep() {
      const w = this.wash, DRAIN = 2.5, FILL = 3.5, P = this.P;
      w.t += H;
      if (w.ph === 'drain') {
        const u = Math.min(1, w.t / DRAIN);
        this.level = Math.max(0.04, 1 - u);
        this.art = P.artefact * u;
        if (w.t >= DRAIN) {
          for (const k of Object.keys(this.cb)) this.cb[k] *= RESID;
          w.ph = 'fill';
          w.t = 0;
        }
      } else {
        const u = Math.min(1, w.t / FILL);
        this.level = Math.min(1, 0.04 + u * 0.96);
        this.art = P.artefact * (1 - u);
        if (w.t >= FILL) {
          for (const [k, c] of Object.entries(this.res)) this.cb[k] = (this.cb[k] || 0) + c * (1 - RESID);
          this.V = this.V0;
          this.level = 1;
          this.art = 0;
          w.i++;
          w.t = 0;
          w.ph = 'drain';
          if (w.i >= w.n) {
            this.wash = null;
            this.washDone++;
          }
        }
      }
    }
    step() {
      const P = this.P;
      if (this.wash) this._washStep();
      // the drugs reach (and leave) the receptors at their own rates
      for (const d of new Set(Object.keys(this.cb).concat(Object.keys(this.ce)))) {
        const cb = this.cb[d] || 0, ce = this.ce[d] || 0;
        if (cb < 1e-18 && ce < 1e-18) {
          delete this.cb[d];
          delete this.ce[d];
          continue;
        }
        const a = P.act[d] || {};
        const k = cb > ce ? a.kOn || P.kOn : a.kOff || P.kOff;
        this.ce[d] = ce + (cb - ce) * (1 - Math.exp(-k * H));
      }
      const o = (this.out = model(P, this.ce, this));
      for (const [rec, k] of Object.entries(o.inact)) this.q[rec] *= Math.exp(-k * H);
      if (P.desens) {
        const z = P.desens;
        this.D = clamp(this.D + (z.kd * o.occNic * (1 - this.D) - z.kr * this.D) * H, 0, 1);
      }
      // the muscle follows (contracting faster than it relaxes)
      const tau = o.active > this.active ? P.tauUp : P.tauDown;
      this.active += (o.active - this.active) * (1 - Math.exp(-H / tau));
      this.spMod += (o.spont - this.spMod) * (1 - Math.exp(-H / 5));
      this.drift += (-this.drift / P.driftTau) * H + P.drift * Math.sqrt(H) * gauss(this.r);
      if (P.spont) {
        // (about 0.3 Hz, irregular; its RMS is spont / √2)
        const w = 6.2832 * 0.3, z = 0.12;
        const sig = (P.spont / Math.SQRT2) * Math.sqrt(4 * z * w * w * w);
        this.spv += (-2 * z * w * this.spv - w * w * this.spx) * H + sig * Math.sqrt(H) * gauss(this.r);
        this.spx += this.spv * H;
      }
      this.k++;
    }
    /** the tension that the transducer measures now (g): the resting tension (which falls a little as the tissue
        relaxes after it was stretched), drift, the active tension, the ileum's own small movements, the wash's
        artefact, and noise. (Called once for each sample: it draws on the tissue's random numbers.) */
    tension() {
      const P = this.P, t = this.t;
      const rest = P.rest * (P.relaxTo + (1 - P.relaxTo) * Math.exp(-t / P.relaxTau));
      return rest + this.drift + this.active + this.spx * this.spMod + this.art + P.noise * gauss(this.r);
    }
    /** has the response settled (the plateau)? */
    settled() {
      const P = this.P, o = this.out;
      if (this.wash) return false;
      if (Math.abs(o.active - this.active) > 0.003 * P.Em) return false;
      if (Math.abs(steady(P, this.cb, this) - o.active) > 0.003 * P.Em) return false;
      if (P.desens && Math.abs(P.desens.kd * o.occNic * (1 - this.D) - P.desens.kr * this.D) > 2e-4) return false;
      return true;
    }
  }
  class Experiment {
    constructor(def) {
      this.def = def;
      this.id = def.id;
      this.type = def.type;
      this.opts = def.opts || {};
      this.seed = def.seed;
      def.events = def.events || [];
      def.notes = def.notes || {};
      def.excl = def.excl || {};
      this.events = def.events;
      this.notes = def.notes;
      this.excl = def.excl;
      this.T = TISSUES[this.type];
      this.P = makeParams(this.type, this.seed, this.opts);
      this.sim = new Sim(this.P, this.seed);
      this.tr = new Float32Array(1 << 14);
      this.n = 0;
      this.rows = [];
      this.open = {}; // drug → its row whose response is being measured
      this.series = {}; // drug → the start of its curve since the last wash (cumulative doses share a baseline)
      this.marks = []; // additions, washes, changes of the washing solution, for the chart
      this.bands = []; // when each antagonist was in the bath (closed ones)
      this.mods = {}; // the antagonists (and other modulators) in the bath now: drug → { c: nominal, t0 }
      this.lastAdd = null;
      this.lastWash = null;
      this.washSeen = 0;
      this.peak = {}; // drug → its concentration in the bath after it was last added (what is left after washes is not shown)
      this.ei = 0;
      this.onEvent = null;
      this.box = Math.max(3, Math.round(this.P.smooth / DT)); // samples averaged to read a response
      this._sample();
    }
    get t() {
      return this.sim.t;
    }
    get title() {
      const num = (/-(\d+)$/.exec(this.id) || [])[1];
      return `${this.T.name}${num ? ' ' + num : ''}${this.type === 'aorta' && this.opts.endothelium === false ? ' (no endothelium)' : ''}`;
    }
    /** replay the log up to step K (when a kept experiment is opened again) */
    replay(K) {
      this._due();
      while (this.sim.k < K) {
        this._step();
        this._due();
      }
    }
    _due() {
      while (this.ei < this.events.length && this.events[this.ei].k <= this.sim.k) {
        const i = this.ei++;
        this._apply(this.events[i], i, false);
      }
    }
    /** let n steps go by (live) */
    advance(n) {
      for (let i = 0; i < n; i++) this._step();
    }
    _step() {
      this.sim.step();
      if (this.sim.k % REC === 0) this._sample();
      if (this.sim.washDone !== this.washSeen) {
        this.washSeen = this.sim.washDone;
        this._washed();
      }
    }
    _sample() {
      if (this.n >= this.tr.length) {
        const b = new Float32Array(this.tr.length * 2);
        b.set(this.tr);
        this.tr = b;
      }
      this.tr[this.n++] = this.sim.tension();
      // the responses being measured: their largest change so far (on the trace averaged over a few seconds)
      const keys = Object.keys(this.open);
      if (keys.length) {
        const v = this.recent(this.box * DT);
        for (const d of keys) {
          const row = this.open[d];
          if (row.kind === 'contraction') row.ext = Math.max(row.ext, v);
          else row.ext = Math.min(row.ext, v);
        }
      }
    }
    /** the mean tension over the last s seconds */
    recent(s) {
      const k = Math.max(1, Math.min(this.n, Math.round(s / DT)));
      let a = 0;
      for (let i = this.n - k; i < this.n; i++) a += this.tr[i];
      return a / k;
    }
    /** the tension at time t (from the trace) */
    at(t) {
      const i = clamp(Math.round(t / DT), 0, this.n - 1);
      return this.tr[i];
    }
    /** something done now: kept in the log, and done */
    act(ev) {
      this._due();
      ev.k = this.sim.k;
      this.events.push(ev);
      const i = this.events.length - 1;
      this.ei = this.events.length;
      this._apply(ev, i, true);
      return i;
    }
    _apply(ev, i, live) {
      const S = this.sim, t = S.t;
      if (ev.type === 'add') {
        const a = this.P.act[ev.d] || {};
        // the responses being measured are read now, before this drug acts on the tissue – as an experimenter reads a
        // response before the next addition (else a response would take in what the next drug did)
        for (const d of Object.keys(this.open)) this._close(d, live);
        const conc = S.add(ev.d, ev.S, ev.v);
        this.peak[ev.d] = conc;
        this.lastAdd = t;
        if (a.kind) this._openRow(i, ev, conc, live);
        else this._modulator(ev.d, conc, t);
        this.marks.push({ t, type: 'add', d: ev.d, c: conc, S: ev.S, v: ev.v, i });
      } else if (ev.type === 'wash') {
        for (const d of Object.keys(this.open)) this._close(d, live);
        this.series = {};
        S.startWash(ev.n);
        this.lastWash = t;
        this.marks.push({ t, type: 'wash', n: ev.n });
      } else if (ev.type === 'res') {
        if (ev.d === 'none') S.res = {};
        else if (ev.c > 0) S.res[ev.d] = ev.c;
        else delete S.res[ev.d];
        this.marks.push({ t, type: 'res', d: ev.d, c: ev.c });
      } else if (ev.type === 'manual') {
        this.rows.push({ id: i, kind: 'manual', drug: 'manual', t: ev.t1, t2: ev.t2, y1: ev.y1, y2: ev.y2, ext: ev.y2, base: ev.y1, final: true, condition: this._modInfo().label, ant: '', antM: NaN });
      }
    }
    /* the antagonists in the bath: the condition of each response */
    _modulator(d, conc, t) {
      const nominal = Number(conc.toPrecision(3));
      const m = this.mods[d];
      if (m && m.c === nominal) return;
      if (m) this.bands.push({ d, c: m.c, t0: m.t0, t1: t });
      this.mods[d] = { c: nominal, t0: t };
    }
    _washed() {
      const t = this.sim.t, res = this.sim.res;
      for (const d of Object.keys(this.mods)) {
        const m = this.mods[d];
        const keep = res[d] > 0 ? Number(res[d].toPrecision(3)) : null;
        if (keep === m.c) continue;
        this.bands.push({ d, c: m.c, t0: m.t0, t1: t });
        if (keep) this.mods[d] = { c: keep, t0: t };
        else delete this.mods[d];
      }
      for (const [d, c] of Object.entries(res)) if (!this.mods[d] && !(this.P.act[d] || {}).kind) this.mods[d] = { c: Number(c.toPrecision(3)), t0: t };
      if (this.onEvent) this.onEvent('washed', {});
    }
    _modInfo() {
      const ds = Object.keys(this.mods).sort();
      if (!ds.length) return { label: 'control', name: '', c: NaN };
      const label = ds.map((d) => `${lc(d)} ${Number(this.mods[d].c.toPrecision(2)).toExponential().replace('e+', 'e')} M`).join(' + ');
      return { label, name: ds.map((d) => lc(d)).join(' + '), c: ds.length === 1 ? this.mods[ds[0]].c : NaN };
    }
    _openRow(i, ev, conc, live) {
      const d = ev.d, a = this.P.act[d];
      const now = this.recent(this.box * DT);
      let ser = this.series[d];
      if (!ser) {
        // a relaxation is measured from the tone just before it, as a % of the tone above the resting tension
        let rest = NaN;
        if (a.kind === 'relaxation') {
          const bases = Object.values(this.series).filter((s) => s.kind === 'contraction').map((s) => s.base);
          rest = bases.length ? Math.min(...bases) : NaN;
        }
        ser = this.series[d] = { base: now, rest, kind: a.kind };
      }
      const mod = this._modInfo();
      const row = { id: i, t: this.sim.t, drug: d, kind: a.kind, S: ev.S, v: ev.v, conc, condition: mod.label, ant: mod.name, antM: mod.c, base: ser.base, rest: ser.rest, ext: now, final: false };
      this.rows.push(row);
      this.open[d] = row;
      if (live && this.onEvent) this.onEvent('row', row);
    }
    _close(d, live) {
      const row = this.open[d];
      if (!row) return;
      delete this.open[d];
      row.final = true;
      if (live && this.onEvent) this.onEvent('response', row);
    }
    /** a row's response: the rise in tension (contraction), the fall (relaxation) or the difference (manual), in g */
    static response(r) {
      return r.kind === 'relaxation' ? r.base - r.ext : r.ext - r.base;
    }
    /** the largest contraction among the responses that are used */
    refMax() {
      let m = 0;
      for (const r of this.rows) if (r.kind === 'contraction' && !this.excl[r.id]) m = Math.max(m, Experiment.response(r));
      return m;
    }
    pct(r) {
      const resp = Experiment.response(r);
      if (r.kind === 'contraction') {
        const m = this.refMax();
        return m > 0 ? (100 * resp) / Math.max(m, resp) : NaN;
      }
      if (r.kind === 'relaxation') return r.base - r.rest > 0.02 ? (100 * resp) / (r.base - r.rest) : NaN;
      return NaN;
    }
    /** let time go by until the response settles, at most maxS seconds → the seconds it took */
    skip(maxS) {
      const max = Math.round(maxS / H);
      let n = 0;
      while (n < max) {
        this._step();
        n++;
        if (n % 20 === 0 && this.sim.settled()) break;
      }
      return n * H;
    }
  }

  /* =================================================================
     The lab: one guinea-pig ileum, two agonists, two antagonists
     ================================================================= */
  const SVGNS = 'http://www.w3.org/2000/svg';
  const SUPD = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = (n) => String(n).replace(/[-0-9]/g, (ch) => SUPD[ch]);
  /** a concentration: 10⁻⁷ M, 3 × 10⁻⁷ M */
  function fmtC(c) {
    if (!(c > 0)) return '0 M';
    let e = Math.floor(Math.log10(c) + 1e-9), m = c / Math.pow(10, e);
    if (m >= 9.95) { m /= 10; e += 1; }
    const ms = Math.abs(m - 1) < 0.05 ? '' : (Math.abs(m - Math.round(m)) < 0.05 ? String(Math.round(m)) : m.toFixed(1)) + ' × ';
    return ms + '10' + sup(e) + ' M';
  }
  const fmtV = (uL) => (uL >= 1000 ? (uL / 1000).toPrecision(2) + ' mL' : (uL >= 10 ? Math.round(uL) : uL.toFixed(1)) + ' µL');
  const STEPS = [1e-9, 3e-9, 1e-8, 3e-8, 1e-7, 3e-7, 1e-6, 3e-6, 1e-5, 3e-5, 1e-4];
  const MODS = { none: { label: 'Nothing', d: null, c: 0 }, atropine: { label: 'Atropine 10⁻⁸ M', d: 'atropine', c: 1e-8 }, papaverine: { label: 'Papaverine 10⁻⁵ M', d: 'papaverine', c: 1e-5 } };
  const SERIES_COL = { control: '#13223b', atropine: '#c8102e', papaverine: '#1f5fd1' };
  const prettyCond = (s) => String(s).replace(/(\d(?:\.\d+)?)e(-?\d+)/g, (x, a, b) => (a === '1' ? '' : a + ' × ') + '10' + sup(b));

  LP.Labs.register('organbath', function (el, cfg, api) {
    el.classList.add('ob-lab');
    const reduced = LP.reducedMotion();
    el.append(h('h3', null, cfg.title || 'The organ bath'),
      h('p', { class: 'lab-intro' }, cfg.intro || 'A piece of guinea-pig ileum hangs in warm salt solution, tied to a force transducer that measures how hard it pulls. Add a drug to the bath and watch the tension; each addition raises the concentration in the bath to the value you choose.'));

    /* ---------- the bath, drawn ---------- */
    const bath = document.createElementNS(SVGNS, 'svg');
    bath.setAttribute('viewBox', '0 0 150 250');
    bath.setAttribute('class', 'ob-bath');
    bath.setAttribute('role', 'img');
    bath.setAttribute('aria-label', 'The organ bath: a strip of ileum hangs in warm, bubbling salt solution, tied by a thread to the force transducer above it.');
    bath.innerHTML = '<rect x="35" y="6" width="80" height="26" rx="5" class="ob-trans"/><text x="75" y="18" class="ob-tt">transducer</text><text x="75" y="28" class="ob-read">1.00 g</text>' +
      '<line x1="75" y1="32" x2="75" y2="104" class="ob-thread"/>' +
      '<rect x="22" y="58" width="106" height="182" rx="16" class="ob-jacket"/><rect x="34" y="70" width="82" height="160" rx="10" class="ob-glass"/>' +
      '<rect x="36" y="84" width="78" height="144" rx="8" class="ob-fluid"/>' +
      '<path d="M46 40v170q0 8 8 8h10" class="ob-tube"/>' +
      '<g class="ob-bubbles"><circle cx="66" cy="214" r="2"/><circle cx="69" cy="200" r="1.6"/><circle cx="64" cy="188" r="2.2"/></g>' +
      '<rect x="69" y="104" width="12" height="96" rx="6" class="ob-tissue"/><path d="M75 200v14" class="ob-thread"/>' +
      '<text x="122" y="152" class="ob-lbl">ileum</text><text x="122" y="100" class="ob-lbl">37 °C</text>';
    const tissueEl = bath.querySelector('.ob-tissue'), readEl = bath.querySelector('.ob-read'), fluidEl = bath.querySelector('.ob-fluid');

    /* ---------- the controls ---------- */
    const seg = (options, value, onChange, label) => {
      const box = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label });
      const btns = options.map(([v, text]) => {
        const b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === value) }, text);
        b.addEventListener('click', () => { if (busy()) return; set(v); onChange(v); });
        box.append(b);
        return [v, b];
      });
      function set(v) { for (const [x, b] of btns) b.setAttribute('aria-checked', String(x === v)); }
      return { el: box, set, btns };
    };
    let agonist = 'acetylcholine', modKey = 'none';
    const agSeg = seg([['acetylcholine', 'Acetylcholine'], ['histamine', 'Histamine']], agonist, (v) => { agonist = v; drawControls(); }, 'Agonist');
    const modSeg = seg(Object.entries(MODS).map(([k, m]) => [k, m.label]), modKey, (v) => setMod(v), 'In the washing solution');
    const concBox = h('div', { class: 'ob-concs', role: 'group', 'aria-label': 'Bring the bath to this concentration' });
    const concBtns = STEPS.map((c) => {
      const b = h('button', { type: 'button', class: 'btn ghost small' }, fmtC(c).replace(' M', ''));
      b.addEventListener('click', () => addTo(c));
      concBox.append(b);
      return b;
    });
    const washBtn = h('button', { type: 'button', class: 'btn small' }, 'Wash the bath');
    washBtn.addEventListener('click', () => wash());
    const freshBtn = h('button', { type: 'button', class: 'btn ghost small' }, 'Start again with a fresh piece of ileum');
    freshBtn.addEventListener('click', () => fresh());
    const status = h('div', { class: 'msg ob-status', role: 'status', 'aria-live': 'polite' });
    const field = (label, ctl) => h('div', { class: 'ob-field' }, h('span', { class: 'scope-k' }, label), ctl);
    const controls = h('div', { class: 'ob-controls' },
      field('Agonist', agSeg.el),
      field('Bring the bath to (M)', concBox),
      h('div', { class: 'ob-field' }, washBtn),
      field('In the washing solution', modSeg.el));
    const chart = h('canvas', { class: 'ob-chart', role: 'img', 'aria-label': 'The chart recorder: the tension of the ileum over time.' });
    el.append(h('div', { class: 'ob-top' }, bath, controls), status, chart);

    /* ---------- the results ---------- */
    const graph = document.createElementNS(SVGNS, 'svg');
    graph.setAttribute('class', 'ob-graph');
    graph.setAttribute('viewBox', '0 0 560 330');
    graph.setAttribute('role', 'img');
    const ecBox = h('div', { class: 'ob-ec' });
    const tbody = h('tbody');
    const table = h('table', { class: 'ob-table' }, h('thead', null, h('tr', null, h('th', null, 'Agonist'), h('th', null, 'Concentration'), h('th', null, 'In the bath as well'), h('th', null, 'Rise in tension'), h('th', null, '% of the control maximum'))), tbody);
    const details = h('details', { class: 'ob-details' }, h('summary', null, 'All the responses'), table);
    el.append(h('h4', null, 'Concentration–response curves'), graph, ecBox, details, h('div', { class: 'controls' }, freshBtn),
      h('p', { class: 'small muted' }, 'A teaching simulation, not data from real tissue: its model and values come from the ', h('a', { href: 'https://github.com/comparativechrono/BMS-workbench' }, 'BMS workbench'), '\'s organ bath, where they are explained. No animal was used.'));

    /* ---------- the experiment ---------- */
    let E = null, running = null, holdUntil = 0;
    function newExperiment(seed, events) {
      E = new Experiment({ id: 'ileum', type: 'ileum', seed, events: events || [] });
      E.onEvent = (what, row) => { if (what === 'response') responded(row); };
    }
    const saved = api.state('bath');
    newExperiment(saved && saved.seed != null ? saved.seed : (Math.random() * 1e6) | 0, saved && saved.events ? saved.events : []);
    if (saved && saved.k) E.replay(saved.k);
    if (saved && saved.mod && MODS[saved.mod]) { modKey = saved.mod; modSeg.set(modKey); }
    if (saved && saved.agonist) { agonist = saved.agonist; agSeg.set(agonist); }
    const save = () => api.state('bath', { seed: E.seed, events: E.events, k: E.sim.k, mod: modKey, agonist });
    const busy = () => !!running;
    function say(text, kind) { status.className = 'msg ob-status' + (kind ? ' ' + kind : ''); status.textContent = text || ''; }

    /** run the clock until the tissue settles (or for at most maxS seconds), drawing as it goes; then call done */
    function run(maxS, done, why) {
      const t0 = E.t, speed = 20; // seconds of the experiment for each second on the screen
      let last = performance.now();
      running = { why };
      drawControls();
      const tick = (now) => {
        const dt = Math.min(0.1, (now - last) / 1000); last = now;
        const n = reduced ? Math.round(maxS / H) : Math.max(1, Math.round((dt * speed) / H));
        for (let i = 0; i < n; i++) {
          E._step();
          if (E.sim.k % 20 === 0 && E.t - t0 > 4 && !E.sim.wash && E.sim.settled()) { finish(); return; }
          if (E.t - t0 >= maxS) { finish(); return; }
        }
        draw();
        requestAnimationFrame(tick);
      };
      const finish = () => { running = null; draw(); drawControls(); save(); if (done) done(); };
      requestAnimationFrame(tick);
    }
    /** add what brings the bath to concentration c of the agonist (a stock about 1000 times stronger, a few µL) */
    function addTo(c) {
      if (busy()) return;
      const cur = E.sim.cb[agonist] || 0;
      if (c <= cur * 1.001) { say('The bath already holds ' + fmtC(cur) + ' ' + agonist + '. Choose a higher concentration, or wash the bath first.', 'no'); return; }
      const V = E.sim.V, S = Math.pow(10, Math.ceil(Math.log10(c) - 1e-9) + 3);
      const vUL = (1000 * V * (c - cur)) / (S - c);
      if (E.sim.V + vUL / 1000 > E.P.volume + 3) { say('The bath is nearly full. Wash it before you add any more.', 'no'); return; }
      E.act({ type: 'add', d: agonist, S, v: vUL });
      say('Added ' + fmtV(vUL) + ' of ' + fmtC(S) + ' ' + agonist + ': the bath now holds ' + fmtC(E.sim.cb[agonist]) + '.');
      run(150, () => say('The response has levelled off. Add the next concentration, or wash the bath.'), 'add');
    }
    function wash() {
      if (busy()) return;
      E.act({ type: 'wash', n: 3 });
      say('Washing the bath three times…');
      run(120, () => say('Washed. The tension is back to its resting level.'), 'wash');
    }
    function setMod(k) {
      if (busy() || k === modKey) return;
      const was = modKey;
      modKey = k;
      const m = MODS[k];
      E.act({ type: 'res', d: 'none', c: 0 });
      if (m.d) E.act({ type: 'res', d: m.d, c: m.c });
      E.act({ type: 'wash', n: 3 });
      // an antagonist needs time to reach its receptors; atropine takes longer still to wash out
      const wait = MODS[was].d === 'atropine' ? 1800 : 600;
      say('Washing the bath with ' + (m.d ? m.label.toLowerCase().replace(' 10', ' at 10') : 'plain solution') + '…');
      run(60, () => {
        E.advance(Math.round(wait / H)); // (all of the time: skip() would stop as soon as the tension is steady)
        draw(); save();
        say((m.d ? m.label + ' is in the bath now. ' : 'The bath holds plain solution again. ') + wait / 60 + ' minutes later, ' + (m.d ? 'it has reached the receptors.' : 'the antagonist has washed out of the tissue.') + ' Build a curve.');
      }, 'mod');
      drawControls();
    }
    function fresh() {
      if (busy()) return;
      newExperiment((Math.random() * 1e6) | 0, []);
      modKey = 'none'; modSeg.set('none');
      tbody.replaceChildren();
      save(); draw(); drawControls(); drawGraph();
      say('A fresh piece of ileum is in the bath.');
    }

    /* ---------- responses ---------- */
    const condKey = (r) => r.ant || 'control';
    function responded(row) {
      const n = E.rows.filter((r) => r.final && r.drug === row.drug && condKey(r) === condKey(row)).length;
      api.emit('bath:' + condKey(row) + ':' + row.drug, n);
      drawGraph();
    }
    function controlMax(d) {
      let m = 0;
      for (const r of E.rows) if (r.final && r.drug === d && condKey(r) === 'control') m = Math.max(m, Experiment.response(r));
      if (!m) for (const r of E.rows) if (r.final && r.drug === d) m = Math.max(m, Experiment.response(r));
      return m;
    }
    /** the series: for each agonist and condition, the responses in order of concentration (the last one of each) */
    function series() {
      const out = {};
      for (const r of E.rows) {
        if (!r.final || r.kind !== 'contraction') continue;
        const key = r.drug + '|' + condKey(r);
        const s = (out[key] = out[key] || { drug: r.drug, cond: condKey(r), label: r.condition, pts: new Map() });
        s.pts.set(Number(r.conc.toPrecision(2)), Experiment.response(r));
      }
      for (const s of Object.values(out)) {
        const m = controlMax(s.drug);
        s.pts = [...s.pts.entries()].sort((a, b) => a[0] - b[0]).map(([c, y]) => ({ c, pct: m > 0 ? (100 * y) / m : 0 }));
      }
      return Object.values(out);
    }
    /** where a curve crosses 50% of the control maximum (interpolated on the log scale) */
    function ec50(s) {
      const p = s.pts;
      for (let i = 1; i < p.length; i++) {
        if (p[i - 1].pct < 50 && p[i].pct >= 50) {
          const a = Math.log10(p[i - 1].c), b = Math.log10(p[i].c);
          return Math.pow(10, a + ((50 - p[i - 1].pct) * (b - a)) / (p[i].pct - p[i - 1].pct));
        }
      }
      return NaN;
    }

    /* ---------- drawing ---------- */
    function drawControls() {
      const cur = E.sim.cb[agonist] || 0;
      concBtns.forEach((b, i) => { b.disabled = busy() || STEPS[i] <= cur * 1.001; });
      washBtn.disabled = busy();
      for (const [, b] of agSeg.btns.concat(modSeg.btns)) b.disabled = busy();
      freshBtn.disabled = busy();
    }
    function draw() {
      // the transducer's reading, and the strip shortening as it contracts
      const ten = E.n ? E.tr[E.n - 1] : E.P.rest;
      readEl.textContent = ten.toFixed(2) + ' g';
      const f = Math.max(0, Math.min(1, E.sim.active / E.P.Em));
      tissueEl.setAttribute('height', (96 - 30 * f).toFixed(1));
      tissueEl.setAttribute('y', (104).toFixed(1));
      fluidEl.setAttribute('y', (84 + 140 * (1 - E.sim.level)).toFixed(1));
      fluidEl.setAttribute('height', (144 * E.sim.level).toFixed(1));
      drawChart();
    }
    function drawChart() {
      const W = chart.clientWidth || 600, Hh = 190, dpr = window.devicePixelRatio || 1;
      if (chart.width !== Math.round(W * dpr) || chart.height !== Math.round(Hh * dpr)) { chart.width = Math.round(W * dpr); chart.height = Math.round(Hh * dpr); chart.style.height = Hh + 'px'; }
      const g = chart.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, Hh);
      const L = 42, R = 8, T = 10, B = 26, span = 300, tEnd = Math.max(span, E.t), t0 = tEnd - span;
      const yMax = Math.max(4, Math.ceil(E.P.rest + E.P.Em + 0.2));
      const X = (t) => L + ((t - t0) / span) * (W - L - R), Y = (v) => T + (1 - v / yMax) * (Hh - T - B);
      g.font = '11px system-ui, sans-serif'; g.fillStyle = '#44546f'; g.strokeStyle = '#d3dfeb'; g.lineWidth = 1;
      for (let v = 0; v <= yMax; v++) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillText(v + ' g', 6, Y(v) + 4); }
      for (let t = Math.ceil(t0 / 60) * 60; t <= tEnd; t += 60) { const x = X(t); g.beginPath(); g.moveTo(x, T); g.lineTo(x, Hh - B); g.stroke(); g.fillText(Math.round(t / 60) + ' min', x - 12, Hh - 8); }
      // the marks: additions and washes
      g.fillStyle = '#c8102e'; g.strokeStyle = 'rgba(200,16,46,.45)';
      for (const m of E.marks) {
        if (m.t < t0) continue;
        const x = X(m.t);
        g.beginPath(); g.moveTo(x, T); g.lineTo(x, Hh - B); g.stroke();
        const label = m.type === 'add' ? (m.d === 'acetylcholine' ? 'ACh ' : m.d === 'histamine' ? 'Hist ' : '') + fmtC(m.c).replace(' M', '') : m.type === 'wash' ? 'W' : '';
        if (label) { g.save(); g.translate(x + 3, T + 2); g.rotate(Math.PI / 2); g.fillText(label, 0, 0); g.restore(); }
      }
      // the trace
      g.strokeStyle = '#13223b'; g.lineWidth = 1.4; g.beginPath();
      const i0 = Math.max(0, Math.floor(t0 / DT)), step = Math.max(1, Math.floor((E.n - i0) / (W * 1.5)));
      for (let i = i0; i < E.n; i += step) { const x = X(i * DT), y = Y(E.tr[i]); if (i === i0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
      chart.setAttribute('aria-label', 'The chart recorder: the tension of the ileum over the last five minutes. Now ' + (E.n ? E.tr[E.n - 1].toFixed(2) : '–') + ' g.');
    }
    function drawGraph() {
      const S = series(), W = 560, Hh = 330, L = 52, R = 14, T = 14, B = 46;
      const lo = -9, hi = -4, X = (c) => L + ((Math.log10(c) - lo) / (hi - lo)) * (W - L - R), Y = (p) => T + (1 - p / 110) * (Hh - T - B);
      let s = '';
      for (let p = 0; p <= 100; p += 25) s += '<line class="gl" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(p) + '" y2="' + Y(p) + '"/><text class="gt" x="' + (L - 8) + '" y="' + (Y(p) + 4) + '" text-anchor="end">' + p + '%</text>';
      for (let e = lo; e <= hi; e++) s += '<line class="gl" y1="' + T + '" y2="' + (Hh - B) + '" x1="' + X(Math.pow(10, e)) + '" x2="' + X(Math.pow(10, e)) + '"/><text class="gt" x="' + X(Math.pow(10, e)) + '" y="' + (Hh - B + 16) + '" text-anchor="middle">10' + sup(e) + '</text>';
      s += '<text class="gt" x="' + (L + (W - L - R) / 2) + '" y="' + (Hh - 8) + '" text-anchor="middle">concentration of the agonist in the bath (M), on a log scale</text>';
      s += '<text class="gt" transform="translate(14 ' + (T + (Hh - T - B) / 2) + ') rotate(-90)" text-anchor="middle">response (% of the control maximum)</text>';
      s += '<line class="g50" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(50) + '" y2="' + Y(50) + '"/>';
      const legend = [];
      S.forEach((sr) => {
        const col = SERIES_COL[sr.cond] || '#6b7a92', dash = sr.drug === 'histamine' ? ' stroke-dasharray="6 4"' : '';
        const pts = sr.pts.filter((p) => p.c >= 1e-9 && p.c <= 1e-4);
        if (!pts.length) return;
        s += '<polyline fill="none" stroke="' + col + '" stroke-width="2.2"' + dash + ' points="' + pts.map((p) => X(p.c).toFixed(1) + ',' + Y(p.pct).toFixed(1)).join(' ') + '"/>';
        for (const p of pts) s += '<circle cx="' + X(p.c).toFixed(1) + '" cy="' + Y(p.pct).toFixed(1) + '" r="4" fill="' + col + '"/>';
        legend.push([col, dash, (sr.drug === 'acetylcholine' ? 'Acetylcholine' : 'Histamine') + (sr.cond === 'control' ? ', control' : ', with ' + prettyCond(sr.label))]);
      });
      legend.forEach(([col, dash, text], i) => { const y = T + 10 + i * 18; s += '<line x1="' + (L + 12) + '" x2="' + (L + 36) + '" y1="' + y + '" y2="' + y + '" stroke="' + col + '" stroke-width="2.2"' + dash + '/><text class="gt" x="' + (L + 42) + '" y="' + (y + 4) + '">' + text + '</text>'; });
      if (!S.length) s += '<text class="gt" x="' + (L + (W - L - R) / 2) + '" y="' + (T + (Hh - T - B) / 2) + '" text-anchor="middle">Your curves appear here as the responses are measured.</text>';
      graph.innerHTML = s;
      graph.setAttribute('aria-label', 'Concentration–response curves. ' + (S.length ? S.map((sr) => sr.drug + ' ' + (sr.cond === 'control' ? 'control' : 'with ' + prettyCond(sr.label)) + ': ' + sr.pts.map((p) => fmtC(p.c) + ' ' + Math.round(p.pct) + '%').join(', ')).join('. ') : 'No responses yet.'));
      // the EC50s and the dose ratio
      const rows = [];
      const ecs = {};
      for (const sr of S) {
        const e = ec50(sr);
        ecs[sr.drug + '|' + sr.cond] = e;
        const top = Math.max(...sr.pts.map((p) => p.pct));
        rows.push(h('li', null, h('i', { style: 'background:' + (SERIES_COL[sr.cond] || '#6b7a92') }), (sr.drug === 'acetylcholine' ? 'Acetylcholine' : 'Histamine') + (sr.cond === 'control' ? ', control' : ', with ' + prettyCond(sr.label)) + ': EC₅₀ ' + (Number.isFinite(e) ? fmtC(Number(e.toPrecision(2))) : 'not reached') + ', largest response ' + Math.round(top) + '% of the control maximum'));
      }
      const c0 = ecs['acetylcholine|control'], c1 = ecs['acetylcholine|atropine'];
      if (Number.isFinite(c0) && Number.isFinite(c1)) { const r1 = Number(c1.toPrecision(2)), r0 = Number(c0.toPrecision(2)); rows.push(h('li', { class: 'ob-dr' }, 'Dose ratio for atropine 10⁻⁸ M: ' + fmtC(r1) + ' ÷ ' + fmtC(r0) + ' = ' + (r1 / r0).toFixed(1))); }
      ecBox.replaceChildren(rows.length ? h('ul', null, ...rows) : '');
      // the table
      tbody.replaceChildren(...E.rows.filter((r) => r.final && r.kind === 'contraction').map((r) => {
        const m = controlMax(r.drug), resp = Experiment.response(r);
        return h('tr', null, h('td', null, r.drug === 'acetylcholine' ? 'Acetylcholine' : 'Histamine'), h('td', null, fmtC(r.conc)), h('td', null, r.ant ? prettyCond(r.condition) : '–'), h('td', null, resp.toFixed(2) + ' g'), h('td', null, m > 0 ? Math.round((100 * resp) / m) + '%' : '–'));
      }));
    }

    if (window.ResizeObserver) new ResizeObserver(() => drawChart()).observe(chart);
    draw(); drawControls(); drawGraph();
    if (!E.events.length) say('Choose a concentration to add the first dose of ' + agonist + '.');
    return { onShow() { setTimeout(() => { drawChart(); }, 30); } };
  });
})();
