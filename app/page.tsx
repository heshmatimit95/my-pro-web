import type { Metadata } from "next";
import HomeClient from "./HomeClient";

// canonical صفحه‌ی اصلی (metadataBase در layout.tsx تنظیم شده است)
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomeClient />;
}
