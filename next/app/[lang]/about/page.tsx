import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import OfficeTour from '@/app/ui/about/OfficeTour';
import { pageMetadata } from '@/app/ui/content/metadata';
import PageHero from '@/app/ui/content/PageHero';
import SectionNav from '@/app/ui/content/SectionNav';
import { DalianCard, PhilosophyPanel } from '@/app/ui/home/AboutSection';
import ContactSection from '@/app/ui/home/ContactSection';
import PageEffects from '@/app/ui/home/PageEffects';
import { delay } from '@/app/ui/home/utils';
import { ArrowRight, Check, Diamond } from '@/app/ui/icons';

export async function generateMetadata(props: PageProps<'/[lang]/about'>): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.aboutDalian);
}

/** The Dalian office. This is its site, so this is also the section's main page. */
export default async function AboutPage(props: PageProps<'/[lang]/about'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.pages.about;
  const about = dict.home.about;
  const team = dict.home.strengths.team;

  return (
    <main className="overflow-x-clip bg-white text-brand-950">
      <PageHero label={t.label} title={dict.header.nav.aboutDalian} description={t.description}>
        <SectionNav dict={dict} lang={lang} section="about" current={`/${lang}/about`} />
      </PageHero>

      {/* Introduction */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-7">
            <h2
              className="heading text-4xl text-brand-950 max-sm:cjk:text-3xl sm:text-5xl"
              data-reveal
            >
              {t.introTitle}
            </h2>
            <div className="mt-10 space-y-6 text-base leading-8 text-slate-600 sm:text-[17px]">
              {t.paragraphs.map((paragraph, i) => (
                <p key={paragraph} data-reveal style={delay(80 * i)}>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5" data-reveal style={delay(150)}>
            <DalianCard dalian={about.dalian} />
          </div>
        </div>
      </section>

      <OfficeTour office={t.office} lang={lang} />

      {/* Team */}
      <section className="relative isolate overflow-hidden bg-brand-50 py-24 sm:py-32">
        <div
          aria-hidden="true"
          className="bg-dots absolute inset-0 -z-10 mask-[linear-gradient(to_bottom,black,transparent_75%)]"
        />
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-8">
          <div className="lg:col-span-5" data-reveal>
            <p className="eyebrow text-brand-700">{t.teamLabel}</p>
            <h2 className="heading mt-4 text-4xl text-brand-950 max-sm:cjk:text-3xl sm:text-5xl">
              {t.teamTitle}
            </h2>
            <p className="mt-6 text-base leading-8 text-slate-600">{t.teamDescription}</p>
            <Link
              href={`/${lang}/professionals`}
              className="group mt-10 inline-flex items-center gap-2.5 rounded-full bg-brand-900 px-7 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-800"
            >
              {t.viewTeam}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <div
              className="rounded-3xl bg-white p-7 ring-1 ring-brand-100 sm:p-8"
              data-reveal
              style={delay(100)}
            >
              <p className="eyebrow text-brand-700">{team.credentialsLabel}</p>
              <ul className="mt-6 space-y-4">
                {team.credentials.map(credential => (
                  <li
                    key={credential}
                    className="flex items-center gap-3 text-[15px] font-medium text-brand-950"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                      <Check className="size-4" />
                    </span>
                    {credential}
                  </li>
                ))}
              </ul>
            </div>
            <div
              className="rounded-3xl bg-white p-7 ring-1 ring-brand-100 sm:p-8"
              data-reveal
              style={delay(200)}
            >
              <p className="eyebrow text-brand-700">{team.backgroundsLabel}</p>
              <ul className="mt-6 space-y-4 text-[15px] leading-7 text-slate-600">
                {team.backgrounds.map(background => (
                  <li key={background} className="flex gap-3">
                    <Diamond className="mt-2.5 size-2 shrink-0 text-brand-400" />
                    {background}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy & commitments */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8" data-reveal>
          <PhilosophyPanel about={about} />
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
