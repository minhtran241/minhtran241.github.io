import type { ReactNode } from 'react';
import { A } from './link';

/** The anchor is the lowercase title, so the menu only needs the titles. */
export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const id = title.toLowerCase();
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="gutter -scroll-mt-16 grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-6 pt-16 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] md:pt-24"
    >
      <h2
        id={`${id}-title`}
        className="narrow self-start text-[1.875rem] leading-tight font-bold md:sticky md:top-20"
      >
        <span className="-mb-[0.15em] block overflow-y-clip pb-[0.15em]">
          <span className="emerge block">{title}</span>
        </span>
      </h2>
      <div>{children}</div>
    </section>
  );
}

export function Entry({
  title,
  href,
  org,
  orgHref,
  date,
  children,
}: {
  title: string;
  href?: string;
  org?: string;
  orgHref?: string;
  date: string;
  children?: ReactNode;
}) {
  return (
    <li className="row reveal grid grid-cols-[minmax(0,1fr)] gap-x-10 border-t border-rule py-5 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div>
        <h3 className="text-lg leading-snug font-semibold">
          {href ? <A href={href}>{title}</A> : title}
        </h3>
        {org && (
          <p className="text-soft">
            {orgHref ? <A href={orgHref}>{org}</A> : org}
          </p>
        )}
      </div>
      <p className="order-first text-soft tabular-nums sm:order-none sm:text-right">
        {date}
      </p>
      {children && <div className="col-span-full mt-1.5">{children}</div>}
    </li>
  );
}
