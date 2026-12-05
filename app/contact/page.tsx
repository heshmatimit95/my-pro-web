import type { Metadata } from "next";
import Link from "next/link";

const CONTACT_OG_IMAGE =
  "https://res.cloudinary.com/ljt42uzz/image/upload/c_fill,w_1200,h_630,f_jpg,q_auto/v1796417719/logo_6.png";

const LOGO_URL =
  "https://res.cloudinary.com/ljt42uzz/image/upload/v1796417719/logo_6.png";

// فایل: app/contact/page.tsx
// متادیتای اختصاصی این صفحه (عنوان، توضیح و canonical خودش)
export const metadata: Metadata = {
  title: "تماس با مای پرو وب | مشاوره‌ی رایگان خودکارسازی",
  description:
    "راه‌های ارتباط با مای پرو وب: واتس‌اپ، تلگرام، اینستاگرام و ایمیل. پاسخ‌گویی در روزهای کاری ۹ صبح تا ۶ عصر.",
  alternates: { canonical: "https://myproweb.ir/contact" },
  openGraph: {
    title: "تماس با مای پرو وب | مشاوره‌ی رایگان خودکارسازی",
    description:
      "راه‌های ارتباط با مای پرو وب: واتس‌اپ، تلگرام، اینستاگرام و ایمیل. پاسخ‌گویی در روزهای کاری ۹ صبح تا ۶ عصر.",
    url: "https://myproweb.ir/contact",
    siteName: "MyProWeb",
    locale: "fa_IR",
    type: "website",
    images: [
      {
        url: CONTACT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "لوگوی مای پرو وب | ارتباط و مشاوره رایگان",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "تماس با مای پرو وب | مشاوره‌ی رایگان خودکارسازی",
    description:
      "راه‌های ارتباط با مای پرو وب: واتس‌اپ، تلگرام، اینستاگرام و ایمیل. پاسخ‌گویی در روزهای کاری ۹ صبح تا ۶ عصر.",
    images: [CONTACT_OG_IMAGE],
  },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#0b2447] py-14 sm:py-20 px-4 sm:px-6" dir="rtl">
      <div className="max-w-3xl mx-auto">

        {/* لوگو و تیتر صفحه */}
        <div className="text-center mb-12">
          <Link
            href="/"
            className="inline-flex items-center gap-3 mb-6 px-4 py-2 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-500/50 transition-colors"
          >
            <img
              src={LOGO_URL}
              alt="لوگوی مای پرو وب"
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-contain bg-slate-950/70 p-1 shrink-0"
            />
            <span className="text-base sm:text-lg font-black text-white">
              My<span className="text-amber-500">Pro</span>Web
            </span>
          </Link>

          <h1 className="text-3xl font-black text-white mb-4">
            ارتباط با <span className="text-amber-500">مای پرو وب</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            کارهای تکراری‌ات را برایم بنویس؛ بررسی می‌کنم کدام بخشش را می‌شود با اکسل یا وب‌اپلیکیشن خودکار کرد.
          </p>
        </div>

        {/* کارت تماس */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-lg rounded-[2rem] p-6 sm:p-8 md:p-12 shadow-2xl">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-8">
              <ContactItem label="تلگرام" value="@myproweb56" href="https://t.me/myproweb56" />
              <ContactItem label="اینستاگرام" value="@myproweb.ir" href="https://instagram.com/myproweb.ir" />
              <ContactItem label="ایمیل" value="myproweb56@gmail.com" href="mailto:myproweb56@gmail.com" />
            </div>
            <div className="flex flex-col justify-center border-t md:border-t-0 md:border-r border-white/10 pt-8 md:pt-0 pr-0 md:pr-8">
              <h2 className="text-white font-bold text-xl mb-4">ساعات کاری</h2>
              <p className="text-blue-200 font-bold leading-relaxed">
                در روزهای کاری از ساعت ۹ صبح تا ۶ عصر به پیام‌ها و سؤال‌های شما پاسخ می‌دهم.
              </p>
              <div className="mt-8 p-4 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-500 text-sm">
                همکاری به‌صورت آنلاین و از راه دور و برای سراسر ایران انجام می‌شود.
              </div>
            </div>
          </div>
        </div>

        {/* دکمه بازگشت */}
        <div className="mt-12 text-center">
          <Link
            href="/"
            className="inline-block px-8 py-3 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-full transition-all transform hover:scale-105"
          >
            بازگشت به صفحه اصلی
          </Link>
        </div>

      </div>
    </div>
  );
}

function ContactItem({ label, value, href }: { label: string; value: string; href?: string }) {
  const cls = "text-white font-bold text-lg hover:text-amber-500 transition-colors break-all";
  return (
    <div>
      <p className="text-slate-400 text-sm mb-1">{label}</p>
      {href ? (
        <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={cls}>
          {value}
        </a>
      ) : (
        <p className={cls}>{value}</p>
      )}
    </div>
  );
}