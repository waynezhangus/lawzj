import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import ComingSoonPage from '@/app/ui/content/ComingSoonPage';
import { pageMetadata } from '@/app/ui/content/metadata';

export async function generateMetadata(
  props: PageProps<'/[lang]/expertise/sectors'>
): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.expertiseSectors, { placeholder: true });
}

export default async function SectorsPage(props: PageProps<'/[lang]/expertise/sectors'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <ComingSoonPage
      dict={dict}
      lang={lang}
      label={dict.pages.sectors.label}
      title={dict.header.nav.expertiseSectors}
      message={dict.pages.sectors.message}
      section={{ name: 'expertise', current: `/${lang}/expertise/sectors` }}
    />
  );
}
