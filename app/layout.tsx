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
export const metadata: Metadata = {
  metadataBase: new URL("https://myproweb.ir"),
  title: SITE_TITLE,
  description: SITE_DESC,
  keywords: [
    "هوشمندسازی کسب‌وکار",
    "طراحی نرم افزار هوشمند با اکسل",
    "اتوماسیون هوشمند فرآیندها",
    "طراحی داشبورد مدیریتی",
    "سیستم مدیریت سفارشات آنلاین",
    "طراحی سایت وردپرس فروشگاهی",
    "طراحی سایت فروشگاهی با وردپرس",
    "طراحی وب سایت اختصاصی",
    "وب اپلیکیشن",
    "Business Automation",
    "WordPress E-commerce Development",
    "Custom Web Design",
    "Intelligent Excel Solutions",
    "MyProWeb",
    "PWA"
  ],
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
        alt: "لوگو و هویت بصری MyProWeb | هوشمندسازی کسب‌وکار و داشبورد اکسل",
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

// داده‌ی ساختاریافته‌ی کسب‌وکار (برای همه صفحات)
const orgSchema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "هوشمندسازی مای پرو وب",
  alternateName: "MyProWeb",
  url: "https://myproweb.ir",
  description: "طراحی سایت اختصاصی، اتوماسیون کسب‌وکار و داشبوردهای مدیریتی اکسل",
  areaServed: "IR",
  email: "myproweb56@gmail.com",
  sameAs: [
    "https://www.linkedin.com/in/azam-heshmati-b6604b141",
    "https://rubika.ir/@gloriiia",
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