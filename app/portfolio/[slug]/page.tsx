// فایل: app/portfolio/[slug]/page.tsx  (کامپوننت سروری؛ متن پروژه در HTML اولیه است و گوگل آن را می‌بیند)
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "../projectscontent";
import { videoPoster, videoOgImage, getVideoContentUrl } from "@/lib/media";

const DEFAULT_OG_IMAGE =
  "https://res.cloudinary.com/ljt42uzz/image/upload/c_fill,w_1200,h_630,f_jpg,q_auto/v1796417719/logo_6.png";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = true;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};

  const firstParagraph = p.fullDetail.trim().split(/\n\s*\n/)[0].replace(/\s+/g, " ");
  const description = `${p.desc}. ${firstParagraph}`.slice(0, 160);
  const title = `${p.title} | نمونه‌کار MyProWeb`;
  const url = `/portfolio/${p.slug}`;
  const image = videoOgImage(p.video) || DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "MyProWeb",
      locale: "fa_IR",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: `${p.title} | MyProWeb` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

// متن را به پاراگراف و فهرست تبدیل می‌کند (خطوطی که با 🔹 شروع می‌شوند، آیتم فهرست‌اند)
function parseDetail(text: string) {
  const blocks: { type: "p" | "ul"; items: string[] }[] = [];
  for (const raw of text.trim().split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("🔹")) {
      const item = line.replace(/^🔹\s*/, "");
      const last = blocks[blocks.length - 1];
      if (last && last.type === "ul") last.items.push(item);
      else blocks.push({ type: "ul", items: [item] });
    } else {
      blocks.push({ type: "p", items: [line] });
    }
  }
  return blocks;
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();

  const blocks = parseDetail(p.fullDetail);
  const others = projects.filter((x) => x.slug !== p.slug);

  const videoSchema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: p.title,
    description: p.desc,
    thumbnailUrl: [videoPoster(p.video)],
    uploadDate: p.uploadDate ?? "2026-11-01",
    contentUrl: getVideoContentUrl(p.video),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: "https://myproweb.ir/" },
      { "@type": "ListItem", position: 2, name: "نمونه‌کارها", item: "https://myproweb.ir/portfolio" },
      { "@type": "ListItem", position: 3, name: p.title, item: `https://myproweb.ir/portfolio/${p.slug}` },
    ],
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900" dir="rtl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c") }}
      />

      <header className="bg-white border-b border-slate-200">
        <nav className="max-w-4xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-black text-blue-950">
            My<span className="text-amber-500">Pro</span>Web
          </Link>
          <div className="flex gap-6 font-bold text-blue-950 text-sm">
            <Link href="/portfolio" className="hover:text-amber-500 transition-colors">نمونه‌کارها</Link>
            <Link href="/contact" className="hover:text-amber-500 transition-colors">تماس با ما</Link>
          </div>
        </nav>
      </header>

      <article className="max-w-4xl mx-auto px-6 py-10">
        <nav aria-label="مسیر صفحه" className="text-sm text-slate-500 mb-6">
          <Link href="/" className="hover:text-amber-600">خانه</Link>
          <span className="mx-2">/</span>
          <Link href="/portfolio" className="hover:text-amber-600">نمونه‌کارها</Link>
        </nav>

        <h1 className="text-2xl md:text-3xl font-black text-blue-950 leading-relaxed mb-6">{p.title}</h1>

        <div className="w-full rounded-2xl overflow-hidden bg-black mb-8">
          <video
            src={p.video}
            poster={videoPoster(p.video)}
            preload="metadata"
            controls
            playsInline
            aria-label={p.title}
            className="w-full max-h-[420px] object-contain"
          />
        </div>

        <div className="space-y-4 text-base md:text-lg leading-loose text-slate-700">
          {blocks.map((b, i) =>
            b.type === "p" ? (
              <p key={i}>{b.items[0]}</p>
            ) : (
              <ul key={i} className="space-y-3 list-disc pr-6">
                {b.items.map((it, j) => (
                  <li key={j}>{it}</li>
                ))}
              </ul>
            )
          )}
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          {p.liveLink && (
            <a
              href={p.liveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl bg-blue-950 text-white font-bold hover:bg-blue-800 transition-colors"
            >
              مشاهده دموی زنده
            </a>
          )}
          <a
            href="https://wa.me/989194077618"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-xl bg-amber-500 text-blue-950 font-black hover:bg-amber-400 transition-colors"
          >
            مشاوره رایگان در واتس‌اپ
          </a>
        </div>

        <section className="mt-14">
          <h2 className="text-xl font-black text-blue-950 mb-4">نمونه‌کارهای دیگر</h2>
          <ul className="grid md:grid-cols-2 gap-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/portfolio/${o.slug}`}
                  className="block p-4 rounded-xl bg-white border border-slate-200 text-blue-950 font-bold hover:border-amber-500 transition-colors"
                >
                  {o.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </article>

      <footer className="py-6 text-center text-sm text-slate-500">
        تمامی حقوق این سایت متعلق به «هوشمندسازی مای پرو وب» است.
      </footer>
    </main>
  );
}