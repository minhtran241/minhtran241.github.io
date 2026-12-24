import { Fragment } from 'react';
import { type Publication as Data, people, site } from '@/content/site';
import { CopyButton } from './copy-button';
import { A } from './link';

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

/** The scroll margin leaves room for the 4rem slide of the section around it. */
export function Publication({ paper }: { paper: Data }) {
  return (
    <li
      id={paper.id}
      className="landed row grid scroll-mt-24 grid-cols-[minmax(0,1fr)] gap-x-4 border-t border-rule py-5 sm:grid-cols-[6rem_minmax(0,1fr)]"
    >
      <p className="text-soft tabular-nums">{paper.date}</p>
      <div>
        <h3 className="text-lg leading-snug font-semibold">
          {paper.links[0] ? (
            <A href={paper.links[0].href}>{paper.title}</A>
          ) : (
            paper.title
          )}
        </h3>
        <p className="mt-1 text-soft">
          <Authors names={paper.authors} />
        </p>
        {paper.finding && (
          <p className="mt-1.5 max-w-[66ch] [&_strong]:font-semibold">
            {paper.finding}
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-2 sm:gap-x-5 text-soft">
          <p>
            {paper.venueHref ? (
              <A href={paper.venueHref}>{paper.venue}</A>
            ) : (
              paper.venue
            )}
          </p>
          {paper.links.map((link) => (
            <p key={link.href} className="font-medium text-ink">
              <A href={link.href} aria-label={`${link.label}: ${paper.title}`}>
                {link.label}
              </A>
            </p>
          ))}
          <details className="min-w-0 text-ink open:w-full">
            <summary
              className="w-fit cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden"
              aria-label={`Cite: ${paper.title}`}
            >
              <span className="link">Cite</span>
            </summary>
            <pre className="mt-2 overflow-x-auto border border-rule p-4 text-sm leading-relaxed">
              {paper.bibtex}
            </pre>
            <CopyButton text={paper.bibtex} />
          </details>
        </div>
      </div>
    </li>
  );
}
