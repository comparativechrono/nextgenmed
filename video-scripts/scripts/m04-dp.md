# m04-dp · Dynamic programming, step by step

| | |
|---|---|
| **Film id** | `m04-dp` |
| **Module** | 4 · Algorithms that read genomes |
| **Avatar** | Bioinformatician — `avatars/bioinformatician.png` |
| **Length** | 4:20 |
| **Narration** | 455 words, about 3:08 spoken at 145 words a minute |
| **Where it sits** | Chapter 4, "Aligning two sequences" |

## What this film must get across

1. There are far too many possible alignments to try them all.
2. Dynamic programming builds the answer from smaller answers: each cell holds the best score for
   aligning the starts of the two sequences.
3. Each cell is filled from three neighbours: diagonal (match or mismatch), above or left (a gap).
4. The bottom-right cell is the best score; tracing the route back gives the alignment.
5. It is O(nm): the grid is the work. That is why you cannot align a whole genome this way, and why
   an index is needed first.

## Script

| Time | Visual | On-screen text | Narration |
|---|---|---|---|
| 0:00 | Cold open: two short sequences, one above the other, sliding against each other, gaps opening and closing at random, thousands of arrangements flickering past. | GATTACA / GCATGCA | "Two sequences. Seven letters each. How many ways can you line them up?" |
| 0:10 | The flicker stops on an absurd counter. | more than 48,000 | "More than forty-eight thousand, once you allow gaps. For two sequences of a hundred letters, more than there are atoms in the Earth. So we are not going to try them all." |
| 0:22 | Title card. | **Dynamic programming, step by step** / Module 4 · With the bioinformatician | — |
| 0:25 | Avatar at a whiteboard, drawing an empty grid: GATTACA across the top, GCATGCA down the side, with an extra blank row and column. | — | "Instead, a trick from 1970 that is still the foundation of the whole field. Draw a grid. One sequence across the top, one down the side, with a spare row and column at the start." |
| 0:40 | The first row and column fill with 0, −2, −4, −6 … | gap = −2 | "Each cell is going to hold one number: the best possible score for lining up everything before it. The first row and column are easy. They mean 'all gaps so far', so each step costs two." |
| 0:57 | The first inner cell highlights. Three arrows point into it: from the diagonal, from above, from the left. Each arrow carries a number. | match +1 · mismatch −1 · gap −2 | "Now every other cell. Look at where you could have come from. From the diagonal: that means lining these two letters up, and here they match, so add one. From above or from the left: that means putting in a gap, which costs two." |
| 1:17 | The three candidate totals appear; the biggest is circled and written into the cell; the winning arrow stays. | 1 · −3 · −3 → **1** | "Three candidates. Take the biggest and write it in. Remember which way you came." |
| 1:30 | The next cell. Same three arrows, different numbers. Then the next. Then the row fills steadily. | — | "Then the cell next door. Same question, three candidates, biggest wins. And the point is this: you never have to think about the whole alignment. Every cell only needs its three neighbours, and they are already done." |
| 1:50 | Time-lapse: the whole grid fills, row by row, numbers appearing, arrows accumulating. Silence except a soft tick per row. | — | — |
| 2:05 | The grid is full. The bottom-right cell pulses. | best score = 2 | "When the grid is full, the bottom-right corner holds the score of the best possible alignment. Not a good one: the best one. We have checked all forty-eight thousand without looking at any of them." |
| 2:20 | From the bottom-right cell, the stored arrows light up one by one, tracing a path back to the top-left. | traceback | "And the arrows tell you what that alignment actually is. Follow them back: a diagonal step means two letters lined up, a sideways step means a gap." |
| 2:36 | The path resolves into the written alignment, letters appearing under each other with a dash where the path went sideways. | G-ATTACA / GCA-TGCA | "There it is." |
| 2:44 | Avatar to camera, beside the words "dynamic programming" written on the whiteboard; she crosses out the word "programming" and writes "planning" above it. | — | "A word about the name, because it confuses everybody. Dynamic programming has nothing to do with programming a computer. The mathematician who named it, Richard Bellman, chose it in the 1950s partly because it sounded impressive to the people funding him. It means solving a big problem by storing the answers to small ones." |
| 3:04 | The grid again, with its size labelled. | — | "Two more things, and then you can go and do it yourself." |
| 3:10 | The grid, with its size labelled: n+1 by m+1. A formula appears. | (n+1) × (m+1) cells · O(nm) | "First, the cost. The work is the grid. Two sequences of a thousand letters make a million cells; that is fine. Two sequences of three billion letters would make ten to the eighteen cells, which is not fine in any universe." |
| 3:28 | The chromosome bar from module 3, with an index flagging a small region, and a tiny grid drawn only there. | find the place first, then align | "Which is why a real aligner uses an index to find roughly where a read belongs, and only then fills a small grid. Fast, then careful." |
| 3:42 | A split: on the left, the hand-drawn grid; on the right, a terminal window running the real program and printing the same alignment and score. | the same answer | "Second, this is not a toy. In the lab you will fill the grid by hand, and then run the actual program that bioinformaticians use, compiled to run inside your browser. Same sequences, same score." |
| 3:58 | Avatar picks up the mug from `m04-guide`, toasts the camera. | — | "Nineteen seventy. Still the right answer. Go and fill a grid." |
| 4:10 | End card. | — | — |

## Notes for the animator

- **The timelapse at 1:50 is the film.** Do not rush it and do not talk over it. The viewer should
  see the wave of numbers moving down and right, and feel why the order matters.
- Use the real numbers from the course lab: GATTACA vs GCATGCA, match +1, mismatch −1, gap −2,
  best score 2, alignment `G-ATTACA` / `GCA-TGCA`. These are checked against the program.
- Keep the arrows visible but faint once a cell is filled, so the traceback has something to follow.
- The grid in the course lab is yellow for the traceback path (`#ffe18a`) and pale blue for the
  current cell. Match it.

## Facts and sources

- Needleman and Wunsch, 1970. Time and space O(nm).
- "Dynamic programming" was named by Richard Bellman in the 1950s; the name predates computer programming in the modern sense.
- With match +1, mismatch −1, gap −2, the best alignment of GATTACA and GCATGCA scores 2 and can
  be written `G-ATTACA` / `GCA-TGCA`. Verified against the `needleman_wunsch` program used in the
  course lab.
- Two sequences of 3 × 10⁹ letters would need about 10¹⁹ cells.
