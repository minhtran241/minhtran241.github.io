'use client';

import { useEffect, useRef, useState } from 'react';

/** Stays at the top while scrolling and marks the section being read. */
export function Menu({ titles }: { titles: string[] }) {
  const [current, setCurrent] = useState('');
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const sections = [
      ...document.querySelectorAll<HTMLElement>('main > section[id]'),
    ];
    const top = (section: HTMLElement) => section.getBoundingClientRect().top;

    const mark = () => {
      const atEnd =
        window.scrollY + window.innerHeight >= root.scrollHeight - 2;
      // The last sections may be too short to reach the menu. There, the one
      // that was asked for counts, or else the last one.
      const chosen = sections.find(
        (section) => `#${section.id}` === window.location.hash,
      );
      const section = !atEnd
        ? sections.findLast((each) => top(each) <= window.innerHeight * 0.12)
        : chosen && top(chosen) >= 0
          ? chosen
          : sections.at(-1);
      setCurrent(section?.id ?? '');
    };

    mark();
    window.addEventListener('scroll', mark, { passive: true });
    window.addEventListener('resize', mark);
    // At the end of the page a click may change the address without scrolling.
    window.addEventListener('hashchange', mark);
    return () => {
      window.removeEventListener('scroll', mark);
      window.removeEventListener('resize', mark);
      window.removeEventListener('hashchange', mark);
    };
  }, []);

  useEffect(() => {
    // A menu wider than the window scrolls sideways to keep the marked link in view.
    const link = document.querySelector<HTMLElement>(
      `nav a[href="#${current}"]`,
    );
    const line = marker.current;
    const list = line?.parentElement;
    if (!line || !list) return;
    const place = () => {
      line.style.opacity = link ? '1' : '0';
      if (!link) return;
      line.style.translate = `${link.offsetLeft}px 0`;
      line.style.width = `${link.offsetWidth}px`;
    };
    place();
    if (link) {
      list.scrollTo({
        left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2,
      });
    }
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [current]);

  return (
    <nav
      aria-label="Sections"
      className="field gutter sticky top-0 z-10 border-t border-on-accent/20"
    >
      {/* The right edge fades, so a cut-off list shows there is more. */}
      <div className="relative -ml-5 flex gap-x-5 overflow-x-auto pr-12 pl-5 mask-[linear-gradient(to_left,transparent,black_3rem)] [scrollbar-width:none] motion-safe:scroll-smooth sm:gap-x-8">
        {titles.map((title) => {
          const id = title.toLowerCase();
          return (
            <a
              key={id}
              href={`#${id}`}
              aria-current={id === current ? 'location' : undefined}
              className="shrink-0 border-b-3 border-transparent pt-3.5 pb-3 font-medium -outline-offset-3 hover:border-on-accent/40"
            >
              {title}
            </a>
          );
        })}
        {/* Slides from one link to the next. */}
        <span
          ref={marker}
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-[3px] bg-on-accent opacity-0 transition-[translate,width,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
      </div>
    </nav>
  );
}
