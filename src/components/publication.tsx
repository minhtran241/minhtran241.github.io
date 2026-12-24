import { Fragment } from 'react';
import { type Publication as Data, people, site } from '@/content/site';
import { CopyButton } from './copy-button';
import { Icon } from './icon';
import { A } from './link';
import { Work } from './work';

const limit = 10;

/** Long author lists keep the first `limit` names and always keep mine. */
function Authors({ names }: { names: string[] }) {
  const shown = names.filter((name, i) => i < limit || name === site.name);
  const hidden = names.length - shown.length;
  return (
    <>
      {shown.map((name, i) => (
        <Fragment key={name}>
          {i > 0 && ', '}
          {name === site.name ? (
            <strong className="font-semibold text-ink">{name}</strong>
          ) : people[name] ? (
            <A href={people[name]}>{name}</A>
          ) : (
            name
          )}
        </Fragment>
      ))}
      {hidden > 0 && ` and ${hidden} more`}
    </>
  );
}

export function Publication({ paper }: { paper: Data }) {
  return (
    <Work
      id={paper.id}
      title={paper.title}
      href={paper.paper ?? paper.code}
      date={paper.date}
      image={paper.image}
    >
      <p className="mt-1 text-soft">
        <Authors names={paper.authors} />
      </p>
      {paper.finding && (
        <p className="mt-1.5 max-w-[66ch] [&_strong]:font-semibold">
          {paper.finding}
        </p>
      )}
      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-2 sm:gap-x-5 text-soft">
        <p className="w-full sm:w-auto">
          {paper.venueHref ? (
            <A href={paper.venueHref}>{paper.venue}</A>
          ) : (
            paper.venue
          )}
        </p>
        {(
          [
            ['Paper', paper.paper],
            ['Code', paper.code],
          ] as const
        ).map(
          ([label, href]) =>
            href && (
              <p key={label} className="font-medium text-ink">
                <A
                  href={href}
                  aria-label={`${label}: ${paper.title}`}
                  className="group whitespace-nowrap"
                >
                  <Icon name={label} />
                  <span className="link [--rest:0%]">{label}</span>
                </A>
              </p>
            ),
        )}
        <details className="min-w-0 text-ink open:w-full">
          <summary
            className="group w-fit cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden"
            aria-label={`Cite: ${paper.title}`}
          >
            <Icon name="Cite" />
            <span className="link [--rest:0%]">Cite</span>
          </summary>
          <pre className="mt-2 overflow-x-auto border border-rule p-4 text-sm leading-relaxed">
            {paper.bibtex}
          </pre>
          <CopyButton text={paper.bibtex} />
        </details>
      </div>
    </Work>
  );
}
