import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { listPublishedProfiles } from '@/app/lib/profiles';
import { LANGUAGES, SITE_URL } from '@/app/ui/navigation';

/** Finished public pages, without the language prefix. Leave out placeholder pages. */
const PAGES = [
  '',
  '/about',
  '/about/headquarters',
  '/about/dalian',
  '/about/locations',
  '/about/qualifications',
  '/professionals',
  '/expertise',
  '/expertise/practices',
  '/expertise/services',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // read the database per request, not at build time
  const profiles = await listPublishedProfiles();
  const paths = [...PAGES, ...profiles.map(p => `/professionals/${p.slug}`)];

  // One entry per language, each listing all its translations.
  return paths.flatMap(path => {
    const languages = Object.fromEntries(
      LANGUAGES.map(({ code }) => [code, `${SITE_URL}/${code}${path}`])
    );
    return Object.values(languages).map(url => ({ url, alternates: { languages } }));
  });
}
