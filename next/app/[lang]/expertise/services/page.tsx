import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { pageMetadata } from '@/app/ui/content/metadata';
import NumberedCard from '@/app/ui/content/NumberedCard';
import PageHero from '@/app/ui/content/PageHero';
import SectionHeading from '@/app/ui/content/SectionHeading';
import SectionNav from '@/app/ui/content/SectionNav';
import ContactSection from '@/app/ui/home/ContactSection';
import IntegrationSection from '@/app/ui/home/IntegrationSection';
import PageEffects from '@/app/ui/home/PageEffects';
import { delay } from '@/app/ui/home/utils';
import { Briefcase, FileSearch, Scale } from '@/app/ui/icons';

// Matches the order of pages.services.formats in the dictionaries.
const FORMAT_ICONS = [Briefcase, FileSearch, Scale];

export async function generateMetadata(
  props: PageProps<'/[lang]/expertise/services'>
): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.expertiseServices);
}

export default async function ServicesPage(props: PageProps<'/[lang]/expertise/services'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.pages.services;
  const home = dict.home;

  return (
    <main className="overflow-x-clip bg-white text-brand-950">
      <PageHero
        label={t.label}
        title={dict.header.nav.expertiseServices}
        description={t.description}
      >
        <SectionNav
          dict={dict}
          lang={lang}
          section="expertise"
          current={`/${lang}/expertise/services`}
        />
      </PageHero>

      <IntegrationSection
        integration={home.integration}
        lenses={home.hero.pillars}
        lensesAlt={home.hero.pillarsAlt}
      />

      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            label={t.formatsLabel}
            title={t.formatsTitle}
            description={t.formatsDescription}
          />
          <ul className="mt-12 grid gap-4 md:grid-cols-3">
            {t.formats.map((format, i) => {
              const Icon = FORMAT_ICONS[i % FORMAT_ICONS.length];
              return (
                <li key={format.title} data-reveal style={delay(i * 90)}>
                  <NumberedCard
                    index={i + 1}
                    title={format.title}
                    description={format.description}
                    icon={<Icon className="size-6" />}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <ContactSection contact={home.contact} address={dict.footer.address} wechat={dict.wechat} />
      <PageEffects />
    </main>
  );
}
