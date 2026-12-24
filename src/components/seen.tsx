'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

/** Holds the animations inside until they scroll into view, then plays once. */
export function Seen({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: '0px 0px -25% 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${seen ? '' : 'unseen'} ${className ?? ''}`.trim()}
    >
      {children}
    </div>
  );
}
