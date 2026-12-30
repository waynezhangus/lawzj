import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import type { Dictionary } from '@/app/dictionaries/dictionaries';
import { ArrowRight } from '@/app/ui/icons';
import entrance from './photos/entrance.jpg';
import oathWall from './photos/oath-wall.jpg';
import workspace from './photos/workspace.jpg';

type Office = Dictionary['pages']['about']['office'];

function Photo({
  src,
  alt,
  sizes,
  className,
}: {
  src: StaticImageData;
  alt: string;
  sizes: string;
  className: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-3xl ring-1 ring-brand-100 ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        placeholder="blur"
        className="object-cover transition duration-1000 ease-out-expo group-hover:scale-[1.03]"
      />
    </div>
  );
}

/** Strip of office photos for the home page. All of it links to the About page (see OfficeTour). */
export default function OfficePreview({ office, lang }: { office: Office; lang: string }) {
  return (
    <Link href={`/${lang}/about#office`} className="group block" data-reveal>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h3 className="heading text-3xl text-brand-950 sm:text-4xl">{office.title}</h3>
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
          {office.more}
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </span>
      </div>

      {/* One tall photo between two wide ones; on phones, the first on its own row. */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[48fr_25fr_45fr]">
        <Photo
          src={entrance}
          alt={office.entrance.title}
          sizes="(min-width: 1280px) 480px, (min-width: 1024px) 38vw, 92vw"
          className="aspect-4/3 max-lg:col-span-2"
        />
        <Photo
          src={oathWall}
          alt={office.oathWall.title}
          sizes="(min-width: 1024px) 270px, 46vw"
          className="aspect-3/4 lg:aspect-auto"
        />
        <Photo
          src={workspace}
          alt={office.workspace.title}
          sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 108vw"
          className="aspect-3/4 lg:aspect-auto"
        />
      </div>
    </Link>
  );
}
