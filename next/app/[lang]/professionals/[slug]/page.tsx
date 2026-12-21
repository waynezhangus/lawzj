import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { photoUrl } from '@/app/lib/photo-url';
import { getPublishedProfile } from '@/app/lib/profiles';
import { ArrowRight } from '@/app/ui/icons';
import { pick, profileNames, profileTextLang } from '@/app/ui/professionals/pick';

// generateMetadata and the page both need it; query once per request.
const loadProfile = cache(async (slug: string) => {
  await connection();
  return getPublishedProfile(slug);
});

export async function generateMetadata(
  props: PageProps<'/[lang]/professionals/[slug]'>
): Promise<Metadata> {
  const { lang, slug } = await props.params;
  if (!hasLocale(lang)) return {};
  const [dict, p] = await Promise.all([getDictionary(lang), loadProfile(slug)]);
  if (!p) return {};
  const { name } = profileNames(lang, p);
  return {
    title: `${name} | ${dict.header.logoTitle}`,
    description: `${name} · ${pick(lang, p.titleEn, p.titleZh)}`,
  };
}

export default async function ProfessionalPage(props: PageProps<'/[lang]/professionals/[slug]'>) {
  const { lang, slug } = await props.params;
  if (!hasLocale(lang)) notFound();
  const [dict, p] = await Promise.all([getDictionary(lang), loadProfile(slug)]);
  if (!p) notFound();
  const t = dict.professionals;

  const { name, altName } = profileNames(lang, p);
  const textLang = profileTextLang(lang);
  const areas = pick(lang, p.practiceAreasEn, p.practiceAreasZh);
  const sections = [
    { title: t.sections.bio, text: pick(lang, p.bioEn, p.bioZh) },
    { title: t.sections.education, text: pick(lang, p.educationEn, p.educationZh) },
    { title: t.sections.honors, text: pick(lang, p.honorsEn, p.honorsZh) },
    { title: t.sections.highlights, text: pick(lang, p.highlightsEn, p.highlightsZh) },
  ].filter(s => s.text);

  return (
    <main className="bg-white text-brand-950">
      <section className="relative isolate overflow-hidden bg-brand-950 text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-brand-700),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="bg-grid absolute inset-0 -z-10 mask-[radial-gradient(ellipse_at_80%_0%,black,transparent_70%)]"
        />
        <div className="mx-auto max-w-7xl px-6 pb-16 pt-10 sm:pb-20 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <Link
              href={`/${lang}/professionals`}
              className="group inline-flex items-center gap-2 text-sm text-brand-200/80 transition hover:text-white"
            >
              <ArrowRight className="size-4 rotate-180 transition group-hover:-translate-x-0.5" />
              {t.back}
            </Link>
            {t.contentNote && <p className="text-sm text-brand-300">{t.contentNote}</p>}
          </div>

          <div className="mt-10 grid gap-10 md:grid-cols-12 md:items-end lg:gap-16">
            <div className="md:col-span-5 lg:col-span-4">
              <div className="aspect-4/5 overflow-hidden rounded-4xl bg-brand-900 shadow-2xl shadow-black/30 ring-1 ring-white/10">
                {p.photoId && (
                  // eslint-disable-next-line @next/next/no-img-element -- already resized on upload
                  <img src={photoUrl(p.photoId)} alt={name} className="size-full object-cover" />
                )}
              </div>
            </div>

            <div className="md:col-span-7 lg:col-span-8">
              <p className="eyebrow text-brand-300">{altName}</p>
              <h1
                lang={textLang}
                className="heading mt-4 text-5xl max-sm:cjk:text-4xl sm:text-6xl lg:text-7xl"
              >
                {name}
              </h1>
              <p lang={textLang} className="mt-5 font-sans text-lg text-brand-100/90">
                {pick(lang, p.titleEn, p.titleZh)}
              </p>

              {areas.length > 0 && (
                <div className="mt-8">
                  <h2 className="sr-only">{t.practiceAreas}</h2>
                  <ul lang={textLang} className="flex flex-wrap gap-2 font-sans">
                    {areas.map(area => (
                      <li
                        key={area}
                        className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-brand-100"
                      >
                        {area}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(p.publicEmail || p.licenseNo) && (
                <dl className="mt-10 grid gap-6 border-t border-white/10 pt-6 text-sm sm:grid-cols-2">
                  {p.publicEmail && (
                    <div>
                      <dt className="eyebrow text-brand-400">{t.email}</dt>
                      <dd className="mt-2">
                        <a
                          href={`mailto:${p.publicEmail}`}
                          className="text-white underline decoration-white/30 underline-offset-4 transition hover:decoration-white"
                        >
                          {p.publicEmail}
                        </a>
                      </dd>
                    </div>
                  )}
                  {p.licenseNo && (
                    <div>
                      <dt className="eyebrow text-brand-400">{t.licenseNo}</dt>
                      <dd className="mt-2 font-mono tracking-wide text-brand-100">{p.licenseNo}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          </div>
        </div>
      </section>

      {sections.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-16 sm:py-24 lg:px-8">
          <div className="divide-y divide-brand-100 border-y border-brand-100">
            {sections.map(s => (
              <div key={s.title} className="grid gap-4 py-10 md:grid-cols-12 md:gap-10">
                <h2 className="heading text-2xl text-brand-950 md:col-span-4 lg:col-span-3">
                  {s.title}
                </h2>
                <p
                  lang={textLang}
                  className="whitespace-pre-line font-sans text-base leading-8 text-slate-700 md:col-span-8 lg:col-span-9"
                >
                  {s.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
