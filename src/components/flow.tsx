import type { CSSProperties } from 'react';
import { Seen } from './seen';

/** The stages of a pipeline, in order. Wraps to any width and any length.
 * A signal runs through it once, when it scrolls into view. */
export function Flow({ steps }: { steps: string[] }) {
  return (
    <Seen>
      <ol className="mb-1.5 font-medium text-balance">
        {steps.map((step, i) => (
          <li
            key={step}
            style={{ '--i': i } as CSSProperties}
            className="mr-2.5 inline-flex items-center gap-2.5"
          >
            <span className="lit">{step}</span>
            {i < steps.length - 1 && (
              <svg
                aria-hidden="true"
                viewBox="0 0 20 10"
                className="draw w-5 shrink-0 fill-none stroke-2 stroke-(--line)"
              >
                <path d="M0 5h18M14 1l4 4-4 4" />
              </svg>
            )}
          </li>
        ))}
      </ol>
    </Seen>
  );
}
