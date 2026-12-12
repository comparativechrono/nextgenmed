/* Launchpad for Next Generation Medicine: the shared data of the site.
   The careers, the modules of the course and the A-level specification points that each module covers.
   The home page, the careers page, the teachers' page, the course map and every module page read from here,
   so a change made here shows up everywhere. */
(function () {
  'use strict';

  /* The five strands. The colours of the four sciences are the colours that genome browsers give the four
     bases of DNA (A green, C blue, G orange, T red); ethics has its own. */
  const subjects = {
    bio:    { name: 'Biology',          short: 'Bio' },
    chem:   { name: 'Chemistry',        short: 'Chem' },
    cs:     { name: 'Computer science', short: 'CS' },
    maths:  { name: 'Maths',            short: 'Maths' },
    ethics: { name: 'Ethics',           short: 'Ethics' }
  };

  /* The specifications the course is mapped to (the versions that were read are noted for teachers). */
  const specs = {
    'aqa-bio':   { board: 'AQA', subject: 'Biology', code: '7402', strand: 'bio', version: 'version 1.5' },
    'ocr-bio':   { board: 'OCR', subject: 'Biology A', code: 'H420', strand: 'bio', version: 'version 4.1' },
    'aqa-chem':  { board: 'AQA', subject: 'Chemistry', code: '7405', strand: 'chem', version: 'version 1.1' },
    'ocr-chem':  { board: 'OCR', subject: 'Chemistry A', code: 'H432', strand: 'chem', version: 'version 3.1' },
    'aqa-cs':    { board: 'AQA', subject: 'Computer Science', code: '7517', strand: 'cs', version: 'version 1.6' },
    'ocr-cs':    { board: 'OCR', subject: 'Computer Science', code: 'H446', strand: 'cs', version: 'version 3.0' },
    'maths':     { board: 'All boards', subject: 'Mathematics', code: 'DfE content', strand: 'maths', version: 'the Department for Education content codes, used by AQA 7357, OCR H240 (with an M in front) and Pearson Edexcel 9MA0' },
    'aqa-phil':  { board: 'AQA', subject: 'Philosophy', code: '7172', strand: 'ethics', version: 'version 1.0' },
    'aqa-rs':    { board: 'AQA', subject: 'Religious Studies', code: '7062', strand: 'ethics', version: 'version 1.2' },
    'ocr-rs':    { board: 'OCR', subject: 'Religious Studies', code: 'H573', strand: 'ethics', version: 'version 2.0' }
  };

  const careers = [
    { id: 'medical-student', title: 'Medical student', module: 1,
      line: 'Learning how the human body works, and how to look after people when it goes wrong.',
      about: 'A medical student spends five years (four on a graduate-entry course) learning how the body works and how to care for patients, first in lectures and labs and then on placements in hospitals and GP surgeries. Today\'s medical students will be the first doctors to use patients\' genomes as an everyday part of care.',
      day: ['A morning of lectures on the heart and lungs', 'Dissection or anatomy teaching in the afternoon', 'Later in the course: ward rounds, clinics and taking histories from patients'],
      route: ['A levels: chemistry and usually biology, plus a third subject you enjoy', 'Most medical schools ask you to sit the UCAT admissions test, and to show you understand what being a doctor involves', 'A medicine degree (5 years), or graduate-entry medicine (4 years) after another degree', 'Two years of the Foundation Programme as a junior doctor, then specialty training'],
      subjects: ['chem', 'bio', 'maths'],
      links: [['NHS Health Careers: doctors', 'https://www.healthcareers.nhs.uk/explore-roles/doctors'], ['NHS Health Careers: medical school', 'https://www.healthcareers.nhs.uk/explore-roles/doctors/medical-school']] },

    { id: 'laboratory-technician', title: 'Laboratory technician', module: 2,
      line: 'Runs the tests in the lab: extracting DNA, setting up PCR, loading gels and sequencers.',
      about: 'Laboratory technicians and genetic technologists do the hands-on work in a genetics lab: extracting DNA from blood and saliva, setting up PCR, running gels and sequencers, and checking that every sample is labelled and tracked. A test result can only be trusted if all of this is done carefully.',
      day: ['Extract DNA from the morning\'s blood samples', 'Set up a PCR plate and run a gel to check the products', 'Load the sequencer and record every step in the lab system'],
      route: ['Start as a healthcare science assistant (Level 2 apprenticeship) or associate (Level 4), learning on the job', 'Or take a degree in biomedical science or a life science; a degree apprenticeship (Level 6) lets you earn while you study', 'With an accredited degree and a training portfolio you can register as a biomedical scientist with the HCPC'],
      subjects: ['bio', 'chem'],
      links: [['NHS Health Careers: biomedical science', 'https://www.healthcareers.nhs.uk/explore-roles/healthcare-science/roles-healthcare-science/life-sciences/biomedical-science'], ['Healthcare science apprenticeships (NSHCS)', 'https://nshcs.hee.nhs.uk/programmes/apprenticeships/apprenticeship-levels/'], ['Institute of Biomedical Science', 'https://www.ibms.org/']] },

    { id: 'laboratory-manager', title: 'Laboratory manager', module: 3,
      line: 'Keeps a genetics lab running: the sequencers, the people, the safety and the quality checks.',
      about: 'The lab manager makes sure the lab works: that the equipment is maintained, the staff are trained and safe, the reagents are ordered, and every test meets the quality standards that a medical lab is inspected against. Many lab managers keep doing science of their own as well.',
      day: ['Check the overnight sequencing run and its quality reports', 'Plan which tests run on which machine this week', 'Train a new member of staff and update the safety records'],
      route: ['A degree in a life science, then years of experience in a lab', 'In the NHS, lab managers are usually registered biomedical or clinical scientists', 'In universities, many have a PhD and have run experiments of their own'],
      subjects: ['bio', 'chem', 'maths'],
      links: [['NHS Health Careers: life sciences', 'https://www.healthcareers.nhs.uk/explore-roles/healthcare-science/roles-healthcare-science/life-sciences'], ['Prospects: biomedical scientist', 'https://www.prospects.ac.uk/job-profiles/biomedical-scientist']] },

    { id: 'bioinformatician', title: 'Bioinformatician', module: 4,
      line: 'Writes the software that turns billions of DNA letters into a diagnosis.',
      about: 'A bioinformatician uses programming, statistics and biology to analyse DNA sequences. In the NHS, clinical bioinformaticians build and run the pipelines that turn a sequencer\'s raw data into a short list of variants that a clinical scientist can interpret. Others work in research institutes, universities and companies.',
      day: ['Check last night\'s analysis pipeline for errors', 'Write and test code that finds a new kind of variant', 'Explain to the lab why one sample gave a strange result'],
      route: ['A levels that include maths or computer science, and biology if you can', 'A degree in computer science, maths, biology or bioinformatics; many people move in from one of these after their degree', 'In the NHS: the Scientist Training Programme in clinical bioinformatics (genomics), three years, paid, with a master\'s degree', 'Or a master\'s or PhD in bioinformatics for research and industry'],
      subjects: ['cs', 'maths', 'bio'],
      links: [['NHS Health Careers: clinical bioinformatics (genomics)', 'https://www.healthcareers.nhs.uk/explore-roles/healthcare-science/roles-healthcare-science/clinical-bioinformatics/clinical-bioinformatics-genomics'], ['NHS Scientist Training Programme', 'https://nshcs.hee.nhs.uk/programmes/stp/'], ['EMBL-EBI careers', 'https://www.ebi.ac.uk/careers/']] },

    { id: 'clinical-scientist', title: 'Clinical scientist', module: 5,
      line: 'Interprets the DNA changes found in a patient and writes the report that doctors act on.',
      about: 'Clinical scientists in genomics work in the hospital genetics laboratory. They decide which tests a sample needs, interpret the variants that are found, weigh up the evidence on whether a variant causes disease, and write the reports that doctors and genetic counsellors use with families.',
      day: ['Review the variants found in a child with a rare condition', 'Check the evidence for one variant in the databases and the scientific literature', 'Sign off reports and discuss difficult cases with the consultant'],
      route: ['A degree in a life science such as genetics, biochemistry or biomedical science', 'The NHS Scientist Training Programme in genomics: three years of paid training with a master\'s degree', 'Registration as a clinical scientist with the HCPC'],
      subjects: ['bio', 'chem', 'maths'],
      links: [['NHS Health Careers: genomics', 'https://www.healthcareers.nhs.uk/explore-roles/healthcare-science/roles-healthcare-science/life-sciences/genomics'], ['Prospects: clinical scientist, genomics', 'https://www.prospects.ac.uk/job-profiles/clinical-scientist-genomics'], ['NHS Scientist Training Programme', 'https://nshcs.hee.nhs.uk/programmes/stp/']] },

    { id: 'genetic-counsellor', title: 'Genetic counsellor', module: 6,
      line: 'Helps families understand genetic conditions, their risks and their choices.',
      about: 'Genetic counselling is the process of advising individuals and families affected by or at risk of genetic disorders, to help them understand and adapt to the medical, psychological and family implications of genetics. Genetic counsellors explain test results, work out risks for relatives, and support people through decisions that have no single right answer.',
      day: ['See a young woman whose father has Huntington\'s disease and who is deciding whether to be tested', 'Draw a family tree with a couple expecting a baby', 'Telephone relatives who may share a family\'s variant'],
      route: ['A degree in a life science, psychology or nursing', 'A master\'s in genetic counselling, or the NHS Scientist Training Programme in genomic counselling', 'Registration as a genetic counsellor (the register is kept by the Academy for Healthcare Science)'],
      subjects: ['bio', 'maths', 'ethics'],
      links: [['NHS Health Careers: genomic counselling', 'https://www.healthcareers.nhs.uk/explore-roles/healthcare-science/roles-healthcare-science/life-sciences/genomic-counselling'], ['Prospects: genetic counsellor', 'https://www.prospects.ac.uk/job-profiles/genetic-counsellor'], ['Association of Genetic Nurses and Counsellors', 'https://www.agnc.org.uk/']] },

    { id: 'clinical-lecturer', title: 'Clinical lecturer', module: 7,
      line: 'A doctor who treats patients, does research and teaches medical students.',
      about: 'A clinical lecturer is a doctor early in an academic career. They split their time between seeing patients, doing research, and teaching medical students the ins and outs of clinical medicine. Many of the medicines and tests used today were developed by doctors on this path.',
      day: ['A clinic of children with cystic fibrosis', 'An afternoon analysing data from a clinical trial', 'Teaching a group of medical students on the ward'],
      route: ['A medicine degree and the Foundation Programme', 'Academic training posts that combine specialty training with research, usually including a PhD', 'Clinical lecturer, then senior lecturer or professor while still working as a consultant'],
      subjects: ['bio', 'chem', 'ethics'],
      links: [['NHS Health Careers: doctors', 'https://www.healthcareers.nhs.uk/explore-roles/doctors'], ['Prospects: higher education lecturer', 'https://www.prospects.ac.uk/job-profiles/higher-education-lecturer']] },

    { id: 'drug-discovery-scientist', title: 'Drug discovery scientist', module: 8,
      line: 'Designs and tests new molecules that switch faulty proteins on or off.',
      about: 'Finding the DNA change behind a patient\'s condition is only the first step, because someone then has to work out how to treat it. Drug discovery scientists find proteins to target, design molecules that fit them, make and test those molecules, and work out how the body handles them. Most work in pharmaceutical and biotech companies.',
      day: ['Look at a computer model of a protein to plan the next molecule', 'Make and purify a batch of new compounds', 'Test which compounds stop the enzyme, and how strongly'],
      route: ['A levels in chemistry and biology, and maths helps', 'A degree in chemistry, pharmacology or biochemistry; a Level 6 laboratory scientist degree apprenticeship is another way in', 'Many drug discovery scientists also have a PhD'],
      subjects: ['chem', 'bio', 'maths'],
      links: [['Prospects: medicinal chemist', 'https://www.prospects.ac.uk/job-profiles/medicinal-chemist'], ['Prospects: pharmacologist', 'https://www.prospects.ac.uk/job-profiles/pharmacologist'], ['Royal Society of Chemistry', 'https://www.rsc.org/']] },

    { id: 'biocurator', title: 'Biocurator', module: 9,
      line: 'Looks after the databases of genes that every scientist and doctor relies on.',
      about: 'Biocurators look after the huge databases of genes, variants and proteins that researchers and doctors download every day. They read the scientific literature, fix errors, link records together and make sure that everything is really what it says it is. Many work at the European Bioinformatics Institute on the Wellcome Genome Campus near Cambridge.',
      day: ['Spot that a gene has been mislabelled in thousands of records', 'Read three new papers and add their findings to the database', 'Meet the software team to plan a better way to search the data'],
      route: ['A degree in a life science; many biocurators also have a PhD', 'Experience with data, spreadsheets and some programming helps a lot', 'Biocurators work in research institutes, universities, the NHS and companies'],
      subjects: ['bio', 'cs', 'maths'],
      links: [['EMBL-EBI careers', 'https://www.ebi.ac.uk/careers/'], ['Prospects: data scientist', 'https://www.prospects.ac.uk/job-profiles/data-scientist']] },

    { id: 'consultant-geneticist', title: 'Consultant clinical geneticist', module: 10,
      line: 'A senior doctor who diagnoses genetic conditions and leads the care of families.',
      about: 'The consultant clinical geneticist is in charge of diagnosing patients and finding the genetic basis of their condition. They see children and adults with rare conditions, decide which genomic tests to request, and lead the team that interprets the results. Many also run research groups that find new causes of disease.',
      day: ['A clinic of children who have had years of tests without a diagnosis', 'A meeting where clinicians and scientists decide which variant explains a child\'s condition', 'Writing to a family to explain what a new result means for them'],
      route: ['A medicine degree and the Foundation Programme', 'Core training (in medicine or paediatrics, for example), then specialty training in clinical genetics', 'After about a decade of training after medical school, a consultant post'],
      subjects: ['bio', 'chem', 'ethics'],
      links: [['NHS Health Careers: clinical genetics', 'https://www.healthcareers.nhs.uk/explore-roles/doctors/roles-doctors/medicine/clinical-genetics'], ['Genomics Education Programme: careers', 'https://www.genomicseducation.hee.nhs.uk/careers/']] },

    { id: 'phd-student', title: 'PhD student', module: 11,
      line: 'Spends three or four years on a research question nobody has answered yet.',
      about: 'A PhD student is starting out on a research career. For three or four years they work on a question that nobody has answered, with a supervisor to guide them, and they finish by writing a thesis about what they found. Afterwards they move into research, industry, teaching, lab management, communication, policy and many other jobs.',
      day: ['Design guide RNAs for tomorrow\'s experiment', 'Grow cells and edit them with CRISPR', 'Present results at the lab meeting and plan what to try next'],
      route: ['A degree in a science (some people do a master\'s first)', 'Apply for a funded PhD: most pay your fees and a tax-free stipend to live on', 'The skills you build (designing experiments, analysing data, writing) are valued in many careers'],
      subjects: ['bio', 'chem', 'cs'],
      links: [['Prospects: research scientist (life sciences)', 'https://www.prospects.ac.uk/job-profiles/research-scientist-life-sciences'], ['Prospects: academic researcher', 'https://www.prospects.ac.uk/job-profiles/academic-researcher']] },

    { id: 'science-communicator', title: 'Science communicator', module: 12,
      line: 'Explains science to the public, in schools, museums, the media and online.',
      about: 'All scientists are responsible for explaining their work, but some make it their main job. Science communicators write, film, teach and run events, from science festivals and museum galleries to news articles, podcasts and public health campaigns. During an outbreak, clear communication can save lives.',
      day: ['Turn a new research paper into a short article and a video', 'Run a hands-on DNA workshop for a school group', 'Check a graph for a public health campaign so that it cannot be misread'],
      route: ['A degree in a science, often followed by experience in writing, teaching, broadcasting or events', 'Some people take a master\'s in science communication', 'Many scientists move into communication after a PhD'],
      subjects: ['bio', 'maths', 'ethics'],
      links: [['Prospects: science writer', 'https://www.prospects.ac.uk/job-profiles/science-writer'], ['yourgenome (Wellcome Connecting Science)', 'https://www.yourgenome.org/']] }
  ];

  /* The modules. Each chapter lists the strands it teaches and the lab it opens on the right of the page.
     spec: [specification key, reference, what that part of the specification covers]. */
  const modules = [
    { n: 1, slug: 'm01-code-of-life', guide: 'medical-student', title: 'The code of life',
      line: 'From your body to the four letters of DNA: what a genome is, how it is built, and how much data it holds.',
      chapters: [
        ['mission', 'Your first day', ['bio']],
        ['zoom', 'From body to base pair', ['bio']],
        ['microscope', 'Under the microscope', ['bio', 'maths']],
        ['helix', 'The double helix', ['bio', 'chem']],
        ['data', 'A genome is data', ['cs', 'maths']],
        ['ethics', 'Ethics lab: whose genome is it?', ['ethics']],
        ['career', 'Career file: medicine', ['bio']]
      ],
      spec: [
        ['aqa-bio', '3.1.5.1', 'Structure of DNA and RNA'], ['aqa-bio', '3.4.1', 'DNA, genes and chromosomes'], ['aqa-bio', '3.2.1.1', 'Structure of eukaryotic cells'],
        ['ocr-bio', '2.1.3(a), (b), (d)', 'Nucleotides, polynucleotides and the structure of DNA'], ['ocr-bio', '2.1.1', 'Cell structure'],
        ['aqa-bio', '3.2.1.3', 'Methods of studying cells: measuring with an optical microscope; the magnification formula'], ['ocr-bio', '2.1.1(b), (c), (e)', 'Light microscopy with an eyepiece graticule and stage micrometer; staining; the magnification formula'],
        ['aqa-chem', '3.3.13.4', 'DNA'], ['aqa-chem', '3.1.3.7', 'Forces between molecules (hydrogen bonding)'],
        ['ocr-chem', '2.2.2(l)', 'Hydrogen bonding as intermolecular bonding'],
        ['aqa-cs', '4.5.2, 4.5.3', 'Number bases; units of information'], ['aqa-cs', '4.5.6.9', 'Data compression'],
        ['ocr-cs', '1.4.1(b), (e), (f)', 'Binary and hexadecimal'], ['ocr-cs', '1.3.1(a), (b)', 'Compression, including run length encoding'],
        ['maths', 'B1', 'Laws of indices (working in standard form)'], ['maths', 'OT2.5', 'Making reasoned estimates'],
        ['aqa-phil', '3.2.1', 'Normative ethical theories: utilitarianism, Kantian ethics, virtue ethics'], ['ocr-rs', 'H573/02', 'Normative ethical theories']
      ] },

    { n: 2, slug: 'm02-copying-dna', guide: 'laboratory-technician', title: 'Copying DNA: PCR and gels',
      line: 'How cells copy DNA, how a lab copies it a billion times in an afternoon, and how a gel shows what you made.',
      chapters: [
        ['mission', 'A sample has arrived', ['bio']],
        ['replication', 'How cells copy DNA', ['bio', 'chem']],
        ['pcr', 'PCR: a copying machine in a tube', ['bio', 'chem']],
        ['doubling', 'The maths of doubling', ['maths', 'cs']],
        ['gel', 'Reading a gel', ['bio', 'chem', 'maths']],
        ['ethics', 'Ethics lab: the DNA database', ['ethics', 'cs']],
        ['career', 'Career file: the lab technician', ['bio']]
      ],
      spec: [
        ['aqa-bio', '3.1.5.2', 'DNA replication'], ['aqa-bio', '3.8.4.1', 'The principles of PCR'], ['aqa-bio', '3.8.4.3', 'Genetic fingerprinting and gel electrophoresis'],
        ['ocr-bio', '2.1.3(e)', 'Semi-conservative DNA replication'], ['ocr-bio', '6.1.3(c), (d), (e)', 'DNA profiling, PCR and electrophoresis'],
        ['aqa-chem', '3.3.13.3', 'Enzymes as catalysts'], ['aqa-chem', '3.1.3.7', 'Hydrogen bonding'], ['ocr-chem', '2.2.2(l)', 'Hydrogen bonding'],
        ['maths', 'D5', 'Geometric sequences'], ['maths', 'F4, F6, F7', 'Laws of logarithms; logarithmic graphs; exponential growth'],
        ['aqa-cs', '4.1.1.2', 'Programming concepts: iteration'], ['ocr-cs', '2.2.1(a)', 'Sequence, iteration and branching'],
        ['aqa-cs', '4.8.1', 'Moral, ethical, legal and cultural issues'], ['ocr-cs', '1.5.2', 'Moral and ethical issues: analysing personal information'],
        ['aqa-phil', '3.2.1', 'Utilitarianism: individual liberty and rights']
      ] },

    { n: 3, slug: 'm03-reading-dna', guide: 'laboratory-manager', title: 'Reading DNA: sequencing',
      line: 'How a lab reads the order of the bases, from one gene at a time to whole genomes, and how sure it can be.',
      chapters: [
        ['mission', 'Choosing a sequencer', ['bio']],
        ['sanger', 'Sanger sequencing', ['bio', 'chem']],
        ['ngs', 'Sequencing at scale', ['bio', 'cs', 'maths']],
        ['quality', 'How sure are we?', ['maths']],
        ['cost', 'The falling cost of a genome', ['maths', 'cs']],
        ['ethics', 'Ethics lab: who should be sequenced?', ['ethics']],
        ['career', 'Career file: the lab manager', ['bio']]
      ],
      spec: [
        ['aqa-bio', '3.8.3', 'Using genome projects; sequencing methods are updated and automated'], ['ocr-bio', '6.1.3(a), (b)', 'From Sanger sequencing to high-throughput sequencing; bioinformatics'],
        ['aqa-chem', '3.3.13.4', 'DNA: the sugar-phosphate chain'],
        ['maths', 'F4', 'Laws of logarithms'], ['maths', 'F6, F7', 'Logarithmic graphs; exponential decay'], ['maths', 'M1', 'Independent events'],
        ['aqa-cs', '4.11', 'Big Data'], ['aqa-cs', '4.5.3', 'Units of information'], ['ocr-cs', '2.1.5', 'Thinking concurrently'],
        ['aqa-phil', '3.2.1', 'Utilitarianism: the utility calculus; Kantian ethics']
      ] },

    { n: 4, slug: 'm04-algorithms', guide: 'bioinformatician', title: 'Algorithms that read genomes',
      line: 'Write code that handles DNA, search a genome quickly, and align two sequences with dynamic programming.',
      chapters: [
        ['mission', '600 million reads', ['cs']],
        ['python', 'Programming with DNA', ['cs']],
        ['search', 'Searching a genome', ['cs', 'maths']],
        ['align', 'Aligning two sequences', ['cs', 'maths', 'bio']],
        ['species', 'What sequences tell us about evolution', ['bio']],
        ['ethics', 'Ethics lab: fair algorithms', ['ethics', 'cs']],
        ['career', 'Career file: the bioinformatician', ['cs']]
      ],
      spec: [
        ['aqa-cs', '4.1.1.7, 4.1.1.10', 'String handling; subroutines'], ['aqa-cs', '4.2.1.2', 'Two-dimensional arrays'], ['aqa-cs', '4.2.6, 4.2.7', 'Hash tables; dictionaries'],
        ['aqa-cs', '4.3.4.1', 'Linear search'], ['aqa-cs', '4.4.4.2, 4.4.4.3', 'Big-O notation; order of complexity'],
        ['ocr-cs', '1.4.2', 'Data structures: arrays, hash tables'], ['ocr-cs', '2.2.1, 2.2.2', 'Programming techniques; computational methods, including heuristics'], ['ocr-cs', '2.3.1', 'Algorithms: Big O, searching'],
        ['aqa-bio', '3.4.7', 'Investigating diversity: comparing DNA and amino acid sequences'], ['ocr-bio', '6.1.3(b)', 'Genome-wide comparisons; bioinformatics'], ['ocr-bio', '4.2.2(c)', 'Molecular evidence in classification'],
        ['maths', 'M1', 'Independent events'],
        ['aqa-cs', '4.8.1', 'Algorithms embed moral and cultural values'], ['ocr-cs', '1.5.2', 'Automated decision making; artificial intelligence'], ['aqa-phil', '3.2.1', 'Fairness and the risk of the tyranny of the majority']
      ] },

    { n: 5, slug: 'm05-one-letter', guide: 'clinical-scientist', title: 'When one letter changes',
      line: 'From gene to protein, the kinds of mutation, a change you can see in 3D, and how scientists decide if a variant matters.',
      chapters: [
        ['mission', 'A result to interpret', ['bio']],
        ['express', 'From gene to protein', ['bio']],
        ['mutation', 'Spot the mutation', ['bio', 'cs']],
        ['protein', 'Proteins in 3D', ['chem', 'bio']],
        ['evidence', 'Does this variant cause disease?', ['bio', 'maths']],
        ['ethics', 'Ethics lab: telling people what we do not know', ['ethics']],
        ['career', 'Career file: the clinical scientist', ['bio']]
      ],
      spec: [
        ['aqa-bio', '3.4.2', 'DNA and protein synthesis'], ['aqa-bio', '3.8.1', 'Gene mutations and their effect on the polypeptide'], ['aqa-bio', '3.1.4.1', 'General properties of proteins'],
        ['ocr-bio', '2.1.3(f), (g)', 'The genetic code; transcription and translation'], ['ocr-bio', '6.1.1(a)', 'Types of gene mutation and their effects'], ['ocr-bio', '2.1.2(m), (n)', 'Levels of protein structure; haemoglobin'],
        ['aqa-chem', '3.3.13.1, 3.3.13.2', 'Amino acids; proteins, hydrogen bonds and S–S bonds'], ['ocr-chem', '6.2.2', 'Amino acids, amides and chirality'],
        ['aqa-cs', '4.2.7', 'Dictionaries (a codon table)'], ['ocr-cs', '1.4.3', 'Boolean logic'],
        ['maths', 'M1', 'Probability'],
        ['aqa-phil', '3.2.2', 'Applied ethics: telling lies'], ['aqa-phil', '3.2.1', 'Kantian ethics']
      ] },

    { n: 6, slug: 'm06-families', guide: 'genetic-counsellor', title: 'Families, inheritance and risk',
      line: 'Patterns of inheritance, the probability behind them, testing a ratio, genes in whole populations, and the right not to know.',
      chapters: [
        ['mission', 'A family history', ['bio']],
        ['patterns', 'Patterns of inheritance', ['bio']],
        ['risk', 'Probability and risk', ['maths']],
        ['chi', 'Is the ratio right? The chi-squared test', ['maths', 'bio', 'cs']],
        ['hardy', 'Genes in populations', ['bio', 'maths']],
        ['heart', 'A heart rhythm that runs in families', ['bio', 'maths']],
        ['ethics', 'Ethics lab: the right not to know', ['ethics']],
        ['career', 'Career file: the genetic counsellor', ['bio']]
      ],
      spec: [
        ['aqa-bio', '3.7.1', 'Inheritance, including sex-linkage, codominance and the chi-squared test'], ['aqa-bio', '3.7.2', 'Populations and the Hardy–Weinberg principle'], ['aqa-bio', '3.8.4.2', 'Screening, genetic counselling and personalised medicine'], ['aqa-bio', '3.6.1.3', 'Control of heart rate: the SAN, AVN, bundle of His and Purkyne tissue'],
        ['ocr-bio', '6.1.2(b), (c), (f)', 'Genetic diagrams; the chi-squared test; Hardy–Weinberg'], ['ocr-bio', '3.1.2(g), (h)', 'How the heartbeat is started and coordinated; ECG traces'],
        ['maths', 'M1, M2', 'Independent events; conditional probability and tree diagrams'], ['maths', 'N1', 'Discrete distributions (binomial)'], ['maths', 'O1', 'The language of hypothesis testing'],
        ['aqa-cs', '4.1.1.8', 'Random number generation'],
        ['aqa-phil', '3.2.1', 'Kantian ethics; utilitarianism'], ['aqa-phil', '3.2.2', 'Applied ethics: telling lies'], ['ocr-rs', 'H573/02', 'Kantian ethics; utilitarianism']
      ] },

    { n: 7, slug: 'm07-membranes', guide: 'clinical-lecturer', title: 'Cells, membranes and cystic fibrosis',
      line: 'How things cross a cell membrane, what happens when one channel protein fails, and the medicines that fix it.',
      chapters: [
        ['mission', 'A ward round', ['bio']],
        ['membrane', 'Across the membrane', ['bio', 'chem']],
        ['cftr', 'When a channel fails', ['bio']],
        ['organs', 'Where the damage happens', ['bio']],
        ['screening', 'Screening every baby', ['bio', 'maths']],
        ['modulators', 'Medicines that repair a protein', ['chem', 'bio']],
        ['ethics', 'Ethics lab: who pays for a medicine?', ['ethics']],
        ['career', 'Career file: the clinical lecturer', ['bio']]
      ],
      spec: [
        ['aqa-bio', '3.2.3', 'Transport across cell membranes'], ['aqa-bio', '3.2.1.3', 'Methods of studying cells: measuring with an optical microscope'], ['aqa-bio', '3.3.2', 'Gas exchange'], ['aqa-bio', '3.7.1, 3.7.2', 'Inheritance; Hardy–Weinberg'],
        ['ocr-bio', '2.1.5', 'Biological membranes, diffusion and osmosis'], ['ocr-bio', '5.1.4(c)', 'The histology of the pancreas'], ['ocr-bio', '3.1.1', 'Exchange surfaces'], ['ocr-bio', '6.1.2', 'Patterns of inheritance'],
        ['aqa-chem', '3.3.13.2', 'Proteins: tertiary structure'], ['ocr-chem', '2.2.2', 'Bonding and structure'],
        ['maths', 'M1', 'Probability'], ['maths', 'OT3.1', 'Making a mathematical model'],
        ['aqa-cs', '4.4.1.3', 'Abstraction'], ['ocr-cs', '2.1.1', 'Thinking abstractly'],
        ['ocr-rs', 'H573/02', 'Business ethics; utilitarianism'], ['aqa-phil', '3.2.1', 'Utilitarianism']
      ] },

    { n: 8, slug: 'm08-medicines', guide: 'drug-discovery-scientist', title: 'Medicines by design',
      line: 'Enzymes and their inhibitors, rates and graphs, molecules with a handedness, and why the same medicine works differently in different people.',
      chapters: [
        ['mission', 'A cancer caused by a fused gene', ['bio']],
        ['enzymes', 'Stopping an enzyme', ['bio', 'chem']],
        ['receptors', 'Blocking a receptor', ['bio', 'maths']],
        ['rates', 'Rates and gradients', ['maths', 'chem']],
        ['shape', 'Shape and handedness', ['chem']],
        ['pgx', 'Your genes and your medicines', ['bio']],
        ['liver', 'Inside the liver', ['bio', 'maths']],
        ['ethics', 'Ethics lab: patents, prices and animals', ['ethics']],
        ['career', 'Career file: the drug discovery scientist', ['chem']]
      ],
      spec: [
        ['aqa-bio', '3.1.4.2', 'Enzymes and their inhibitors'], ['aqa-bio', '3.8.2.3', 'Gene expression and cancer'], ['aqa-bio', '3.8.4.2', 'Screening for drug responses; personalised medicine'], ['aqa-bio', '3.2.1.3', 'Methods of studying cells: magnification and resolution'], ['aqa-bio', '3.6.2.2', 'Synaptic transmission: predicting the effects of drugs'],
        ['ocr-bio', '2.1.4(c), (f)', 'Mechanism of enzyme action; inhibitors'], ['ocr-bio', '2.1.1(f)', 'Magnification and resolution'], ['ocr-bio', '5.1.2(b)', 'The structure and histology of the liver'],
        ['aqa-chem', '3.3.13.3', 'Enzymes, inhibitor drugs and computer-aided drug design'], ['aqa-chem', '3.3.7', 'Optical isomerism'], ['aqa-chem', '3.1.5', 'Kinetics'],
        ['ocr-chem', '6.2.2(c), (d)', 'Optical isomerism and chiral centres'], ['ocr-chem', '5.1.1', 'Rates of reaction'],
        ['maths', 'G1', 'The derivative as a gradient'], ['maths', 'B11', 'Functions in modelling'], ['maths', 'OT2.5', 'Making reasoned estimates'],
        ['ocr-cs', '2.2.2', 'Computational methods: visualisation, heuristics'],
        ['ocr-rs', 'H573/02', 'Business ethics'], ['aqa-rs', '7062 paper 1', 'Use of animals in scientific procedures']
      ] },

    { n: 9, slug: 'm09-data', guide: 'biocurator', title: 'Data, databases and genes',
      line: 'Why medicine runs on databases, how relational databases work, questions in SQL, and who should see your genetic data.',
      chapters: [
        ['mission', 'A gene that turned into a date', ['cs']],
        ['databases', 'Biology\'s databases', ['bio', 'cs']],
        ['relational', 'Tables, keys and relationships', ['cs']],
        ['sql', 'Asking questions in SQL', ['cs']],
        ['ontology', 'Describing patients as data', ['cs', 'bio']],
        ['ethics', 'Ethics lab: your genetic data', ['ethics', 'cs']],
        ['career', 'Career file: the biocurator', ['cs']]
      ],
      spec: [
        ['aqa-cs', '4.10.1–4.10.4', 'Entity relationship models, relational databases, normalisation and SQL'], ['aqa-cs', '4.2.4, 4.2.5', 'Graphs; trees'], ['aqa-cs', '4.8.1', 'Personal information'],
        ['ocr-cs', '1.3.2', 'Databases, normalisation and SQL'], ['ocr-cs', '1.4.2(b)', 'Graphs and trees'], ['ocr-cs', '1.5.1', 'Computing-related legislation: data protection'],
        ['aqa-bio', '3.8.3', 'Using genome projects'], ['ocr-bio', '6.1.3(b)', 'Bioinformatics'],
        ['maths', 'L4', 'Cleaning data: missing data, errors and outliers'],
        ['aqa-phil', '3.2.1', 'Kantian ethics; utilitarianism']
      ] },

    { n: 10, slug: 'm10-rare-disease', guide: 'consultant-geneticist', title: 'Rare disease and the whole genome',
      line: 'New mutations, finding one change among millions, matching a child to a gene, and the ethics of sequencing every newborn.',
      chapters: [
        ['mission', 'A child without a diagnosis', ['bio']],
        ['denovo', 'Where new variants come from', ['bio']],
        ['testis', 'Where sperm are made', ['bio', 'maths']],
        ['filter', 'One change among millions', ['cs', 'bio']],
        ['phenotype', 'Matching a child to a gene', ['bio', 'cs']],
        ['screen', 'Screening tests and Bayes', ['maths']],
        ['ethics', 'Ethics lab: sequencing newborns', ['ethics']],
        ['career', 'Career file: the consultant geneticist', ['bio']]
      ],
      spec: [
        ['aqa-bio', '3.4.3', 'Genetic diversity from mutation and meiosis'], ['aqa-bio', '3.2.1.3', 'Methods of studying cells: measuring with an optical microscope; artefacts'], ['aqa-bio', '3.8.3', 'Using genome projects'], ['aqa-bio', '3.8.4.2', 'Screening for heritable conditions'],
        ['ocr-bio', '2.1.6(f), (g)', 'Meiosis'], ['ocr-bio', '2.1.6(h), (j)', 'Specialised cells, including sperm cells; stem cells'], ['ocr-bio', '6.1.1(a)', 'Gene mutations'], ['ocr-bio', '6.1.3(b)', 'Genome-wide comparisons'],
        ['aqa-cs', '4.1.1.5', 'Boolean operations'], ['ocr-cs', '1.4.3', 'Boolean algebra'], ['ocr-cs', '2.1.4', 'Thinking logically'],
        ['maths', 'M2', 'Conditional probability'], ['maths', 'M3', 'Modelling with probability'], ['maths', 'OT2.5', 'Making reasoned estimates'],
        ['aqa-rs', '7062 paper 1', 'Issues of human life and death'], ['aqa-phil', '3.2.1', 'Kantian ethics; utilitarianism']
      ] },

    { n: 11, slug: 'm11-editing', guide: 'phd-student', title: 'Editing the genome',
      line: 'A bacterial immune system turned into a tool, designing a guide RNA, the odds of cutting the wrong place, and designer babies.',
      chapters: [
        ['mission', 'A research question', ['bio']],
        ['crispr', 'How CRISPR works', ['bio', 'chem']],
        ['design', 'Designing a guide', ['cs', 'bio']],
        ['odds', 'The odds of cutting the wrong place', ['maths']],
        ['therapy', 'From the lab to a patient', ['bio']],
        ['count', 'Counting cells', ['bio', 'maths']],
        ['ethics', 'Ethics lab: editing embryos', ['ethics']],
        ['career', 'Career file: the PhD student', ['bio']]
      ],
      spec: [
        ['aqa-bio', '3.8.4.1', 'Recombinant DNA technology and gene therapy'], ['aqa-bio', '3.8.2.1', 'Stem cells'],
        ['ocr-bio', '6.1.3(f), (g), (h)', 'Genetic engineering, its ethics, and somatic and germ line gene therapy'], ['ocr-bio', '2.1.6(j), (m)', 'Stem cells and their uses'],
        ['aqa-chem', '3.3.13.4', 'Hydrogen bonding between bases'],
        ['aqa-cs', '4.4.2.3', 'Regular expressions'], ['aqa-cs', '4.1.1.7', 'String handling'], ['ocr-cs', '2.3.1', 'Searching algorithms'],
        ['maths', 'B1', 'Laws of indices'], ['maths', 'M1', 'Independent events'],
        ['aqa-rs', '7062 paper 1', 'Embryo research, cloning and "designer" babies; natural moral law, situation ethics, virtue ethics'], ['ocr-rs', 'H573/02', 'Natural law; situation ethics'], ['aqa-phil', '3.2.1', 'Kantian ethics; utilitarianism']
      ] },

    { n: 12, slug: 'm12-outbreak', guide: 'science-communicator', title: 'Outbreak!',
      line: 'Viruses and immunity, modelling an epidemic, tracking a virus with its genomes, superbugs, and telling the public the truth.',
      chapters: [
        ['mission', 'A new virus', ['bio']],
        ['immunity', 'Viruses and the immune response', ['bio']],
        ['spleen', 'Inside the spleen', ['bio', 'maths']],
        ['model', 'Modelling an epidemic', ['maths', 'cs']],
        ['trees', 'Genomes track the spread', ['bio', 'cs']],
        ['resistance', 'Superbugs', ['bio']],
        ['ethics', 'Ethics lab: telling the truth in a crisis', ['ethics']],
        ['career', 'Career file: the science communicator', ['bio']]
      ],
      spec: [
        ['aqa-bio', '3.2.4', 'Cell recognition, the immune system and vaccination'], ['aqa-bio', '3.2.1.3', 'Methods of studying cells: measuring with an optical microscope'], ['aqa-bio', '3.4.4', 'Natural selection and antibiotic resistance'], ['aqa-bio', '3.7.3', 'Evolution and directional selection'],
        ['ocr-bio', '4.1.1', 'Communicable diseases, vaccination and antibiotics'], ['ocr-bio', '4.2.2(h), (i)', 'Natural selection; evolution of resistance'],
        ['maths', 'F7', 'Exponential growth'], ['maths', 'OT2.5', 'Making reasoned estimates'], ['maths', 'G6', 'Differential equations in context'], ['maths', 'I2', 'Iterative methods'],
        ['aqa-cs', '4.4.1.3', 'Abstraction'], ['aqa-cs', '4.2.5', 'Trees'], ['ocr-cs', '2.1.1', 'Thinking abstractly'], ['ocr-cs', '1.5.2', 'Censorship and the internet'],
        ['aqa-phil', '3.2.1', 'Utilitarianism: liberty, rights and the tyranny of the majority']
      ] }
  ];

  const careerById = Object.fromEntries(careers.map((c) => [c.id, c]));
  const moduleBySlug = Object.fromEntries(modules.map((m) => [m.slug, m]));

  window.LP = window.LP || {};
  Object.assign(window.LP, { subjects, specs, careers, modules, careerById, moduleBySlug,
    avatar(id, size) { return (window.LP.root || '') + 'assets/img/avatars/' + id + '-' + (size || 480) + '.webp'; } });
})();
