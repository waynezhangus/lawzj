import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import OfficePreview from '@/app/ui/about/OfficePreview';
import AboutSection from '@/app/ui/home/AboutSection';
import ContactSection from '@/app/ui/home/ContactSection';
import CredentialsSection from '@/app/ui/home/CredentialsSection';
import Hero from '@/app/ui/home/Hero';
import IntegrationSection from '@/app/ui/home/IntegrationSection';
import Marquee from '@/app/ui/home/Marquee';
import PageEffects from '@/app/ui/home/PageEffects';
import PracticeSection from '@/app/ui/home/PracticeSection';
import StrengthsSection from '@/app/ui/home/StrengthsSection';

// Return a plain 404 for /robots.php and the like without rendering (and caching)
// a page for each. Don't move this to the layout: it would also apply to
// professionals/[slug] and make every profile a 404.
export const dynamicParams = false;

export default async function HomePage(props: PageProps<'/[lang]'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const home = dict.home;

  return (
    <main className="overflow-x-clip bg-white text-brand-950">
      <Hero hero={home.hero} stats={home.stats} wechat={dict.wechat} />
      <Marquee items={home.practiceAreas.items} />
      <IntegrationSection
        integration={home.integration}
        lenses={home.hero.pillars}
        lensesAlt={home.hero.pillarsAlt}
      />
      <AboutSection about={home.about}>
        <OfficePreview office={dict.pages.about.office} lang={lang} />
      </AboutSection>
      <StrengthsSection strengths={home.strengths} pillars={home.hero.pillars} />
      <PracticeSection practice={home.practiceAreas} />
      <CredentialsSection qualifications={home.qualifications} capabilities={home.capabilities} />
      <ContactSection contact={home.contact} address={dict.footer.address} wechat={dict.wechat} />
      <PageEffects />
    </main>
  );
}
