import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { pageMetadata } from '@/app/ui/content/metadata';
import PageHero from '@/app/ui/content/PageHero';
import SealList from '@/app/ui/content/SealList';
import SectionHeading from '@/app/ui/content/SectionHeading';
import SectionNav from '@/app/ui/content/SectionNav';
import ContactSection from '@/app/ui/home/ContactSection';
import PageEffects from '@/app/ui/home/PageEffects';
import { delay, pad } from '@/app/ui/home/utils';

export async function generateMetadata(
  props: PageProps<'/[lang]/about/qualifications'>
): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.aboutQualifications);
}

export default async function QualificationsPage(props: PageProps<'/[lang]/about/qualifications'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.pages.qualifications;

  return (
    <main className="overflow-x-clip bg-white text-brand-950">
      <PageHero
        label={t.label}
        title={dict.header.nav.aboutQualifications}
        description={t.description}
      >
        <SectionNav
          dict={dict}
          lang={lang}
          section="about"
          current={`/${lang}/about/qualifications`}
        />
      </PageHero>

      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading label={t.firmLabel} title={t.firmTitle} />
          <SealList
            items={dict.home.qualifications.items}
            className="mt-12 sm:grid-cols-2 lg:grid-cols-3"
          />
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-brand-50 py-24 sm:py-32">
        <div
          aria-hidden="true"
          className="bg-dots absolute inset-0 -z-10 mask-[linear-gradient(to_top,black,transparent_70%)]"
        />
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading label={t.teamLabel} title={t.teamTitle} description={t.teamDescription} />
          <ul className="mt-12 grid gap-4 sm:grid-cols-3">
            {dict.home.strengths.team.credentials.map((credential, i) => (
              <li
                key={credential}
                className="rounded-3xl bg-white p-7 ring-1 ring-brand-100 sm:p-9"
                data-reveal
                style={delay(i * 90)}
              >
                <span
                  aria-hidden="true"
                  className="heading bg-linear-to-b from-brand-700 to-brand-300 bg-clip-text text-5xl leading-none text-transparent"
                >
                  {pad(i + 1)}
                </span>
                <p className="heading mt-10 text-2xl text-brand-950 sm:text-3xl">{credential}</p>
              </li>
            ))}
          </ul>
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
