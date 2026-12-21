import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import ComingSoonPage from '@/app/ui/content/ComingSoonPage';
import { pageMetadata } from '@/app/ui/content/metadata';

export async function generateMetadata(props: PageProps<'/[lang]/news'>): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.news, { placeholder: true });
}

export default async function NewsPage(props: PageProps<'/[lang]/news'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <ComingSoonPage
      dict={dict}
      lang={lang}
      label={dict.pages.news.label}
      title={dict.header.nav.news}
      message={dict.pages.news.message}
    />
  );
}
