import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/app/ui/navigation';

// Private and unfinished pages are not listed here: they carry a "noindex" tag,
// which crawlers can only see if they are allowed to open the page.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
