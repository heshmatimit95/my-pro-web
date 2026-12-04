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
import TimeCalculatorModal from "@/components/TimeCalculatorModal";
import { projects } from './projectscontent';
import { videoPoster, getVideoContentUrl } from '@/lib/media';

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

// ویدیو فقط وقتی نزدیک صفحه‌ی نمایش شد دانلود و پخش می‌شود و بیرون از دید متوقف می‌شود
function LazyVideo({ src, poster, className, label }: { src: string; poster?: string; className?: string; label?: string }) {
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
      aria-label={label}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      className={className}
    />
  );
}

// پوستر ویدیو: فریم اول همان ویدیو که Cloudinary می‌سازد
const getThumbnailUrl = (videoPath: string) => {
  if (!videoPath || videoPath === "coming-soon") return "";
  return videoPoster(videoPath);
};

const VideoSchemas = () => {
  const schemas = projects
    .filter(p => p.video && p.video !== "coming-soon")
    .map(p => ({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      "name": p.title,
      "description": p.desc,
      "thumbnailUrl": [getThumbnailUrl(p.video)],
      "uploadDate": p.uploadDate ?? "2026-11-01",
      "contentUrl": getVideoContentUrl(p.video)
    }));

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
};

export default function Portfolio() {
  // --- وضعیت‌های اصلی (States) ---
  const [isEstimatorOpen, setIsEstimatorOpen] = useState(false);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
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
            <a href="#result" className="hover:text-amber-500 transition-colors">کارها در یک نگاه</a>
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
            <a href="#result" onClick={closeMenu} className="hover:text-amber-500 transition-colors">کارها در یک نگاه</a>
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

{/* بخش آبی‌رنگ بالای صفحه: pt-20 برای این است که زیر هدر ثابت (fixed) نرود و تیتر دقیقاً وسط بخشِ قابل‌مشاهده بنشیند */}
<section className="pt-20 min-h-[210px] md:min-h-[250px] px-4 bg-[#0b2447] flex items-center justify-center text-center overflow-hidden">
  <h1 className="w-full text-center text-2xl sm:text-3xl md:text-4xl font-extrabold leading-relaxed">
    <span className="text-white">نمونه‌کارهای </span>
    <span className="text-amber-500">خودکارسازی، داشبورد اکسل و وب‌اپلیکیشن</span>
  </h1>
</section>

      {/* بخش کارت‌های انیمیشنی */}
      <section id="projects" className="scroll-mt-24 max-w-6xl mx-auto py-10 px-6">
        <h2 className="sr-only">نمونه‌کارهای ما</h2>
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
                    label={pro.title}
                  />
                ) : (
                  <div className="w-full h-full opacity-90 group-hover:opacity-100 transition-opacity"></div>
                )}
              </div>

<h3 title={pro.title} className="text-base font-bold text-blue-950 truncate">
  {pro.liveLink ? (
    <a href={pro.liveLink} target="_blank" rel="noopener noreferrer" className="hover:text-amber-600 transition-colors">{pro.title}</a>
  ) : (
    <Link href={`/portfolio/${pro.slug}`} prefetch={false} className="hover:text-amber-600 transition-colors">{pro.title}</Link>
  )}
</h3>
              <p className="text-sm md:text-sm text-slate-600 mt-2 mb-6 line-clamp-2">{pro.desc}</p>

              {/* بخش دکمه‌ها */}
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => setSelectedProject(pro)} 
                  className="w-full py-2.5 rounded-xl border-2 border-amber-500 font-bold hover:bg-amber-500 hover:text-white text-amber-600 transition-all text-base"
                >
                  مشاهده جزئیات
                </button>


<Link
  href={`/portfolio/${pro.slug}`}
  prefetch={false}
  className="text-center text-sm font-bold text-slate-500 hover:text-amber-600 transition-colors"
>
  صفحه‌ی کامل پروژه
</Link>


                {/* نمایش دکمه دمو فقط اگر liveLink در دیتای پروژه وجود داشته باشد */}
                {pro.liveLink && (
                  <a 
                    href={pro.liveLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-950 text-white font-bold hover:opacity-90 transition-all text-center text-sm shadow-md"
                  >
                    مشاهده دموی زنده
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
                  <p className="font-bold text-blue-950">غفور پور عباس</p>
                  <p className="text-sm text-slate-600">مدیر رستوران‌ اصیل</p>
                </div>
              </div>
            </div>

            {/* کارت دوم */}
            <div className="bg-slate-50 p-8 rounded-3xl border-r-8 border-amber-500 shadow-xl">
              <p className="text-lg text-slate-700 leading-relaxed mb-6">
                "پروژه نرم افزار BPMRS. پروژه جمع‌آوری کلیه فرایندها و یکپارچه سازی آن جهت بهره‌برداری و مانیتور فرآیندهای کاری بسیار موفق و کاربردی توسط ایشان انجام شد."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-950 rounded-full flex items-center justify-center text-white font-black">ش</div>
                <div>
                  <p className="font-bold text-blue-950">مهندس شاهین حسین‌نژاد</p>
                  <p className="text-sm text-slate-600">مدیر تیم اداره بهبود فرایندها و روشهای  شرکت مخابرات منطقه تهران </p>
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
            کارهای تکراری‌ات را <span className="text-amber-500">خودکار کن</span>
          </h2>
          <p className="text-slate-300 mb-8 text-lg md:text-xl">
            کارهای تکراری‌ات را برایم توضیح بده؛ در یک گفتگوی کوتاه بررسی می‌کنیم کدام بخشش را می‌شود با اکسل یا وب‌اپلیکیشن خودکار کرد.
          </p>

          <a 
            href="https://wa.me/989194077618" 
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-5 bg-amber-500 text-blue-950 px-8 py-5 rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-[0_0_40px_-10px_rgba(245,158,11,0.5)]"
          >
            <MessageCircle size={25} />
            شروع مشاوره رایگان در واتس‌اپ
          </a>
          
          <div className="mt-6 flex justify-center items-center gap-4 text-slate-400 font-medium">
            <p className="text-sm">پاسخ‌گویی در ساعات اداری</p>
          </div>
        </div>
      </section>

      {/* بخش اعدادِ فارسیِ متحرک */}
      <section id="result" className="scroll-mt-20 py-34 bg-slate-50">
        <div className="max-w-6xl mx-auto px-8">
          <h2 className="text-3xl font-black text-center mb-12 text-blue-950">کارها در یک نگاه</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-2xl mx-auto border border-amber-500">
            <Counter from={0} to={projects.length} title="پروژه‌ی نمونه‌کار در این صفحه" showPercent={false} />
            <Counter from={0} to={projects.filter((p) => p.liveLink).length} title="دموی زنده‌ی قابل مشاهده" showPercent={false} />
          </div>
        </div>
      </section>

      {/* ماشین حساب زمان (کامپوننت مشترک) */}
      <TimeCalculatorModal open={isTimeModalOpen} onClose={() => setIsTimeModalOpen(false)} />

      {/* دکمه شناور رفتن به بالا و پایین */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-2" dir='rtl'>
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
              <a href="https://www.linkedin.com/in/azam-heshmati-b6604b141" target="_blank" rel="noopener noreferrer" className="group relative flex items-center justify-end">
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
           <Link href={`/portfolio/${selectedProject.slug}`} prefetch={false} className="mt-4 flex-shrink-0 text-center text-amber-600 font-bold hover:underline">
              صفحه‌ی کامل این نمونه‌کار
            </Link>
          </div>
        </div>
      )}

      <Footer setIsTimeModalOpen={setIsTimeModalOpen} />
    </main>
  );
}