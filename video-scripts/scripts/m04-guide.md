# m04-guide · Meet the bioinformatician

| | |
|---|---|
| **Film id** | `m04-guide` |
| **Module** | 4 · Algorithms that read genomes |
| **Avatar** | Bioinformatician — `avatars/bioinformatician.png` |
| **Length** | 2:15 |
| **Narration** | 260 words, about 1:48 spoken at 145 words a minute, first person |
| **Where it sits** | Top of chapter 1, "600 million reads" |

## What this film must get across

1. Overnight, a sequencer produced 600 million reads of 150 letters, in random order.
2. By tomorrow, a clinical scientist needs a short list of the places this patient differs from the
   reference genome.
3. No human could do that, so bioinformaticians write programs. The choice of algorithm is the
   difference between a day and a century.
4. You do not need to be a computer scientist already to become one of these.

## Script

| Time | Visual | On-screen text | Narration |
|---|---|---|---|
| 0:00 | Cold open: a dark office, one desk lamp, two screens. On them, a wall of A, C, G, T scrolling far too fast to read. | — | "This finished at four o'clock this morning. Six hundred million reads. Each one a hundred and fifty letters long. In no order whatsoever." |
| 0:12 | Title card. | **Meet the bioinformatician** / Module 4 · Algorithms that read genomes | — |
| 0:15 | Avatar at the desk with a mug, turning to camera. | — | "Morning. I'm a bioinformatician. I write the software that turns that into a diagnosis." |
| 0:24 | A calendar page with tomorrow circled; beside it, a clinical scientist avatar waiting. | — | "By tomorrow, she needs a short list: the places where this patient's DNA differs from the reference. Out of three thousand one hundred million letters, usually about four or five million differences, and almost all of them harmless." |
| 0:41 | A single person figure sitting at a desk with a pen and an enormous paper printout trailing out of the frame. | — | "Could a person do this by hand? Let's see. One read, checked against every position in the genome, at one position a second." |
| 0:53 | A counter spins up and the figure ages, the printout grows, the room fills. The number stops at an absurd value. | about 98 years · for one read | "Ninety-eight years. For one read. And there are six hundred million of them." |
| 1:04 | Avatar, amused, to camera. | — | "So we write programs. And the thing I want you to take from this module is that the program matters more than the computer." |
| 1:14 | Two paths split: one labelled "faster computer" creeping along, one labelled "better algorithm" shooting off. | buy a faster computer · choose a better algorithm | "A faster computer might make everything twice as quick. A better algorithm can change the shape of the problem: from a hundred years to a few hours. Same machine." |
| 1:28 | Four small panels appear as they are named: Python code, a hash table, a dynamic programming grid, a tree of animals. | Python · indexes · alignment · evolution | "So in this module you write some Python yourself. You build an index, which is how a search goes from slow to instant. You align two sequences with dynamic programming, by hand and then with the real program. And you build a tree of eleven animals from one protein." |
| 1:47 | The screens again, but now the wall of letters has become a short, calm list: five lines, each a gene name and a change. | 5 candidate variants | "And at the end of all of it, this. Five lines on a page, for a human being to think about. Six hundred million reads in, five lines out." |
| 2:00 | Avatar, gesturing at the lab. | — | "You do not need to be good at computing already. I did biology. Come and write some code." |
| 2:09 | End card. | — | — |

## Notes for the animator

- The 98-year gag at 0:53 is the funniest moment in the course. Let it run: the figure's hair goes
  grey, the printout buries the desk, a plant dies.
  (3.1 × 10⁹ seconds ≈ 98 years. The maths works; put it on screen small.)
- Do not use green-on-black "hacker" code. The avatar's screens use the course colours, real-looking
  Python, and a proper editor.
- The mug should reappear in `m04-dp`. Small continuity jokes are welcome.

## Facts and sources

- About 600 million reads of 150 bases for a 30× human genome. (Course modules 3 and 4.)
- A genome differs from the reference at roughly 4 to 5 million places.
- 3.1 × 10⁹ seconds is about 98 years.
