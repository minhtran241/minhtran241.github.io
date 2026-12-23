import type { ComponentProps } from 'react';

/** Any address outside this site opens in a new tab. */
export function A({
  href = '',
  className = 'link',
  ...rest
}: ComponentProps<'a'>) {
  const external = /^https?:/.test(href) || href.endsWith('.pdf');
  return (
    <a
      href={href}
      className={className}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      {...rest}
    />
  );
}
