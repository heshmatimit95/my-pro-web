"use client";

import { useState } from "react";
import {
  WORK_DAYS_PER_MONTH,
  DEFAULT_HOURLY_VALUE,
  MAX_DAILY_HOURS,
  formatNum,
} from "@/lib/calc";

// ماشین‌حساب وقت (مودال فوتر): یک نسخه برای همه‌ی صفحه‌ها
export default function TimeCalculatorModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [dailyHours, setDailyHours] = useState<number>(0);
  const [hourlyValue, setHourlyValue] = useState<number>(DEFAULT_HOURLY_VALUE);

  if (!open) return null;

  const handleClose = () => {
    setDailyHours(0);
    onClose();
  };

  const monthlyHours = dailyHours * WORK_DAYS_PER_MONTH;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-blue-950/80 backdrop-blur-md"
    >
      <div className="bg-white p-8 rounded-3xl max-w-md w-full shadow-2xl">
        <h3 className="text-2xl font-black text-blue-950 mb-6 text-center">ماشین‌حسابِ رایگان وقت</h3>

        <label className="block text-sm font-bold text-amber-600 mb-2">
          روزانه چند ساعت صرف کارِ تکراری و دستی (حساب‌وکتاب، ثبت اطلاعات و...) می‌شود؟
        </label>
        <input
          type="number"
          min={0}
          max={MAX_DAILY_HOURS}
          step={0.5}
          className="w-full p-4 border-2 border-blue-200 rounded-xl mb-4 text-xl font-bold text-center"
          placeholder="مثلاً: 2"
          onChange={(e) =>
            setDailyHours(Math.min(Math.max(Number(e.target.value) || 0, 0), MAX_DAILY_HOURS))
          }
        />

        <label className="block text-sm font-bold text-slate-700 mb-2">
          ارزش تقریبی هر ساعت کار (تومان) — قابل ویرایش
        </label>
        <input
          type="number"
          min={0}
          step={10000}
          value={hourlyValue || ""}
          className="w-full p-3 border-2 border-blue-100 rounded-xl mb-6 text-lg font-bold text-center"
          onChange={(e) => setHourlyValue(Math.max(Number(e.target.value) || 0, 0))}
        />

        {dailyHours > 0 && (
          <div className="bg-blue-50 p-6 rounded-2xl border-2 border-blue-200 mt-4">
            <p className="text-gray-700 text-sm text-center">
              زمانی که ماهانه صرف کارهای تکراری و دستی می‌شود، حدود:
            </p>

            <div className="text-4xl font-black text-blue-600 my-4 text-center">
              {formatNum(monthlyHours)} ساعت
            </div>

            <div className="mt-4 p-2 bg-white rounded-xl border border-blue-100 text-center">
              <p className="text-sm text-gray-600 font-bold">
                ارزش تقریبیِ این وقت:
                <span className="text-blue-700 mx-1">
                  {formatNum(monthlyHours * hourlyValue)} تومان در ماه
                </span>
              </p>
            </div>

            <p className="text-sm md:text-base text-black mt-4 leading-relaxed text-center font-medium">
              بخشی از این زمان را می‌شود با خودکارسازی به کارهای مهم‌تر، مثل جذبِ مشتریِ جدید، اختصاص داد.
            </p>
            <p className="text-xs text-slate-500 mt-3 text-center leading-relaxed">
              * تخمین ساده: ساعت روزانه × {formatNum(WORK_DAYS_PER_MONTH)} روز کاری در ماه. همه‌ی کارهای تکراری قابل خودکارسازی نیستند؛ عدد دقیق‌تر را در مشاوره بررسی می‌کنیم.
            </p>
          </div>
        )}

        <button
          onClick={handleClose}
          className="w-full mt-6 bg-blue-950 text-white py-3 rounded-xl font-bold hover:bg-blue-800 transition-colors"
        >
          بستن و بازگشت
        </button>
      </div>
    </div>
  );
}
