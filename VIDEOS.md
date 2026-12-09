# The films

Thirty films, 86 minutes in all, made from the scripts in `video-scripts/`. They are served from this site:
there is no YouTube embed and nothing is fetched from another website. A film is only downloaded when a
student presses play, so a page with three films on it costs nothing to open.

Each film is three files with the same name:

| File | What it is |
|---|---|
| `assets/video/<id>.mp4` | The film. 1920 x 1080, 25 frames a second, H.264 High profile with AAC sound, written for streaming (the index sits at the front of the file). |
| `assets/video/<id>.vtt` | The captions. They are on when a film starts, and the player's CC button turns them off. |
| `assets/video/posters/<id>.jpg` | The still shown before the film plays, 1280 x 720. |

`assets/js/videos.js` ties the three together and gives each film its title and running time. The pages
themselves hold only `<div class="video" data-video="m05-sickle"></div>`, so a film can be replaced, retitled
or moved without touching a module page.

The transcript under each film is built in the browser from the caption file, so it is never out of step
with what is said. Captions and transcript are the same text.

## Replacing a film

Keep the three names, replace the three files, and update `seconds:` in `assets/js/videos.js` if the running
time changed. Nothing else needs to change. If you have only the MP4, make the poster with

```sh
ffmpeg -ss 90 -i assets/video/m05-sickle.mp4 -frames:v 1 -vf scale=1280:720 -q:v 4 assets/video/posters/m05-sickle.jpg
```

and keep the old captions only if the narration is unchanged. To turn captions off by default, remove
`default: true` from the `track` in `renderVideo` in `assets/js/course.js`.

## Before these go public

The thirty cuts delivered on 9 December 2026 are **review animatics**: the science and editorial review
is not finished, and the narration is locally synthesised speech rather than recorded voices. The
outstanding corrections are listed in `video-scripts/REVIEW-NOTES.md`, with the film and the time in each
one. Several are factual (module 1 on hydrogen bonds, module 12 on what a viral genome can show, module 4
on HCPC registration), so they are worth settling before the site is made public.

The voices, and what they oblige us to credit, are in `video-scripts/VOICE-CREDITS.md` and summarised in
`THIRD_PARTY.md`.

## What is there

### Module 1: The code of life

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m01-guide` | Medical student | 2:00 | 14.8 MB | Meet the medical student |
| `m01-helix` | Medical student | 3:00 | 17.6 MB | How the double helix is built |
| `m01-career` | Medical student | 3:00 | 7.3 MB | Routes into medicine |

### Module 2: Copying DNA: PCR and gels

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m02-guide` | Laboratory technician | 2:00 | 3.1 MB | Meet the laboratory technician |
| `m02-pcr` | Laboratory technician | 4:20 | 9.7 MB | Setting up a PCR |
| `m02-career` | Laboratory technician | 3:00 | 4.8 MB | Earning while you learn: healthcare science apprenticeships |

### Module 3: Reading DNA: sequencing

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m03-guide` | Laboratory manager | 2:00 | 4.7 MB | Meet the laboratory manager |
| `m03-ngs` | Laboratory manager | 4:30 | 17.9 MB | How a short-read sequencer works |
| `m03-career` | Laboratory manager | 3:00 | 8.9 MB | From the bench to running a lab |

### Module 4: Algorithms that read genomes

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m04-guide` | Bioinformatician | 2:15 | 5.3 MB | Meet the bioinformatician |
| `m04-dp` | Bioinformatician | 4:20 | 9.0 MB | Dynamic programming, step by step |
| `m04-career` | Bioinformatician | 3:00 | 6.9 MB | Routes into bioinformatics |

### Module 5: When one letter changes

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m05-guide` | Clinical scientist | 2:00 | 3.4 MB | Meet the clinical scientist |
| `m05-sickle` | Clinical scientist | 4:00 | 8.1 MB | Sickle cell disease: from one letter to a whole life |
| `m05-career` | Clinical scientist | 3:00 | 6.2 MB | Becoming a clinical scientist |

### Module 6: Families, inheritance and risk

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m06-guide` | Genetic counsellor | 2:00 | 3.1 MB | Meet the genetic counsellor |
| `m06-career` | Genetic counsellor | 3:00 | 6.2 MB | Becoming a genetic counsellor |

### Module 7: Cells, membranes and cystic fibrosis

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m07-guide` | Clinical lecturer | 2:00 | 3.8 MB | Meet the clinical lecturer |
| `m07-career` | Clinical lecturer | 3:15 | 8.1 MB | Doctor and scientist |

### Module 8: Medicines by design

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m08-guide` | Drug discovery scientist | 2:20 | 4.8 MB | Meet the drug discovery scientist |
| `m08-career` | Drug discovery scientist | 3:00 | 33.3 MB | Routes into drug discovery |

### Module 9: Data, databases and genes

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m09-guide` | Biocurator | 2:20 | 4.4 MB | Meet the biocurator |
| `m09-career` | Biocurator | 3:00 | 5.5 MB | Careers in biological data |

### Module 10: Rare disease and the whole genome

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m10-guide` | Consultant clinical geneticist | 2:00 | 3.7 MB | Meet the consultant geneticist |
| `m10-career` | Consultant clinical geneticist | 3:20 | 7.6 MB | Becoming a clinical geneticist |

### Module 11: Editing the genome

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m11-guide` | PhD student | 2:15 | 4.1 MB | Meet the PhD student |
| `m11-therapy` | PhD student | 4:20 | 7.9 MB | Gene therapy, from lab to patient |
| `m11-career` | PhD student | 3:00 | 6.6 MB | Should I do a PhD? |

### Module 12: Outbreak!

| Entry | Guide | Length | Size | Title |
|---|---|---|---|---|
| `m12-guide` | Science communicator | 2:15 | 3.3 MB | Meet the science communicator |
| `m12-career` | Science communicator | 3:00 | 7.8 MB | Careers in science communication |

## Sizes

The thirty films come to 238 MB. The largest is `m08-career.mp4` at 33.3 MB, about four times the next
largest film of its kind; re-encoding it at the same visible quality would roughly halve it. GitHub Pages
serves files up to 100 MB and a site up to 1 GB, so there is room, but every megabyte is paid for by a
student on a phone.

## If you make more

The twelve avatars, the scripts, the production guide, the character sheet and the brand rules are all in
`video-scripts/`. A new film needs an entry in `assets/js/videos.js` and a
`<div class="video" data-video="..."></div>` wherever it belongs in the module page.
