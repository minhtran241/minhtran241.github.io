import type { CSSProperties } from 'react';

/** Rolls through `words` once and comes to rest on `last`. The words are drawn
 * by CSS, so search engines and screen readers only get the final sentence. */
export function Rolling({ words, last }: { words: string[]; last: string }) {
  return (
    <span className="relative -mb-[0.15em] inline-block overflow-y-clip pb-[0.15em] align-top whitespace-nowrap">
      {words.map((word, i) => (
        <span
          key={word}
          aria-hidden="true"
          data-word={word}
          style={{ '--i': i } as CSSProperties}
          className="roll-by absolute top-0 left-0 before:content-[attr(data-word)]"
        />
      ))}
      <span
        style={{ '--i': words.length } as CSSProperties}
        className="roll-in inline-block"
      >
        {last}
      </span>
    </span>
  );
}
