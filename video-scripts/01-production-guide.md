# Production guide

## The audience

Students aged 14 to 18 in UK schools, watching on a phone as often as a laptop, often in a classroom
with the sound off and captions on, sometimes at home at eleven at night. Many of them have never
met a scientist. A good Launchpad film treats them as clever people who have not been told something
yet.

Three rules follow from that:

1. **One idea per film.** If you can say what the film is about in a single sentence, it will work.
2. **Show the thing, not a metaphor for the thing.** We have the real molecules, the real machines
   and the real numbers. Reach for an analogy only where the real thing cannot be drawn.
3. **No talking down, no hype.** Never "amazing", "revolutionary" or "unlock the secrets of life".
   The science is interesting enough said plainly.

## Format

| | |
|---|---|
| Aspect ratio | 16:9, 1920 × 1080. Keep anything that must be legible inside the middle 80%. |
| Frame rate | 25 fps |
| Delivery | H.264 MP4, AAC audio, under about 40 MB per film if possible. Also send the ProRes or source file. |
| Captions | A separate `.vtt` or `.srt` file per film, matching the narration exactly. Burned-in captions are not wanted: the site adds its own. |
| Audio | One narrator per film, −16 LUFS, no music bed under speech unless it is very quiet. Avoid stock "inspirational piano". |
| File names | `m05-sickle.mp4`, `m05-sickle.vtt`, and so on, exactly matching the id at the top of each script. |

## Pace and length

Narration runs at about **145 words a minute**. Each script states its word count, so the length
looks after itself if the words are not changed.

| Film length | Narration | Silent time left over |
|---|---|---|
| 2:00 | 250–290 words | about 15 seconds |
| 3:00 | 350–420 words | about 25 seconds |
| 4:00 | 480–560 words | about 35 seconds |

The scripts are deliberately written short of the running time. The difference is not a mistake: it
is the silence where something happens on screen and nobody talks, and it is where the viewer
catches up. Spend it on the animation beats marked in the shot list, not on a logo.

## Visual style

Flat vector, the same world the avatars live in. No gradients except the few named in
`03-brand-and-assets.md`, no drop shadows, no 3D lighting, no lens flare. Lines are confident and
even. Shapes are simple enough to read at 360 pixels wide on a phone.

Movement should be purposeful: things slide, grow, split and join because something is happening to
them, not to fill time. Ease in and out; nothing linear. Avoid camera shake, parallax drift and
constantly floating particles.

**Accessibility is not an extra.** Never carry meaning by colour alone: label things as well as
colouring them. Keep text on screen for at least as long as it takes to read it twice. Avoid
flashing: nothing should flash more than three times a second, and avoid large areas of saturated
red strobing at all.

## Type on screen

Use **Recursive** (sans mode) for titles and labels and **Atkinson Hyperlegible Next** for anything
longer than a few words. Both are free and open-licensed; links are in `03-brand-and-assets.md`.
Sequence letters (A, C, G, T) are always set in Recursive Mono.

Minimum sizes at 1920 × 1080: labels 32 px, body text 40 px. If a label has to be smaller than that,
the shot has too much in it.

## The structure of a film

Every film:

1. **Cold open, 0:00–0:08.** Start with the thing. No logo, no "hello and welcome", no music sting.
2. **Title card, around 0:08.** The film's title and the guide's name over the Launchpad mark.
   Three seconds at most.
3. **The body.**
4. **End card, last 4 seconds.** "Launchpad for Next Generation Medicine", the web address
   `nextgenmed.university`, and the University of Cambridge Department of Genomic Medicine logo on
   the Launchpad navy. No "subscribe", no social handles.

## Things we will ask you to change

- A real patient, a real patient's data, or anything that could identify someone.
- A photograph of a real person used as a character.
- DNA drawn as a left-handed helix, or with the two strands running the same way. (See the character
  and brand notes: this one is worth getting right, because teachers notice.)
- Numbers changed from the script.
- The Cambridge logo stretched, recoloured, rotated, or placed on a busy background.
- Anything that implies a test, a treatment or a career is available to everyone when it is not.

## Checking and delivery

Send, in this order:

1. A **storyboard or animatic** with scratch narration. We check the science and the wording here.
2. A **rough cut** with the real voice.
3. The **final film**, its caption file and the source project.

Expect one round of science notes on the animatic. It is much cheaper to move a label then.
