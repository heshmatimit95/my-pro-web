// فرض‌های مشترک ماشین‌حساب‌های سایت (یک‌جا تعریف شده تا همه‌ی صفحه‌ها هماهنگ بمانند)
export const WORK_DAYS_PER_MONTH = 26;       // روز کاری در ماه (شنبه تا پنجشنبه)
export const AUTOMATION_SHARE = 0.5;         // فرض محتاطانه: حدود نیمی از کار تکراری قابل خودکارسازی است
export const DEFAULT_HOURLY_VALUE = 100000;  // تومان؛ ارزش پیش‌فرض هر ساعت کار (کاربر می‌تواند تغییر دهد)
export const MAX_DAILY_HOURS = 24;

export const formatNum = (n: number) => Math.round(n).toLocaleString("fa-IR");