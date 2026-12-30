import Image, { type StaticImageData } from 'next/image';
import type { Dictionary } from '@/app/dictionaries/dictionaries';
import { delay, pad } from '@/app/ui/home/utils';
import entrance from './photos/entrance.jpg';
import oathWall from './photos/oath-wall.jpg';
import workspace from './photos/workspace.jpg';

type Office = Dictionary['pages']['about']['office'];

interface PhotoProps {
  index: number;
  src: StaticImageData;
  caption: { title: string; text: string };
  /** Grid columns of the figure. */
  className: string;
  /** Shape of the photo; it is cropped to fit. */
  shape: string;
  sizes: string;
}

/**
 * Photo with a numbered caption. From lg up, the photo and the caption sit on
 * two shared grid rows, so photos next to each other are equally tall.
 */
function Photo({ index, src, caption, className, shape, sizes }: PhotoProps) {
  return (
    <figure
      className={`group grid content-start gap-y-5 lg:row-span-2 lg:grid-rows-subgrid ${className}`}
      data-reveal
      style={delay(index % 2 ? 0 : 120)}
    >
      <div className={`relative overflow-hidden rounded-4xl ring-1 ring-white/10 ${shape}`}>
        <Image
          src={src}
          alt={caption.title}
          fill
          sizes={sizes}
          placeholder="blur"
          className="object-cover transition duration-1000 ease-out-expo group-hover:scale-[1.03]"
        />
      </div>
      <figcaption className="flex gap-4 px-1">
        <span aria-hidden="true" className="pt-1.5 font-mono text-xs text-brand-400">
          {pad(index)}
        </span>
        <div>
          <h3 className="heading text-2xl">{caption.title}</h3>
          <p className="mt-2 max-w-xl text-sm leading-7 text-brand-100/70">{caption.text}</p>
        </div>
      </figcaption>
    </figure>
  );
}

/** Photos of the Dalian office, with a line from the oath on its entrance wall. */
export default function OfficeTour({ office, lang }: { office: Office; lang: string }) {
  const wide = '(min-width: 1280px) 805px, (min-width: 1024px) 64vw, 92vw';

  return (
    <section
      id="office"
      className="relative isolate scroll-mt-16 overflow-hidden bg-ink py-24 text-white sm:py-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 mask-[linear-gradient(to_bottom,black,transparent_65%)]" />
        <div className="absolute -left-48 -top-24 size-160 rounded-full bg-[radial-gradient(closest-side,rgb(29_88_140/0.4),transparent)]" />
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12" data-reveal>
          <div className="lg:col-span-7">
            <p className="eyebrow text-brand-300">{office.label}</p>
            <h2 className="heading mt-4 text-4xl max-sm:cjk:text-3xl sm:text-5xl">
              {office.title}
            </h2>
          </div>
          <p className="text-base leading-8 text-brand-100/75 lg:col-span-5">
            {office.description}
          </p>
        </div>

        <div className="mt-14 grid gap-x-5 gap-y-12 sm:mt-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-y-5">
          <Photo
            index={1}
            src={entrance}
            caption={office.entrance}
            className="sm:col-span-2 lg:col-span-8 lg:mb-7"
            shape="aspect-4/3"
            sizes={wide}
          />
          <Photo
            index={2}
            src={oathWall}
            caption={office.oathWall}
            className="lg:col-span-4 lg:mb-7"
            shape="aspect-3/4 lg:aspect-auto"
            sizes="(min-width: 1024px) 460px, (min-width: 640px) 46vw, 92vw"
          />

          <div
            className="relative isolate flex flex-col justify-between gap-12 overflow-hidden rounded-4xl bg-brand-900 p-8 ring-1 ring-white/10 sm:p-10 lg:col-span-4"
            data-reveal
          >
            <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10 opacity-70" />
            <div
              aria-hidden="true"
              className="absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(121_163_185/0.4),transparent)]"
            />
            <p className="eyebrow text-brand-300">{office.oath.label}</p>
            <div>
              <blockquote className="heading text-4xl leading-tight max-sm:cjk:text-3xl lg:max-xl:text-3xl">
                {office.oath.quote}
              </blockquote>
              <p
                lang={lang === 'zh' ? 'en' : 'zh-CN'}
                className="mt-4 font-mono text-xs leading-6 tracking-[0.12em] text-brand-300"
              >
                {office.oath.alt}
              </p>
              <p className="mt-6 text-sm leading-7 text-brand-100/80">{office.oath.text}</p>
            </div>
          </div>
          <Photo
            index={3}
            src={workspace}
            caption={office.workspace}
            className="sm:col-span-2 lg:col-span-8"
            shape="aspect-video lg:min-h-full"
            sizes={wide}
          />
        </div>
      </div>
    </section>
  );
}
