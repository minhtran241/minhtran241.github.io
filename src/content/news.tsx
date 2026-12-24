import type { ReactNode } from 'react';

import { A } from '@/components/link';
import { people, vinSmart, vitaCode } from './site';

/** Newest first. The page shows the first few and folds the rest away. */
export const news: { id: string; date: string; text: ReactNode }[] = [
  {
    id: 'vita-code-2',
    date: 'Nov 2026',
    text: (
      <>
        A major update to <A href={vitaCode}>Vita Code</A> went live. The agent
        can now run shell commands on its own within safety limits and delegate
        to subagents, the two parts I work on most.
      </>
    ),
  },
  {
    id: 'vita-code',
    date: 'Oct 2026',
    text: (
      <>
        <A href={vitaCode}>Vita Code</A>, the coding agent I work on at VinSmart
        Future, reached its first engineers at Vingroup.
      </>
    ),
  },
  {
    id: 'oceans',
    date: 'Sep 2026',
    text: (
      <>
        Our paper on <A href="#coral">coral classification with DINOv3</A>{' '}
        appeared at IEEE OCEANS 2026 in Monterey.
      </>
    ),
  },
  {
    id: 'mlci',
    date: 'Mar 2026',
    text: (
      <>
        Our paper on{' '}
        <A href="#compression">compressing document understanding models</A> was
        accepted to MLCI&nbsp;2026.
      </>
    ),
  },
  {
    id: 'southeastcon',
    date: 'Jan 2026',
    text: (
      <>
        Our paper on <A href="#allocation">data allocation in edge computing</A>{' '}
        was accepted to IEEE SoutheastCon&nbsp;2026.
      </>
    ),
  },
  {
    id: 'vinsmart',
    date: 'Jan 2026',
    text: (
      <>
        Started as an AI Engineer at <A href={vinSmart}>VinSmart Future</A> in
        Hanoi.
      </>
    ),
  },
  {
    id: 'graduation',
    date: 'Dec 2025',
    text: (
      <>
        Graduated summa cum laude from{' '}
        <A href="https://www.gvsu.edu">Grand Valley State University</A>, in
        Computer Science with a minor in Mathematics.
      </>
    ),
  },
  {
    id: 'innovation-day',
    date: 'Dec 2025',
    text: (
      <>
        Presented <A href="https://mindmeter.ai">MindMeter AI</A> at GVSU
        Innovation Day: AI in the Life Sciences, mentored by{' '}
        <A href={people['Zach DeBruine']}>Dr. Zach DeBruine</A>.
      </>
    ),
  },
  {
    id: 'scholar',
    date: 'Dec 2025',
    text: (
      <>
        Named an Undergraduate Research Scholar by the{' '}
        <A href="https://www.gvsu.edu/ours/">
          GVSU Office of Undergraduate Research
        </A>
        .
      </>
    ),
  },
  {
    id: 'vingroup',
    date: 'Jul 2025',
    text: (
      <>
        Offered a place in the{' '}
        <A href="https://www.facebook.com/VGR.AIProgram">
          Vingroup AI Engineer Training Program
        </A>
        , Cohort 5, after five selection rounds with about 1,000 applicants.
      </>
    ),
  },
  {
    id: 'scholars-day',
    date: 'Apr 2025',
    text: (
      <>
        Presented our coral image classification work at{' '}
        <A href="https://www.gvsu.edu/ssd">GVSU Student Scholars Day</A> with{' '}
        <A href={people['Dat Nguyen']}>Dat Nguyen</A>, mentored by{' '}
        <A href={people['Denton Bobeldyk']}>Dr. Denton Bobeldyk</A> and{' '}
        <A href={people['Jonathan P. Leidig']}>Dr. Jonathan P. Leidig</A>.
      </>
    ),
  },
  {
    id: 'aiiot',
    date: 'Apr 2025',
    text: (
      <>
        Our paper on a{' '}
        <A href="#prototype">Raspberry Pi edge computing prototype</A> was
        accepted to IEEE AIIoT 2025.
      </>
    ),
  },
  {
    id: 'reach-higher',
    date: 'Apr 2024',
    text: (
      <>
        Represented <A href="https://www.gvsu.edu/bluenucleus/">Blue Nucleus</A>
        , under <A href={people['Jonathan Engelsma']}>Dr. Jonathan Engelsma</A>,
        at the{' '}
        <A href="https://www.gvsu.edu/reachhigher/">
          GVSU Reach Higher Showcase
        </A>
        .
      </>
    ),
  },
];
