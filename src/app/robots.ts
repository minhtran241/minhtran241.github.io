import type { MetadataRoute } from 'next';
import { site } from '@/content/site';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    // The CV has contact details, so search engines should not read it.
    rules: { userAgent: '*', allow: '/', disallow: site.cv },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
