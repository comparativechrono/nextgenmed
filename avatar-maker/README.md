# The Launchpad avatar maker

A small tool that lets someone build an avatar in the same drawing style as the
twelve guides, save it as a PNG, and email it to us. It is a page of its own, opened
in a new tab by a button in the *Be an avatar* section of [the about page](../about.html).

## Where it comes from, and what it is licensed under

The drawings are from **[Avatar Maker](https://github.com/favrora/Avatar-Maker) by
favrora**, released under the GNU General Public Licence v3. This folder is a
derivative of that work, so **everything in this folder is GPL-3.0** and the full
licence text sits beside this file in `LICENSE`.

The rest of the site is MIT (code) and CC BY 4.0 (course content), and stays that
way. The two are kept apart deliberately:

- this folder loads no stylesheet or script from the rest of the site, and the rest
  of the site loads nothing from this folder;
- the about page only links to it. A link is not a combination, so the two programs
  are aggregated rather than combined, and each keeps its own licence;
- the only thing shared is the two font files, which are data under the SIL Open
  Font Licence.

If you take this folder somewhere else, take `LICENSE` and this file with it.

## What we changed

**Rewritten.** The original is a Vue 2 application built with vue-cli. This site has
no build step, so the SVG parts were lifted out of the Vue single-file components
into `parts.js`, and `avatar.js` is a new, plain-JavaScript builder. No framework,
no bundler, no dependencies.

**Removed.** The whole tattoo layer. Three of its eight designs were marks copied
from film and television characters, which we cannot republish, and tattoos are not
something this tool needs. Also removed: one mouth and two pairs of eyes that do not
belong on a portrait somebody sends us as a role model.

**Added.** A lab coat, scrubs, and a lanyard with an ID badge, drawn in the same
style and the same 360 x 360 coordinate space. Four one-click presets: in the
laboratory, in the clinic, at a desk, and surprise me.

**Skin tones.** The original offered two, hard-coded. The silhouette is now a single
tintable path with eight tones.

**Names.** Options are labelled in plain English rather than by file name, and three
named after film characters are now described by shape: round, aviator, blunt bob.

**Accessibility.** Every choice is a real `<button>` with `aria-pressed`, reachable
and operable from the keyboard, with a visible focus ring. The avatar carries a
label. Colours are never the only way to tell options apart.

**Export.** The original used canvg to rasterise. This version serialises the live
SVG and paints it onto a canvas, which needs no library and keeps the background
transparent, matching the twelve avatars already on the site.

**Privacy.** No network calls, no storage, no analytics. The avatar exists in the
page until the person saves it.

## Files

| File | What it is |
|---|---|
| `index.html` | The page. |
| `avatar.css` | Styles. Self-contained, with the site's design tokens copied in. |
| `avatar.js` | The builder: draws the avatar, the thumbnails, and the PNG export. |
| `parts.js` | The SVG parts and the option labels. Generated once from the Vue sources. |
| `LICENSE` | GNU General Public Licence v3. |

The email address in `index.html` is written out in the `mailto:` link rather than
read from the site's config, because this folder deliberately loads nothing from the
rest of the site. If `contactEmail` changes in `assets/js/site.js`, change it here too.

To add a garment, add one entry to the `clothes` layer in `parts.js`: an `id`, a
`label`, and an `svg` string of paths drawn in the 360 x 360 box, with
`class="tinted"` on anything that should take the chosen colour.
