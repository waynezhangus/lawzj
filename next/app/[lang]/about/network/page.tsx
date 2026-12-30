import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import NetworkDiagram from '@/app/ui/about/NetworkDiagram';
import { pageMetadata } from '@/app/ui/content/metadata';
import NumberedCard from '@/app/ui/content/NumberedCard';
import PageHero from '@/app/ui/content/PageHero';
import SectionHeading from '@/app/ui/content/SectionHeading';
import SectionNav from '@/app/ui/content/SectionNav';
import StatsBand from '@/app/ui/content/StatsBand';
import ContactSection from '@/app/ui/home/ContactSection';
import PageEffects from '@/app/ui/home/PageEffects';
import { delay } from '@/app/ui/home/utils';

export async function generateMetadata(
  props: PageProps<'/[lang]/about/network'>
): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.aboutNetwork);
}

/**
 * Shows that the Dalian office can handle cases nationwide. It is not a
 * directory: it deliberately doesn't send visitors to the headquarters or to
 * other branches.
 */
export default async function NetworkPage(props: PageProps<'/[lang]/about/network'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.pages.network;

  return (
    <main className="overflow-x-clip bg-white text-brand-950">
      <PageHero label={t.label} title={dict.header.nav.aboutNetwork} description={t.description}>
        <SectionNav dict={dict} lang={lang} section="about" current={`/${lang}/about/network`} />
      </PageHero>
      {/* Founded, lawyers, branches. The fourth home stat is the Dalian office's size. */}
      <StatsBand stats={dict.home.stats.slice(0, 3)} />

      <section className="py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-8">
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
          </div>
          <div className="lg:col-span-5" data-reveal style={delay(150)}>
            <NetworkDiagram city={dict.home.about.dalian.city} headquarters={t.headquarters} />
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-brand-50 py-24 sm:py-32">
        <div
          aria-hidden="true"
          className="bg-dots absolute inset-0 -z-10 mask-[linear-gradient(to_bottom,black,transparent_75%)]"
        />
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading label={t.stepsLabel} title={t.stepsTitle} />
          <ol className="mt-12 grid gap-4 lg:grid-cols-3">
            {t.steps.map((step, i) => (
              <li key={step.title} data-reveal style={delay(i * 90)}>
                <NumberedCard index={i + 1} title={step.title} description={step.description} />
              </li>
            ))}
          </ol>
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
