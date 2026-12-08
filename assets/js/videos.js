/* The films of the course, one entry for each place a film appears.
   Until a film exists, the page shows its title and the description below, marked "Video coming soon".
   To add a film, either
     - upload it to YouTube and put its ID in `youtube` (the letters after "v=" in its link), or
     - put the file in assets/video/ and give its path in `file` (for example 'assets/video/m01-guide.mp4'),
       with captions in `captions` (a .vtt file) if you have them.
   A `poster` (a picture shown before the film plays) is optional. Nothing loads from YouTube until a student
   presses play, and then it plays from youtube-nocookie.com.
   The full list, with what each film should show, is in VIDEOS.md. */
window.LP = window.LP || {};
window.LP.videos = {
  'm01-guide': { who: 'medical-student', minutes: 2, youtube: '', file: '',
    title: 'Meet the medical student',
    brief: 'A medical student talks about why they chose medicine, what they learn about genetics in their course, and why genomes will matter to every doctor.' },
  'm01-helix': { who: 'medical-student', minutes: 3, youtube: '', file: '',
    title: 'How the double helix is built',
    brief: 'An animation: nucleotides join by condensation reactions into a sugar–phosphate backbone, two strands pair up by hydrogen bonds, and the ladder twists into a helix.' },
  'm01-career': { who: 'medical-student', minutes: 3, youtube: '', file: '',
    title: 'Routes into medicine',
    brief: 'How to apply for medicine from a state school: the subjects you need, the UCAT, work experience that is not just shadowing a doctor, and widening participation routes.' },
  'm02-guide': { who: 'laboratory-technician', minutes: 2, youtube: '', file: '',
    title: 'Meet the laboratory technician',
    brief: 'A tour of a hospital genetics lab with a technician: where samples arrive, how DNA is extracted, and the machines they use every day.' },
  'm02-pcr': { who: 'laboratory-technician', minutes: 4, youtube: '', file: '',
    title: 'Setting up a PCR',
    brief: 'Filmed at the bench: pipetting the master mix and primers, loading the thermal cycler, and pouring, loading and photographing an agarose gel.' },
  'm02-career': { who: 'laboratory-technician', minutes: 3, youtube: '', file: '',
    title: 'Earning while you learn: healthcare science apprenticeships',
    brief: 'An apprentice in an NHS lab talks about the Level 2, 4 and 6 apprenticeships, what a week looks like, and how they balance work and study.' },
  'm03-guide': { who: 'laboratory-manager', minutes: 2, youtube: '', file: '',
    title: 'Meet the laboratory manager',
    brief: 'The lab manager shows the sequencers in a genetics lab, from a Sanger capillary machine to a short-read sequencer, and explains what each is used for.' },
  'm03-ngs': { who: 'laboratory-manager', minutes: 4, youtube: '', file: '',
    title: 'How a short-read sequencer works',
    brief: 'An animation of sequencing by synthesis: DNA fragments on a flow cell, clusters, one fluorescent base added per cycle, a camera image per cycle, and reads assembled from the colours.' },
  'm03-career': { who: 'laboratory-manager', minutes: 3, youtube: '', file: '',
    title: 'From the bench to running a lab',
    brief: 'How a scientist becomes a lab manager: the skills beyond science (planning, budgets, quality, leadership), and what a typical week involves.' }
};
