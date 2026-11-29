"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import dynamic from "next/dynamic";
import { MessageCircle } from 'lucide-react';
import { IoLogoWhatsapp } from "react-icons/io";
import { SiTelegram } from "react-icons/si";
import { FaLinkedin } from 'react-icons/fa';
import Footer from "../../components/Footer";
import Counter from "../../components/Counter";
import { projects as externalProjects } from './projectsData'; // ایمپورت کردن داده‌ها

// مودال استعلام قیمت فقط هنگام باز شدن بارگذاری می‌شود (صفحه سبک‌تر بالا می‌آید)
const ProjectEstimator = dynamic(() => import('@/components/ProjectEstimator'), { ssr: false });

// ---------- بهینه‌سازی سرعت (Cloudinary + لود تنبل) ----------
// تصویر: فرمت و کیفیت خودکار + عرض مناسب، به‌جای فایل PNG اصلی و سنگین
const optImg = (url: string, t: string = "w_600") =>
  url.includes("/image/upload/") && !url.includes(`/upload/f_auto`)
    ? url.replace("/image/upload/", `/image/upload/f_auto,q_auto,${t}/`)
    : url;

// ویدیو: نسخه سبک‌تر برای کارت‌ها (کیفیت اقتصادی + عرض کوچک‌تر)
const optVideo = (url: string, t: string = "w_480") =>
  url.includes("/video/upload/f_auto,q_auto/")
    ? url.replace("/video/upload/f_auto,q_auto/", `/video/upload/f_auto,q_auto:eco,${t}/`)
    : url;

// پوستر ویدیو: فریم اول همان ویدیو، ساخته‌شده توسط خود Cloudinary
const videoPoster = (url: string) =>
  url.includes("/video/upload/")
    ? url
        .replace(/\/video\/upload\/[^/]*\//, "/video/upload/so_0,q_auto,w_480/")
        .replace(/\.(mp4|mov|webm)$/i, ".jpg")
    : "";

// ویدیو فقط وقتی نزدیک صفحه‌ی نمایش شد دانلود و پخش می‌شود و بیرون از دید متوقف می‌شود
function LazyVideo({ src, poster, className }: { src: string; poster?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: "200px", threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={active ? src : undefined}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      className={className}
    />
  );
}

const cloudinaryThumbnails: Record<string, string> = {
  "lidera.mp4": "https://res.cloudinary.com/<cloud-name>/image/upload/f_auto,q_auto/LINK_1",
"shaho3.mp4": "https://res.cloudinary.com/<cloud-name>/image/upload/f_auto,q_auto/LINK_2",
  "asil.mp4": "https://res.cloudinary.com/<cloud-name>/image/upload/f_auto,q_auto/LINK_3",
   "gold-3.mp4": "https://res.cloudinary.com/<cloud-name>/image/upload/f_auto,q_auto/LINK_4",
  "SHIS.mp4": "https://res.cloudinary.com/<cloud-name>/image/upload/f_auto,q_auto/LINK_5",
  "BPMRS.mp4": "https://res.cloudinary.com/<cloud-name>/image/upload/f_auto,q_auto/LINK_6",
  "AMAR.mp4": "https://res.cloudinary.com/<cloud-name>/image/upload/f_auto,q_auto/LINK_7",
  "pharma-sales.mp4": "https://res.cloudinary.com/<cloud-name>/image/upload/f_auto,q_auto/LINK_8",
  "sales-performance.mp4": "https://res.cloudinary.com/<cloud-name>/image/upload/f_auto,q_auto/LINK_9",
};

const getThumbnailUrl = (videoPath: string) => {
  if (!videoPath || videoPath === "coming-soon") return "";
  // اولویت با فریم اولِ همان ویدیو که Cloudinary می‌سازد (سبک و بدون نیاز به لینک دستی)
  const auto = videoPoster(videoPath);
  if (auto) return auto;
  if (cloudinaryThumbnails[videoPath] && !cloudinaryThumbnails[videoPath].includes("<cloud-name>")) {
    return cloudinaryThumbnails[videoPath];
  }
  const cleanUrl = videoPath.split("?")[0];
  const fileName = cleanUrl.split("/").pop()?.replace(/^\/+/, "") || "";
  if (cloudinaryThumbnails[fileName] && !cloudinaryThumbnails[fileName].includes("<cloud-name>")) {
    return cloudinaryThumbnails[fileName];
  }
  return `https://myproweb.ir/thumbnails/${fileName.replace(/\.mp4$/i, ".jpg")}`;
};

const getVideoContentUrl = (videoPath: string) => {
  if (!videoPath) return "";
  if (/^https?:\/\//i.test(videoPath)) {
    return videoPath;
  }
  return `https://myproweb.ir/${videoPath.replace(/^\/+/, "")}`;
};

const projects = [
{ 
    id: 1, 
    title: "پلتفرم جامع مدیریت تور و لیدری (لیدرا)", 
    desc: "مدیریت هوشمند تورها، پکیج‌ها، ثبت‌نام مسافران و امور مالی", 
    video: "https://res.cloudinary.com/ljt42uzz/video/upload/f_auto,q_auto/v1795474610/lidera.mp4", 
    liveLink: "https://lidera.ir", 
    liveLinkLabel: "مشاهده سایت زنده لیدرا",
    fullDetail: `پراکندگی اطلاعات تورها، پیگیری دستی ثبت‌نام‌ها و حساب‌وکتاب‌های زمان‌بر، چالش اصلی لیدرها و برگزارکنندگان تور است. لیدرا یک پلتفرم چندمستأجره و هوشمند است که تمام فرآیندهای اجرای تور را در یک محیط یکپارچه گرد هم می‌آورد.

قابلیت‌های کلیدی پلتفرم:
🔹 دستیار هوشمند ساخت برنامه سفر: تولید و اصلاح سریع برنامه سفر، پکیج‌ها و کپشن معرفی تور با هوش مصنوعی، همراه با بخش «از من بپرس».
🔹 پاسخ‌گویی هوشمند و فرم مسافر: پاسخ‌گویی خودکار به سؤالات مسافر درباره قیمت، هتل، خدمات و ثبت‌نام بر اساس اطلاعات همان تور.
🔹 مدیریت مالی و تحلیل سودآوری: پیگیری مبلغ وصول‌شده، بیعانه و معوق، ثبت هزینه‌ها و محاسبه سود پیش‌بینی‌شده و نقطه سربه‌سر هر تور.

این پلتفرم با نظم‌دهی به عملیات و کاهش پیگیری‌های تکراری، سرعت اجرا و دقت مدیریت هر تور را به شکل چشمگیری افزایش می‌دهد.`, 
    color: "from-emerald-500 to-teal-700"
  },

  { 
    id: 2, 
    title: "پلتفرم گردشگری شاهو تور", 
    desc: "رزرو آنلاین تورهای داخلی، طبیعت‌گردی و اقامتگاه", 
    video: "https://res.cloudinary.com/ljt42uzz/video/upload/f_auto,q_auto/v1795292021/shaho3.mp4",
    liveLink: "https://shahotour.ir",
    fullDetail: `در صنعت گردشگری، ارائه اطلاعات شفاف و فرآیند رزرو سریع، کلید تبدیل بازدیدکننده به مشتری است. وب‌سایت شاهو یک پلتفرم پویا برای معرفی، مدیریت و فروش پکیج‌های تور داخلی و خارجی است.

قابلیت‌های کلیدی سیستم:
🔹   دموی اولیه مدیریت داینامیک تورها: امکان تعریف پکیج‌های مسافرتی، زمان‌بندی حرکت، ظرفیت هتل‌ها و نرخ‌گذاری هوشمند بر اساس فصول.
🔹 درگاه پرداخت و ررزواسیون آنلاین: فرآیند کاملاً خودکار ثبت‌نام مسافران، تایید مدارک و صدور آنی بلیط و واچر هتل.
🔹 پنل کاربری تخصصی: فضای اختصاصی برای مسافران جهت پیگیری سوابق سفرها، تراکنش‌های مالی و دریافت اطلاعیه‌های سفر.

این پروژه یک راهکار فول‌استک برای آژانس‌های مسافرتی است که زنجیره فروش سنتی را به یک موتور درآمدزایی آنلاین تبدیل می‌کند.`, 
    color: "from-green-500 to-emerald-700",
  },

  { 
    id: 3, 
    title: "سیستم هوشمند مدیریت رستوران (اصیل)", 
    desc: "اتوماسیون کامل سفارشات آنلاین، سالن و آشپزخانه", 
    video: "https://res.cloudinary.com/ljt42uzz/video/upload/f_auto,q_auto/v1795292187/asil.mp4", 
    liveLink: "coming-soon", 
    liveLinkLabel: "مشاهده نسخه دمو و تست پنل کاربری",
    fullDetail: `مدیریت هم‌زمان و مانیتورینگ دقیق فرآیندها، چالش اصلی رستوران‌های بزرگ و زنجیره‌ای است. این سیستم یک پلتفرم اتوماسیون جامع است که تمام بخش‌های عملیاتی را یکپارچه می‌کند.

قابلیت‌های کلیدی سیستم:
🔹 پایش آنی سفارشات: تفکیک و هدایت هوشمند سفارش‌های آنلاین، بیرون‌بر و حضوری به تفکیک میزها.
🔹 مدیریت زنجیره آشپزخانه: ارسال آنی جزییات سفارش به مانیتورهای آشپزخانه و بخش بسته‌بندی جهت افزایش سرعت سرویس‌دهی.
🔹 گزارش‌گیری مالی و لحظه‌ای: داشبورد تحلیل فروش روزانه، سودآوری اقلام منو و صدور خودکار فاکتورهای آنلاین.

این سیستم با حذف خطاهای انسانی در ثبت سفارش، تجربه مشتری و بهره‌وری نیروی کار را به حداکثر می‌رساند.`, 
    color: "from-blue-500 to-blue-700"
  },

  { 
    id: 4, 
    title: "داشبورد هوشمند ارزی و مالی اکسل", 
    desc: "تحلیل خودکار بازار دلار و طلا به ۴ زبان", 
    video: "https://res.cloudinary.com/ljt42uzz/video/upload/f_auto,q_auto/v1795292133/gold-3.mp4", 
    fullDetail: `داشبورد مدیریتی در اکسل با قابلیت وب‌اسکرپینگ و دریافت لحظه‌ای نرخ دلار و طلا. این پروژه مجهز به موتور تحلیل هوشمند (باکس بنفش تایپ متحرک)، آرشیو خودکار سوابق قیمت و معماری منحصربه‌فرد مولتی‌لنگوئیج است که کل محیط داشبورد، چیدمان فیزیکی باکس‌ها (Mirroring) و نمودارها را به صورت آنی بین ۴ زبان فارسی، انگلیسی، فرانسه و آلمانی سوئیچ می‌کند.`, 
    color: "from-amber-400 to-orange-600" 
  },
  {
    id: 5, 
    title: "سیستم مدیریت دارایی (SHIS)", 
    desc: "مدیریت هوشمند دارایی‌های IT و تجهیزات سازمانی", 
    video: "https://res.cloudinary.com/ljt42uzz/video/upload/f_auto,q_auto/v1795291297/SHIS.mp4", 
    fullDetail: `در سازمان‌های بزرگ، ردیابی دقیق تجهیزات سخت‌افزاری و نرم‌افزاری پرسنل همواره یک چالش جدی است. سیستم SHIS راهکاری جامع و متمرکز برای مدیریت هوشمند این دارایی‌هاست؛ فراتر از یک لیست سنتی و ساده.

قابلیت‌های کلیدی سیستم:
🔹 بازیابی آنی اطلاعات: استخراج کامل مشخصات فنی سخت‌افزار (CPU، RAM، Storage و تجهیزات جانبی) تنها با جستجوی کد ملی یا نام پرسنل.
🔹 پایگاه داده متمرکز: تجمیع داده‌های پراکنده شبکه و سازمان در یک بانک اطلاعاتی ساختاریافته، امن و بهینه.
🔹 رابط کاربری (UI) پیشرفته: طراحی محیطی کاربرپسند و پویا که مدیریت و تحلیل داده‌های سنگین را برای واحد IT و پشتیبانی ساده می‌کند.

این پروژه اثبات می‌کند که چگونه می‌توان با معماری هوشمندانه پایگاه داده، نیاز سازمان به نرم‌افزارهای گران‌قیمت ERP را برطرف کرد.`, 
    color: "from-blue-500 to-blue-700" 
  },
  { 
    id: 6, 
    title: "سیستم گزارش‌گیری  BPMRS", 
    desc: "سیستم گزارش‌گیری مدیریت فرآیندها BPMRS", 
    video: "https://res.cloudinary.com/ljt42uzz/video/upload/f_auto,q_auto/v1795292107/BPMRS.mp4", 
    fullDetail: `مدیریت سازمان‌های بزرگ بدون داشتن دیدِ فرآیندی جامع غیرممکن است. پلتفرم BPMRS راهکاری یکپارچه برای مانیتورینگ و ارزیابی دقیق فرآیندها و زیرفرآیندهای سازمانی است که کنترل کاملی از مدل‌سازی تا اجرای عملیاتی به مدیران می‌دهد.

ویژگی‌های شاخص این سیستم:
🔹  قابلیت نمایش و رهگیری آنی گردش کار (Workflow) هر فرآیند تنها با یک کلیک.
🔹 سنجش سطح بلوغ فرآیندی: ارزیابی و تحلیل هوشمند میزان پختگی و اثربخشی فرآیندها در بخش‌های مختلف سازمان.
این ابزار با ترکیب خلاقانه منطق فرآیندی، اکسل را به یک موتور قدرتمند BPMS تبدیل کرده تا شکاف بین "طراحی فرآیند" و "اجرای عملیاتی" کاملاً پر شود.`, 
    color: "from-indigo-500 to-purple-700" 
  },
  { 
    id: 7, 
    title: "پروژه MAP (تحلیل نظام پیشنهادات)", 
    desc: "پاکسازی داده‌های انبوه و داشبورد مدیریتی نظام پیشنهادات", 
    video: "https://res.cloudinary.com/ljt42uzz/video/upload/f_auto,q_auto/v1795290772/AMAR.mp4", 
    fullDetail: `در سازمان‌های بزرگ، داده‌های خام معمولاً نامنظم، پراکنده و آشفته هستند. نرم‌افزار MAP راهکاری هوشمند و اختصاصی است که برای نظام پیشنهادات شرکت مخابرات طراحی کرده‌ام تا داده‌های کثیف را به تصمیمات استراتژیک مدیریتی تبدیل کند.

قابلیت‌های کلیدی این سیستم:
🔹 پاکسازی و آماده‌سازی داده‌ها (ETL): فرآیند خودکارسازی یکپارچه‌سازی داده‌های حجیم و نامنظم با استفاده از Power Query.
🔹 مدل‌سازی پیشرفته و امتیازدهی: بهره‌گیری از پایگاه داده Power Pivot و فرمول‌نویسی داینامیک جهت ارزیابی و امتیازدهی هوشمند پیشنهادات.
🔹 داشبورد مدیریتی پویا: بصری‌سازی پیشرفته شاخص‌های کلیدی عملکرد (KPIs) جهت تسهیل تصمیم‌گیری‌های کلان برای مدیران ارشد.

این سیستم اثبات می‌کند که با معماری درست ابزارها، می‌توان از دلِ آشفتگیِ داده‌های سازمانی، گنجینه‌ای از مسیرهای موفقیت استخراج کرد.`, 
    color: "from-amber-400 to-orange-600" 
  },
  { 
    id: 8, 
    title: "گزارش تحلیلی فروش و زنجیره تأمین شرکت پخش دارو", 
    desc: "کنترل موجودی هوشمند و تحلیل زنجیره تأمین دارو", 
    video: "https://res.cloudinary.com/ljt42uzz/video/upload/f_auto,q_auto/v1795291998/pharma-sales.mp4", 
    fullDetail: `در صنایع حساس مانند پخش و توزیع دارو، مدیریت دقیق زنجیره تأمین و پیش‌بینی تقاضا اهمیت حیاتی دارد. این داشبورد تحلیلی ابزاری قدرتمند برای پایش لحظه‌ای فرآیندهای فروش و بهینه‌سازی انبارداری است.

قابلیت‌های کلیدی این سیستم:
🔹 کنترل هوشمند موجودی: مانیتورینگ آنلاین وضعیت انبارها جهت جلوگیری از رسوب کالا یا مواجهه با کسریِ اقلام دارویی استراتژیک.
🔹 تحلیل رفتار بازار و فروش: شناسایی محصولات پرفروش، ارزیابی عملکرد مناطق جغرافیایی و پایش حاشیه سود کانال‌های توزیع.
🔹 داشبورد مدیریتی پویا: نمایش شاخص‌های کلیدی زنجیره تأمین (KPIs) در قالبی کاملاً بصری جهت اتخاذ تصمیمات سریع و دقیق.

این پروژه نشان می‌دهد که چگونه می‌توان با یکپارچه‌سازی داده‌های فروش، بهره‌وری عملیاتی را در سیستم‌های توزیع مویرگی به حداکثر رساند.`, 
    color: "from-green-500 to-emerald-700" 
  },
  { 
    id: 9, 
    title: "داشبورد داینامیک مانیتورینگ عملکرد مراکز فروش (Sales Performance Dashboard)", 
    desc: "پایش هوشمند عملکرد, تحلیل روندها و رتبه‌بندی خودکار مراکز", 
    video: "https://res.cloudinary.com/ljt42uzz/video/upload/f_auto,q_auto/v1795292096/sales-performance.mp4", 
    fullDetail: ` ارزیابی دقیق و سریع عملکرد دفاتر و مراکز فروش یک ضرورت است. این داشبورد تخصصی به جای گزارش‌های متنی و سنتی طولانی، وضعیت سلامت عملیاتی و بازدهی هر مرکز را در یک نگاه به تصویر می‌کشد.

قابلیت‌های کلیدی این سیستم:
🔹 پایش لحظه‌ای KPIها: مانیتورینگ  شاخص‌های کلیدی عملکرد و مقایسه آنی و هوشمند خروجی با اهداف (Targets) تعیین‌شده.
🔹 تحلیل روند (Trend Analysis): بررسی صعودی یا نزولی بودن عملکرد مراکز در بازه‌های زمانی مختلف جهت پیش‌بینی‌های دقیق‌تر بازار.
🔹 سیستم رتبه‌بندی خودکار: شناسایی هوشمند مراکز برتر و تفکیک نقاط نیازمند بهبود جهت تخصیص بهینه منابع و بودجه.

این سیستم با حذف فرآیندهای تحلیل دستی، سرعت و دقت تصمیم‌گیری مدیران ارشد را در مدیریت شبکه و خدمات به شدت افزایش داده است.`, 
    color: "from-green-500 to-emerald-700" 
  },

];

const VideoSchemas = () => {
  const schemas = projects
    .filter(p => p.video && p.video !== "coming-soon")
    .map(p => ({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      "name": p.title,
      "description": p.desc,
      "thumbnailUrl": [getThumbnailUrl(p.video)],
      "uploadDate": "2026-07-12T12:00:00+03:30",
      "contentUrl": getVideoContentUrl(p.video),
      "embedUrl": "https://myproweb.ir/"
    }));

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
};

export default function Portfolio() {
  // --- وضعیت‌های اصلی (States) ---
  const [isEstimatorOpen, setIsEstimatorOpen] = useState(false);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
  const [dailyHours, setDailyHours] = useState<number>(0);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);

  // بستن مودال استعلام قیمت با کلید Esc
  useEffect(() => {
    if (!isEstimatorOpen) return;
    const onKey = (ev: KeyboardEvent) => { if (ev.key === "Escape") setIsEstimatorOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isEstimatorOpen]);

  // بستن منوی موبایل بعد از کلیک روی یک گزینه
  const closeMenu = (e: React.MouseEvent<HTMLElement>) => {
    (e.currentTarget.closest("details") as HTMLDetailsElement | null)?.removeAttribute("open");
  };

  const handleFormSubmit = async (formData: any) => {
    const response = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const result = await response.json();
    if (response.ok) {
      alert("ممنون! ثبت شد.");
    } else {
      alert("خطا: " + result.error);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50" dir="rtl">
      <div>
        <VideoSchemas /> {/* کدهای سئو ویدیوها اینجا رندر می‌شوند */}
        {/* بقیه المان‌های چیدمان پورتفولیوی تو */}
      </div>

      {/* هدر */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white backdrop-blur-md border-b border-slate-200">
        <nav className="max-w-6xl mx-auto px-8 py-4 flex justify-between items-center">
          <div className="text-2xl font-black text-blue-950">My<span className="text-amber-500">Pro</span>Web</div>
          
          <div className="hidden md:flex gap-6 font-bold text-blue-950 items-center">
            <Link href="/" className="hover:text-amber-500 transition-colors">خانه</Link>
            <a href="#projects" className="hover:text-amber-500 transition-colors">پروژه‌ها</a>
            <a href="#consulat" className="hover:text-amber-500 transition-colors">مشاوره رایگان</a>
            <a href="#result" className="hover:text-amber-500 transition-colors">نتایج ملموس</a>
            <Link href="/terms" className="hover:text-amber-500 transition-colors">مسیر همکاری</Link>
            <Link href="/contact" className="hover:text-amber-500 transition-colors">تماس با ما</Link>
            
            <button 
              onClick={() => setIsEstimatorOpen(true)} 
              className="bg-amber-500 text-white px-6 py-2.5 rounded-full font-black hover:bg-blue-950 transition-all shadow-lg"
            >
              استعلام قیمت
            </button>
          </div>
          {/* منوی موبایل: با details کار می‌کند و برای باز شدن به جاوااسکریپت نیاز ندارد */}
          <details className="md:hidden group">
            <summary
              aria-label="منو"
              className="list-none cursor-pointer p-2 text-blue-950 [&::-webkit-details-marker]:hidden"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 group-open:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" /></svg>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 hidden group-open:block" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </summary>
            <div className="absolute top-full left-0 right-0 border-t border-slate-200 bg-white px-8 py-4 flex flex-col gap-4 font-bold text-blue-950 shadow-lg">
            <Link href="/" onClick={closeMenu} className="hover:text-amber-500 transition-colors">خانه</Link>
            <a href="#projects" onClick={closeMenu} className="hover:text-amber-500 transition-colors">پروژه‌ها</a>
            <a href="#consulat" onClick={closeMenu} className="hover:text-amber-500 transition-colors">مشاوره رایگان</a>
            <a href="#result" onClick={closeMenu} className="hover:text-amber-500 transition-colors">نتایج ملموس</a>
            <Link href="/terms" onClick={closeMenu} className="hover:text-amber-500 transition-colors">مسیر همکاری</Link>
            <Link href="/contact" onClick={closeMenu} className="hover:text-amber-500 transition-colors">تماس با ما</Link>
            <button onClick={(e) => { closeMenu(e); setIsEstimatorOpen(true); }} className="bg-amber-500 text-white px-6 py-2.5 rounded-full font-black">استعلام قیمت</button>
            </div>
          </details>
        </nav>
      </header>

      {/* مودال استعلام قیمت (خارج از هدر و ناف قرار دارد) */}
      {isEstimatorOpen && (
        <div className="fixed inset-0 z-[100] bg-blue-950/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsEstimatorOpen(false)}>
          <div className="relative w-full max-w-lg" onClick={(ev) => ev.stopPropagation()}>
            {/* کانتینر سفید مودال */}
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
              <ProjectEstimator onClose={() => setIsEstimatorOpen(false)} />
            </div>
          </div>
        </div>
      )}

      {/* این بخشِ آبی‌رنگِ صفحه است */}
      <section className="py-25 bg-[#0b2447] text-center overflow-hidden">
        {/* تیتر پروژه‌های سودآور با رنگ سفید و نارنجی */}
        <motion.h1 
          className="text-3xl md:text-3xl font-black mb-8 select-none"
          initial={{ opacity: 0, scale: 0.5 }}
          whileInView={{ opacity: 1, scale: 1 }}
          animate={{ y: [0, -15, 0] }}
          transition={{
            default: { type: "spring", stiffness: 300, damping: 10 },
            y: {
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }
          }}
        >
          <span className="text-white">نمونه‌کارهای </span>
          <span className="text-amber-500">طراحی سایت و داشبورد هوشمند اکسل</span>
        </motion.h1>

        {/* باکس متحرک که به صورت خودکار خودش را نشان می‌دهد */}
        <div className="max-w-3xl mx-auto px-3">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
            className="relative p-12 bg-white/5 border border-white/10 rounded-[3rem] backdrop-blur-lg shadow-2xl"
          >
            <div className="space-y-4">
              <h3 className="text-2xl text-white font-bold">اتوماسیون فرایندهای کسب و کار</h3>
              <p className="text-slate-300 text-lg leading-relaxed">
                ما با ترکیب هوش مصنوعی، خطاهای محاسباتی شما را به صفر می‌رسانیم. 
                سیستمی که در هر ثانیه، سودِ واقعی شما را محاسبه می‌کند.
              </p>
              
              {/* خط جداکننده نوری */}
              <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-amber-500 to-transparent my-6"></div>
              
              <div className="text-amber-400 font-black text-2xl animate-pulse">
                افزایش ۳۰ درصدی بهره‌وری در ۳ ماه!
              </div>

              <div className="flex justify-center items-center my-4">
                <div className="animate-bounce text-amber-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>
              </div>
              
              <button 
                onClick={() => setIsTimeModalOpen(true)}
                className="bg-amber-500 text-white px-3 py-2.5 rounded-full font-black hover:bg-blue-950 transition-all shadow-lg"
              >
                ماشین‌حسابِ زمان از دست رفته
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* بخش کارت‌های انیمیشنی */}
      <section id="projects" className="max-w-6xl mx-auto py-10 px-6">
        <h2 className="text-3xl md:text-4xl font-black text-center mb-16 text-blue-950">
          پروژه‌های من
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {projects.map((pro) => (
            <motion.div 
              key={pro.id} 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group bg-slate-50 rounded-3xl p-6 shadow-lg border border-slate-300 hover:shadow-3xl transition-all duration-500"
            >
              {/* بخش ویدیو */}
              <div className={`h-40 rounded-2xl mb-6 overflow-hidden relative ${pro.video !== "coming-soon" && !pro.video ? `bg-gradient-to-tr ${pro.color}` : ""}`}>
                {pro.video === "coming-soon" ? (
                  <div className={`w-full h-full bg-gradient-to-tr ${pro.color} flex flex-col items-center justify-center p-4 text-center relative`}>
                    <div className="absolute inset-0 bg-black/25 backdrop-blur-[1px]"></div>
                    <span className="text-base md:text-lg font-bold text-white z-10 animate-bounce flex items-center gap-1">
                      ⏳ به‌زودی...
                    </span>
                  </div>
                ) : pro.video && pro.video.trim() !== "" ? (
                  <LazyVideo
                    src={optVideo(pro.video)}
                    poster={getThumbnailUrl(pro.video)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full opacity-90 group-hover:opacity-100 transition-opacity"></div>
                )}
              </div>

              <h3 className="text-medium md:text-base font-bold text-blue-950 truncate">{pro.title}</h3>
              <p className="text-sm md:text-sm text-slate-600 mt-2 mb-6 line-clamp-2">{pro.desc}</p>

              {/* بخش دکمه‌ها */}
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => setSelectedProject(pro)} 
                  className="w-full py-2.5 rounded-xl border-2 border-amber-500 font-bold hover:bg-amber-500 hover:text-white text-amber-600 transition-all text-base"
                >
                  مشاهده جزئیات
                </button>

                {/* نمایش دکمه دمو فقط اگر liveLink در دیتای پروژه وجود داشته باشد */}
                {pro.liveLink && (
                  <a 
                    href={pro.liveLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-950 text-white font-bold hover:opacity-90 transition-all text-center text-sm shadow-md"
                  >
                    🚀 مشاهده دموی زنده
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-20 bg-white" dir="rtl">
        <div className="max-w-4xl mx-auto px-8">
          <h2 className="text-3xl font-black text-center mb-12 text-blue-950">مدیران درباره سیستم‌ها چه می‌گویند؟</h2>
          
          <div className="space-y-8">
            {/* کارت اول */}
            <div className="bg-slate-50 p-8 rounded-3xl border-r-8 border-amber-500 shadow-xl">
              <p className="text-lg text-slate-700 leading-relaxed mb-6">
                "قبلاً حساب‌ و کتابِ رستوران رو دستی انجام می‌دادیم و کلی ضررِ پنهان داشتیم. سیستمِ هوشمندی که پیاده‌سازی شد، نه تنها اشتباهات رو به صفر رسوند، بلکه مدیریتِ سرویس دهی به مشتری  و ارسال غذا رو هم سریع‌تر کرد."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-950 rounded-full flex items-center justify-center text-white font-black">غ</div>
                <div>
                  <h4 className="font-bold text-blue-950">غفور پور عباس</h4>
                  <p className="text-sm text-blue">مدیر رستوران‌ اصیل</p>
                </div>
              </div>
            </div>

            {/* کارت دوم */}
            <div className="bg-slate-50 p-8 rounded-3xl border-r-8 border-amber-500 shadow-xl">
              <p className="text-lg text-blue leading-relaxed mb-6">
                "پروژه نرم افزار BPMRS. پروژه جمع‌آوری کلیه فرایندها و یکپارچه سازی آن جهت بهره‌برداری و مانیتور فرآیندهای کاری بسیار موفق و کاربردی توسط ایشان انجام شد."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-950 rounded-full flex items-center justify-center text-white font-black">ش</div>
                <div>
                  <h4 className="font-bold text-blue-950">مهندس شاهین حسین‌نژاد</h4>
                  <p className="text-sm text-blue">مدیر تیم اداره بهبود فرایندها و روشهای  شرکت مخابرات ایران- منطقه تهران </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* بخش فراخوان برای اقدام (CTA) - موتورِ جذب مشتری */}
      <section id="consulat" className="scroll-mt-20 py-34 bg-blue-950 text-white text-center px-8 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/40 to-transparent pointer-events-none"></div>

        <div className="relative z-6 max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl gap-5 font-black mb-4 leading-tight">
            وقتشه هزینه‌های اضافی رو حذف کنی و <span className="text-amber-500">سودت رو افزایش بدی!</span>
          </h2>
          <p className="text-slate-300 mb-8 text-lg md:text-xl">
            من سیستم‌هایی می‌سازم که کار رو برای تو راحت‌تر و دقیق‌تر می‌کنه. بیا یه گپ ۱۵ دقیقه‌ای بزنیم؛ اگه راهکاری داشتم در خدمتت هستم.
          </p>

          <a 
            href="https://wa.me/989194077618" 
            target="_blank"
            className="inline-flex items-center gap-5 bg-amber-500 text-blue-950 px-8 py-5 rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-[0_0_40px_-10px_rgba(245,158,11,0.5)]"
          >
            <MessageCircle size={25} />
            شروع مشاوره رایگان در واتس‌اپ
          </a>
          
          <div className="mt-6 flex justify-center items-center gap-4 text-slate-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <p className="text-sm italic">پاسخ‌گویی سریع در ساعات اداری</p>
          </div>
        </div>
      </section>

      {/* بخش اعدادِ فارسیِ متحرک */}
      <section id="result" className="py-34 bg-slate-70">
        <div className="max-w-6xl mx-auto px-8">
          <h2 className="text-3xl font-black text-center mb-12 text-blue-950">نتایجِ ملموس برای کسب‌ وکار شما</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Counter from={0} to={15} title="کاهش هزینه‌های جاری" showPercent={true} />
            <Counter from={0} to={40} title="صرفه‌جویی در زمان مدیریت" showPercent={true} />
            <Counter from={0} to={100} title="دقت در گزارش‌گیری" showPercent={true} />
          </div>
          <p className="text-center text-blue-900 text-sm md:text-base mt-8 leading-relaxed">
            - ارقام فوق بر اساس میانگین عملکرد سیستم‌های اتوماسیون پیاده‌سازی شده است.
          </p>
        </div>
      </section>

      {/* ماشین حساب زمان */}
      {isTimeModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-blue-950/80 backdrop-blur-md">
          <div className="bg-white p-8 rounded-3xl max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-black text-blue-950 mb-6 text-center">ماشین‌حسابِ رایگان وقت</h3>
            
            <label className="block text-sm font-bold text-amber-600 mb-2">روزانه چند ساعت کارِ تکراری داری؟ عدد در باکس زیر وارد کنید </label>
            <input 
              type="number" 
              className="w-full p-4 border-2 border-blue-200 rounded-xl mb-6 text-xl font-bold text-center"
              placeholder="مثلاً: 2"
              onChange={(e) => setDailyHours(Number(e.target.value))}
            />

            {dailyHours > 0 && (
              <div className="bg-blue-50 p-6 rounded-2xl border-2 border-blue-200 mt-4">
                <p className="text-gray-700 text-sm text-center">شما ماهانه حدود:</p>
                
                <div className="text-4xl font-black text-blue-600 my-4 text-center">
                  {(dailyHours * 30) + 24} ساعت
                </div>
                
                <p className="text-blue-950 font-bold border-t border-blue-200 pt-2 text-center">
                  از عمرتان را صرفِ کارهای کاغذی و دستی می‌کنید!
                </p>
                
                <div className="mt-4 p-2 bg-white rounded-xl border border-blue-100 text-center">
                  <p className="text-sm text-gray-600 font-bold">
                    ضررِ مالیِ پنهان: 
                    <span className="text-blue-700 mx-1">
                      {((dailyHours * 30) + 24) * 200000} تومان
                    </span>
                  </p>
                </div>
                <p className="text-sm md:text-base text-black mt-4 leading-relaxed text-center font-medium">
                  «هر ساعتی که صرفِ حساب‌وکتابِ دستی می‌کنید، یعنی فرصتِ جذبِ یک مشتریِ جدید را سوزانده‌اید.»
                </p>
              </div>
            )}

            <button 
              onClick={() => setIsTimeModalOpen(false)}
              className="w-full mt-6 bg-blue-950 text-white py-3 rounded-xl font-bold hover:bg-blue-800 transition-colors"
            >
              بستن و بازگشت
            </button>
          </div>
        </div>
      )}

      {/* دکمه شناور رفتن به بالا و پایین */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-2" dir='right'>
        <button
          onClick={() => {
            if (window.scrollY === 0) {
              window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="bg-amber-500 text-white p-4 rounded-full shadow-lg hover:bg-amber-600 transition-all animate-bounce"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
          </svg>
        </button>

        <div 
          className="fixed bottom-8 left-8 z-[9999] flex flex-col items-center gap-4"
          onMouseEnter={() => setIsOpen(true)}
          onMouseLeave={() => setIsOpen(false)}
        >
          {isOpen && (
            <div className="flex flex-col gap-4 animate-in slide-in-from-bottom-10 fade-in zoom-in duration-300">
              {/* واتس‌اپ */}
              <a href="https://wa.me/989" target="_blank" className="group relative flex items-center justify-end">
                <span className="absolute left-20 hidden group-hover:block bg-white text-black px-4 py-1 rounded-lg shadow-md text-sm whitespace-nowrap">ارتباط واتس‌اپ</span>
                <div className="w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110">
                  <IoLogoWhatsapp size={30} color="white" />
                </div>
              </a>

              {/* تلگرام */}
              <a href="https://telegram.me/@myproweb56" target="_blank" className="group relative flex items-center justify-end">
                <span className="absolute left-20 hidden group-hover:block bg-white text-black px-4 py-1 rounded-lg shadow-md text-sm whitespace-nowrap">ارتباط تلگرام</span>
                <div className="w-14 h-14 bg-[#3E99D8] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110">
                  <SiTelegram size={30} color="white" />
                </div>
              </a>

              {/* روبیکا */}
              <a href="https://rubika.ir/@gloriiia" target="_blank" className="group relative flex items-center justify-end">
                <span className="absolute left-20 hidden group-hover:block bg-white text-black px-4 py-1 rounded-lg shadow-md text-sm whitespace-nowrap">ارتباط روبیکا</span>
                <div className="w-14 h-14 !bg-[#A92078] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110">
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="white">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                  </svg>
                </div>
              </a>
              
              {/* لینکدین */}
              <a href="https://www.linkedin.com/in/azam-heshmati-b6604b141" target="_blank" className="group relative flex items-center justify-end">
                <span className="absolute left-20 hidden group-hover:block bg-white text-black px-4 py-1 rounded-lg shadow-md text-sm whitespace-nowrap">ارتباط در لینکدین</span>
                <div className="w-14 h-14 bg-[#0A66C2] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110">
                  <FaLinkedin size={30} color="white" />
                </div>
              </a>
            </div>
          )}

          {/* دکمه اصلی */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="group relative w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all text-white font-black text-2xl"
          >
            {isOpen && (
              <span className="absolute -right-20 hidden group-hover:block bg-white text-black px-4 py-1 rounded-lg shadow-md text-sm whitespace-nowrap">
                بستن
              </span>
            )}
            {isOpen ? "✕" : "+"}
          </button>
        </div>
      </div>

      {selectedProject && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setSelectedProject(null)}>
          <div className="bg-white p-6 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4 flex-shrink-0">
              <h2 className="text-xl font-black truncate">{selectedProject.title}</h2>
              <button onClick={() => setSelectedProject(null)} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">✕</button>
            </div>
            
            <div className="w-full h-48 md:h-64 rounded-2xl overflow-hidden mb-4 bg-black flex-shrink-0">
              <video 
                src={selectedProject.video}
                poster={getThumbnailUrl(selectedProject.video)}
                preload="metadata"
                controls 
                className="w-full h-full object-contain"
              />
            </div>
            
            <div className="overflow-y-auto flex-grow pr-2">
              <p className="text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedProject.fullDetail}
              </p>
            </div>
          </div>
        </div>
      )}

      <Footer setIsTimeModalOpen={setIsTimeModalOpen} />
    </main>
  );
}