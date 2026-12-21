import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { pageMetadata } from '@/app/ui/content/metadata';
import NumberedCard from '@/app/ui/content/NumberedCard';
import PageHero from '@/app/ui/content/PageHero';
import SectionNav from '@/app/ui/content/SectionNav';
import ContactSection from '@/app/ui/home/ContactSection';
import PageEffects from '@/app/ui/home/PageEffects';
import { delay } from '@/app/ui/home/utils';

export async function generateMetadata(
  props: PageProps<'/[lang]/expertise/practices'>
): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.expertisePractices);
}

export default async function PracticesPage(props: PageProps<'/[lang]/expertise/practices'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.pages.practices;

  return (
    <main className="overflow-x-clip bg-brand-50 text-brand-950">
      <PageHero
        label={t.label}
        title={dict.header.nav.expertisePractices}
        description={t.description}
      >
        <SectionNav
          dict={dict}
          lang={lang}
          section="expertise"
          current={`/${lang}/expertise/practices`}
        />
      </PageHero>

      <section className="py-24 sm:py-32">
        <ol className="mx-auto grid max-w-7xl gap-4 px-6 sm:grid-cols-2 lg:px-8">
          {t.items.map((item, i) => (
            <li key={item.name} data-reveal style={delay((i % 2) * 90)}>
              <NumberedCard
                index={i + 1}
                title={item.name}
                description={item.description}
                as="h2"
              />
            </li>
          ))}
        </ol>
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
