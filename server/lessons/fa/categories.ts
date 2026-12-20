import type { CategoryOverlay } from '../types';

export const categoriesFa: Record<string, CategoryOverlay> = {
  basics: {
    title: 'مبانی',
    blurb: 'خواندن جدول‌ها: انتخاب ستون‌ها، فیلتر کردن سطرها، مرتب‌سازی و حذف تکرار.',
  },
  aggregation: {
    title: 'تجمیع',
    blurb: 'سطرهای زیاد، یک پاسخ: COUNT و SUM و GROUP BY و فیلتر کردن گروه‌ها.',
  },
  joins: {
    title: 'جین‌ها',
    blurb: 'چسباندن جدول‌ها به هم: جین داخلی، خارجی، متقاطع و خودجین.',
  },
  modifying: {
    title: 'تغییر داده‌ها',
    blurb: 'نوشتن داده‌ها: INSERT و UPDATE و DELETE — همراه با ریل‌های ایمنی.',
  },
  schema: {
    title: 'اسکیما',
    blurb: 'طراحی پایگاه‌داده: جدول‌ها، قید‌ها، مهاجرت‌ها و ایندکس‌ها.',
  },
  advanced: {
    title: 'پیشرفته',
    blurb: 'بخش قدرتمند: زیرکوئری‌ها، CTEها، توابع پنجره‌ای، مجموعه‌ها، CASE و تراکنش‌ها.',
  },
};