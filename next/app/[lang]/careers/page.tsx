import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import ComingSoonPage from '@/app/ui/content/ComingSoonPage';
import { pageMetadata } from '@/app/ui/content/metadata';

export async function generateMetadata(props: PageProps<'/[lang]/careers'>): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.footer.contact.careers, { placeholder: true });
}

export default async function CareersPage(props: PageProps<'/[lang]/careers'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <ComingSoonPage
      dict={dict}
      lang={lang}
      label={dict.pages.careers.label}
      title={dict.footer.contact.careers}
      message={dict.pages.careers.message}
    />
  );
}
