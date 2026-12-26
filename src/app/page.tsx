import Image from 'next/image';
import { Checks } from '@/components/checks';
import { Flow } from '@/components/flow';
import { Fold } from '@/components/fold';
import { Icon } from '@/components/icon';
import { Lattice } from '@/components/lattice';
import { A } from '@/components/link';
import { Menu } from '@/components/menu';
import { News } from '@/components/news';
import { Publication } from '@/components/publication';
import { Rolling } from '@/components/rolling';
import { Entry, Section } from '@/components/section';
import { Work } from '@/components/work';
import portrait from '@/content/portrait.jpg';
import portraitSmall from '@/content/portrait-small.webp';
import {
  contactEmail,
  contactHref,
  education,
  experience,
  honors,
  outside,
  profiles,
  projects,
  publications,
  site,
  vinSmart,
} from '@/content/site';

const sections = [
  'News',
  'Research',
  'Experience',
  'Education',
  'Honors',
  'Projects',
];

const links = contactEmail
  ? [{ label: 'Email', href: contactHref }, ...profiles]
  : profiles;

/** Shown at both ends of the page. */
const contacts = links.map((link) => (
  <li key={link.label} className="py-2 font-medium">
    <A href={link.href} className="group whitespace-nowrap">
      <Icon name={link.label} />
      <span className="link [--rest:0%]">{link.label}</span>
    </A>
  </li>
));

const person = {
  '@type': 'Person',
  name: site.name,
  alternateName: 'Trần Quang Minh',
  url: site.url,
  // Search engines get the large one. The page shows a copy cut to its size.
  image: new URL(portrait.src, site.url).href,
  description: site.description,
  jobTitle: 'AI Engineer',
  worksFor: { '@type': 'Organization', name: 'VinSmart Future' },
  alumniOf: education.map((e) => ({
    '@type': 'CollegeOrUniversity',
    name: e.school,
    url: e.href,
  })),
  knowsAbout: [
    'LLM agents',
    'Model compression',
    'Computer vision',
    'Retrieval-augmented generation',
    'Edge computing',
  ],
  sameAs: profiles.map((p) => p.href),
};

const profile = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: person,
  hasPart: publications.map((paper) => ({
    '@type': 'ScholarlyArticle',
    headline: paper.title,
    author: paper.authors.map((name) => ({ '@type': 'Person', name })),
    datePublished: paper.date.slice(-4),
    isPartOf: { '@type': 'PublicationIssue', name: paper.venue },
    url: paper.paper ?? paper.code,
  })),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static, first-party JSON
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profile).replace(/</g, '\\u003c'),
        }}
      />
      <a
        href="#content"
        className="sr-only z-10 bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>

      <header className="field flex flex-col pt-5 md:min-h-[min(43rem,calc(94svh-3.25rem))] print:min-h-0">
        <div className="gutter">
          <p className="flex items-center gap-3.5 text-xl font-bold">
            <Image
              src={portraitSmall}
              alt={`Portrait of ${site.name}`}
              preload
              sizes="6rem"
              className="size-20 rounded-full md:size-24"
            />
            {site.name}
          </p>
        </div>
        <div className="gutter relative select-none *:select-text flex grow flex-col justify-center overflow-clip pt-12 pb-10 md:py-16">
          <Lattice />
          <h1 className="rise narrow relative max-w-[30ch] text-[clamp(2.375rem,5.2vw,4.5rem)] leading-[1.03] font-bold tracking-[-0.015em] [animation-delay:90ms]">
            I study whether machine learning holds up outside{' '}
            <Rolling words={outside} last="the benchmark." />
          </h1>
          <p className="rise relative mt-6 max-w-[60ch] text-lg leading-normal [animation-delay:180ms]">
            At <A href={vinSmart}>VinSmart Future</A> in Hanoi I work on coding
            agents: what they may run, how they share work, when they are stuck,
            and how to measure them fairly. My papers so far range from model
            compression to computer vision and edge computing, and I am open to
            other problems in machine learning.
          </p>
          <ul className="rise relative mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-medium [animation-delay:270ms]">
            <li>
              <A
                href={site.cv}
                className="press group inline-flex items-center gap-2.5 bg-on-accent [print-color-adjust:exact] px-6 py-3 font-semibold text-white"
              >
                CV (PDF)
                <Icon name="arrow" className="nudge text-accent text-[0.8em]" />
              </A>
            </li>
            {contacts}
          </ul>
        </div>
      </header>
      <Menu titles={sections} />

      <main id="content" tabIndex={-1} className="outline-none">
        <Section title="News">
          <News />
        </Section>

        <Section title="Research">
          <Fold
            limit={8}
            noun="papers"
            items={publications.map((paper) => (
              <Publication key={paper.id} paper={paper} />
            ))}
          />
        </Section>

        <Section title="Experience">
          <Fold
            limit={5}
            noun="roles"
            items={experience.map((role) => (
              <Entry
                key={`${role.org} ${role.dates}`}
                title={role.title}
                org={role.org}
                orgHref={role.href}
                date={role.dates}
              >
                <Fold
                  limit={6}
                  noun="work"
                  className="grid grid-cols-[minmax(0,1fr)] gap-5 pt-3 pb-1"
                  items={role.work.map((item) => (
                    <li
                      key={item.name}
                      className="reveal grid grid-cols-[minmax(0,1fr)] gap-x-4 lg:grid-cols-[11rem_minmax(0,1fr)]"
                    >
                      <p className="font-semibold">{item.name}</p>
                      <div className="max-w-[66ch]">
                        {item.flow && <Flow steps={item.flow} />}
                        {item.checks && <Checks {...item.checks} />}
                        <p>{item.text}</p>
                      </div>
                    </li>
                  ))}
                />
              </Entry>
            ))}
          />
        </Section>

        <Section title="Education">
          <Fold
            limit={5}
            noun="degrees"
            items={education.map((e) => (
              <Entry
                key={`${e.school} ${e.dates}`}
                title={e.degree}
                org={`${e.school}, ${e.place}`}
                orgHref={e.href}
                date={e.dates}
              >
                {e.result}
              </Entry>
            ))}
          />
        </Section>

        <Section title="Honors">
          <Fold
            limit={6}
            noun="honors"
            items={honors.map((h) => (
              <Entry
                key={`${h.title} ${h.date}`}
                title={h.title}
                org={h.detail}
                date={h.date}
              />
            ))}
          />
        </Section>

        <Section title="Projects">
          <Fold
            limit={5}
            noun="projects"
            items={projects.map((p) => (
              <Work key={p.href} {...p}>
                <p className="mt-1 max-w-[66ch]">{p.detail}</p>
              </Work>
            ))}
          />
        </Section>
      </main>

      <footer className="field gutter relative select-none *:select-text mt-24 overflow-clip py-14 md:mt-32 md:py-20">
        <Lattice />
        <p className="narrow relative max-w-[24ch] text-[clamp(1.875rem,3.6vw,3rem)] leading-[1.12] font-bold">
          Working on something that has to hold up?{' '}
          <A href={contactHref} className="link whitespace-nowrap">
            Write to me.
          </A>
        </p>
        <ul className="relative mt-6 flex flex-wrap gap-x-6">{contacts}</ul>
        <p className="relative mt-6">
          {site.name} (Trần Quang Minh), {site.location}
          {contactEmail && <span className="block">{contactEmail}</span>}
        </p>
      </footer>
    </>
  );
}
