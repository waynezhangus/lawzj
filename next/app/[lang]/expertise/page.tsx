import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import { pageMetadata } from '@/app/ui/content/metadata';
import NumberedCard from '@/app/ui/content/NumberedCard';
import PageHero from '@/app/ui/content/PageHero';
import SectionHeading from '@/app/ui/content/SectionHeading';
import SectionNav from '@/app/ui/content/SectionNav';
import ContactSection from '@/app/ui/home/ContactSection';
import Marquee from '@/app/ui/home/Marquee';
import PageEffects from '@/app/ui/home/PageEffects';
import StrengthsSection from '@/app/ui/home/StrengthsSection';
import { delay } from '@/app/ui/home/utils';
import { getNavSection, lastSegment } from '@/app/ui/navigation';

export async function generateMetadata(props: PageProps<'/[lang]/expertise'>): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.expertise);
}

export default async function ExpertisePage(props: PageProps<'/[lang]/expertise'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.pages.expertise;
  const section = getNavSection(lang, dict.header.nav, 'expertise');

  return (
    <main className="overflow-x-clip bg-white text-brand-950">
      <PageHero label={t.label} title={section.label} description={t.description}>
        <SectionNav dict={dict} lang={lang} section="expertise" current={section.href} />
      </PageHero>
      <Marquee items={dict.home.practiceAreas.items} />

      <section className="bg-brand-50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading label={t.exploreLabel} title={t.exploreTitle} />
          <ul className="mt-12 grid gap-4 md:grid-cols-3">
            {section.children.map((child, i) => (
              <li key={child.href} data-reveal style={delay(i * 90)}>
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

      <StrengthsSection strengths={dict.home.strengths} pillars={dict.home.hero.pillars} />
      <ContactSection
        contact={dict.home.contact}
        address={dict.footer.address}
        wechat={dict.wechat}
      />
      <PageEffects />
    </main>
  );
}
