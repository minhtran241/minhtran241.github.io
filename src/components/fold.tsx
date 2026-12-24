import type { ReactNode } from 'react';
import { Icon } from './icon';

/** A list that folds past `limit`, but never hides a single leftover item. */
export function Fold({
  items,
  limit,
  noun,
  className,
}: {
  items: ReactNode[];
  limit: number;
  noun: string;
  className?: string;
}) {
  const cut = items.length > limit + 1 ? limit : items.length;
  const rest = items.slice(cut);
  return (
    <>
      <ul className={className}>{items.slice(0, cut)}</ul>
      {rest.length > 0 && (
        <details className="border-t border-rule pt-4">
          <summary className="group w-fit cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden">
            <Icon
              name="more"
              className="mr-[0.4em] transition-transform [details[open]>summary>&]:rotate-180"
            />
            <span className="link [--rest:0%] [details[open]>summary>&]:hidden">
              Show more {noun}
            </span>
            <span className="link [--rest:0%] hidden [details[open]>summary>&]:inline">
              Show less
            </span>
          </summary>
          <ul className={`pt-3 ${className ?? ''}`}>{rest}</ul>
        </details>
      )}
    </>
  );
}
