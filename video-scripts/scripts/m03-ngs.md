# m03-ngs · How a short-read sequencer works

| | |
|---|---|
| **Film id** | `m03-ngs` |
| **Module** | 3 · Reading DNA: sequencing |
| **Avatar** | Laboratory manager — `avatars/laboratory-manager.png` |
| **Length** | 4:30 |
| **Narration** | 469 words, about 3:14 spoken at 145 words a minute |
| **Where it sits** | Chapter 3, "Sequencing at scale" |

## What this film must get across

1. The DNA is broken into short pieces, stuck to a flow cell, and each one is copied into a cluster
   of identical molecules.
2. Fluorescent **reversible terminators** are added one base at a time; a camera photographs every
   cluster; the block is removed; repeat 150 times.
3. The trick is that billions of clusters are read **at the same time**: parallel processing.
4. The price: each read is short, so a computer has to work out where in the genome it belongs.
5. Every base is read about thirty times, which is how a real difference is told from a mistake.
6. It was invented in Cambridge, by Shankar Balasubramanian and David Klenerman.

## Script

| Time | Visual | On-screen text | Narration |
|---|---|---|---|
| 0:00 | Cold open: a single camera shutter closing over a dark field of millions of tiny coloured dots. Click. | — | "Every picture this machine takes contains a billion letters. It takes about six hundred of them." |
| 0:10 | Title card. | **How a short-read sequencer works** / Module 3 · With the laboratory manager | — |
| 0:13 | A long DNA molecule is drawn, then broken into short pieces that scatter. | about 300 bases each | "Start with the patient's DNA and break it into short pieces, a few hundred bases long. Billions of them." |
| 0:24 | A glass slide slides in, seen from above and then in cross-section. The pieces settle onto it and stick, scattered at random. | the flow cell | "They are washed over a glass slide called a flow cell, where each piece sticks at a random spot." |
| 0:36 | Zoom into one stuck piece. It copies itself in place, over and over, until there is a dense round patch of identical molecules. | one cluster ≈ 1,000 identical copies | "Then each single piece is copied, hundreds of times, in place. You end up with a little patch of identical molecules: a cluster. One cluster was one original piece of the patient's DNA." |
| 0:53 | Pull back: the whole flow cell covered in millions of pale clusters. | billions of clusters | "The whole slide is covered in them. Billions." |
| 1:02 | Zoom back into one cluster. One fluorescent nucleotide floats in and attaches to each molecule in the cluster. It has a coloured tag and a small block on its 3′ end. | reversible terminator | "Now the clever chemistry. The machine floods the slide with the four bases, but these ones are special in two ways. Each carries a fluorescent dye, a different colour for each base. And each has a chemical block on the end, so that once one base has been added, nothing else can be added after it." |
| 1:26 | Every molecule in the cluster adds exactly one base. The whole cluster glows one colour: green. | one base, one colour | "So every molecule in the cluster adds exactly one base, and then stops. The whole cluster lights up in one colour." |
| 1:38 | Pull back: the entire flow cell, every cluster glowing its own colour, like a city at night. The shutter clicks. | **cycle 1** | "And the camera takes a photograph of the whole slide. Every cluster at once." |
| 1:50 | Close up: the dye is washed off and the block is removed, leaving a free end. | cut the block · wash | "Then the machine cuts the block off and washes the dye away." |
| 1:59 | The cycle repeats: add, glow, photograph, cut. Three quick cycles, then a time-lapse. A counter runs 1 → 150. | cycle 2 · 3 · … · 150 | "And does it all again. Add one base, photograph, unblock. Add one base, photograph, unblock. A hundred and fifty times." |
| 2:14 | One cluster's history plays back as a column of coloured dots, which resolves into a string of letters. | G A T T A C A … (150 letters) | "Follow one cluster through all those photographs and the colours spell out a hundred and fifty letters. That is one read." |
| 2:28 | Pull back to the whole flow cell doing the same thing, millions of columns resolving into millions of reads, raining down into a file. | 600,000,000 reads | "And because every cluster is doing it in the same photograph, the machine reads them all at the same time. Six hundred million reads from one run." |
| 2:44 | Avatar to camera beside the machine. | — | "That word, 'at the same time', is the whole invention." |
| 2:50 | Split screen: left, Sanger, a few dozen molecules read one after another; right, the flow cell, millions in parallel. | one after another · all at once | "Sanger sequencing reads a few dozen molecules, one sample after another. This reads billions in parallel. Computer scientists call it parallel processing, and it is the same reason a graphics card can draw a game: many small jobs, done simultaneously." |
| 3:10 | A simple map of Cambridge, a laboratory, two scientists at a bench, drawn as plain figures. | Shankar Balasubramanian · David Klenerman · Cambridge | "It was invented here, in Cambridge, by two chemists, Shankar Balasubramanian and David Klenerman. Their company, Solexa, became part of Illumina, and their machines now sequence most of the world's DNA." |
| 3:28 | A single position on the reference bar, with reads stacked under it, about thirty deep. Twenty-nine say G; one says A, drawn in red. | read 30 times | "One more thing, because it explains the biggest number in this film. Every base gets read about thirty times over, by thirty different pieces of DNA. The machine makes mistakes: roughly one letter in a thousand. But a real difference shows up in nearly all thirty reads, and a mistake shows up in one. That is how you tell them apart, and it is why one person's genome is six hundred million reads rather than twenty million." |
| 3:56 | The pile of reads lands in a heap, shuffled, with no labels. | 600,000,000 reads · no instructions | "But there is a price. The machine hands you six hundred million short pieces in no particular order, with no idea where any of them came from." |
| 4:10 | The reads start to line themselves up under a long grey reference bar. | module 4 → | "Putting them back in the right place is somebody else's problem. Hers, in fact. That is module four." |
| 4:20 | End card. | — | — |

## Notes for the animator

- The four dye colours must be the course's base colours: A green, C blue, G orange, T red.
- At 1:26 every molecule in the cluster must add the **same** base at the same time: that is why a
  cluster is needed at all, and the shot should make it obvious.
- The camera shutter sound and the flash are the rhythm of the film. Use them exactly 3 times in
  full, then let the time-lapse take over.
- Do not name or draw a recognisable commercial machine.
- Clusters on a real flow cell are on a regular pattern on modern machines, but drawing them
  scattered is clearer and is fine here.

## Facts and sources

- Sequencing by synthesis with fluorescent reversible terminators; 150-cycle paired reads are
  standard. (Course module 3, chapter "Sequencing at scale".)
- Invented in Cambridge by Shankar Balasubramanian and David Klenerman; Solexa became part of
  Illumina.
- A 30× human genome is about 600 million reads of 150 bases, roughly 93 billion bases.
