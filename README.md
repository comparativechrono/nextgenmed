# Launchpad for Next Generation Medicine

A free, open course about the science and the careers of genomic medicine, for students aged 14 to 18
and the teachers who work with them. Twelve modules, each led by someone whose job involves genomes,
each with an interactive lab beside the reading. Matched to the current A-level specifications in
biology, chemistry, computer science, maths, philosophy and religious studies.

It is a plain static website: no build step, no framework, no accounts, no cookies and no trackers.
Students' progress is kept in their own browser.

**Live at:** <http://nextgenmed.university> (HTTPS as soon as GitHub issues the certificate; see *The domain* below)

---

## Running it on your own computer

Any static web server will do. There is nothing to install and nothing to build.

```bash
git clone https://github.com/comparativechrono/nextgenmed.git
cd nextgenmed
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening the files directly with `file://` will not work: the labs
fetch data files, and browsers block that outside a server.

## What is where

```
index.html            the home page
launchpad/            the course: index.html is the map, m01…m12 are the modules
careers.html          the twelve careers, with a quiz
teachers.html         how to use it in school, and the specification matrix
next-steps.html       subjects, apprenticeships, degrees, what to do next
about.html            what Launchpad is, volunteering, contact, privacy
challenge.html        the Launchpad Challenge
404.html              shown by GitHub Pages for an address that does not exist
assets/css/           site.css (everything shared), then one file per area
assets/js/
  data.js             the course data: modules, chapters, careers, specification points
  site.js             small shared helpers, the menu, progress storage
  course.js           the module engine: chapters, questions, progress, labs
  videos.js           one entry per film; see VIDEOS.md
  labs/               one file per lab, registered with LP.Labs.register
assets/data/          sequences and structures the labs load
assets/slides/        the microscope's slides (five tissues and two drawn slides), copied from the BMS workbench
assets/recordings/    the ECG lab's recordings (one lead each of three PhysioNet ECGs), copied from the BMS workbench
assets/vendor/        third-party code, served from here rather than a CDN (see THIRD_PARTY.md)
assets/img/avatars/   the twelve avatars
assets/video/         the thirty films, their captions and their poster frames (see VIDEOS.md)
avatar-maker/         the avatar maker embedded on the about page. GPL-3.0, not MIT:
                      see avatar-maker/README.md before you touch or move it
video-scripts/        the scripts the films were made from, the production guides, and what is
                      still to be decided about them (REVIEW-NOTES.md)
archive/              a record of the old 2019–2020 WordPress site
```

## Editing the course

**Text, questions and activities** live in the module's own HTML file, in `launchpad/`. They are
ordinary HTML: a `<section class="chapter">` per chapter, with questions as `<div class="q">`. Copy an
existing one; the patterns are consistent across all twelve.

**Module titles, chapter lists, careers and specification references** live in `assets/js/data.js`.
The course map, the teachers' matrix and the career files are all built from it, so changing it there
changes it everywhere.

**A new question.** Inside a chapter:

```html
<div class="q" data-q="m05-new" data-type="num" data-answer="42" data-tol="0.5">
  <p class="q-text">How many…?</p>
  <p class="q-hint">A nudge, shown when the student asks for it.</p>
  <div class="q-model">The worked answer, shown after they have tried.</div>
</div>
```

`data-q` must be unique within the module. Types: multiple choice (a `<ul class="opts">` with
`data-correct` on the right one and `data-why` on each), `num` (with `data-answer` and `data-tol` or
`data-tolpct`), `short` (`data-accept`, a regular expression) and `text` (saved, not marked).

**A new lab.** Write `assets/js/labs/yourlab.js`:

```js
LP.Labs.register('yourlab', function (el, cfg, api) {
  el.append(LP.h('h3', null, cfg.title || 'Your lab'));
  // api.emit('yourlab:done', 1) ticks off any step with data-auto="yourlab:done"
  return {};   // or { onShow() {} } if it needs to know when it becomes visible
});
```

then add `<div class="lab" data-lab="yourlab" data-title="Tab name"></div>` to the module's `.bench`,
and a `<script>` tag for the file. Configuration can go in a `<script type="application/json">` inside
the lab div.

**Films.** All thirty are made and in `assets/video/`, served from this site rather than YouTube, with
captions and a transcript built from the same file. A page holds only
`<div class="video" data-video="m05-sickle"></div>`; everything else is one entry in `assets/js/videos.js`.
`VIDEOS.md` says how to replace one. The cuts now in the repository are review animatics: what is still
to be decided about them, including several factual corrections, is in `video-scripts/REVIEW-NOTES.md`.

**The contact address, the coordinator's name and the site name** are set once, at the top of
`assets/js/site.js`, in `LP.config`.

## Publishing on GitHub Pages

1. In this repository, go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to *Deploy from a branch*, then choose branch
   **`main`** and folder **`/ (root)`**. Save.
3. Wait a minute, then check the address GitHub shows, which will be
   `https://comparativechrono.github.io/nextgenmed/`.

The `.nojekyll` file in the root tells GitHub Pages to serve the files as they are, rather than
running them through Jekyll.

## The domain

The site is live at <http://nextgenmed.university>. The custom domain is set to the bare domain, not
`www`: the `CNAME` file in the root holds `nextgenmed.university`, and the apex resolves to GitHub's
Pages addresses. The old `comparativechrono.github.io/nextgenmed/` address now redirects here, so the
domain is the only address that matters.

One thing is still outstanding.

**HTTPS is not working yet.** `https://nextgenmed.university` returns a certificate that does not
cover the domain, so browsers will refuse it. GitHub issues the certificate itself and allows up to a
day for it. If it is still failing after that, remove the custom domain in Settings → Pages, save, and
type it back in: that re-triggers provisioning, and now that the DNS is right it usually completes in
minutes. It rewrites the `CNAME` file, which is harmless. Once GitHub reports the certificate as
issued, tick **Enforce HTTPS** on the same page.

**`www` now works.** `www.nextgenmed.university` resolves and redirects to the bare domain, so both
forms reach the site.

For reference, the apex points at GitHub's four Pages addresses — `185.199.108.153`,
`185.199.109.153`, `185.199.110.153` and `185.199.111.153`. Check GitHub's own documentation before
retyping them, as they do change.

Old addresses from the 2019 site, such as `/portfolio/bioinformatician/`, bounce to their new homes;
`archive/` holds the full mapping. Every link inside the site is relative, so none of this affects
how the pages work.

## Checking a change

There is no test suite. Before pushing anything, open the pages you changed and check that:

- the browser console shows no errors (press F12),
- every lab on the page opens and runs,
- the page still works at 380 pixels wide (a phone),
- any new fact has a source, and any new question has the right answer.

The archive of the old site is in `archive/`, with a mapping from every old address to its new home.
`robots.txt` keeps it out of search results.

## Licence

The course content — the words, the questions, the images made for the project — is published under
[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/): copy it, adapt it
and use it in your teaching, with credit to Launchpad for Next Generation Medicine.

The code is published under the MIT licence.

Third-party software, data and fonts keep their own licences; `THIRD_PARTY.md` lists all of them.

## Credits

Launchpad began in 2019 as a widening participation project in the Department of Medical Genetics at
the University of Cambridge. This version was rebuilt from first principles in 2026. Corrections are
welcome: open an issue, or email the address on the about page.
