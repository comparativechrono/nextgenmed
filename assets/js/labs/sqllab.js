/* Lab "sql": a small genomic laboratory database, in a real SQL database engine (SQLite, compiled to WebAssembly as
   sql.js) running in the browser. Write queries, run them, and check them against the exercises. */
(function () {
  'use strict';
  const LP = window.LP, h = LP.h;
  const SEED = `
CREATE TABLE genes (symbol TEXT PRIMARY KEY, name TEXT, chromosome TEXT, inheritance TEXT);
INSERT INTO genes VALUES ('CFTR','CF transmembrane conductance regulator','7','recessive'),('HBB','hemoglobin subunit beta','11','recessive'),
 ('BRCA1','BRCA1 DNA repair associated','17','dominant'),('HTT','huntingtin','4','dominant'),('F8','coagulation factor VIII','X','X-linked'),
 ('DMD','dystrophin','X','X-linked'),('SCN1A','sodium voltage-gated channel alpha subunit 1','2','dominant');
CREATE TABLE patients (patient_id TEXT PRIMARY KEY, sex TEXT, birth_year INTEGER, region TEXT);
INSERT INTO patients VALUES ('P001','F',2009,'North West'),('P002','M',2015,'London'),('P003','F',1981,'South West'),('P004','M',2020,'East of England'),
 ('P005','F',2003,'Yorkshire'),('P006','M',1975,'London'),('P007','F',2018,'North East'),('P008','M',1999,'West Midlands');
CREATE TABLE samples (sample_id TEXT PRIMARY KEY, patient_id TEXT REFERENCES patients(patient_id), received TEXT, test TEXT);
INSERT INTO samples VALUES ('S101','P001','2026-01-14','cystic fibrosis panel'),('S102','P002','2026-01-20','haemoglobin variants'),('S103','P003','2026-02-02','breast cancer genes'),
 ('S104','P004','2026-02-11','cystic fibrosis panel'),('S105','P005','2026-03-03','haemoglobin variants'),('S106','P006','2026-03-09','breast cancer genes'),
 ('S107','P007','2026-03-30','epilepsy genes'),('S108','P008','2026-04-06','haemoglobin variants'),('S109','P002','2026-04-15','haemoglobin variants');
CREATE TABLE variants (variant_id TEXT PRIMARY KEY, gene TEXT REFERENCES genes(symbol), hgvs_c TEXT, hgvs_p TEXT, classification TEXT);
INSERT INTO variants VALUES ('V1','HBB','c.20A>T','p.Glu7Val','Pathogenic'),('V2','HBB','c.19G>A','p.Glu7Lys','Pathogenic'),('V3','HBB','c.118C>T','p.Gln40Ter','Pathogenic'),
 ('V4','CFTR','c.1521_1523del','p.Phe508del','Pathogenic'),('V5','CFTR','c.1652G>A','p.Gly551Asp','Pathogenic'),('V6','CFTR','c.1408G>A','p.Val470Met','Benign'),
 ('V7','BRCA1','c.68_69del','p.Glu23ValfsTer17','Pathogenic'),('V8','SCN1A','c.4021C>A','p.Leu1341Met','Uncertain significance');
CREATE TABLE findings (sample_id TEXT REFERENCES samples(sample_id), variant_id TEXT REFERENCES variants(variant_id), zygosity TEXT, PRIMARY KEY (sample_id, variant_id));
INSERT INTO findings VALUES ('S101','V4','homozygous'),('S102','V1','homozygous'),('S103','V7','heterozygous'),('S104','V4','heterozygous'),('S104','V5','heterozygous'),
 ('S104','V6','heterozygous'),('S105','V1','heterozygous'),('S105','V2','heterozygous'),('S106','V6','heterozygous'),('S107','V8','heterozygous'),('S108','V3','heterozygous');`;
  const EX = [
    { id: 'x', title: 'All the genes on X', task: 'List the <code>symbol</code> of every gene on the X chromosome.', answer: "SELECT symbol FROM genes WHERE chromosome = 'X';", hint: "Use <code>WHERE chromosome = 'X'</code>. Text values go in single quotes." },
    { id: 'order', title: 'Dominant genes, in order', task: 'List the <code>symbol</code> and <code>name</code> of every gene with dominant inheritance, in alphabetical order of symbol.', answer: "SELECT symbol, name FROM genes WHERE inheritance = 'dominant' ORDER BY symbol;", ordered: true, hint: 'Add <code>ORDER BY symbol</code> at the end.' },
    { id: 'count', title: 'Count by gene', task: 'For each gene, count its pathogenic variants in the <code>variants</code> table. Show the gene and the count.', answer: "SELECT gene, COUNT(*) FROM variants WHERE classification = 'Pathogenic' GROUP BY gene;", hint: '<code>GROUP BY gene</code> makes one row per gene; <code>COUNT(*)</code> counts the rows in each group.' },
    { id: 'join', title: 'Who has a pathogenic variant?', task: 'List the <code>patient_id</code> of every patient with at least one pathogenic variant, each patient once. You will need to join <code>samples</code>, <code>findings</code> and <code>variants</code>.', answer: "SELECT DISTINCT samples.patient_id FROM samples JOIN findings ON findings.sample_id = samples.sample_id JOIN variants ON variants.variant_id = findings.variant_id WHERE variants.classification = 'Pathogenic';", hint: "<code>FROM samples JOIN findings ON findings.sample_id = samples.sample_id JOIN variants ON variants.variant_id = findings.variant_id</code>, then a <code>WHERE</code>. <code>SELECT DISTINCT</code> removes repeats." },
    { id: 'update', title: 'A reclassification', task: 'New evidence arrives: variant V8 is now <i>Likely pathogenic</i>. Write the <code>UPDATE</code> statement that records this.', check: "SELECT classification FROM variants WHERE variant_id = 'V8';", expect: [['Likely pathogenic']], hint: "<code>UPDATE variants SET classification = 'Likely pathogenic' WHERE variant_id = 'V8';</code> Never forget the WHERE: without it, every row changes!" }
  ];

  LP.Labs.register('sql', async function (el, cfg, api) {
    el.append(h('h3', null, 'A genomic laboratory database'),
      h('p', { class: 'lab-intro' }, 'Five tables from an imaginary NHS laboratory. Write SQL, press Run (or Ctrl and Enter), then Check. The patients are made up; the variants are real except V8, which is invented for practice.'));
    const schema = h('div', { class: 'schema' }, ...[
      ['genes', ['<u>symbol</u>', 'name', 'chromosome', 'inheritance']],
      ['patients', ['<u>patient_id</u>', 'sex', 'birth_year', 'region']],
      ['samples', ['<u>sample_id</u>', '<i>patient_id</i>', 'received', 'test']],
      ['findings', ['<u><i>sample_id</i></u>', '<u><i>variant_id</i></u>', 'zygosity']],
      ['variants', ['<u>variant_id</u>', '<i>gene</i>', 'hgvs_c', 'hgvs_p', 'classification']]
    ].map(([t, cols]) => h('div', { class: 'schema-t' }, h('b', null, t), h('span', { html: cols.join('<br>') }))));
    el.append(schema, h('p', { class: 'small muted' }, 'Underlined: primary key. Italic: foreign key, which refers to the primary key of another table. findings links samples to variants: a many-to-many relationship.'));
    const loading = h('p', { class: 'lab-loading' }, 'Starting the database…');
    el.append(loading);
    let SQL;
    try {
      if (!window.initSqlJs) await LP.load(LP.root + 'assets/vendor/sqljs/sql-wasm.js');
      SQL = await window.initSqlJs({ locateFile: (f) => LP.root + 'assets/vendor/sqljs/' + f });
    } catch (e) { loading.replaceWith(h('p', { class: 'lab-error' }, 'The database could not be started. Check your connection and reload the page.')); return {}; }
    loading.remove();
    const fresh = () => { const d = new SQL.Database(); d.run(SEED); return d; };
    let db = fresh(), cur = 0;
    const done = new Set(api.state('done') || []);
    const tabs = h('div', { class: 'py-tabs', role: 'tablist' });
    const task = h('div', { class: 'py-task' });
    const ed = h('textarea', { class: 'py-code sql-code', rows: 5, spellcheck: 'false', 'aria-label': 'SQL' });
    const run = h('button', { class: 'btn', type: 'button' }, 'Run');
    const check = h('button', { class: 'btn ghost', type: 'button' }, 'Check');
    const hint = h('button', { class: 'btn ghost small', type: 'button' }, 'Hint');
    const reset = h('button', { class: 'btn ghost small', type: 'button' }, 'Reset the database');
    const out = h('div', { class: 'sql-out', role: 'status', 'aria-live': 'polite' });
    el.append(tabs, task, ed, h('div', { class: 'controls' }, run, check, hint, reset), out);
    const drafts = api.state('drafts') || {};
    function tabsDraw() {
      tabs.innerHTML = '';
      EX.forEach((x, i) => { const b = h('button', { type: 'button', role: 'tab', 'aria-selected': String(i === cur) }, (done.has(x.id) ? '✓ ' : '') + (i + 1) + '. ' + x.title); b.addEventListener('click', () => { drafts[EX[cur].id] = ed.value; api.state('drafts', drafts); cur = i; show(); }); tabs.append(b); });
    }
    function show() { tabsDraw(); const x = EX[cur]; task.innerHTML = '<p>' + x.task + '</p>'; ed.value = drafts[x.id] || 'SELECT * FROM genes;'; out.innerHTML = ''; }
    function table(res) {
      if (!res.length) return h('p', { class: 'small muted' }, 'Done. (No rows to show.)');
      const r = res[res.length - 1];
      const t = h('table', { class: 'chi-table' }, h('tr', null, ...r.columns.map((c) => h('th', null, c))));
      r.values.slice(0, 50).forEach((row) => t.append(h('tr', null, ...row.map((v) => h('td', null, v == null ? 'NULL' : String(v))))));
      return h('div', { style: 'overflow-x:auto' }, t, h('p', { class: 'small muted' }, `${r.values.length} row${r.values.length === 1 ? '' : 's'}`));
    }
    function exec() {
      out.innerHTML = '';
      try { out.append(table(db.exec(ed.value))); api.emit('sql:run', 1); }
      catch (e) { out.append(h('p', { class: 'lab-error' }, 'SQL error: ' + e.message)); }
    }
    const rows = (res) => (res.length ? res[res.length - 1].values.map((r) => r.map((v) => String(v))) : []);
    const same = (a, b, ordered) => { if (a.length !== b.length) return false; const A = a.map((r) => JSON.stringify(r)), B = b.map((r) => JSON.stringify(r)); if (ordered) return A.every((x, i) => x === B[i]); return A.slice().sort().join() === B.slice().sort().join(); };
    function verify() {
      const x = EX[cur];
      let ok = false, msg = '';
      try {
        if (x.check) { const d = fresh(); d.run(ed.value); ok = same(rows(d.exec(x.check)), x.expect, true); d.close(); msg = ok ? 'Correct: V8 is now Likely pathogenic.' : 'Not yet: after your statement, V8 should be classified as Likely pathogenic.'; }
        else { const d = fresh(), want = rows(d.exec(x.answer)), got = rows(d.exec(ed.value)); d.close(); ok = same(got, want, x.ordered); msg = ok ? `Correct: ${want.length} row${want.length === 1 ? '' : 's'}, exactly the expected result.` : `Not yet: the expected result has ${want.length} row${want.length === 1 ? '' : 's'}; yours has ${got.length}${got.length === want.length ? ', but they are different' : ''}.`; }
      } catch (e) { msg = 'SQL error: ' + e.message; }
      out.innerHTML = ''; out.append(h('p', { class: 'msg ' + (ok ? 'ok' : 'no') }, msg));
      if (ok) { done.add(x.id); api.state('done', [...done]); api.emit('sql:' + x.id, 1); tabsDraw(); }
    }
    run.addEventListener('click', exec); check.addEventListener('click', verify);
    hint.addEventListener('click', () => { out.innerHTML = ''; out.append(h('p', { class: 'msg', html: EX[cur].hint })); });
    reset.addEventListener('click', () => { db.close(); db = fresh(); out.innerHTML = ''; out.append(h('p', { class: 'msg' }, 'The database is back to how it started.')); });
    ed.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); exec(); } });
    ed.addEventListener('input', () => { drafts[EX[cur].id] = ed.value; api.state('drafts', drafts); });
    show();
    return {};
  });
})();
