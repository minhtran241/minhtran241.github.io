import { type CSSProperties, useId } from 'react';
import type { Check } from '@/content/site';
import { Fold } from './fold';
import { Icon } from './icon';
import { Seen } from './seen';

/** Commands and the check that settled each one. One is open at a time. */
export function Checks({
  stages,
  examples,
}: {
  stages: string[];
  examples: Check[];
}) {
  // Panels on the same page must not close each other's examples.
  const name = useId();
  return (
    <figure className="mt-1 mb-3">
      <Seen className="terminal [&>details]:pb-4 [&>details>summary]:mx-4">
        <Fold
          limit={5}
          noun="examples"
          className="divide-y divide-rule"
          items={examples.map(({ command, results, allowed }, i) => (
            <li key={command}>
              <details
                name={name}
                open={i === 0}
                className="group"
                style={
                  {
                    '--typing': `${Math.min(command.length * 40, 900)}ms`,
                    '--letters': command.length,
                    '--checks': results.length,
                  } as CSSProperties
                }
              >
                <summary className="flex cursor-pointer list-none items-baseline gap-x-3 px-4 py-2.5 hover:bg-rule/50 [&::-webkit-details-marker]:hidden">
                  <code className="min-w-0 grow wrap-anywhere font-mono text-sm sm:text-[0.9375rem]">
                    <span aria-hidden="true" className="text-(--line)">
                      ${' '}
                    </span>
                    <span className="group-open:typed">{command}</span>
                  </code>
                  <span
                    className={`shrink-0 font-medium group-open:decided ${allowed ? '' : 'text-(--line)'}`}
                  >
                    <Icon name={allowed ? 'check' : 'cross'} />
                    {allowed ? 'Runs' : 'Refused'}
                  </span>
                  <Icon
                    name="more"
                    className="self-center text-soft transition-transform group-open:rotate-180"
                  />
                </summary>
                <ol className="grid gap-1.5 px-4 pt-1 pb-4">
                  {stages.map((stage, step) => (
                    <li
                      key={stage}
                      style={{ '--i': step } as CSSProperties}
                      className={`grid gap-x-4 group-open:arrive grid-cols-[6.5rem_minmax(0,1fr)] sm:grid-cols-[8rem_minmax(0,1fr)] ${
                        step < results.length ? '' : 'text-soft'
                      }`}
                    >
                      <span className="text-soft">{stage}</span>
                      <span
                        className={
                          step === results.length - 1 ? 'font-medium' : ''
                        }
                      >
                        {results[step] ?? 'Not needed'}
                      </span>
                    </li>
                  ))}
                </ol>
              </details>
            </li>
          ))}
        />
      </Seen>
      <figcaption className="mt-1.5 text-[0.9375rem] text-soft">
        Invented examples. Open one to see which check settles it.
      </figcaption>
    </figure>
  );
}
