"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import dynamic from "next/dynamic";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { getSupabase } from "@/lib/supabase";
import { useState, useEffect, useRef } from 'react';
import { TrendingUp } from 'lucide-react';
import emailjs from '@emailjs/browser';
import CommentList from '../CommentList';
import { IoLogoWhatsapp } from "react-icons/io";
import { SiTelegram } from "react-icons/si";
import { FaLinkedin } from 'react-icons/fa';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import "yet-another-react-lightbox/styles.css";
import TimeCalculatorModal from "../components/TimeCalculatorModal";
import { WORK_DAYS_PER_MONTH, AUTOMATION_SHARE, DEFAULT_HOURLY_VALUE, formatNum } from "@/lib/calc";
import { projects as allProjects } from "./portfolio/projectscontent";

// لایت‌باکس سنگین است و فقط پس از آماده شدن صفحه بارگذاری می‌شود
const Lightbox = dynamic(() => import("yet-another-react-lightbox"), { ssr: false });
const OG_IMAGE =  "https://res.cloudinary.com/ljt42uzz/image/upload/c_fill,w_1200,h_630,f_jpg,q_auto/v1796417719/logo_6.png";
// ---------- اعداد فارسی/عربی -> انگلیسی (برای فیلدهای عددی) ----------
const toEn = (s: string) =>
  s
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
const cleanInt = (s: string) => toEn(s).replace(/[^0-9]/g, "");
const cleanDec = (s: string) => toEn(s).replace(/٫/g, ".").replace(/[^0-9.]/g, "");

// ---------- لینک به صفحه‌ی کامل هر پروژه (از همان منبع داده‌ی پورتفولیو) ----------
const slugStarting = (prefix: string) => allProjects.find((p) => p.slug.startsWith(prefix))?.slug;
const asilSlug = slugStarting("asil");
const lideraSlug = slugStarting("lidera");
const shahoSlug = slugStarting("shaho");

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

// سوالات متداول (هم برای نمایش در صفحه و هم برای داده‌ی ساختاریافته FAQPage)
const FAQS = [
  { q: "آیا وب‌سایت‌های شما امنیت کافی دارند؟", a: "اصول امنیتی استاندارد (بر اساس توصیه‌های OWASP) را رعایت می‌کنم؛ از جمله HTTPS با گواهی SSL معتبر، اعتبارسنجی ورودی فرم‌ها، محدودسازی دسترسی‌ها و به‌روزرسانی کتابخانه‌ها. هیچ سیستمی ریسک صفر ندارد، ولی این اقدامات ریسک را به‌طور جدی کاهش می‌دهند." },
  { q: "آیا وب‌ سایت ما می‌تواند به فایل‌های اکسل متصل شود؟", a: "در کنار طراحی وب، یکپارچه‌سازی سیستم‌های داده‌محور هم کار من است. می‌توانم وب‌ سایت شما را به گونه‌ای طراحی کنم که داده‌های خروجیِ اکسل‌تان را به راحتی در پنل مدیریتی‌تان تحلیل و مشاهده کنید." },
  { q: "آیا سیستم با نرم‌افزارهای موجود سازگار است؟", a: "بسته به نرم‌افزار شما، امکان اتصال یا تبادل داده (مثلاً از طریق فایل اکسل یا API) در جلسه‌ی مشاوره بررسی می‌شود. تا قبل از بررسی، قول اتصال به هر نرم‌افزاری را نمی‌دهم." },
  { q: "زمان تحویل پروژه اکسل چقدر است؟", a: "با توجه به تحلیل نیازهای شما، زمان‌بندی دقیق در جلسه مشاوره و پیش از شروع کار، مکتوب مشخص می‌شود. پروژه‌های کوچک‌تر معمولاً در ۷ تا ۱۵ روز کاری تحویل می‌شوند و پروژه‌های بزرگ‌تر زمان بیشتری می‌خواهند." },
  { q: "آیا پس از تحویل، پشتیبانی فنی ارائه می‌دهید؟", a: "بله. هر پروژه یک ماه پشتیبانی رایگان برای رفع خطا و پاسخ به سؤال‌ها دارد و همراه آموزش (فیلم یا جلسه) تحویل می‌شود. پس از آن می‌توانید قرارداد نگهداری و توسعه ببندید." },
  { q: "امنیت داده‌های حساس در اکسل چگونه حفظ می‌شود؟", a: "من از روش‌های محافظت از فایل و محدودسازی دسترسی در سطوح مختلف استفاده می‌کنم و داده‌های شما را فقط برای انجام همین پروژه استفاده می‌کنم." }
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function ContactHeader() {
  // هوک‌ها (Hooks) حتماً در ابتدای تابع
  const [loading, setLoading] = useState(false);
  const [hourlyValue, setHourlyValue] = useState<number>(DEFAULT_HOURLY_VALUE);
  const [taskMinutes, setTaskMinutes] = useState("");
  const [showMessage, setShowMessage] = useState(false);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [orders, setOrders] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [restaurantName, setRestaurantName] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProjects, setSelectedProjects] = useState<any>(null);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [openAsil, setOpenAsil] = useState(false);
  const [indexAsil, setIndexAsil] = useState(0);

  const [openShaho, setOpenShaho] = useState(false);
  const [indexShaho, setIndexShaho] = useState(0);

  const services = [
    { title: "توسعه وب‌سایت‌های داینامیک", desc: "طراحی پنل‌های مدیریت و سامانه‌های اختصاصی متناسب با کسب‌وکار شما.", icon: "🌐" },
    { title: "داشبورد و اتوماسیون اکسل", desc: "طراحی ماکروهای VBA و داشبوردهای مدیریتی خودکار.", icon: "📊" },
    { title: "سئو و بهینه‌سازی", desc: "بهینه‌سازی فنی سایت (سرعت، متادیتا، نقشه سایت) برای دیده‌شدن بهتر در جستجو.", icon: "🔎" }
  ];

  // توابع منطقی
  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    const name = e.target.name.value;
    const message = e.target.message.value;

    const { error } = await getSupabase().from('ccomments').insert([{ name, message }]);

    if (error) {
      alert("خطا در ثبت: " + error.message);
    } else {
      alert("سپاس ! نظرت ثبت شد. ");
      e.target.reset();
    }
    setLoading(false);
  };


  const handleContactSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    // ۱. اول عملیات ذخیره در Supabase
    const { error: dbError } = await getSupabase()
      .from('contacts')
      .insert([
        {
          name: restaurantName,
          phone: userPhone,
          email: userEmail,
          orders: orders,
          calc_result: result
        }
      ]);

    if (dbError) {
      alert("خطا در ذخیره دیتابیس: " + dbError.message);
    } else {
      // ۲. اگر ذخیره شد، حالا ایمیل را بفرست
      alert("با موفقیت ثبت شد!");
      // اینجا کد emailjs را قرار بده
    }

    setLoading(false);
  };

  const handleSupportClick = () => {
    setShowMessage(true);
    setTimeout(() => {
      setShowMessage(false);
    }, 10000);
  };



  const projects = [
    {
      id: 1,
      title: "پلتفرم جامع مدیریت تور و لیدری (لیدرا)",
      desc: "مدیریت تورها، پکیج‌ها، ثبت‌نام مسافران و امور مالی (نسخه‌ی نمایشی)",
      href: "https://lidera-demo.ir",
      video: "https://res.cloudinary.com/ljt42uzz/video/upload/f_auto,q_auto/v1795474610/lidera.mp4",
      fullDetail: `پراکندگی اطلاعات تورها، پیگیری دستی ثبت‌نام‌ها و حساب‌وکتاب‌های زمان‌بر، چالش اصلی لیدرها و برگزارکنندگان تور است. لیدرا یک پلتفرم چندمستأجره برای مدیریت تور است که فرآیندهای اجرای تور را در یک محیط یکپارچه جمع می‌کند. نسخه‌ی نمایشی با داده‌ی نمونه ساخته شده و پرداخت آنلاین واقعی ندارد و درصورت درخواست و نیاز گذاشته می شود.
`,
      color: "from-amber-500 to-orange-600"
    },
  ]

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-20" dir="rtl">
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }}
/>
<Header setIsProjectModalOpen={setIsProjectModalOpen} />

               {selectedImage && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
             onClick={() => setSelectedImage(null)}>
          <img src={selectedImage} alt="" className="max-w-full max-h-full rounded-2xl" />
        </div>
      )}
<section className="bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white w-full flex flex-col justify-center items-center pt-25 pb-25">

  <div className="text-4xl md:text-6xl font-black tracking-tighter text-center">
    My<span className="text-amber-500">Pro</span>Web
  </div>

  {/* متن توضیحات با فاصله استاندارد از عنوان */}
  <p className="mt-8 px-4 text-2xl md:text-3xl font-black tracking-tighter text-center">
    کارهای دستی و تکراری‌ات را به سیستم تبدیل می‌کنم
  </p>

  <h1 className="mt-6 text-xl md:text-2xl text-blue-100 max-w-2xl text-center leading-relaxed px-4 font-normal">
    خودکارسازی کارهای تکراری | داشبورد اکسل و وب‌اپلیکیشن سفارشی
  </h1>

  {/* دکمه‌ها: اول هدف اصلی (محاسبه/مشاوره)، بعد نمونه‌کارها */}
  <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 px-4">
    <a
      href="#calculator"
      className="inline-block px-8 py-4 bg-amber-500 text-blue-950 font-black rounded-xl hover:scale-105 transition-transform shadow-lg text-center"
    >
      محاسبه‌ی رایگان وقت قابل آزادسازی
    </a>
    <Link
      href="/portfolio"
      className="inline-block px-8 py-4 bg-white text-blue-950 font-black rounded-xl hover:scale-105 transition-transform shadow-lg text-center"
    >
      مشاهده نمونه‌کارها
    </Link>
  </div>

</section>

{/* ماشین حساب زمان (کامپوننت مشترک) */}
<TimeCalculatorModal open={isTimeModalOpen} onClose={() => setIsTimeModalOpen(false)} />

<section className="py-25 px-8 bg-slate-50">
  <h2 className="text-4xl font-black text-center mb-25 text-blue-950">
    مسیر کار؛ از مشاوره تا <span className="text-amber-500">تحویل</span>
  </h2>

  <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
    {[
      { step: "۰۱", title: "مشاوره", desc: "نیازسنجی و تحلیل فنی پروژه" },
      { step: "۰۲", title: "طراحی", desc: "ارائه پیش‌نمایشِ اختصاصی" },
      { step: "۰۳", title: "توسعه", desc: "ساخت مرحله‌ای و تست" },
      { step: "۰۴", title: "تحویل", desc: "آموزش و یک ماه پشتیبانی رایگان" }
    ].map((item, i) => (
      <div key={i} className="flex flex-col items-center text-center">

        {/* دایره */}
        <div className="relative w-24 h-24 mb-8">
          <div className="w-24 h-24 bg-amber-500 rounded-full flex items-center justify-center shadow-lg">
            <div className="text-white text-3xl font-black tracking-tighter">
              {item.step}
            </div>
          </div>
        </div>

        <h3 className="text-xl font-black text-blue-950 mb-3">{item.title}</h3>
        <p className="text-slate-900 text-sm font-black leading-relaxed max-w-[200px]">
          {item.desc}
        </p>
      </div>
    ))}
  </div>
</section>

<section id="aboutus" className="py-25 bg-gradient-to-t from-blue-950 to-slate-900 text-white px-8">
  <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-2 gap-0 items-center">

    {/* ستون عکس */}
    <div className="flex justify-center md:justify-start md:pl-16 items-center">
      <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full border-4 border-amber-500 overflow-hidden shadow-2xl">
        <img
            src={optImg("https://res.cloudinary.com/ljt42uzz/image/upload/v1795451391/proweb.jpg", "w_400")}
            alt="تصویر سازنده‌ی MyProWeb، متخصص داشبورد اکسل و وب‌اپلیکیشن"
            loading="lazy" decoding="async"
            className="w-full h-full object-cover"
        />
      </div>
    </div>


{/* ستون متن */}
    <div className="text-right">
      <p className="text-xl sm:text-2xl text-amber-500 font-bold tracking-wide mb-2">
        درباره‌ی من
      </p>
      <h2 className="text-2xl sm:text-4xl font-extrabold text-white mb-4 sm:mb-6 leading-snug">
        کارهای تکراری را به سیستم تبدیل می‌کنم
      </h2>
      <div className="w-24 h-1.5 bg-amber-500 rounded-full mb-6"></div>

      <p className="text-base sm:text-lg text-white leading-relaxed text-justify md:text-right mb-4">
        من متخصص مدیریت و تحلیل داده در اکسل هستم و با همین نگاه دقیق و داده‌محور، وب‌اپلیکیشن و سیستم‌های مدیریتی هم می‌سازم. هدفم خودکار کردن کارهای تکراری کسب‌وکارها و سازمان‌هاست. رویکردم در پروژه‌ها این است:
      </p>

      <ul className="space-y-3 text-base sm:text-lg font-semibold text-white text-right leading-relaxed">
        <li>• تبدیل داده‌های پیچیده به داشبوردهای مدیریتی ساده</li>
        <li>• ساخت سایت (وردپرس یا اختصاصی) و وب‌اپلیکیشن برای حل یک مشکل مشخص، مثل رزرو، ثبت سفارش و مدیریت (سیستم رستوران، پلتفرم مدیریت تور)</li>
        <li>• خودکارسازی کارهای تکراری مثل ثبت اطلاعات، گزارش‌گیری و پیگیری، برای کسب‌وکارها و سازمان‌ها</li>
      </ul>
    </div>
  </div>
</section>

{/* بخش فراخوان  */}
<section className="flex flex-col items-center justify-center py-25 bg-white">
  <h2 className="text-3xl md:text-3xl font-black text-blue-950 text-center px-10 mb-12">
    آیا می‌دانید چقدر از وقتتان صرف کارهای تکراری می‌شود؟
  </h2>

  <div className="animate-bounce mb-6 text-cyan-400">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
    </svg>
  </div>

  <a
    href="#calculator"
    className="bg-amber-500 hover:bg-amber-400 text-blue-950 px-8 py-4 rounded-full text-lg font-black shadow-lg shadow-amber-500/30 transition-all hover:scale-105 cursor-pointer text-center"
  >
    زمان و هزینه‌ی کارهای تکراری خود را محاسبه کنید
  </a>
</section>


<section id="top" className="py-24 bg-gradient-to-t from-blue-950 to-slate-900 text-white px-4 md:px-8">
  <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-16">پروژه‌های شاخص</h2>
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
    {/* کارت ۱: رستوران اصیل */}
    <motion.div whileHover={{ scale: 1.05 }} className="h-full bg-white rounded-3xl border border-slate-200 shadow-lg p-6 flex flex-col overflow-hidden">
      <h3 className="text-xl font-bold text-blue-950 mb-4 text-center">گالری پروژه رستوران اصیل</h3>
      <Swiper modules={[Navigation, Pagination]} navigation pagination={{ clickable: true }} className="w-full h-auto rounded-2xl">
        {[
  { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451401/asil1.png', title: 'رستوران اصیل', text: 'صفحه اصلی -دموی اولیه' },
  { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451393/asil2.png', title: 'رستوران اصیل', text: 'منو غذا (بخش اول)' },
  { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451395/asil3.png', title: 'رستوران اصیل', text: 'منو غذا (بخش دوم)' },
  { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451395/asil4.png', title: 'رستوران اصیل', text: 'سبد خرید' },
  { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451393/asil5.png', title: 'رستوران اصیل', text: 'چاپ فاکتور' },
  { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451393/asil6.png', title: 'رستوران اصیل', text: 'مدیریت سفارشات' },
  { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451394/asil7.png', title: 'رستوران اصیل', text: 'ویرایش سفارشات' },
  { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451395/asil8.png', title: 'رستوران اصیل', text: 'پنل کاربری' },
  { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451395/asil9.png', title: 'رستوران اصیل', text: 'باشگاه مشتریان' },
].map((item, idx) => (
          <SwiperSlide key={idx} className="pb-8 cursor-pointer" onClick={() => { setIndexAsil(idx); setOpenAsil(true); }}>
            <figure className="flex flex-col">
              <img src={optImg(item.src, "w_600")} alt={`${item.title} - ${item.text}`} loading="lazy" decoding="async" className="w-full h-48 object-cover rounded-2xl" />
              <figcaption className="mt-3 text-right p-2">
                <p className="font-bold text-blue-950 text-sm">{item.title}</p>
                <p className="text-slate-600 text-xs mt-1">{item.text}</p>
              </figcaption>
            </figure>
          </SwiperSlide>
        ))}
      </Swiper>
      <Lightbox open={openAsil} close={() => setOpenAsil(false)} index={indexAsil} slides={[
        {src: 'https://res.cloudinary.com/ljt42uzz/image/upload/f_auto,q_auto,w_1600/v1795451401/asil1.png'}, {src: 'https://res.cloudinary.com/ljt42uzz/image/upload/f_auto,q_auto,w_1600/v1795451393/asil2.png'}, {src: 'https://res.cloudinary.com/ljt42uzz/image/upload/f_auto,q_auto,w_1600/v1795451395/asil3.png'}, {src: 'https://res.cloudinary.com/ljt42uzz/image/upload/f_auto,q_auto,w_1600/v1795451395/asil4.png'},
        {src: 'https://res.cloudinary.com/ljt42uzz/image/upload/f_auto,q_auto,w_1600/v1795451393/asil5.png'}, {src: 'https://res.cloudinary.com/ljt42uzz/image/upload/f_auto,q_auto,w_1600/v1795451393/asil6.png'}, {src: 'https://res.cloudinary.com/ljt42uzz/image/upload/f_auto,q_auto,w_1600/v1795451394/asil7.png'}, {src: 'https://res.cloudinary.com/ljt42uzz/image/upload/f_auto,q_auto,w_1600/v1795451395/asil8.png'}, {src: 'https://res.cloudinary.com/ljt42uzz/image/upload/f_auto,q_auto,w_1600/v1795451395/asil9.png'}
      ]} />
      {asilSlug && (
        <Link href={`/portfolio/${asilSlug}`} className="mt-4 text-center text-sm font-bold text-amber-600 hover:underline">
          صفحه‌ی کامل این پروژه
        </Link>
      )}
    </motion.div>

    {/* کارت ۲: پروژه‌های داینامیک */}
    {projects.map((pro) => (
      <motion.div key={pro.id} whileHover={{ scale: 1.05 }} className="bg-slate-50 rounded-3xl p-6 shadow-lg border border-slate-300 flex flex-col justify-between">
        <h3 className="text-xl font-bold text-blue-950 text-center">{pro.title}</h3>
        <div>
          <div className={`h-40 rounded-2xl mb-6 overflow-hidden ${!pro.video ? `bg-gradient-to-tr ${pro.color}` : ""}`}>
            {pro.video ? (
              <LazyVideo src={optVideo(pro.video)} poster={videoPoster(pro.video)} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full opacity-90 gap-2"></div>
            )}
          </div>

          <p className="font-bold text-blue-950 text-sm">{pro.desc}</p>
          {pro.href && (
            <a
              href={pro.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-3 text-sm font-bold text-amber-600 underline hover:text-amber-500"
            >
              آشنایی با پلتفرم مدیریت تور لیدرا (lidera-demo.ir)
            </a>
          )}
          {lideraSlug && (
            <div>
              <Link href={`/portfolio/${lideraSlug}`} className="inline-block mt-2 text-sm font-bold text-blue-950 hover:underline">
                صفحه‌ی کامل این پروژه
              </Link>
            </div>
          )}
        </div>
        <button onClick={() => setSelectedProject(pro)} className="w-full py-3 mt-6 rounded-xl border-2 border-amber-500 font-bold bg-amber-500 text-white transition-all">
          مشاهده جزئیات
        </button>
      </motion.div>
    ))}

    {/* کارت ۳: تور شاهو */}
<motion.div whileHover={{ scale: 1.05 }} className="h-full bg-white rounded-3xl border border-slate-200 shadow-lg p-6 flex flex-col overflow-hidden">
  <h3 className="text-xl font-bold text-blue-950 mb-4 text-center">گالری پروژه تور گردشگری شاهو</h3>

  {/* تعریف آرایه تصاویر شاهو تور برای استفاده همزمان در سوییپر و لایت‌باکس */}
  {(() => {
    const shahoSlides = [
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451403/t1.png', title: 'تور گردشگری شاهو', text: 'دموی اولیه - صفحه اصلی' },
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451405/t2.png', title: 'تور ایرانگردی شاهو', text: 'مناطق زیبای ایران' },
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451410/t7.png', title: 'تورهای خارجی شاهو', text: 'تورهای جهانگردی' },
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451415/t15.png', title: 'فرم رزرو', text: 'فرم رزرو شاهو' },
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451411/t5.png', title: 'گالری عکس', text: 'گالری عکس شاهو از مناطق زیبا' },
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451401/t3.png', title: 'درباره شاهو', text: 'تجربه هیجان و لذت' },
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451410/t9.png', title: 'چرا شاهو؟', text: 'تجربه، جوایز بین‌المللی، تور لیدرهای مجرب' },
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451415/t10.png', title: 'وبلاگ شاهو', text: 'مقالات و راهنمای سفرها' },
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451415/t15.png', title: 'ارتباط با ما', text: 'راه های ارتباطی با شاهو' },
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451414/t11.png', title: 'تیم شاهو', text: 'کارشناسان شاهو' },
      { src: 'https://res.cloudinary.com/ljt42uzz/image/upload/v1795451415/t12.png', title: 'نظرات شاهو', text: 'بیان تجربیات سفرهای مسافران شاهو' }
    ];

    return (
      <>
        <Swiper
          modules={[Navigation, Pagination]}
          navigation
          pagination={{ clickable: true }}
          className="w-full h-auto rounded-2xl"
        >
          {shahoSlides.map((item, idx) => (
            <SwiperSlide
              key={idx}
              className="pb-8 cursor-pointer"
              onClick={() => {
                setIndexShaho(idx);
                setOpenShaho(true);
              }}
            >
              <figure className="flex flex-col">
                <img src={optImg(item.src, "w_600")} alt={`${item.title} - ${item.text}`} loading="lazy" decoding="async" className="w-full h-48 object-cover rounded-2xl" />
                <figcaption className="mt-3 text-right p-2">
                  <p className="font-bold text-blue-950 text-sm">{item.title}</p>
                  <p className="text-slate-600 text-xs mt-1">{item.text}</p>
                </figcaption>
              </figure>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* لایت‌باکس: اسلایدها دقیقاً همان تصاویر بالا را مپ می‌کنند */}
        <Lightbox
          open={openShaho}
          close={() => setOpenShaho(false)}
          index={indexShaho}
          controller={{ closeOnBackdropClick: true }}
          on={{ view: ({ index }) => setIndexShaho(index) }} // آپدیت وضعیت ایندکس هنگام ورق زدن در لایت‌باکس
          slides={shahoSlides.map(slide => ({ src: optImg(slide.src, "w_1600") }))}
        />
      </>
    );
  })()}
  {shahoSlug && (
    <Link href={`/portfolio/${shahoSlug}`} className="mt-4 text-center text-sm font-bold text-amber-600 hover:underline">
      صفحه‌ی کامل این پروژه
    </Link>
  )}
</motion.div>
  </div>
</section>



{/* سکشنِ بعدی سوالات */}

<section id="QR" className="py-24 px-8 bg-slate-50">
  <div className="max-w-3xl mx-auto">
    <h2 className="text-4xl font-black text-center mb-16 text-blue-950">
      پاسخ به <span className="text-amber-500">سوالات شما</span>
    </h2>

    <div className="space-y-4">
      {FAQS.map((faq, i) => (
        <details
          key={i}
          name="faq-accordion"
          className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300"
        >
          <summary className="p-6 font-black text-blue-950 text-lg list-none flex justify-between items-center cursor-pointer">
            {faq.q}
            <span className="bg-slate-100 p-2 rounded-full group-open:bg-amber-500 group-open:text-white transition-colors">
              <svg
                className="w-5 h-5 transition-transform group-open:rotate-180"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path>
              </svg>
            </span>
          </summary>
          <div className="px-6 pb-6 text-slate-600 font-medium leading-relaxed border-t-0">
            {faq.a}
          </div>
        </details>
      ))}
    </div>
  </div>
</section>

     {/* بخش محاسبه‌گر هوشمند */}
      <section id="calculator" className="py-20 px-8 bg-blue-950 text-blue-950 text-center">
     <div className="flex flex-col items-center mb-6">
  <div className="p-4 bg-white/10 rounded-full text-amber-400 mb-4">
    <TrendingUp size={48} strokeWidth={2.5} />
  </div>
  <h2 className="text-3xl font-black text-white"> چقدر از زمانِ کارهای تکراری‌تان قابل آزادسازی است؟</h2>
</div>

        <div className="max-w-xl mx-auto bg-white/5 p-10 rounded-[2rem] backdrop-blur-md border border-white/20">
          <p className="mb-2 text-white text-lg font-medium">یک کارِ تکراری را در نظر بگیرید (مثلاً ثبت سفارش، صدور فاکتور، ورود اطلاعات به اکسل، تهیه‌ی گزارش).</p>
          <p className="mb-4 text-white/80 text-sm">روزانه چند بار آن را انجام می‌دهید؟</p>
          <div className="relative w-full">
            <input
              type="text"
              inputMode="numeric"
              value={orders}
              placeholder="مثال: ۲۰"
              onChange={(e) => { setOrders(cleanInt(e.target.value)); setResult(null); }}
              className="w-full p-4 rounded-xl bg-white text-blue-950 placeholder-blue-400 text-center font-bold text-xl outline-none border-2 border-blue-400 focus:border-cyan-400 pr-4 pl-12"
            />
            {orders && (
              <button onClick={() => { setOrders(""); setResult(null); }} aria-label="پاک کردن" className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400 hover:text-red-500 transition-colors font-black text-2xl">×</button>
            )}
          </div>
          <p className="mt-6 mb-2 text-white/90 text-sm font-medium">هر بار حدوداً چند دقیقه طول می‌کشد؟</p>
          <input
            type="text"
            inputMode="decimal"
            value={taskMinutes}
            placeholder="مثال: ۵"
            onChange={(e) => { setTaskMinutes(cleanDec(e.target.value)); setResult(null); }}
            className="w-full p-3 rounded-xl bg-white text-blue-950 placeholder-blue-400 text-center font-bold text-lg outline-none border-2 border-blue-300 focus:border-cyan-400"
          />
          <p className="mt-6 mb-2 text-white/90 text-sm font-medium">ارزش تقریبی هر ساعت کار (تومان) — قابل ویرایش:</p>
          <input
            type="text"
            inputMode="numeric"
            value={hourlyValue ? String(hourlyValue) : ""}
            onChange={(e) => { setHourlyValue(Number(cleanInt(e.target.value)) || 0); setResult(null); }}
            className="w-full p-3 rounded-xl bg-white text-blue-950 text-center font-bold text-lg outline-none border-2 border-blue-300 focus:border-cyan-400"
          />
          <button
            onClick={() => {
              const dailyCount = parseInt(orders || "0");
              const minutes = parseFloat(taskMinutes || "0");
              if (!(dailyCount > 0) || !(minutes > 0)) {
                setResult("لطفاً تعداد دفعات روزانه و زمان هر بار را (به‌صورت عدد معتبر) وارد کنید.");
              } else if ((dailyCount * minutes) / 60 > 24) {
                setResult("با این اعداد، کار تکراری بیش از ۲۴ ساعت در روز می‌شود؛ لطفاً عددها را بررسی کنید.");
              } else {
                const monthlyHours = (dailyCount * minutes * WORK_DAYS_PER_MONTH) / 60;
                const freedHours = monthlyHours * AUTOMATION_SHARE;
                const value = freedHours * hourlyValue;
                setResult(`⏳ وقت قابل آزادسازی: حدود ${formatNum(freedHours)} ساعت در ماه (از حدود ${formatNum(monthlyHours)} ساعت کار تکراریِ ماهانه)\n💰 ارزش تقریبی این وقت (با ساعتی ${formatNum(hourlyValue)} تومان): ${formatNum(value)} تومان در ماه\nℹ️ فرض‌ها: ${formatNum(WORK_DAYS_PER_MONTH)} روز کاری در ماه و قابل‌خودکارسازی‌بودن حدود ${formatNum(AUTOMATION_SHARE * 100)} درصد از این کار. عدد دقیق‌تر را در جلسه‌ی مشاوره بررسی می‌کنیم.`);
              }
            }}
            className="mt-6 w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-lg rounded-xl transition-all shadow-lg shadow-cyan-500/20"
          >
            محاسبه‌ی تخمینی
          </button>
          {result && (
            <div className="mt-8 p-6 bg-cyan-900/40 border border-cyan-400/30 rounded-2xl text-right animate-in fade-in zoom-in duration-500">
              <h3 className="font-bold text-cyan-300 mb-3 border-b border-cyan-400/20 pb-2">گزارش اختصاصی شما:</h3>
              <p className="whitespace-pre-line text-sm md:text-base leading-8 text-white/90">{result}</p>
              {result.startsWith("⏳") && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-6 w-full py-4 bg-white text-blue-950 font-black rounded-xl hover:bg-cyan-100 transition-all shadow-xl"
              >
                دریافت مشاوره رایگان برای پیاده‌سازی
              </button>
              )}
            </div>
          )}
       <p className="mt-8 text-xs text-blue-300 opacity-100">
      * این عدد یک تخمین ساده بر پایه‌ی اعدادی است که خودتان وارد کرده‌اید و فرض‌های گزارش. همه‌ی کارها قابل خودکارسازی نیستند و نتیجه برای هر کسب‌وکار متفاوت است.
    </p>
        </div>

      </section>


{/* مودال تماس با فیلد محاسبات - اصلاح شده با اعتبارسنجی دقیق */}
{isModalOpen && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" dir="rtl">
    <div className="absolute inset-0 bg-blue-950/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
    <div className="relative bg-white w-full max-w-md p-8 rounded-[2rem] shadow-2xl">

      <button onClick={() => setIsModalOpen(false)} aria-label="بستن" className="absolute top-6 left-6 text-slate-400 hover:text-blue-950 transition-colors">✕</button>

      <h3 className="text-2xl font-black text-blue-950 mb-4">دریافت مشاوره رایگان</h3>

      <form
        className="space-y-4"
       onSubmit={async (e) => {
  e.preventDefault();
  try {
    // ۱. ارسال ایمیل

    await emailjs.send(
      'service_4404k4a',
      'template_ei26ocg',
      { restaurant_name: restaurantName, phone: userPhone, email: userEmail,  calc_result:result , orders: orders   },
      'iU4RrJwUhH5MO3M7X'
    );

    // ۲. ذخیره در Supabase (اگر خطا داد، چون ایمیل رفته، کاربر خطا نمی‌بیند)
    try {
      const { error: dbError } = await getSupabase()
        .from('contacts')
        .insert([
          {
            name: restaurantName,
            phone: userPhone,
            email: userEmail,
            orders: orders,
            calc_result: result
          }
        ]);
      if (dbError) console.error("Supabase error:", dbError);
    } catch (dbErr) {
      console.error("Supabase error:", dbErr);
    }

    alert("درخواست شما با موفقیت ثبت و ارسال شد.");
    setIsModalOpen(false);
  } catch (err) {
    console.error("Error details:", err); // جزئیات خطا را در کنسول ببینید
    alert("خطا در ارسال. لطفاً دوباره تلاش کنید.");
  }
}}
      >
        <div className="space-y-4">
          <input
            required
            type="text"
            placeholder="* نام کسب و کار"
            value={restaurantName}
            onChange={(e) => setRestaurantName(e.target.value)}
            className="w-full p-4 bg-slate-100 rounded-xl border border-slate-200 text-right"
          />

          <input
            required
            type="email"
            placeholder="ایمیل شما *"
            dir="ltr"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            className="w-full p-4 bg-slate-100 rounded-xl border border-slate-200 text-right"
          />

          <input
            required
            type="tel"
            inputMode="numeric"
            placeholder="شماره تماس (مثال: 09120000000) *"
            dir="ltr"
            value={userPhone}
            pattern="[0-9]{10,11}"
            title="لطفاً شماره تماس معتبر (فقط اعداد) وارد کنید"
            onChange={(e) => setUserPhone(cleanInt(e.target.value))}
            className="w-full p-4 bg-slate-100 rounded-xl border border-slate-200 text-right"
          />
        </div>

        {result && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-blue-950">
            <strong>خلاصه محاسبه:</strong> {result.split('\n')[0]}
          </div>
        )}

        <button type="submit" className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-black rounded-xl transition-all">
          ثبت درخواست
        </button>
      </form>
    </div>
  </div>
)}


{/* دکمه شناور رفتن به بالا و پایین */}
<div className="fixed bottom-8 right-8 z-50 flex flex-col gap-2">
  <button
    aria-label="رفتن به بالا یا پایین صفحه"
    onClick={() => {
      // اگر در بالای صفحه هستیم به پایین برو، در غیر این صورت به بالا برو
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
{/* دکمه‌های بازشونده */}
{isOpen && (
  <div className="flex flex-col gap-4 animate-in slide-in-from-bottom-10 fade-in zoom-in duration-300">

    {/* واتس‌اپ */}
    <a href="https://wa.me/989194077618" target="_blank" rel="noopener noreferrer" className="group relative flex items-center justify-end">
      <span className="absolute left-20 hidden group-hover:block bg-white text-black px-4 py-1 rounded-lg shadow-md text-sm whitespace-nowrap">ارتباط واتس‌اپ</span>
      <div className="w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110">
        <IoLogoWhatsapp size={30} color="white" />
      </div>
    </a>

    {/* تلگرام */}
    <a href="https://t.me/myproweb56" target="_blank" rel="noopener noreferrer" className="group relative flex items-center justify-end">
      <span className="absolute left-20 hidden group-hover:block bg-white text-black px-4 py-1 rounded-lg shadow-md text-sm whitespace-nowrap">ارتباط تلگرام</span>
      <div className="w-14 h-14 bg-[#3E99D8] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110">
        <SiTelegram size={30} color="white" />
      </div>
    </a>

    {/* روبیکا */}
    <a href="https://rubika.ir/@gloriiia" target="_blank" rel="noopener noreferrer" className="group relative flex items-center justify-end">
      <span className="absolute left-20 hidden group-hover:block bg-white text-black px-4 py-1 rounded-lg shadow-md text-sm whitespace-nowrap">ارتباط روبیکا</span>
      <div className="w-14 h-14 !bg-[#A92078] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="white">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
        </svg>
      </div>
    </a>

{/* لینکدین */}
    <a href="https://linkedin.com/in/azam-heshmati-b6604b141" target="_blank" rel="noopener noreferrer" className="group relative flex items-center justify-end">
      <span className="absolute left-20 hidden group-hover:block bg-white text-black px-4 py-1 rounded-lg shadow-md text-sm whitespace-nowrap">ارتباط در لینکدین</span>
      <div className="w-14 h-14 bg-[#0A66C2] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110">
        <FaLinkedin size={30} color="white" />
      </div>
    </a>
  </div>
)}

{/* دکمه اصلی */}
<button
  aria-label={isOpen ? "بستن راه‌های ارتباطی" : "باز کردن راه‌های ارتباطی"}
  onClick={() => setIsOpen(!isOpen)}
  className="group relative w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all text-white font-black text-2xl"
>
  {/* شرط isOpen && برای اینکه وقتی منو بسته شد، متن هم حتماً مخفی شود */}
  {isOpen && (
    <span className="absolute -right-20 hidden group-hover:block bg-white text-black px-4 py-1 rounded-lg shadow-md text-sm whitespace-nowrap">
      بستن
    </span>
  )}

  {/* آیکون ضربدر یا مثبت */}
  {isOpen ? "✕" : "+"}
</button>
</div>
</div>

{/* بخش نظرات*/}

<section className="py-20 px-8 bg-slate-50">
  <div className="max-w-xl mx-auto">
    {/* کارت اصلی با بُردِر آبی */}
    <div className="bg-white p-8 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border-2 border-blue-900 relative overflow-hidden">

      {/* دکوراسیون پشتِ فرم */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full blur-3xl opacity-50"></div>

      <h3 className="text-2xl font-black text-blue-950 mb-2 text-center">
        نظر شما برای ما مهم است
      </h3>
      <p className="text-center text-slate-800 mb-12 text-sm font-bold">
        تجربه‌ت رو با بقیه در میون بذار
      </p>

<form onSubmit={handleSubmit} className="space-y-4 relative">
  <input
    name="name"
    type="text"
    placeholder="نامِ شما"
    required
    className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-blue-100  focus:bg-white  focus:border-blue-100 outline-none transition-all duration-300 placeholder:text-slate-700"
  />
  <textarea
    name="message"
    placeholder="هر چی دوست داری بنویس..."
    required
    className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-blue-100 focus:bg-white focus:border-blue-100 outline-none transition-all duration-300 h-32 placeholder:text-slate-700 resize-none"
  ></textarea>
    <button
    type="submit"
    className="w-full bg-blue-950 text-white font-black py-4 rounded-2xl hover:bg-blue-600 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 shadow-xl shadow-blue-200"
  >
    {loading ? "در حال ثبت..." : "ثبت نظر"}
  </button>
</form>
 <CommentList />
    </div>
  </div>
  </section>
{/* مودالِ مشاوره رایگان با اعتبارسنجی */}
{isProjectModalOpen && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" dir="rtl">
    {/* بک‌دراپ بدون قابلیت بسته شدن */}
    <div className="absolute inset-0 bg-blue-950/80 backdrop-blur-sm"></div>

    <div className="relative bg-white w-full max-w-md p-8 rounded-[2rem] shadow-2xl">
      <h3 className="text-2xl font-black text-blue-950 mb-4 text-right">دریافت مشاوره رایگان</h3>

      {/* دکمه ضربدر */}
      <button
        aria-label="بستن"
        onClick={() => setIsProjectModalOpen(false)}
        className="absolute -top-7 -right-7 bg-white border-2 border-slate-200 text-slate-500 p-2 rounded-full shadow-lg hover:text-blue-950 hover:border-blue-950 transition-all z-10"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="space-y-4">
        <input
          type="text"
          placeholder="نام کسب وکار.."
          value={restaurantName}
          onChange={(e) => setRestaurantName(e.target.value)}
          className="w-full p-4 bg-slate-100 rounded-xl border border-slate-200 text-right"
        />
        <input
          type="tel"
          inputMode="numeric"
          placeholder="شماره تماس (مثال: 0912000000)"
          dir="ltr"
          maxLength={11}
          value={userPhone}
          onChange={(e) => {
            setUserPhone(cleanInt(e.target.value)); // فارسی را به انگلیسی تبدیل می‌کند و فقط عدد می‌گیرد
          }}
          className="w-full p-4 bg-slate-100 rounded-xl border border-slate-200 text-right"
        />

        <button
          onClick={() => {
            // اعتبارسنجی
            if (restaurantName.trim() === "") {
              alert("لطفاً نام کسب‌وکار را وارد کنید.");
              return;
            }
            if (userPhone.length !== 11 || !userPhone.startsWith("09")) {
              alert("شماره موبایل باید ۱۱ رقم بوده و با 09 شروع شود.");
              return;
            }

            // ارسال در صورت تأیید
            const templateParams = {
              name: restaurantName,
              message: userPhone,
              time: new Date().toLocaleString('fa-IR')
            };

  emailjs.send(
              'service_4404k4a',
              'template_an9us09',
              templateParams,
              'iU4RrJwUhH5MO3M7X'
            )
            .then(() => {
              alert("درخواست شما با موفقیت ثبت شد.");
              setRestaurantName("");
              setUserPhone("");
              setIsProjectModalOpen(false);
            })
            .catch((error) => {
              console.error("EmailJS Error:", error);
              alert("خطا در ارسال. لطفاً اتصال اینترنت را بررسی کنید.");
            });
          }}
          className="w-full py-4 bg-cyan-500 text-white font-black rounded-xl hover:bg-cyan-600 transition-all"
        >
          ثبت درخواست
        </button>
      </div>
    </div>
  </div>
)}
{selectedProject && (
  <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setSelectedProject(null)}>
    <div className="bg-white p-6 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>

      {/* هدر مودال */}
      <div className="flex justify-between items-center mb-4 flex-shrink-0">
        <h2 className="text-xl font-black truncate">{selectedProject.title}</h2>
        <button onClick={() => setSelectedProject(null)} aria-label="بستن" className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">✕</button>
      </div>

      {/* کانتینر ویدیو */}
      <div className="w-full h-48 md:h-64 rounded-2xl overflow-hidden mb-4 bg-black flex-shrink-0">
        <video
          src={selectedProject.video}
          poster={videoPoster(selectedProject.video)}
          preload="metadata"
          controls
          className="w-full h-full object-contain"
        />
      </div>

      {/* توضیحات با اسکرول داخلی که از کادر بیرون نزند */}
      <div className="overflow-y-auto flex-grow pr-2">
        <p className="text-base text-slate-600 leading-relaxed whitespace-pre-line">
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
