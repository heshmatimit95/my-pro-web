import type { Metadata } from "next";
import HomeClient from "./HomeClient";
const OG_IMAGE =
  "https://res.cloudinary.com/ljt42uzz/image/upload/c_fill,w_1200,h_630,f_jpg,q_auto/v1796417719/logo_6.png";
// canonical صفحه‌ی اصلی (metadataBase در layout.tsx تنظیم شده است)
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomeClient />;
}
