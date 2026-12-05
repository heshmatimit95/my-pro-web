import type { Metadata } from "next";
import "./globals.css";
import Analytics from "../components/Analytics";

// عنوان و توضیح مشترک (عنوان کوتاه‌تر تا در گوگل بریده نشود)
const SITE_TITLE = "خودکارسازی کارهای تکراری | داشبورد اکسل و وب‌اپلیکیشن | MyProWeb";
const SITE_DESC =
  "کارهای تکراری کسب‌وکار خود را خودکار کنید: تبدیل داده‌های اکسل به داشبورد مدیریتی، وب‌اپلیکیشن و سایت اختصاصی. مشاوره و محاسبه‌ی رایگان زمان قابل آزادسازی.";
const OG_IMAGE =
  "https://res.cloudinary.com/ljt42uzz/image/upload/c_fill,w_1200,h_630,f_jpg,q_auto/v1796417719/logo_6.png";

// تعریف متادیتا
// (کلمات کلیدی meta keywords حذف شد: گوگل آن را نادیده می‌گیرد)
export const metadata: Metadata = {
  metadataBase: new URL("https://myproweb.ir"),
  title: SITE_TITLE,
  description: SITE_DESC,
  applicationName: "MyProWeb",
  // نکته: canonical و og:url عمومی عمداً اینجا نیست؛ هر صفحه مال خودش را در متادیتای خودش دارد.
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESC,
    type: "website",
    siteName: "MyProWeb",
    locale: "fa_IR",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "MyProWeb | داشبورد اکسل و وب‌اپلیکیشن",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESC,
    images: [OG_IMAGE],
  },
};

// داده‌ی ساختاریافته (برای همه صفحات): نام برند یکدست «MyProWeb / مای پرو وب»
const orgSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://myproweb.ir/#website",
      url: "https://myproweb.ir",
      name: "MyProWeb",
      alternateName: ["مای پرو وب", "MyProWeb.ir"],
      inLanguage: "fa-IR",
    },
    {
      "@type": "ProfessionalService",
      "@id": "https://myproweb.ir/#business",
      name: "MyProWeb",
      alternateName: "مای پرو وب",
      url: "https://myproweb.ir",
      description:
        "خودکارسازی کارهای تکراری با داشبورد اکسل و وب‌اپلیکیشن سفارشی",
      areaServed: "IR",
      email: "myproweb56@gmail.com",
      sameAs: [
        "https://www.linkedin.com/in/azam-heshmati-b6604b141",
        "https://rubika.ir/@gloriiia",
        "https://t.me/myproweb56",
        "https://instagram.com/myproweb.ir",
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema).replace(/</g, "\\u003c") }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
