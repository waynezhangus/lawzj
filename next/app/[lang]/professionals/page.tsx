import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { photoUrl } from '@/app/lib/photo-url';
import { listPublishedProfiles } from '@/app/lib/profiles';
import { ArrowRight } from '@/app/ui/icons';
import { pick, profileNames, profileTextLang } from '@/app/ui/professionals/pick';

export async function generateMetadata(
  props: PageProps<'/[lang]/professionals'>
): Promise<Metadata> {
  const { lang } = await props.params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return { title: `${dict.professionals.title} | ${dict.header.logoTitle}` };
}

export default async function ProfessionalsPage(props: PageProps<'/[lang]/professionals'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  await connection(); // read the database per request, not at build time
  const [dict, profiles] = await Promise.all([getDictionary(lang), listPublishedProfiles()]);
  const t = dict.professionals;
  const textLang = profileTextLang(lang);

  return (
    <main className="bg-white text-brand-950">
      <section className="relative isolate overflow-hidden bg-brand-950 text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-brand-700),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="bg-grid absolute inset-0 -z-10 mask-[radial-gradient(ellipse_at_20%_0%,black,transparent_70%)]"
        />
        <div className="mx-auto max-w-7xl px-6 pb-16 pt-20 sm:pb-20 sm:pt-24 lg:px-8">
          <p className="eyebrow text-brand-300">{t.label}</p>
          <h1 className="heading mt-5 text-4xl max-sm:cjk:text-3xl sm:text-5xl lg:text-6xl">
            {t.title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-brand-100/80 sm:text-lg">
            {t.description}
          </p>
          {t.contentNote && <p className="mt-4 text-sm text-brand-300">{t.contentNote}</p>}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-20 lg:px-8">
        {profiles.length === 0 ? (
          <p className="py-16 text-center text-slate-500">{t.empty}</p>
        ) : (
          <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {profiles.map(p => {
              const { name, altName } = profileNames(lang, p);
              const areas = pick(lang, p.practiceAreasEn, p.practiceAreasZh);
              return (
                <li key={p.slug}>
                  <Link
                    href={`/${lang}/professionals/${p.slug}`}
                    lang={textLang}
                    className="group block font-sans"
                  >
                    <div className="relative aspect-4/5 overflow-hidden rounded-3xl bg-brand-100">
                      {p.photoId && (
                        // eslint-disable-next-line @next/next/no-img-element -- already resized on upload
                        <img
                          src={photoUrl(p.photoId)}
                          alt={name}
                          loading="lazy"
                          className="size-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-brand-950/40 to-transparent opacity-0 transition duration-500 group-hover:opacity-100"
                      />
                    </div>
                    <div className="mt-6 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="heading text-2xl text-brand-950 sm:text-3xl">{name}</h2>
                        <p className="mt-1 text-sm text-slate-500">{altName}</p>
                        <p className="mt-3 text-sm font-medium text-brand-700">
                          {pick(lang, p.titleEn, p.titleZh)}
                        </p>
                      </div>
                      <ArrowRight className="mt-2 size-5 shrink-0 text-brand-300 transition duration-300 group-hover:translate-x-1 group-hover:text-brand-700" />
                    </div>
                    {areas.length > 0 && (
                      <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                        {areas.join(lang === 'en' ? ' · ' : '、')}
                      </p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
