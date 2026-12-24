import type { StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import { A } from '@/components/link';
import allocation from './images/allocation.svg';
import compression from './images/compression.svg';
import coral from './images/coral.svg';
import isats from './images/isats.webp';
import mindmeter from './images/mindmeter.webp';
import pama from './images/pama.webp';
import prototype from './images/prototype.svg';
import thienKhoi from './images/thien-khoi.webp';

export const site = {
  url: 'https://minhtran241.github.io',
  name: 'Minh Tran',
  title: 'Minh Tran, AI engineer and machine learning researcher',
  description:
    'Minh Tran (Trần Quang Minh), AI engineer at VinSmart Future in Hanoi. Open to research across machine learning, from LLM agents to computer vision.',
  location: 'Hanoi, Vietnam',
  cv: '/minh-tran-cv.pdf',
};

/** The headline, as drawn on the image shown when the site is shared. */
export const claim =
  'I study whether machine learning holds up outside the benchmark.';
export const ogSize = { width: 1200, height: 630 };

/** Set CONTACT_EMAIL to show an address. Without it, email links are left out. */
export const contactEmail = process.env.CONTACT_EMAIL;

const linkedin = 'https://www.linkedin.com/in/tranmiq';

export const contactHref = contactEmail ? `mailto:${contactEmail}` : linkedin;

export const profiles = [
  {
    label: 'Google Scholar',
    href: 'https://scholar.google.com/citations?user=EiLVS6UAAAAJ',
  },
  { label: 'GitHub', href: 'https://github.com/minhtran241' },
  { label: 'LinkedIn', href: linkedin },
  { label: 'ORCID', href: 'https://orcid.org/0009-0008-9607-0834' },
];

/** Places a result can fail to leave, shown one after another in the headline.
 * Keep each about as short as “the benchmark.” and four at most, so it ends in time. */
export const outside = ['the demo.', 'the lab.', 'the leaderboard.'];

/** Public pages of coauthors and mentors, linked wherever their name appears. */
export const people: Record<string, string> = {
  'Dat Nguyen': 'https://www.linkedin.com/in/imtiendat0311/',
  'Quoc Ho': 'https://www.linkedin.com/in/quocleoho/',
  'Rahat Ibn Rafiq': 'https://www.gvsu.edu/computing/rafiq-rahat-ibn-158',
  'Xiang Cao': 'https://www.gvsu.edu/computing/cao-xiang-72',
  'Denton Bobeldyk': 'https://www.gvsu.edu/computing/bobeldyk-denton-149',
  'Jonathan P. Leidig': 'https://www.gvsu.edu/computing/leidig-jonathan-153',
  'Zach DeBruine': 'https://www.gvsu.edu/computing/debruine-zachary-35',
  'Jonathan Engelsma': 'https://www.gvsu.edu/computing/engelsma-jonathan-190',
};

/** One result per check that ran. The last one settled the command. */
export type Check = { command: string; results: string[]; allowed: boolean };

export type Publication = {
  id: string;
  title: string;
  authors: string[];
  /** The result in one or two sentences, with its main number in bold. */
  finding?: ReactNode;
  /** A small 16:10 picture of the idea or the result. */
  image?: StaticImageData;
  venue: string;
  venueHref?: string;
  date: string;
  /** Most important first: the title opens the first one. */
  links: { label: string; href: string }[];
  bibtex: string;
};

/** Newest first. */
export const publications: Publication[] = [
  {
    id: 'coral',
    image: coral,
    title:
      'Robust In-Situ Coral Image Classification with a DINOv3 Hybrid Vision Architecture',
    authors: [
      'Dat Nguyen',
      'Minh Tran',
      'Denton Bobeldyk',
      'Jonathan P. Leidig',
    ],
    finding: (
      <>
        Training only a 23M-parameter head on two frozen encoders reaches{' '}
        <strong>91.0% accuracy</strong> on 27 species, up from 82.1% for our
        earlier model. Training and test images come from different videos.
      </>
    ),
    venue: 'IEEE OCEANS 2026',
    venueHref: 'https://monterey26.oceansconference.org/',
    date: 'Sep 2026',
    links: [
      { label: 'Code', href: 'https://github.com/imtiendat0311/coral-dinov3' },
      {
        label: 'Model',
        href: 'https://huggingface.co/imtiendat0311/coral-dinov3-vit-convnext',
      },
    ],
    bibtex: `@inproceedings{nguyen2026coral,
  title     = {Robust In-Situ Coral Image Classification with a {DINOv3} Hybrid Vision Architecture},
  author    = {Nguyen, Dat and Tran, Minh and Bobeldyk, Denton and Leidig, Jonathan P.},
  booktitle = {Proc. IEEE OCEANS 2026},
  address   = {Monterey, CA, USA},
  year      = {2026}
}`,
  },
  {
    id: 'compression',
    image: compression,
    title:
      'Efficient Layout-Aware Document Understanding for Educational Transcripts via Systematic Model Compression',
    authors: ['Minh Tran', 'Quoc Ho', 'Rahat Ibn Rafiq'],
    finding: (
      <>
        Pretrained initialization, not distillation, is what makes the smaller
        model work: without it, <strong>F1 drops from 0.95 to 0.33</strong> even
        with a teacher. INT8 then cuts memory by 43.6% and keeps 99.9% of F1.
      </>
    ),
    venue: 'ACM MLCI 2026',
    venueHref: 'https://www.icmlci.com/index.html',
    date: 'Apr 2026',
    links: [
      { label: 'Paper', href: 'https://doi.org/10.1145/3815970.3815979' },
    ],
    bibtex: `@inproceedings{tran2026compression,
  title     = {Efficient Layout-Aware Document Understanding for Educational Transcripts via Systematic Model Compression},
  author    = {Tran, Minh and Ho, Quoc and Ibn Rafiq, Rahat},
  booktitle = {Proc. 2026 International Conference on Machine Learning and Computational Intelligence (MLCI)},
  publisher = {ACM},
  pages     = {79--84},
  year      = {2026},
  doi       = {10.1145/3815970.3815979}
}`,
  },
  {
    id: 'allocation',
    image: allocation,
    title: 'Data Allocation for Performance Improvement in Edge Computing',
    authors: ['Minh Tran', 'Xiang Cao'],
    finding: (
      <>
        Placing each data item on the server that minimizes its users’ total
        latency <strong>cuts that latency by 13–&#8288;20%</strong> on a
        Raspberry Pi testbed and by about 20% in larger simulations.
      </>
    ),
    venue: 'IEEE SoutheastCon 2026',
    venueHref: 'https://ieeexplore.ieee.org/xpl/conhome/11475917/proceeding',
    date: 'Mar 2026',
    links: [
      {
        label: 'Paper',
        href: 'https://doi.org/10.1109/SoutheastCon63549.2026.11476452',
      },
      {
        label: 'Code',
        href: 'https://github.com/minhtran241/edge-data-placement',
      },
    ],
    bibtex: `@inproceedings{tran2026allocation,
  title     = {Data Allocation for Performance Improvement in Edge Computing},
  author    = {Tran, Minh and Cao, Xiang},
  booktitle = {Proc. IEEE SoutheastCon 2026},
  address   = {Huntsville, AL, USA},
  pages     = {1--6},
  year      = {2026},
  doi       = {10.1109/SoutheastCon63549.2026.11476452}
}`,
  },
  {
    id: 'prototype',
    image: prototype,
    title: 'A Distributed Edge Computing Prototype Using Raspberry PIs',
    authors: ['Minh Tran', 'Xiang Cao'],
    finding: (
      <>
        Splitting OCR, sequence alignment and sentiment analysis across three
        edge servers <strong>cuts finishing time to 33–&#8288;35%</strong> of
        what one server needs.
      </>
    ),
    venue: 'IEEE AIIoT 2025',
    venueHref: 'https://worldaiiotcongress.org/2025/',
    date: 'May 2025',
    links: [
      {
        label: 'Paper',
        href: 'https://doi.org/10.1109/AIIoT65859.2025.11105362',
      },
      {
        label: 'PDF',
        href: 'https://www.researchgate.net/publication/394657478_A_Distributed_Edge_Computing_Prototype_Using_Raspberry_PIs',
      },
      {
        label: 'Code',
        href: 'https://github.com/minhtran241/edge-computing-models',
      },
    ],
    bibtex: `@inproceedings{tran2025prototype,
  title     = {A Distributed Edge Computing Prototype Using Raspberry {PIs}},
  author    = {Tran, Minh and Cao, Xiang},
  booktitle = {Proc. 2025 IEEE World AI IoT Congress (AIIoT)},
  address   = {Seattle, WA, USA},
  pages     = {662--668},
  year      = {2025},
  doi       = {10.1109/AIIoT65859.2025.11105362}
}`,
  },
];

export const vinSmart = 'https://www.linkedin.com/company/vinsmart-future/';

/** Public product page of the coding agent. */
export const vitaCode = 'https://suite.vita.day/code';

export const experience: {
  title: string;
  org: string;
  href: string;
  dates: string;
  /** `flow` lists the stages when the work is a pipeline. */
  work: {
    name: string;
    flow?: string[];
    checks?: { stages: string[]; examples: Check[] };
    text: ReactNode;
  }[];
}[] = [
  {
    title: 'AI Engineer',
    org: 'VinSmart Future, Vingroup',
    href: vinSmart,
    dates: 'Jan 2026 – now',
    work: [
      {
        name: 'Command safety',
        checks: {
          stages: ['Syntax tree', 'Harm check', 'Intent check'],
          examples: [
            {
              command: 'git push --force',
              results: [
                'Changes a remote branch',
                'Can erase other people’s commits',
                'The task was to fix a test, not to rewrite history',
              ],
              allowed: false,
            },
            {
              command: 'git log | head -20',
              results: ['Both commands only read'],
              allowed: true,
            },
            {
              command: 'rm -rf ~/Documents',
              results: ['Deletes files outside the project'],
              allowed: false,
            },
            {
              command: 'mkdir -p src/utils',
              results: [
                'Writes to disk',
                'Adds an empty folder inside the project',
              ],
              allowed: true,
            },
          ],
        },
        text: (
          <>
            Lead this work on <A href={vitaCode}>Vita Code</A>, Vingroup’s
            coding agent for the terminal and VS Code, and supervise one intern.
            It decides which Bash and PowerShell commands the agent may run
            without asking. The syntax tree settles clear cases with no model
            call, each later step sees only what the one before couldn’t clear,
            and a refusal names the rule broken. It fails closed.
          </>
        ),
      },
      {
        name: 'RAG ingestion',
        flow: [
          'Page',
          'Pick a parser',
          'Parallel review',
          'Fix',
          'Recheck',
          'Markdown',
        ],
        text: 'Designed an agentic pipeline that turns PDF, Office, HTML and scanned files into Markdown for retrieval. A vision model picks the parser for each PDF page, and separate reviewers check tables, missing text, noise and layout against the page image. Past objections are passed on as claims to verify, not facts, so a false alarm can be dropped.',
      },
      {
        name: 'Agent evaluation',
        text: 'Compared five agent harnesses on SWE-bench Verified with the model held fixed, using exact McNemar tests on the same tasks. Reran infrastructure failures without looking at the score, kept model failures, and read traces to separate wrong fixes from runs that stopped early. Also ran Terminal-Bench and DeepSWE.',
      },
      {
        name: 'Subagents',
        text: 'Developed parallel and background agents that can message each other. A child never gets more permission than its parent, and its report comes back as data, not instructions. Every write rechecks the file under a lock, so two agents can’t silently overwrite each other.',
      },
      {
        name: 'Loop guard',
        flow: [
          'Repeated failure',
          'Judge model',
          'One redirect',
          'Hand over to the user',
        ],
        text: (
          <>
            Adapted from{' '}
            <A href="https://arxiv.org/abs/2610.22732">TokenEconomizer</A>.
            Failures are grouped by error signature, so changing the input can’t
            hide a loop. That check is free, and the judge model reads the
            recent actions only when failures repeat.
          </>
        ),
      },
      {
        name: 'Tools and memory',
        text: 'Built an MCP server that runs agent-written code in short-lived KVM microVMs, behind a kernel boundary. Designed a long-term memory on Qdrant that only adds and links facts, so a contradiction shows up instead of being overwritten.',
      },
    ],
  },
  {
    title: 'AI Engineer, part-time',
    org: 'Blue Nucleus, GVSU Applied Computing Institute',
    href: 'https://www.gvsu.edu/bluenucleus/',
    dates: 'Mar – Dec 2024',
    work: [
      {
        name: 'LLM summarization service',
        text: (
          <>
            Designed and built a containerized Flask microservice for{' '}
            <A href="https://elireview.com/">Eli Review</A>. It consumes jobs
            from AWS SQS, reads the matching peer reviews from MySQL, and uses a
            Cohere LLM to return either a prose summary or a list of recurring
            themes.
          </>
        ),
      },
      {
        name: 'iOS release automation',
        text: (
          <>
            Replaced manual releases of the{' '}
            <A href="https://www.gvsu.edu/computing/module/45f41634-45a8-4d05-b985-1fb22ad31ba7/post/695059b0-2689-4ae6-88bb-cd1e476069dd">
              GVSU Laker Mobile
            </A>{' '}
            app with a Fastlane pipeline covering code signing, certificates,
            secrets and TestFlight, and documented it for later student teams.
          </>
        ),
      },
    ],
  },
  {
    title: 'IT Services Technician, part-time',
    org: 'GVSU Information Technology',
    href: 'https://www.gvsu.edu/it/',
    dates: 'Jan 2022 – Apr 2024',
    work: [
      {
        name: 'Campus support',
        text: 'Diagnosed hardware, software and network faults for faculty, staff and students on Windows, macOS and Linux, and wrote procedures for the internal knowledge base.',
      },
    ],
  },
];

/** Newest first. */
export const education = [
  {
    school: 'Grand Valley State University',
    href: 'https://www.gvsu.edu',
    degree: 'B.S. Computer Science, minor in Mathematics',
    dates: 'Aug 2021 – Dec 2025',
    place: 'Allendale, MI, USA',
    result: 'Summa cum laude, GPA 3.959 / 4.00',
  },
];

export const honors = [
  {
    title: 'Undergraduate Research Scholar',
    detail: 'Grand Valley State University, noted on the official transcript',
    date: '2025',
  },
  {
    title: 'Dean’s List',
    detail: 'Every semester at Grand Valley State University',
    date: '2021 – 2025',
  },
  {
    title: 'International Merit Award and GVSU International Scholarship',
    detail: 'Merit scholarships, Grand Valley State University',
    date: '2021 – 2025',
  },
  {
    title: 'Second and Third Prize, District Physics Competition',
    detail: 'Trần Phú – Hoàn Kiếm High School, Hanoi',
    date: '2018 – 2021',
  },
];

export const projects: {
  title: string;
  image?: StaticImageData;
  href: string;
  detail: ReactNode;
  date: string;
}[] = [
  {
    title: 'MindMeter AI',
    image: mindmeter,
    href: 'https://mindmeter.ai',
    detail:
      'Spoken exams run by an LLM agent. It asks questions from the instructor’s rubric, transcribes the spoken answers and scores them against that rubric. I built the FastAPI backend and the agent.',
    date: '2025',
  },
  {
    title: 'ISATS carbon credit verification',
    image: isats,
    href: 'https://tinchicarbon.com/',
    detail:
      'Technical lead for a platform that calculates and verifies greenhouse gas emissions using IPCC AR6 methods.',
    date: '2025',
  },
  {
    title: 'Thien Khoi real estate data',
    image: thienKhoi,
    href: 'https://thienkhoi.com/',
    detail:
      'Database tuning and reporting for more than 10,000 agents across Vietnam, plus a listings API for partners.',
    date: '2023',
  },
  {
    title: 'Pama Media website',
    image: pama,
    href: 'https://pama.com.vn',
    detail: 'Multilingual marketing site on Next.js, Strapi and GraphQL.',
    date: '2023',
  },
];
