/**
 * UI strings for the two supported locales. Persian is the default;
 * English is the fallback language of the site chrome. Lesson content is
 * localized server-side (server/lessons/fa/*) — only shell strings live here.
 */

export type Locale = 'fa' | 'en';

const en = {
  // Header
  'header.menuAria': 'Open course menu',
  'header.sectionsAria': 'Sections',
  'header.tutorials': 'Tutorials',
  'header.brandTagline': 'Animated SQL lessons',
  'header.searchAria': 'Search lessons and topics',
  'header.searchHint': 'Search topics…',
  'header.languageAria': 'Language',
  'header.creditLead': 'a visual course on',
  'header.creditBold': 'SQL, step by step',
  'header.themeAria': 'Toggle theme',
  'header.comingSoon': '{label} is coming soon.',

  // Home
  'home.badge': '{n} animated lessons',
  'home.badgeFallback': 'Animated SQL lessons',
  'home.titleA': 'Learn SQL by ',
  'home.titleEm': 'watching it happen',
  'home.titleB': '.',
  'home.subtitle':
    'Every concept — from SELECT to window functions — animated step by step on real sample data. Watch rows filter, join, group and transform, then try the queries yourself in the live playground.',
  'home.start': 'Start learning',
  'home.browse': 'Browse lessons',
  'home.statLessons': 'lessons',
  'home.statSteps': 'animated steps',
  'home.statTables': 'sample tables',
  'home.statPlayground': 'SQL playground',
  'home.statLive': 'live',
  'home.categories': 'Lessons by category',
  'home.catalogError': 'Could not load the catalog.',
  'home.loading': 'Loading…',
  'home.catalogCount': '{lessons} lessons · {steps} steps',
  'home.lessons': '{n} lessons',
  'home.steps': '{n} steps',

  // Sidebar
  'sidebar.contentsAria': 'Course contents',
  'sidebar.course': 'Course',
  'sidebar.lessons': '{n} lessons',
  'sidebar.progress': 'Progress',

  // Finder
  'finder.searchAria': 'Search lessons',
  'finder.placeholder': 'Search lessons and topics…',
  'finder.inputAria': 'Search lessons and topics',
  'finder.recent': 'Recent',
  'finder.continueAt': 'Continue at step {n}',
  'finder.noMatch': 'No lessons match “{q}”.',
  'finder.done': '{done}/{total} done',
  'finder.move': 'move',
  'finder.open': 'open',
  'finder.close': 'close',
  'finder.stats': '{lessons} lessons · {steps} steps',
  'finder.steps': '{n} steps',

  // Step card
  'step.count': 'Step {a} of {b}',
  'step.completed': 'Completed',
  'step.markComplete': 'Mark lesson complete',
  'kind.concept': 'Concept',
  'kind.how': 'How it works',
  'kind.example': 'Example',
  'kind.problem': 'Problem',
  'kind.tradeoff': 'Trade-off',
  'kind.recap': 'Recap',

  // Goals card
  'goals.title': "You'll learn",

  // Lesson view
  'lesson.notFound': 'Lesson not found',
  'lesson.backToLessons': 'Back to lessons',
  'lesson.previousLesson': 'Previous lesson',
  'lesson.nextLesson': 'Next lesson',
  'lesson.next': 'Next',
  'lesson.tutorials': 'Tutorials',
  'lesson.position': 'Lesson {a} of {b}',
  'lesson.minutes': '{n} min',
  'lesson.navAria': 'Lesson navigation',
  'lesson.playbackAria': 'Animation playback',
  'lesson.pauseAria': 'Pause animation',
  'lesson.playAria': 'Play animation',
  'lesson.pauseTitle': 'Pause (Space)',
  'lesson.playTitle': 'Play (Space)',
  'lesson.replayAria': 'Replay this step',
  'lesson.replayTitle': 'Replay step (R)',
  'lesson.speedAria': 'Playback speed {x}× — click to change',
  'lesson.speedTitle': 'Playback speed',
  'lesson.stepsAria': 'Steps',
  'lesson.stepAria': 'Step {n}: {label}',
  'lesson.prevStepAria': 'Previous step',
  'lesson.prevStepTitle': 'Previous step (←)',
  'lesson.nextStepTitle': 'Next step (→)',
  'lesson.related': 'Related lessons',

  // Try-it editor
  'tryit.title': 'Try it yourself',
  'tryit.hint': 'runs on a fresh sample database · Ctrl+Enter',
  'tryit.editorAria': 'SQL query editor',
  'tryit.run': 'Run',
  'tryit.running': 'Running…',
  'tryit.reset': 'Reset',
  'tryit.runTableTitle': 'Run SELECT * FROM {t}',
  'tryit.rowsAffected': '{n} row{count} affected',
  'tryit.lastInsert': ' · last insert id {id}',
  'tryit.noRows': 'Query returned no rows.',
  'tryit.rowCount': '{n} row{count}',
  'tryit.truncated': ' · showing the first 500',
};

export type DictKey = keyof typeof en;

const fa: Record<DictKey, string> = {
  // Header
  'header.menuAria': 'باز کردن منوی دوره',
  'header.sectionsAria': 'بخش‌ها',
  'header.tutorials': 'آموزش‌ها',
  'header.brandTagline': 'آموزش‌های انیمیشنی SQL',
  'header.searchAria': 'جستجوی درس‌ها و مباحث',
  'header.searchHint': 'جستجوی مباحث…',
  'header.languageAria': 'زبان',
  'header.creditLead': 'یک دوره‌ی تصویری درباره‌ی',
  'header.creditBold': 'SQL، گام‌به‌گام',
  'header.themeAria': 'تغییر پوسته',
  'header.comingSoon': '{label} به‌زودی.',

  // Home
  'home.badge': '{n} درس انیمیشنی',
  'home.badgeFallback': 'آموزش‌های انیمیشنی SQL',
  'home.titleA': 'SQL را با ',
  'home.titleEm': 'دیدنِ رخ‌دادنِ آن',
  'home.titleB': ' بیاموزید.',
  'home.subtitle':
    'هر مفهوم — از SELECT تا توابع پنجره‌ای — گام‌به‌گام و با انیمیشن روی داده‌های نمونه‌ی واقعی. تماشای فیلتر، جین، گروه‌بندی و تبدیل سطرها، سپس اجرای خودِ کوئری‌ها در پلِی‌گراند زنده.',
  'home.start': 'شروع آموزش',
  'home.browse': 'مرور درس‌ها',
  'home.statLessons': 'درس',
  'home.statSteps': 'گام انیمیشنی',
  'home.statTables': 'جدول نمونه',
  'home.statPlayground': 'پلِی‌گراند SQL',
  'home.statLive': 'زنده',
  'home.categories': 'درس‌ها بر اساس دسته',
  'home.catalogError': 'بارگذاری کاتالوگ ممکن نشد.',
  'home.loading': 'در حال بارگذاری…',
  'home.catalogCount': '{lessons} درس · {steps} گام',
  'home.lessons': '{n} درس',
  'home.steps': '{n} گام',

  // Sidebar
  'sidebar.contentsAria': 'فهرست محتوای دوره',
  'sidebar.course': 'دوره',
  'sidebar.lessons': '{n} درس',
  'sidebar.progress': 'پیشرفت',

  // Finder
  'finder.searchAria': 'جستجوی درس‌ها',
  'finder.placeholder': 'جستجوی درس‌ها و مباحث…',
  'finder.inputAria': 'جستجوی درس‌ها و مباحث',
  'finder.recent': 'اخیر',
  'finder.continueAt': 'ادامه از گام {n}',
  'finder.noMatch': 'هیچ درسی با «{q}» پیدا نشد.',
  'finder.done': '{done}/{total} انجام‌شده',
  'finder.move': 'حرکت',
  'finder.open': 'باز کردن',
  'finder.close': 'بستن',
  'finder.stats': '{lessons} درس · {steps} گام',
  'finder.steps': '{n} گام',

  // Step card
  'step.count': 'گام {a} از {b}',
  'step.completed': 'انجام شد',
  'step.markComplete': 'علامت‌گذاری درس به‌عنوان انجام‌شده',
  'kind.concept': 'مفهوم',
  'kind.how': 'نحوه‌ی کار',
  'kind.example': 'مثال',
  'kind.problem': 'مسئله',
  'kind.tradeoff': 'بده‌بستان',
  'kind.recap': 'جمع‌بندی',

  // Goals card
  'goals.title': 'یاد می‌گیرید',

  // Lesson view
  'lesson.notFound': 'درس پیدا نشد',
  'lesson.backToLessons': 'بازگشت به درس‌ها',
  'lesson.previousLesson': 'درس قبلی',
  'lesson.nextLesson': 'درس بعدی',
  'lesson.next': 'بعدی',
  'lesson.tutorials': 'آموزش‌ها',
  'lesson.position': 'درس {a} از {b}',
  'lesson.minutes': '{n} دقیقه',
  'lesson.navAria': 'پیمایش درس',
  'lesson.playbackAria': 'پخش انیمیشن',
  'lesson.pauseAria': 'توقف انیمیشن',
  'lesson.playAria': 'پخش انیمیشن',
  'lesson.pauseTitle': 'توقف (Space)',
  'lesson.playTitle': 'پخش (Space)',
  'lesson.replayAria': 'پخش دوباره‌ی این گام',
  'lesson.replayTitle': 'پخش دوباره‌ی گام (R)',
  'lesson.speedAria': 'سرعت پخش {x}× — برای تغییر کلیک کنید',
  'lesson.speedTitle': 'سرعت پخش',
  'lesson.stepsAria': 'گام‌ها',
  'lesson.stepAria': 'گام {n}: {label}',
  'lesson.prevStepAria': 'گام قبلی',
  'lesson.prevStepTitle': 'گام قبلی (←)',
  'lesson.nextStepTitle': 'گام بعدی (→)',
  'lesson.related': 'درس‌های مرتبط',

  // Try-it editor
  'tryit.title': 'خودتان امتحان کنید',
  'tryit.hint': 'روی پایگاه‌داده‌ی نمونه‌ی تازه اجرا می‌شود · Ctrl+Enter',
  'tryit.editorAria': 'ویرایشگر کوئری SQL',
  'tryit.run': 'اجرا',
  'tryit.running': 'در حال اجرا…',
  'tryit.reset': 'بازنشانی',
  'tryit.runTableTitle': 'اجرای SELECT * FROM {t}',
  'tryit.rowsAffected': '{n} سطر تغییر یافت',
  'tryit.lastInsert': ' · شناسه‌ی درج آخر: {id}',
  'tryit.noRows': 'کوئری هیچ سطری برگرداند.',
  'tryit.rowCount': '{n} سطر',
  'tryit.truncated': ' · نمایش ۵۰۰ سطر اول',
};

export const dictionaries: Record<Locale, Record<DictKey, string>> = { en, fa };

/** Look up a UI string, substituting `{name}` placeholders from `vars`. */
export function translate(
  locale: Locale,
  key: DictKey,
  vars?: Record<string, string | number>,
): string {
  let s = dictionaries[locale][key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      s = s.split(`{${name}}`).join(String(value));
    }
  }
  return s;
}