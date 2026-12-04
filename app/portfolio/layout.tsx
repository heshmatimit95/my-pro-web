import type { Metadata } from 'next';

const PORTFOLIO_OG_IMAGE =
  'https://res.cloudinary.com/ljt42uzz/image/upload/c_fill,w_1200,h_630,f_jpg,q_auto/v1796417719/logo_6.png';

// صفحه‌ی portfolio از نوع "use client" است و نمی‌تواند metadata بدهد؛ این layout سروری آن را می‌دهد.
export const metadata: Metadata = {
  title: 'نمونه‌کارها | هوشمندسازی مای پرو وب',
  description:
    'نمونه پروژه‌های طراحی سایت و سیستم‌های هوشمند: مدیریت رستوران، پلتفرم تورلیدر، و داشبوردهای مدیریتی اکسل برای کسب‌وکارها و سازمان‌ها.',
  alternates: { canonical: 'https://myproweb.ir/portfolio' },
  openGraph: {
    title: 'نمونه‌کارها | هوشمندسازی مای پرو وب',
    description: 'نمونه پروژه‌های طراحی سایت، اتوماسیون و داشبوردهای مدیریتی اکسل.',
    url: 'https://myproweb.ir/portfolio',
    siteName: 'MyProWeb',
    locale: 'fa_IR',
    type: 'website',
    images: [
      {
        url: PORTFOLIO_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'نمونه‌کارها | لوگو و هویت بصری MyProWeb',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'نمونه‌کارها | هوشمندسازی مای پرو وب',
    description: 'نمونه پروژه‌های طراحی سایت، اتوماسیون و داشبوردهای مدیریتی اکسل.',
    images: [PORTFOLIO_OG_IMAGE],
  },
};

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}