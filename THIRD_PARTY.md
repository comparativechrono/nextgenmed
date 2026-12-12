# Third-party software, data and fonts

Everything the site serves is in this repository: nothing is loaded from a content delivery network,
an analytics service or a social network. This file lists what came from other people, and under what
terms. Full licence texts are kept beside the files they cover.

## Software in `assets/vendor/`

| What | Version | Used for | Licence | Where it came from |
|---|---|---|---|---|
| **NGL Viewer** | 2.5.0 | The 3D molecule labs (modules 1, 5, 7, 8, 12) | MIT, see `assets/vendor/ngl/LICENSE` | <https://nglviewer.org/> |
| **Biowasm** programs and the **Aioli** runner | base 1.0.0, seq-align 2017.10.18, Kalign 3.3.1, FastTree 2.1.11 | Real bioinformatics programs, compiled to WebAssembly, in modules 4 and 12 | MIT, see `assets/vendor/biowasm/LICENSE.txt`; the programs keep their own licences (seq-align: public domain; Kalign: GPL-3.0; FastTree: GPL-2.0-or-later) | <https://biowasm.com/> |
| **sql.js** | 1.17.0 | SQLite in the browser, for the SQL lab in module 9 | MIT, see `assets/vendor/sqljs/LICENSE`; SQLite itself is public domain | <https://sql.js.org/> |
| **OpenSeadragon** | 5.0.1 (the minified release build, unchanged) | Draws the microscope's slides (modules 1, 7, 8, 10, 11 and 12) | BSD 3-clause, see `assets/vendor/openseadragon/LICENSE.txt` | <https://openseadragon.github.io/> |

Local changes to the Biowasm runtime are described in `assets/vendor/biowasm/RUNTIME-PATCHES.txt`,
with the reason for each one. They were made so that the programs behave in a web page as they do on
Linux (exit statuses, standard input and output, and output that is not lost).

**Pyodide** (Python in the browser, module 4) is the one exception to "everything is in this
repository": it is about 10 MB, so it is loaded from the jsDelivr CDN when a student opens the Python
lab, and not before. Pyodide is Mozilla Public License 2.0; see <https://pyodide.org/>.

## Fonts in `assets/fonts/`

| Font | Licence | Where it came from |
|---|---|---|
| **Recursive** (variable) | SIL Open Font License 1.1, see `assets/fonts/LICENSE-Recursive.txt` | <https://www.recursive.design/> |
| **Atkinson Hyperlegible Next** | SIL Open Font License 1.1, see `assets/fonts/LICENSE-AtkinsonHyperlegibleNext.txt` | Braille Institute of America, <https://www.brailleinstitute.org/freefont/> |

Atkinson Hyperlegible was designed to be easy to read for people with low vision, which is why it is
the body font here.

## Data in `assets/data/`

| File | What it is | Source and terms |
|---|---|---|
| `pdb/1BNA.pdb.gz` | The Dickerson–Drew DNA dodecamer | Protein Data Bank, Drew and colleagues, 1981 |
| `pdb/4HHB.pdb.gz` | Human deoxyhaemoglobin | Protein Data Bank, Fermi and colleagues, 1984 |
| `pdb/2HBS.pdb.gz` | Sickle-cell haemoglobin | Protein Data Bank, Harrington and colleagues, 1997 |
| `pdb/1IEP.pdb.gz` | ABL kinase with imatinib | Protein Data Bank, Nagar and colleagues, 2002 |
| `pdb/6M0J.pdb.gz` | SARS-CoV-2 spike receptor-binding domain with ACE2 | Protein Data Bank, Lan and colleagues, 2020 |
| `pdb/8EIQ.cif.gz` | F508del CFTR with the three Kaftrio medicines | Protein Data Bank, Fiedorczuk and Chen, 2022 |
| `hbb.json` | The human *HBB* gene, its exons and its protein | NCBI RefSeq NM_000518.5 and Ensembl GRCh38 |
| `globins.json` | Beta-globin proteins of eleven animals | UniProt |

Protein Data Bank entries are released without restriction on use (CC0). The sequence databases
(NCBI, Ensembl, UniProt) place no restriction on the use of the sequences themselves. Each is cited
on the page that uses it, and in the credits on the about page.

Sequencing cost figures in module 3 come from the National Human Genome Research Institute's
"Sequencing costs" data, which is in the public domain.

## The organ bath

The organ bath lab in module 8 (`assets/js/labs/organbath.js`) uses the model of the organ bath in the
[BMS workbench](https://github.com/comparativechrono/BMS-workbench), which was written by the same author as this site;
its `build/organbath/README.md` sets out the model and where its values come from. It is a teaching simulation,
not data from real tissue.

## Slides in `assets/slides/`

The microscope in modules 1, 7, 8, 10, 11 and 12 shows slides copied from the
[BMS workbench](https://github.com/comparativechrono/BMS-workbench), in the format it uses: an image
pyramid of WebP tiles in one file (`tiles.pack`), an index of the tiles (`tiles.idx`) and a description
(`slide.json`, which also gives the source, licence and labels of each slide).

| Slide | What it is | Source and terms |
|---|---|---|
| `liver/` | A region of an H&E-stained section of human liver (GTEx sample GTEX-RWSA-1425) | The **Genotype-Tissue Expression (GTEx) project**, obtained from the **NCI Imaging Data Commons** (collection `gtex`; [doi:10.5281/zenodo.11099100](https://doi.org/10.5281/zenodo.11099100)). **CC BY 4.0**, credit: the GTEx Consortium. A region of the scan was cut out and re-encoded as WebP tiles; nothing else was changed. *The Genotype-Tissue Expression (GTEx) Project was supported by the Common Fund of the Office of the Director of the National Institutes of Health, and by NCI, NHGRI, NHLBI, NIDA, NIMH, and NINDS.* |
| `testis/` | A region of an H&E-stained section of human testis (GTEx sample GTEX-XAJ8-1325) | As for `liver/`: the **GTEx project** via the **NCI Imaging Data Commons**, **CC BY 4.0**, credit: the GTEx Consortium; a region re-encoded as WebP tiles. We added one label to its `slide.json`, for the air bubble under the coverslip |
| `pancreas/` | A region of an H&E-stained section of human pancreas (GTEx sample GTEX-OHPM-1025) | As for `liver/`: the **GTEx project** via the **NCI Imaging Data Commons**, **CC BY 4.0**, credit: the GTEx Consortium; a region re-encoded as WebP tiles |
| `skin/` | A region of an H&E-stained section of human skin (GTEx sample GTEX-1I6K7-1925) | As for `liver/`. We added labels for two more sweat glands to its `slide.json`, and drew the first as an outline rather than a circle |
| `spleen/` | A region of an H&E-stained section of human spleen (GTEx sample GTEX-WHWD-0125) | As for `liver/` |
| `haemocytometer/` | A drawing of an improved Neubauer haemocytometer holding cells mixed 1:1 with trypan blue | Drawn for the BMS workbench (not a photograph). CC0 1.0 |
| `stage-micrometer/` | A drawing of a stage micrometer: 1 mm in 100 divisions of 10 µm | Drawn for the BMS workbench (not a photograph). CC0 1.0 |

## Recordings in `assets/recordings/`

The ECG lab in module 6 (`assets/js/labs/ecg.js`) shows three ECGs from open-access databases on
[PhysioNet](https://physionet.org/), copied from the [BMS workbench](https://github.com/comparativechrono/BMS-workbench)
in the format its recorder uses: a description (`<id>.json`, which also gives the source, licence and citations of the
recording, and the beats and rhythms its database marks) and the samples (`<id>.bin`, 16-bit integers). The workbench
keeps several channels of each recording; for Launchpad only one lead of each was kept, as each JSON file's
`source.changes` says. The files are under the **Open Data Commons Attribution License v1.0** (ODC-By 1.0).

| Recording | What it is | Source and citations |
|---|---|---|
| `ecg-healthy` | Lead II of the resting ECG of a healthy 29-year-old man: 30 s (5–35 s) of record `patient182/s0308lre`, resampled by the workbench from 1000 to 500 samples a second | The **PTB Diagnostic ECG Database** (version 1.0.0), [physionet.org/content/ptbdb/1.0.0](https://physionet.org/content/ptbdb/1.0.0/). *Bousseljot R, Kreiseler D, Schnabel A. Nutzung der EKG-Signaldatenbank CARDIODAT der PTB über das Internet. Biomedizinische Technik 40, Ergänzungsband 1, S 317 (1995).* *PTB Diagnostic ECG Database (version 1.0.0). PhysioNet. https://doi.org/10.13026/C28C71.* |
| `ecg-ectopic` | One minute (10–70 s) of record 119, a modified lead II, with ventricular ectopic beats and ventricular bigeminy; the beats and rhythms were labelled by cardiologists | The **MIT-BIH Arrhythmia Database** (version 1.0.0), [physionet.org/content/mitdb/1.0.0](https://physionet.org/content/mitdb/1.0.0/). *Moody GB, Mark RG. The impact of the MIT-BIH Arrhythmia Database. IEEE Eng in Med and Biol 20(3):45–50 (2001).* *Moody G, Mark R. MIT-BIH Arrhythmia Database (version 1.0.0). PhysioNet (2005). https://doi.org/10.13026/C2F305.* |
| `ecg-af` | 49.5 s (8566–8615.5 s) of the second channel of record 04048, an ambulatory ECG, in which sinus rhythm turns into atrial fibrillation; the rhythms are as the database marks them, except that its "other rhythms" are shown as sinus rhythm, which the P waves and regular beats show it to be | The **MIT-BIH Atrial Fibrillation Database** (version 1.0.0), [physionet.org/content/afdb/1.0.0](https://physionet.org/content/afdb/1.0.0/). *Moody GB, Mark RG. A new method for detecting atrial fibrillation using R-R intervals. Computers in Cardiology 10:227–230 (1983).* *Moody G, Mark R. MIT-BIH Atrial Fibrillation Database (version 1.0.0). PhysioNet (2000). https://doi.org/10.13026/C2MW2D.* |

PhysioNet itself is cited as it asks: *Pollard T, Moody BE, Lehman L, et al. PhysioNet as a global platform for
biomedical research. Nature Health (2026). <https://doi.org/10.1038/s44360-026-00096-z>*, and the older standard
citation, *Goldberger AL, Amaral LAN, Glass L, et al. PhysioBank, PhysioToolkit, and PhysioNet: components of a new
research resource for complex physiologic signals. Circulation 101(23):e215–e220 (2000).
<https://doi.org/10.1161/01.CIR.101.23.e215>*. The lab shows the citations of each recording under it.

## The avatar maker

The twelve guides were drawn with **[Avatar Maker](https://github.com/favrora/Avatar-Maker)
by favrora**, and the tool in `avatar-maker/` is a derivative of it, so that anyone who
volunteers can build themselves an avatar in the same style and send it to us.

| What | Licence | Where it came from |
|---|---|---|
| **Avatar Maker** (the SVG parts) | GNU General Public Licence v3 | favrora, <https://github.com/favrora/Avatar-Maker> |

Because the GPL is a copyleft licence, everything in `avatar-maker/` is GPL-3.0, not
MIT. The folder is self-contained and the about page only links to it, so the two
licences do not mix; `avatar-maker/README.md` sets out the separation and lists every
change we made, including the tattoo layer we removed, the lab coat, scrubs and ID
badge we drew, and the eight skin tones that replaced the original two.

## The films and their narration

The thirty films in `assets/video/` were made for Launchpad from the scripts in `video-scripts/`, using
the twelve avatars. The animation, the drawings and the scripts are ours. The narration is not recorded
speech: it was synthesised locally, one voice for each character, and those models and the recordings
they were trained on carry terms we have to pass on.

| What | Used for | Licence | Where it came from |
|---|---|---|---|
| **Kokoro-82M v1.0** (ONNX build) | The voices of the medical student, bioinformatician, consultant geneticist and PhD student | Apache License 2.0 | Hexgrad, <https://huggingface.co/hexgrad/Kokoro-82M> |
| **Piper `en_GB-vctk-medium`** | The other eight voices | Model terms per the Piper voice collection; see `video-scripts/VOICE-CREDITS.md` | Rhasspy, <https://huggingface.co/rhasspy/piper-voices> |
| **CSTR VCTK Corpus 0.92** | The speech the Piper voices were trained on | CC BY 4.0 | Yamagishi, Veaux and MacDonald, University of Edinburgh, 2019, <https://doi.org/10.7488/ds/2645> |
| **Hi-Fi Multi-Speaker English TTS** | The base model those voices were built from | CC BY 4.0 | Bakhturina, Lavrukhin, Ginsburg and Zhang, NVIDIA, 2021, <https://www.openslr.org/109/> |

Kokoro's own model card credits Koniwa's `tnc` recordings (CC BY 3.0) and the SIWIS recordings (CC BY
4.0) among its training audio. The per-character casting, the exact model revisions and the full
attributions are in `video-scripts/VOICE-CREDITS.md`, which must travel with the films if they are
released under CC BY 4.0.

Nothing in the films is a photograph or a recording of a real person, and no patient, patient record or
patient data appears in any of them.

## Avatars

The twelve avatars in `assets/img/avatars/` come from the original Launchpad site (2019), where they
were made for the project. They are drawings, not portraits of particular people.

## What is ours

Everything else — the words, the course, the questions, the labs, the design and the code — was
written for Launchpad. See `README.md` for how it is licensed and how to reuse it.
