# PathPilot

مدیریت و پیگیری مسیر یادگیری شخصی — React 18 · TypeScript · Vite · MUI (Material Design 3, RTL) · Supabase · TanStack Query.

## امکانات
- مسیرهای یادگیری با milestone، سررسید و ستاره
- تایمر تمرکز (ماندگار بعد از رفرش) و ثبت دستی جلسه
- داشبورد، گزارش‌ها (۷/۳۰/۹۰ روز)، برنامه‌ی سررسیدها، منابع، دستاوردها و سطح (XP)
- ورود با ایمیل (و اختیاری Google)، فراموشی/بازنشانی رمز، پشتیبان JSON
- تم روشن/تیره/خودکار، فونت Vazirmatn، دسترس‌پذیری (skip-link، aria، فوکوس)
- همه‌ی داده‌ها واقعی‌اند؛ هیچ داده‌ی ماکی وجود ندارد

## راه‌اندازی
1. در Supabase پروژه بسازید. در SQL Editor به‌ترتیب اجرا کنید:
   `pathpilot/supabase/migrations/0001_init.sql` و سپس `0002_sessions_resources_profiles.sql`
2. Authentication → URL Configuration: آدرس‌های `http://localhost:5173` و آدرس deploy را اضافه کنید.
3. `cd pathpilot && cp .env.example .env` و مقدارها را پر کنید (فقط publishable/anon key؛ هرگز secret).
4. `npm install && npm run dev`

## اسکریپت‌ها
`dev` · `build` · `typecheck` · `lint` · `test` · `format`

## ساختار
```
pathpilot/src
  app/        Providers, router (lazy routes)
  components/ layout (AppShell) و ui مشترک
  features/   auth, paths, milestones, sessions, resources, profile  (api + UI)
  lib/        supabase, env (zod), stats (منطق خالص + تست), format, toast
  pages/      صفحات route
  theme/      تم M3 + RTL
  types/      تایپ دیتابیس
```
امنیت: همه‌ی جدول‌ها RLS دارند و هر کاربر فقط داده‌ی خودش را می‌بیند.
Deploy: workflow‌ی `supabase-keepalive` با secretهای `SUPABASE_URL` و `SUPABASE_ANON_KEY` پروژه‌ی رایگان را از pause شدن نجات می‌دهد.
