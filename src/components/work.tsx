import Image, { type StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import { A } from './link';

/** A paper or a project. The picture is optional and never sets the height of
 * a row with text beside it. On narrow screens the text flows around it.
 * The scroll margin leaves room for the slide of the row itself. */
export function Work({
  id,
  title,
  href,
  date,
  image,
  children,
}: {
  id?: string;
  title: string;
  href?: string;
  date: string;
  image?: StaticImageData;
  children: ReactNode;
}) {
  return (
    <li
      id={id}
      className="landed row reveal grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-x-4 border-t border-rule py-5 sm:grid-cols-[6rem_minmax(0,1fr)]"
    >
      <p className="text-soft tabular-nums">{date}</p>
      <div className="flow-root">
        {image && (
          <A
            href={href}
            tabIndex={-1}
            aria-hidden="true"
            className="picture float-right -mt-6 mb-2 ml-4 w-26 sm:mt-1 sm:ml-6 sm:w-36 lg:mb-0 lg:ml-8 lg:w-40"
          >
            <Image
              src={image}
              alt=""
              sizes="10rem"
              className="aspect-16/10 object-cover"
            />
          </A>
        )}
        <div className="lg:flow-root">
          <h3 className="text-lg leading-snug font-semibold">
            {href ? <A href={href}>{title}</A> : title}
          </h3>
          {children}
        </div>
      </div>
    </li>
  );
}
