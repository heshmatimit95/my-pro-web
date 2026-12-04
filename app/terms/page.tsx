import type { Metadata } from "next";
import Link from "next/link";
const OG_IMAGE =
  "https://res.cloudinary.com/ljt42uzz/image/upload/c_fill,w_1200,h_630,f_jpg,q_auto/v1796417719/logo_6.png";
// متادیتای اختصاصی این صفحه (عنوان، توضیح و canonical خودش)
export const metadata: Metadata = {
  title: "شرایط و مسیر همکاری | مای پرو وب",
  description:
    "مدل پرداخت مرحله‌ای، پشتیبانی یک‌ماهه پس از تحویل و تعهدات طرفین در همکاری با مای پرو وب.",
  alternates: { canonical: "https://myproweb.ir/terms" },
};

const items = [
  {
    no: "۰۱",
    title: "پرداخت مرحله‌ای",
    text: "پرداخت در سه مرحله انجام می‌شود: ۳۰٪ پیش‌پرداخت برای شروع کار، ۳۰٪ پس از تحویل و تأیید نمونه اولیه، و ۴۰٪ پس از تحویل نهایی. فایل‌ها و دسترسی‌های نهایی پس از پرداخت مرحله‌ی آخر تحویل داده می‌شوند.",
  },
  {
    no: "۰۲",
    title: "توافق مکتوب پیش از شروع",
    text: "پیش از شروع، فهرست امکانات پروژه، زمان تحویل و هزینه به‌صورت مکتوب توافق می‌شود. موارد خارج از این فهرست، جداگانه برآورد و پس از تأیید شما انجام می‌شوند.",
  },
  {
    no: "۰۳",
    title: "تأیید تحویل",
    text: "پس از تحویل نهایی، ۷ روز فرصت دارید ایرادها را اعلام کنید. ایرادهای مربوط به فهرست توافق‌شده رایگان رفع می‌شوند. در صورت اعلام‌نشدن ایراد در این مدت، پروژه تأییدشده در نظر گرفته می‌شود.",
  },
  {
    no: "۰۴",
    title: "پشتیبانی پس از تحویل",
    text: "یک ماه پشتیبانی رایگان برای رفع خطا و پاسخ به سؤال‌ها همراه با آموزش (فیلم یا جلسه) ارائه می‌شود. پس از آن، در صورت نیاز می‌توانید قرارداد نگهداری و توسعه ببندید.",
  },
  {
    no: "۰۵",
    title: "تعهدات طرفین",
    text: "مشتری اطلاعات و دسترسی‌های لازم برای انجام کار را به‌موقع در اختیار می‌گذارد. من از داده‌های کسب‌وکار شما فقط برای انجام همین پروژه استفاده می‌کنم و آن‌ها را در اختیار شخص ثالث قرار نمی‌دهم.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0b2447] py-12 px-4 md:px-6" dir="rtl">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-black text-white text-center mb-10">
          شرایط و <span className="text-amber-500">مسیر همکاری</span>
        </h1>

        <div className="bg-white/5 border border-white/10 backdrop-blur-lg rounded-3xl p-6 md:p-10 shadow-2xl">
          <p className="text-slate-300 text-center mb-10 text-base md:text-lg leading-relaxed">
            شرایط همکاری از ابتدا روشن است تا هر دو طرف بدانند چه چیزی، کی و با چه هزینه‌ای تحویل داده می‌شود.
          </p>

          <div className="space-y-10">
            {items.map((it) => (
              <section key={it.no} className="flex flex-col items-center text-center">
                <div className="flex items-center gap-3 mb-4 justify-center">
                  <span className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-500 text-black font-black text-lg">
                    {it.no}
                  </span>
                  <h2 className="text-xl md:text-2xl font-bold text-white">{it.title}</h2>
                </div>
                <p className="text-slate-300 leading-relaxed text-sm md:text-base">{it.text}</p>
              </section>
            ))}
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/"
            className="inline-block px-8 py-3 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-full transition-all text-sm md:text-base"
          >
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    </div>
  );
}
