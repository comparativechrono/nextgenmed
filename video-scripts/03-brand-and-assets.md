# Brand, colour and recurring images

## Colour

The whole course uses one palette. Use these values exactly; they are the same ones in the website's
CSS, and students see the two side by side.

| Name | Hex | Used for |
|---|---|---|
| Ink | `#13223b` | Text, outlines, the dark background of title and end cards |
| Ink 2 | `#44546f` | Secondary text and labels |
| Paper | `#fbfdff` | Light backgrounds |
| Panel | `#eef4fa` | Boxes and panels on a light background |
| Line | `#d3dfeb` | Borders and grid lines |
| Disc blue | `#65c9ff` | The avatar circle, highlights, the Launchpad accent |
| Disc soft | `#dcf2ff` | Fills behind highlighted things |
| Link blue | `#0b5fa5` | Links and emphasis |
| Strand red | `#c8102e` | One DNA strand; also maths |
| Strand blue | `#0b5fa5` | The other DNA strand |

**Subject colours.** Every topic in the course is colour-coded, and the films should match:

| Subject | Hex | Soft version |
|---|---|---|
| Biology | `#17803a` | `#e2f3e7` |
| Chemistry | `#1f5fd1` | `#e4ecfc` |
| Computer science | `#9a5300` (bright `#e08a00`) | `#fbecd9` |
| Maths | `#c8102e` | `#fbe4e7` |
| Ethics | `#6b46c1` | `#eee8fb` |

**The four bases always have the same colours**, everywhere in the course. Never swap them:

| Base | Hex |
|---|---|
| A (adenine) | `#17803a` green |
| C (cytosine) | `#1f5fd1` blue |
| G (guanine) | `#e08a00` orange |
| T (thymine), and U in RNA | `#c8102e` red |

Amino acids are coloured by the kind of side chain: nonpolar `#e08a00`, polar `#17803a`, acidic
`#c8102e`, basic `#1f5fd1`.

## Type

- **Recursive** (variable; use the sans setting, weight 700–760 for titles). Sequence letters use
  Recursive Mono. <https://www.recursive.design/> — SIL Open Font License.
- **Atkinson Hyperlegible Next** for body text. Designed for low vision.
  <https://www.brailleinstitute.org/freefont/> — SIL Open Font License.

Both are in the website repository under `assets/fonts/` if you would rather take them from there.

## The Launchpad mark

A `#65c9ff` circle with two crossing strands through it, one `#c8102e` and one `#0b5fa5`. It is in
`brand/launchpad-title-card-reference.png`, and as SVG in the website's page source (the favicon).
The wordmark is **launchpad** in lower case, Recursive Mono, weight 700.

## The University of Cambridge logo

In `brand/`: `ucam-genomic-medicine.png` (for light backgrounds), `ucam-genomic-medicine-white.png`
(for the Launchpad navy) and `ucam-genomic-medicine-vector.eps`.

University identity rules, which we must keep to:

- Never stretch, rotate, recolour or redraw it, and never separate the shield from the wordmark.
- Keep clear space all round of at least the height of the shield.
- Minimum width on screen: 300 px at 1920 × 1080.
- Put it on a plain background, not over an image or a pattern.
- It appears **once**, on the end card. Not as a watermark, not in the corner of every shot.

## Title card and end card

**Title card** (about 3 seconds, at 0:08):
Launchpad navy `#13223b` background. The Launchpad mark small, top left. The film's title in
Recursive, white, large. Under it, in Disc blue, "Module 5 · With the clinical scientist".

**End card** (last 4 seconds):
Same navy. Centred: "Launchpad for Next Generation Medicine", then `nextgenmed.university` in
Recursive Mono, then the Cambridge Department of Genomic Medicine logo in its white version,
with clear space. Hold still; no animation except a gentle fade in.

## Recurring images

These come back across the course. Draw them once, reuse them, and keep them identical every time.

- **The double helix.** Two backbones, red and blue, **right-handed** (going away from you, the
  strands turn clockwise), about ten base pairs per turn, bases as flat rungs in their four colours.
  The two strands run in opposite directions: mark 5′ and 3′ ends when the script asks for it.
- **A base pair.** A–T joined by two hydrogen bonds, drawn as two dotted lines; C–G by three. This
  difference matters and is examined.
- **The cell.** A rounded outline, a nucleus as a darker circle, no organelle soup.
- **A tube and a rack.** The standard 1.5 ml tube with a hinged lid, and the 96-well plate.
- **A sequencer.** A plain grey-blue box with a screen and a drawer, not a branded machine.
- **A read.** A short coloured bar of letters, 150 of them, drawn as a stripe when there are many.
- **The reference genome.** A long grey bar, with reads stacking under it.
- **A family tree.** Squares for males, circles for females, filled for affected, a dot for carriers.
- **A protein.** A ribbon, in the course's grey-blue, with the part that matters picked out in the
  subject colour.

## What not to draw

- Double helices that are left-handed, or whose strands run in the same direction.
- Scientists wearing lab coats in clinics, or not wearing them at a bench. Gloves at the bench,
  always; no gloves at a desk.
- Petri dishes and bubbling flasks as decoration in a genomics lab: what is actually there is a
  pipette, a rack, a centrifuge, a thermal cycler and a computer.
- Green "Matrix" code, glowing blue DNA, or a brain with lightning in it.
- Any logo other than Launchpad's and the department's.
