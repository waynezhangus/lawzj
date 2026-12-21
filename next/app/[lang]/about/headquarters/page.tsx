import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { pageMetadata } from '@/app/ui/content/metadata';
import PageHero from '@/app/ui/content/PageHero';
import SealList from '@/app/ui/content/SealList';
import SectionNav from '@/app/ui/content/SectionNav';
import StatsBand from '@/app/ui/content/StatsBand';
import ContactSection from '@/app/ui/home/ContactSection';
import PageEffects from '@/app/ui/home/PageEffects';
import { delay } from '@/app/ui/home/utils';
import { ArrowUpRight } from '@/app/ui/icons';
import { HQ_WEBSITE } from '@/app/ui/navigation';

export async function generateMetadata(
  props: PageProps<'/[lang]/about/headquarters'>
): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.aboutHeadquarters);
}

export default async function HeadquartersPage(props: PageProps<'/[lang]/about/headquarters'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.pages.headquarters;

  return (
    <main className="overflow-x-clip bg-white text-brand-950">
      <PageHero
        label={t.label}
        title={dict.header.nav.aboutHeadquarters}
        description={t.description}
      >
        <SectionNav
          dict={dict}
          lang={lang}
          section="about"
          current={`/${lang}/about/headquarters`}
        />
      </PageHero>
      {/* Founded, lawyers, branches. The fourth home stat is the Dalian office's size. */}
      <StatsBand stats={dict.home.stats.slice(0, 3)} />

      <section className="py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
          <div className="lg:col-span-7" data-reveal>
            <p className="eyebrow text-brand-700">{t.introLabel}</p>
            <h2 className="heading mt-4 text-4xl text-brand-950 max-sm:cjk:text-3xl sm:text-5xl">
              {t.introTitle}
            </h2>
            <div className="mt-10 space-y-6 text-base leading-8 text-slate-600 sm:text-[17px]">
              {t.paragraphs.map(paragraph => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <a
              href={HQ_WEBSITE}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-10 inline-flex items-center gap-2.5 rounded-full bg-brand-900 px-7 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-800"
            >
              {t.website}
              <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>

          <div className="lg:col-span-5" data-reveal style={delay(150)}>
            <div className="rounded-4xl bg-brand-50 p-6 ring-1 ring-brand-100 sm:p-10">
              <p className="eyebrow text-brand-700">{t.qualificationsTitle}</p>
              <SealList items={t.qualifications} className="mt-6" />
            </div>
          </div>
        </div>
      </section>

      <ContactSection
        contact={dict.home.contact}
        address={dict.footer.address}
        wechat={dict.wechat}
      />
      <PageEffects />
    </main>
  );
}
