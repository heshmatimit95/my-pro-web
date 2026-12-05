import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // اگر مشکلی در بیلد داشتی، این خط را کامنت کن یا بردار
  // output: 'export',

  // تنظیم برای بهینه‌سازی تصاویر در لیرا
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },

  // ریدایرکت دائمی آدرس‌های قدیمی نمونه‌کار (شماره‌ای) به آدرس‌های جدید
  async redirects() {
    return [
      { source: '/portfolio/1', destination: '/portfolio/lidera-tour-management', permanent: true },
      { source: '/portfolio/2', destination: '/portfolio/shaho-tour', permanent: true },
      { source: '/portfolio/3', destination: '/portfolio/asil-restaurant-management', permanent: true },
      { source: '/portfolio/4', destination: '/portfolio/currency-gold-excel-dashboard', permanent: true },
      { source: '/portfolio/5', destination: '/portfolio/shis-asset-management', permanent: true },
      { source: '/portfolio/6', destination: '/portfolio/bpmrs-process-reporting', permanent: true },
      { source: '/portfolio/7', destination: '/portfolio/map-suggestion-system-analysis', permanent: true },
      { source: '/portfolio/8', destination: '/portfolio/pharma-sales-supply-chain-report', permanent: true },
      { source: '/portfolio/9', destination: '/portfolio/sales-centers-performance-dashboard', permanent: true },
      { source: '/coming-soon', destination: '/portfolio', permanent: true },
    ];
  },
};

export default nextConfig;