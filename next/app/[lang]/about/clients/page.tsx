import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale } from '@/app/dictionaries/dictionaries';
import ComingSoonPage from '@/app/ui/content/ComingSoonPage';
import { pageMetadata } from '@/app/ui/content/metadata';

export async function generateMetadata(
  props: PageProps<'/[lang]/about/clients'>
): Promise<Metadata> {
  const { lang } = await props.params;
  return pageMetadata(lang, dict => dict.header.nav.aboutClients, { placeholder: true });
}

export default async function ClientsPage(props: PageProps<'/[lang]/about/clients'>) {
  const { lang } = await props.params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <ComingSoonPage
      dict={dict}
      lang={lang}
      label={dict.pages.clients.label}
      title={dict.header.nav.aboutClients}
      message={dict.pages.clients.message}
      section={{ name: 'about', current: `/${lang}/about/clients` }}
    />
  );
}
