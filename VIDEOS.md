# Videos to make

Every module has places for short films. Until a film exists the page shows its title and a
description, marked "Video coming soon", so the course works without them. Add them whenever you like,
one at a time.

## Full scripts

Every film now has a complete script: purpose, narration word for word, a timecoded shot list, and
the facts behind it. They are in `video-scripts/`, with a production guide, a character sheet for
the twelve avatars, and the brand rules. Start at `video-scripts/00-read-me-first.md`.

The table below is the summary; the scripts are the thing to send to an animator.

## How to add one

Open `assets/js/videos.js` and fill in **one** of these for the film's entry:

- `youtube: 'dQw4w9WgXcQ'` — the id from the YouTube link (the part after `v=`). Nothing is loaded from
  YouTube until a student presses play, and then it plays from youtube-nocookie.com.
- `file: 'assets/video/m01-guide.mp4'` — a file in the repository. Keep these small (a few MB): GitHub
  Pages serves files up to 100 MB, but a student on a phone pays for every one of them. H.264 in an MP4,
  720p, is a good choice. Add `captions: 'assets/video/m01-guide.vtt'` if you have a subtitle file.

`poster:` is optional: a still image shown before the film plays.

## What makes these work

- **Two to four minutes.** Shorter than you think. One idea per film.
- **A real person, in a real place.** The avatars are drawings; the films are where students meet
  actual people. A lab, an office, a ward corridor: anywhere that looks like the job.
- **Say the unglamorous parts.** What went wrong, what takes longest, what you did not expect.
- **Subtitles.** YouTube's automatic captions need correcting, but they are a start. Many students
  watch without sound.
- **Permission.** Written consent from everyone on screen, and from the department or trust. Never
  film a patient, a patient's notes or a screen with patient data on it.
- **No named patients, ever.** Invent cases, or use published, anonymised ones.

## The films


### Module 1: The code of life

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m01-guide` | medical student | 2 min | Meet the medical student | A medical student talks about why they chose medicine, what they learn about genetics in their course, and why genomes will matter to every doctor. |
| `m01-helix` | medical student | 3 min | How the double helix is built | An animation: nucleotides join by condensation reactions into a sugar–phosphate backbone, two strands pair up by hydrogen bonds, and the ladder twists into a helix. |
| `m01-career` | medical student | 3 min | Routes into medicine | How to apply for medicine from a state school: the subjects you need, the UCAT, work experience that is not just shadowing a doctor, and widening participation routes. |

### Module 2: Copying DNA: PCR and gels

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m02-guide` | laboratory technician | 2 min | Meet the laboratory technician | A tour of a hospital genetics lab with a technician: where samples arrive, how DNA is extracted, and the machines they use every day. |
| `m02-pcr` | laboratory technician | 4 min | Setting up a PCR | Filmed at the bench: pipetting the master mix and primers, loading the thermal cycler, and pouring, loading and photographing an agarose gel. |
| `m02-career` | laboratory technician | 3 min | Earning while you learn: healthcare science apprenticeships | An apprentice in an NHS lab talks about the Level 2, 4 and 6 apprenticeships, what a week looks like, and how they balance work and study. |

### Module 3: Reading DNA: sequencing

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m03-guide` | laboratory manager | 2 min | Meet the laboratory manager | The lab manager shows the sequencers in a genetics lab, from a Sanger capillary machine to a short-read sequencer, and explains what each is used for. |
| `m03-ngs` | laboratory manager | 4 min | How a short-read sequencer works | An animation of sequencing by synthesis: DNA fragments on a flow cell, clusters, one fluorescent base added per cycle, a camera image per cycle, and reads assembled from the colours. |
| `m03-career` | laboratory manager | 3 min | From the bench to running a lab | How a scientist becomes a lab manager: the skills beyond science (planning, budgets, quality, leadership), and what a typical week involves. |

### Module 4: Algorithms that read genomes

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m04-guide` | bioinformatician | 2 min | Meet the bioinformatician | A bioinformatician at their desk: the screens, a pipeline running on a computing cluster, and what happens to a genome between the sequencer and the clinical scientist. |
| `m04-dp` | bioinformatician | 4 min | Dynamic programming, step by step | A screen recording with voice-over: filling a Needleman-Wunsch grid for two short sequences by hand, then tracing back to read the alignment. Explains why storing the answers to small problems makes the big one fast. |
| `m04-career` | bioinformatician | 3 min | Routes into bioinformatics | How people come into bioinformatics from biology, computer science, maths and physics; the NHS Scientist Training Programme in clinical bioinformatics; and what to learn now (Python, statistics, Linux). |

### Module 5: When one letter changes

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m05-guide` | clinical scientist | 2 min | Meet the clinical scientist | A clinical scientist in an NHS genomic laboratory hub: a tour of the lab and the reporting office, and the journey of a sample from arrival to a signed report. |
| `m05-sickle` | clinical scientist | 4 min | Sickle cell disease: from one letter to a whole life | An animation from the base change to fibres of haemoglobin and sickled red cells, followed by a person with sickle cell disease (or a specialist nurse) describing what a crisis is like and how it is treated. |
| `m05-career` | clinical scientist | 3 min | Becoming a clinical scientist | A trainee on the NHS Scientist Training Programme describes the application, the three years of rotations and study, and registration as a clinical scientist. |

### Module 6: Families, inheritance and risk

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m06-guide` | genetic counsellor | 2 min | Meet the genetic counsellor | A genetic counsellor explains what happens in a genetic clinic appointment, drawing a family tree on a whiteboard as they talk. |
| `m06-career` | genetic counsellor | 3 min | Becoming a genetic counsellor | A genetic counsellor describes their route (degree, caring experience, master's or Scientist Training Programme), the skills the job needs, and a case that stayed with them (anonymised). |

### Module 7: Cells, membranes and cystic fibrosis

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m07-guide` | clinical lecturer | 2 min | Meet the clinical lecturer | A day split between a hospital ward and a university lab: what a clinical lecturer does, and how questions from patients become research projects. |
| `m07-career` | clinical lecturer | 3 min | Doctor and scientist | The academic route through medicine: medical school, foundation years, an academic clinical fellowship, a PhD and a clinical lectureship, with advice for students who like both people and puzzles. |

### Module 8: Medicines by design

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m08-guide` | drug discovery scientist | 2 min | Meet the drug discovery scientist | A medicinal chemist in the lab and at the computer: how an idea for a molecule is designed on screen, made, tested and improved. |
| `m08-career` | drug discovery scientist | 3 min | Routes into drug discovery | Scientists from a pharmaceutical or biotech company (ideally one with an apprenticeship and one with a PhD) describe the different jobs in a drug discovery team and how they got there. |

### Module 9: Data, databases and genes

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m09-guide` | biocurator | 2 min | Meet the biocurator | A biocurator shows how a finding in a published paper becomes a structured entry in a public database, and why checking every detail matters. |
| `m09-career` | biocurator | 3 min | Careers in biological data | Biocurators and data scientists describe their routes in, the mix of biology and computing in their work, and the databases that doctors and scientists rely on. |

### Module 10: Rare disease and the whole genome

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m10-guide` | consultant geneticist | 2 min | Meet the consultant geneticist | A clinical geneticist describes a clinic appointment: taking a family history, examining a child, and deciding whether to offer whole genome sequencing. |
| `m10-career` | consultant geneticist | 3 min | Becoming a clinical geneticist | The route through medicine into clinical genetics, what the work involves, and a family whose diagnosis made a difference (with their permission, or as an anonymised story). |

### Module 11: Editing the genome

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m11-guide` | phd student | 2 min | Meet the PhD student | A day in a research lab: cells in an incubator, a microscope, a failed experiment and a successful one, and what a PhD actually involves. |
| `m11-therapy` | phd student | 4 min | Gene therapy, from lab to patient | An animation of the Casgevy route: blood stem cells collected, edited outside the body, checked, then given back after chemotherapy; followed by what this means for someone with sickle cell disease. If possible, a short interview with a haematology nurse or a patient. |
| `m11-career` | phd student | 3 min | Should I do a PhD? | PhD students and recent graduates talk about funding and stipends, what supervisors do, what they found hard, and where a PhD leads inside and outside research. |

### Module 12: Outbreak!

| Entry | Guide | Length | Title | What it should show |
|---|---|---|---|---|
| `m12-guide` | science communicator | 2 min | Meet the science communicator | A science communicator at work: a studio or a school hall, preparing to explain a complicated piece of science in ninety seconds, and what makes an explanation good. |
| `m12-career` | science communicator | 3 min | Careers in science communication | People working in museums, broadcasting, press offices and charities describe how they got there, and what a beginner can start doing now (school outreach, writing, podcasts). |

## Also worth filming, if you have time

- **A tour of a genomic laboratory**, from the sample reception desk to the sequencer. Useful anywhere
  in modules 2 and 3.
- **One minute each from as many people as will agree**, answering "what do you actually do all day?".
  These can be cut into any module and refreshed over time.
- **A student's view**: someone a year or two ahead, on choosing A levels, an apprenticeship or a degree.
