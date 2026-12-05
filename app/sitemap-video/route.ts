import { projects } from "../portfolio/projectscontent";
import { videoPoster, getVideoContentUrl } from "@/lib/media";

// فایل: app/sitemap-video/route.ts  →  آدرس نهایی: https://myproweb.ir/sitemap-video
export const dynamic = "force-static";

const BASE = "https://myproweb.ir";

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export function GET() {
  const items = projects
    .filter((p) => p.video && p.video !== "coming-soon")
    .map(
      (p) => `  <url>
    <loc>${BASE}/portfolio/${p.slug}</loc>
    <video:video>
      <video:thumbnail_loc>${esc(videoPoster(p.video))}</video:thumbnail_loc>
      <video:title>${esc(p.title.slice(0, 100))}</video:title>
      <video:description>${esc(p.desc.slice(0, 2000))}</video:description>
      <video:content_loc>${esc(getVideoContentUrl(p.video))}</video:content_loc>
    </video:video>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${items}
</urlset>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}