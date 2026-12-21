import Link from 'next/link';
import type { ReactNode } from 'react';
import { pad } from '@/app/ui/home/utils';
import { ArrowUpRight } from '@/app/ui/icons';

interface NumberedCardProps {
  index: number;
  title: string;
  description: string;
  /** Makes the whole card a link, marked with an arrow. */
  href?: string;
  /** Shown top right on cards that are not links. */
  icon?: ReactNode;
  /** h2 when the cards are the page's main content. */
  as?: 'h2' | 'h3';
}

const card =
  'group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white p-7 ring-1 ring-brand-100 transition duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-brand-900/10 sm:p-9';

/** White card with a large index number, a title and a short description. */
export default function NumberedCard({
  index,
  title,
  description,
  href,
  icon,
  as: Heading = 'h3',
}: NumberedCardProps) {
  const body = (
    <>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-brand-900 via-brand-700 to-brand-400 transition-transform duration-500 group-hover:scale-x-100"
      />
      <div className="flex items-start justify-between gap-4">
        <span
          aria-hidden="true"
          className="heading bg-linear-to-b from-brand-700 to-brand-300 bg-clip-text text-5xl leading-none text-transparent"
        >
          {pad(index)}
        </span>
        {href ? (
          <ArrowUpRight className="size-5 text-brand-300 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-700" />
        ) : (
          <span className="text-brand-400 transition duration-500 group-hover:text-brand-700">
            {icon}
          </span>
        )}
      </div>
      <Heading className="heading mt-10 text-2xl text-brand-950 sm:text-3xl">{title}</Heading>
      <p className="mt-3 text-[15px] leading-7 text-slate-600">{description}</p>
    </>
  );

  return href ? (
    <Link href={href} className={card}>
      {body}
    </Link>
  ) : (
    <div className={card}>{body}</div>
  );
}
