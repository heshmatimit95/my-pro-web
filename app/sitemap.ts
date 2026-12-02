import type { MetadataRoute } from 'next';
import { projects } from './portfolio/projectscontent';

// فایل: app/sitemap.ts  →  آدرس نهایی: https://myproweb.ir/sitemap.xml
export const dynamic = 'force-static';

const BASE = 'https://myproweb.ir';

export default function sitemap(): MetadataRoute.Sitemap {
  // تاریخ آخرین تغییر واقعی هر صفحه را اینجا به‌روز کنید (فرمت YYYY-MM-DD)
  const UPDATED = '2026-12-02';

  return [
    { url: `${BASE}/`,          lastModified: UPDATED, changeFrequency: 'weekly',  priority: 1.0 },
    { url: `${BASE}/portfolio`, lastModified: UPDATED, changeFrequency: 'weekly',  priority: 0.9 },
    // صفحه‌ی جدای هر نمونه‌کار (از projectsContent.ts ساخته می‌شود)
    ...projects.map((p) => ({
      url: `${BASE}/portfolio/${p.slug}`,
      lastModified: UPDATED,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    { url: `${BASE}/terms`,     lastModified: UPDATED, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/contact`,   lastModified: '2026-11-24', changeFrequency: 'monthly', priority: 0.6 },
  ];
}