// ابزارهای مشترک ویدیو/تصویر (Cloudinary) برای صفحه‌های نمونه‌کار

// پوستر ویدیو: فریم اول همان ویدیو، ساخته‌شده توسط خود Cloudinary
export const videoPoster = (url: string) =>
  url.includes("/video/upload/")
    ? url
        .replace(/\/video\/upload\/[^/]*\//, "/video/upload/so_0,q_auto,w_480/")
        .replace(/\.(mp4|mov|webm)$/i, ".jpg")
    : "";

// تصویر اشتراک‌گذاری (OG) ۱۲۰۰×۶۳۰ از فریم اول ویدیو
export const videoOgImage = (url: string) =>
  url.includes("/video/upload/")
    ? url
        .replace(/\/video\/upload\/[^/]*\//, "/video/upload/so_0,q_auto,c_fill,w_1200,h_630/")
        .replace(/\.(mp4|mov|webm)$/i, ".jpg")
    : "";

export const getVideoContentUrl = (videoPath: string) => {
  if (!videoPath) return "";
  if (/^https?:\/\//i.test(videoPath)) {
    return videoPath;
  }
  return `https://myproweb.ir/${videoPath.replace(/^\/+/, "")}`;
};