import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { pageMetadata } from '@/app/ui/content/metadata';
import NumberedCard from '@/app/ui/content/NumberedCard';
import PageHero from '@/app/ui/content/PageHero';
import SectionHeading from '@/app/ui/content/SectionHeading';
import SectionNav from '@/app/ui/content/SectionNav';
import StatsBand from '@/app/ui/content/StatsBand';
import AboutSection from '@/app/ui/home/AboutSection';
import ContactSection from '@/app/ui/home/ContactSection';
import PageEffects from '@/app/ui/home/PageEffects';
import { delay } from '@/app/ui/home/utils';
import { getNavSection, lastSegment } from '@/app/ui/navigation';

export async function generateMetadata(props: PageProps<'/[lang]/about'>): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.about);
}

export default async function AboutPage(props: PageProps<'/[lang]/about'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.pages.about;
  const section = getNavSection(lang, dict.header.nav, 'about');

  return (
    <main className="overflow-x-clip bg-white text-brand-950">
      <PageHero label={t.label} title={section.label} description={t.description}>
        <SectionNav dict={dict} lang={lang} section="about" current={section.href} />
      </PageHero>
      <StatsBand stats={dict.home.stats} />
      <AboutSection about={dict.home.about} />

      <section className="bg-brand-50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading label={t.exploreLabel} title={t.exploreTitle} />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {section.children.map((child, i) => (
              <li key={child.href} data-reveal style={delay(i * 70)}>
                <NumberedCard
                  index={i + 1}
                  href={child.href}
                  title={child.label}
                  description={t.cards[lastSegment(child.href) as keyof typeof t.cards]}
                />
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
