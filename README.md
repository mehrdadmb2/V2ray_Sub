# 🚀 V2ray_Sub

> **مجموعهٔ مدیریت، انتشار و استفاده از Subscriptionهای V2Ray/Xray**
>
> یک پروژهٔ متن‌باز برای ارائهٔ Subscriptionهای آماده، راهنمای تصویری افزودن Subscription، معرفی کلاینت‌های مناسب برای هر سیستم‌عامل و بررسی جزئیات کانفیگ‌ها.

[![GitHub](https://img.shields.io/badge/GitHub-mehrdadmb2%2FV2ray_Sub-181717?style=for-the-badge&logo=github)](https://github.com/mehrdadmb2/V2ray_Sub)
[![License](https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge)](LICENSE)
[![Website](https://img.shields.io/badge/Website-GitHub%20Pages-22272e?style=for-the-badge&logo=githubpages)](https://mehrdadmb2.github.io/V2ray_Sub/)
[![Raw Subscription](https://img.shields.io/badge/Subscription-Mix-blueviolet?style=for-the-badge&logo=github)](https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/Mix.txt)
[![Config History Action](https://github.com/mehrdadmb2/V2ray_Sub/actions/workflows/config-history.yml/badge.svg?branch=main)](https://github.com/mehrdadmb2/V2ray_Sub/actions/workflows/config-history.yml)
[![Version](https://img.shields.io/badge/version-5.6.0-0ea5e9?style=for-the-badge)](https://github.com/mehrdadmb2/V2ray_Sub/releases/latest)
[![External Sources](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fmehrdadmb2%2FV2ray_Sub%2Fmain%2Fdata%2Fexternal-sources-status.json&query=%24.totalSources&label=external%20sources&color=06b6d4&style=for-the-badge)](data/external-sources-status.json)
[![Config Updates](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fmehrdadmb2%2FV2ray_Sub%2Fmain%2Fconfig-history.json&query=%24.updateCount&label=config%20updates&color=0ea5e9&style=for-the-badge)](config-history.json)
[![Active Revision](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fmehrdadmb2%2FV2ray_Sub%2Fmain%2Fconfig-history.json&query=%24.current.version&label=active%20revision&color=8b5cf6&style=for-the-badge)](CONFIG_HISTORY.md)
[![Active Configs](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fmehrdadmb2%2FV2ray_Sub%2Fmain%2Fconfig-history.json&query=%24.current.configCount&label=active%20configs&color=16a34a&style=for-the-badge)](Mix.txt)

---

## 📌 فهرست مطالب

- [معرفی](#-معرفی)
- [شروع سریع](#-شروع-سریع)
- [لینک‌های Subscription](#-لینکهای-subscription)
- [نحوه استفاده از Subscription](#-نحوه-استفاده-از-subscription)
- [انتخاب کلاینت بر اساس سیستم‌عامل](#-انتخاب-کلاینت-بر-اساس-سیستم‌عامل)
- [V2rayNG — Android](#-v2rayng--android)
- [v2rayN — Windows / Linux / macOS / Linux / macOS](#-v2rayn--windows--linux--macos)
- [Hiddify — Multi-platform](#-hiddify--multi-platform)
- [NPV Tunnel / NapsternetV — iOS / Android](#-npv-tunnel-ios--napsternetv-android)
- [V2Box — Android / iOS](#-v2box--android--ios)
- [کلاینت‌های تکمیلی: Streisand، Clash Verge Rev و FlClash](#-کلاینتهای-تکمیلی-streisand-clash-verge-rev-و-flclash)
- [افزودن Subscription در V2rayNG](#-افزودن-subscription-در-v2rayng)
- [افزودن Subscription در NPV Tunnel](#-افزودن-subscription-در-npv-tunnel)
- [مدیریت و بررسی کانفیگ‌ها](#-مدیریت-و-بررسی-کانفیگها)
- [تاریخچه نسخه و آرشیو خودکار](#-تاریخچه-نسخه-و-آرشیو-خودکار)
- [آپلود خودکار از ربات تلگرام](#-آپلود-خودکار-از-ربات-تلگرام)
- [معماری پایداری و اتوماسیون](#-معماری-پایداری-و-اتوماسیون)
- [فرمت‌ها و پروتکل‌های پشتیبانی‌شده](#-فرمتها-و-پروتکلهای-پشتیبانیشده)
- [دانلود و Releaseها](#-دانلود-و-releaseها)
- [جزئیات GitHub پروژه](#-جزئیات-github-پروژه)
- [اجرا و توسعهٔ محلی](#-اجرا-و-توسعهای-محلی)
- [ساختار پروژه](#-ساختار-پروژه)
- [رفع اشکال](#-رفع-اشکال)
- [امنیت و حریم خصوصی](#-امنیت-و-حریم-خصوصی)
- [مشارکت](#-مشارکت)
- [مجوز](#-مجوز)

---

## 🎯 معرفی

`V2ray_Sub` مجموعه‌ای از Subscriptionها و ابزارهای مرتبط با V2Ray/Xray است که دو روش استفاده در اختیار شما می‌گذارد:

1. **استفاده از سایت GitHub Pages** برای تجربهٔ تعاملی، جستجو، فیلتر، مشاهدهٔ جزئیات و راهنماهای تصویری.
2. **استفاده مستقیم از همین README در GitHub** برای زمانی که فقط می‌خواهید لینک Subscription را کپی کنید، کلاینت مناسب را دانلود کنید و راه‌اندازی را بدون ورود به سایت انجام دهید.

> **نکته:** اطلاعات Release و تعداد Star/Issue/Asset پروژه‌های ثالث ممکن است در طول زمان تغییر کند. لینک‌های GitHub و `releases/latest` عمداً به‌صورت زنده نگه داشته شده‌اند.

---

# ⚡ شروع سریع

### فقط می‌خواهید Subscription را دریافت کنید؟

**Mix — Subscription اصلی**

```text
https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/Mix.txt
```

[📋 Copy/Open Mix Subscription](https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/Mix.txt)

### مسیر پیشنهادی برای کاربر مبتدی

```text
1. کلاینت مناسب سیستم‌عامل را نصب کن
2. لینک Mix Subscription را Copy کن
3. داخل کلاینت، بخش Subscription / Profile را باز کن
4. لینک را Paste کن
5. Update / Refresh بزن
6. یک Server/Node انتخاب کن
7. اتصال را فعال کن
```

---

## 🎨 ارتقای رابط کاربری و اجزای تعاملی

رابط سایت با حفظ معماری Static و بدون اضافه‌کردن React Runtime ارتقا یافته است. نمودار تاریخچهٔ کانفیگ، نمایش سلامت منابع متفرقه، مسیر مرحله‌ای پردازش، انیمیشن عددی سبک و لودر شبکه‌ای از داده‌های واقعی فعلی استفاده می‌کنند. جزئیات نگاشت کامپوننت‌های فایل پرامپت و مواردی که به‌دلیل نداشتن کاربرد واقعی یا هزینهٔ اجرایی عمداً وارد نشده‌اند در [راهنمای ادغام کامپوننت‌ها](docs/VISUAL_COMPONENT_INTEGRATION_FA.md) آمده است. برای اعمال امن تغییرات فقط رابط، [راهنمای به‌روزرسانی](docs/UPDATE_GUIDE_FA.md) را ببینید.

## ✨ نسخه 5.6 · رفع بازگشت آپلود قدیمی، پایدارسازی Actions و پس‌زمینهٔ سینمایی

- بازطراحی گالری تصاویر راهنما با Grid واکنش‌گرا، Lightbox تمام‌صفحه، نسبت تصویر کنترل‌شده و پشتیبانی بهتر از موبایل.
- راهنمای انتخاب کلاینت از سایت و منوی تلگرام: V2rayNG، v2rayN، Hiddify، NPV Tunnel / NapsternetV، V2Box، Streisand، Clash Verge Rev و FlClash.
- تصویرهای جدید `Pic/guide-art/` تصویرسازی مفهومی هستند، نه اسکرین‌شات جعلی از رابط برنامه؛ تصاویر واقعی موجود برای V2rayNG و NPV حفظ شده‌اند. لوگوهای رسمی V2rayNG، NPV Tunnel، Hiddify، v2rayN، V2Box و FlClash نیز در کارت‌های کلاینت استفاده می‌شوند.
- با ارسال یک لینک HTTPS Subscription از مدیر در چت خصوصی ربات، لینک بررسی می‌شود و در صورت داشتن URIهای V2Ray معتبر به جدول D1 افزوده می‌شود.
- هر تغییر D1 به‌صورت AES-256-GCM رمزگذاری شده و در `data/external-telegram-sources.enc.json` بکاپ می‌شود؛ فایل عمومی فقط ciphertext دارد و URL خام را نمایش نمی‌دهد.
- GitHub Actions ابتدا بکاپ ریپو را می‌خواند و فقط در حالت Recovery یا همگام‌سازی روزانه سراغ D1 می‌رود. خطای 403 دریافت D1، در صورت وجود بکاپ سالم، مانع پردازش منابع نمی‌شود.
- منابع ثابت و Telegram-managed در یک خروجی جداگانه `External.txt` تجمیع می‌شوند. Mix اصلی و تاریخچه آن دست‌نخورده می‌مانند.
- پس از موفقیت `Project Quality Gate` برای هر Push به شاخه `main`، Workflow انتشار نسخهٔ Patch بعدی را با تاریخ تهران ایجاد می‌کند؛ Commitهای تولیدشده توسط Actionها نیز پس از اعتبارسنجی داخلی، Release را صریحاً فراخوانی می‌کنند.
- URL کامل منابع افزوده‌شده از تلگرام به گزارش عمومی منتشر نمی‌شود؛ گزارش فقط دامنه را نشان می‌دهد تا توکن‌های مسیر/Query افشا نشوند.
- آپلودهای تلگرامی قدیمی که پیش از آخرین Commit دستی `Mix.txt` ثبت شده‌اند، با مقایسهٔ زمان ثبت صف رد می‌شوند و دیگر نمی‌توانند نسخهٔ جدیدتر را به عقب برگردانند.
- شمارندهٔ تاریخچه علاوه بر Manifest، فایل زندهٔ `Mix.txt` را هم از نظر تعداد URI، اندازه و SHA-256 بررسی می‌کند؛ در وضعیت فعلی فایل اصلی دقیقاً ۳۴۳ URI معتبر دارد.
- سه Workflow نویسندهٔ فایل‌های `main` در یک گروه هم‌زمانی مشترک قرار گرفته‌اند. Quality Gate نیز YAML و Contextهای GitHub Actions، Bash، JavaScript، تست‌ها و صحت تاریخچه را کنترل می‌کند.
- پس‌زمینهٔ سایت به لایه‌های Aurora، خطوط انتقال داده و Packetهای نورانی ارتقا یافته؛ انیمیشن ماوس‌محور نیست، در تب پنهان متوقف می‌شود و تنظیم Reduce Motion را رعایت می‌کند.

**قالب‌های ورودی:** Clash Verge Rev به Remote Profile با قالب Clash/Mihomo YAML نیاز دارد. FlClash علاوه بر پروفایل Clash، Subscription URL و ورودی‌هایی مانند Xray JSON / Share Links را هم می‌پذیرد؛ سازگاری Feed Mix را با نسخه نصب‌شده آزمایش کن.

برای نصب/ارتقا، Secretها، بازیابی بکاپ و ترتیب اجرای همهٔ Workflowها، راهنمای واحد [README_SETUP_FA.md](README_SETUP_FA.md) را بخوان. جدول دقیق‌تر سازگاری در [docs/CLIENTS_COMPATIBILITY_FA.md](docs/CLIENTS_COMPATIBILITY_FA.md) است.

---

# 🔗 لینک‌های Subscription

## 🟢 Mix — اصلی

**URL:**

```text
https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/Mix.txt
```

**Raw GitHub:**

https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/Mix.txt

**Repository File:**

https://github.com/mehrdadmb2/V2ray_Sub/blob/main/Mix.txt

---

## 🗂 Irancell — آرشیوی

```text
https://github.com/mehrdadmb2/V2ray_Sub/raw/refs/heads/main/Irancell.txt
```

> این فایل در ساختار مرجع پروژه به‌عنوان لینک قدیمی/آرشیوی در نظر گرفته شده است؛ برای استفادهٔ معمول ابتدا `Mix.txt` را امتحان کنید.

---

## 🗂 MCI — آرشیوی

```text
https://github.com/mehrdadmb2/V2ray_Sub/raw/refs/heads/main/Mci.txt
```

> این فایل نیز در ساختار مرجع پروژه به‌عنوان لینک قدیمی/آرشیوی نگهداری می‌شود.

---

# 📈 تاریخچه نسخه و آرشیو خودکار

وضعیت نسخهٔ اصلی `Mix.txt` در فایل ساختاریافتهٔ [`config-history.json`](config-history.json) نگهداری می‌شود و دفترچهٔ خوانای [`CONFIG_HISTORY.md`](CONFIG_HISTORY.md) از روی همان داده به‌صورت خودکار ساخته می‌شود. این فایل مرجع واحد برای شمارنده و اطلاعات هر Revision است.

| مؤلفه | عملکرد |
|---|---|
| `config-history.json` | شمارندهٔ کل آپدیت‌های واقعی، نسخهٔ فعال، SHA-256، تعداد کانفیگ‌ها و فهرست آرشیو |
| `archive/configs/` | فایل کامل هر نسخهٔ قبلی، بدون بازنویسی نسخه‌های منتشرشده |
| `CONFIG_HISTORY.md` | گزارش انسانی و لینک مستقیم دانلود نسخه‌های قبلی |
| `config-history.yml` | شناسایی تغییرات مستقیم `Mix.txt` و اجرای پردازش آپلودهای تلگرام |

**قانون شمارنده:** برای ویرایش مستقیم `Mix.txt` در GitHub، هر تغییر محتوایی ثبت‌شده در Commit یک Revision محسوب می‌شود؛ فایل قبلی پیش از جایگزینی آرشیو و شمارنده یک واحد افزایش می‌یابد. در مسیر آپلود تلگرام، مقایسه بر اساس هویت منطقی سرورها انجام می‌شود؛ ارسال دوبارهٔ همان مجموعه، حتی با نام یا Fragment متفاوت، و نیز ورودی نامعتبر Revision جدید نمی‌سازد. نسخهٔ قبلی پیش از انتشار نسخهٔ جدید در `archive/configs/` ذخیره می‌شود.

در همین صفحه، بخش «تاریخچه و وضعیت نسخه‌های کانفیگ» دادهٔ زندهٔ همین Manifest را نشان می‌دهد؛ هنگام آفلاین بودن، نسخهٔ cache‌شده فقط به‌عنوان fallback استفاده می‌شود و در اولین اتصال مجدد با GitHub همگام خواهد شد.

## 📤 آپلود خودکار از ربات تلگرام

ربات [@V2raySubRadarBot](https://t.me/V2raySubRadarBot) برای مدیران ثبت‌شده قابلیت دریافت کانفیگ خام دارد. در گفت‌وگوی خصوصی ربات، `/uploadhelp` را بزن و فایل متنی با پسوند `.txt`، `.conf` یا `.sub` را به شکل **Document** ارسال کن؛ ارسال URIها به شکل متن نیز پشتیبانی می‌شود.

جریان پردازش:

1. فقط Telegram IDهای موجود در `ADMIN_TELEGRAM_IDS` مجاز به آپلود هستند.
2. ورودی UTF-8 بررسی می‌شود؛ حجم پیش‌فرض حداکثر ۲ مگابایت و محدودیت نرخ ۳ درخواست در ۱۰ دقیقه برای هر مدیر است.
3. محتوای خام در قطعه‌های موقت D1 ذخیره می‌شود و **هیچ‌وقت به Commit یا تاریخچهٔ مخزن عمومی وارد نمی‌شود**.
4. GitHub Actions از مسیر داخلی احراز هویت‌شده Worker ورودی را دریافت، URIها را اعتبارسنجی، تکراری‌ها را حذف و نام‌ها را با پیشوند `SkyBit-`، شماره و زمان `Asia/Tehran` بازسازی می‌کند.
5. نسخهٔ فعال قبلی آرشیو و شمارنده به‌روزرسانی ثبت می‌شود؛ سپس `Mix.txt` جدید Commit و Worker برای همگام‌سازی D1 و اعلان مشترکان فراخوانی می‌شود.
6. پس از ثبت نتیجه، قطعه‌های موقت D1 حذف می‌شوند و ربات گزارش موفقیت، عدم تغییر یا خطا را به فرستنده می‌دهد.

برای فعال‌سازی اولیه به Migration شمارهٔ ۰۰۴ (آپلود کانفیگ) و ۰۰۵ (منابع متفرقه تلگرامی)، یک Fine-grained GitHub Token با دسترسی `Contents: Read and write` فقط روی همین Repository، و Secrets شرح‌داده‌شده در [`README_SETUP_FA.md`](README_SETUP_FA.md) نیاز است. مدیران دیگر هیچ‌وقت با ارسال پیام در گروه یا چت عمومی قادر به جایگزینی فایل اصلی نخواهند بود.

## 🛡 معماری پایداری و اتوماسیون

- **Single source of truth:** `Mix.txt` فایل فعال، `config-history.json` مرجع تاریخچه و `CONFIG_HISTORY.md` خروجی نمایشی است.
- **Serial updates:** یک `concurrency group` در GitHub Actions جلوی اجرای هم‌زمان پردازش‌های آرشیو/جایگزینی را می‌گیرد؛ هر اجرا صف پایدار D1 را تخلیه می‌کند و Workflow هر ۱۵ دقیقه برای بازیابی آپلودهای معطل اجرا می‌شود.
- **Integrity:** برای هر نسخه SHA-256 ثبت می‌شود و فایل خام هنگام دریافت از D1 دوباره با هش ورودی تطبیق داده می‌شود.
- **Safe fallback:** ورودی نامعتبر یا تکراری فایل فعال را تغییر نمی‌دهد؛ خطای Git push نیز به‌عنوان انتشار موفق گزارش نمی‌شود.
- **Private staging:** payload موقت در D1 قطعه‌بندی و بعد از Callback حذف می‌شود؛ فقط متادیتای audit باقی می‌ماند.
- **D1 audit:** وضعیت‌های received، queued، processing، success، unchanged و failed برای بررسی و عیب‌یابی ذخیره می‌شوند.
- **Responsive dashboard:** نسخه، شمارنده، تعداد کانفیگ و آرشیو در دسکتاپ و موبایل از Manifest زنده بارگذاری می‌شود.
- **Cache strategy:** Service Worker برای داده‌های JSON پویا ابتدا شبکه را بررسی می‌کند و فقط در حالت آفلاین از cache استفاده می‌کند.

برای اجرای تست‌ها و استقرار کامل، راهنمای [راهنمای استقرار نسخهٔ ۵.۶](README_SETUP_FA.md) را ببینید.

---

# 📥 نحوه استفاده از Subscription

Subscription در واقع یک URL است که کلاینت شما با استفاده از آن لیستی از کانفیگ‌ها را دریافت و به‌روزرسانی می‌کند.

### مهم‌ترین نکته

خود URL را با `https://` کامل کپی کنید؛ مثلاً:

```text
https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/Mix.txt
```

**URL را داخل یک مرورگر هم می‌توانید باز کنید** تا محتوای خام فایل را ببینید، اما برای استفادهٔ معمول باید URL را داخل Client وارد کنید.

---

# 🧭 انتخاب کلاینت بر اساس سیستم‌عامل

| سیستم‌عامل | پیشنهاد اول | لینک |
|---|---|---|
| Android | V2rayNG | https://github.com/2dust/v2rayNG/releases |
| iOS / iPadOS | NPV Tunnel | https://apps.apple.com/us/app/npv-tunnel/id1629465476 |
| Android | NapsternetV | https://play.google.com/store/apps/details?id=com.napsternetlabs.napsternetv |
| Windows / Linux / macOS | v2rayN | https://github.com/2dust/v2rayN/releases |
| macOS | Hiddify | https://github.com/hiddify/hiddify-app/releases |
| Linux | Hiddify / v2rayN | https://github.com/hiddify/hiddify-app/releases |
| Android / iPhone / iPad | V2Box | https://play.google.com/store/apps/details?id=dev.hexasoftware.v2box |
| iPhone / iPad | Streisand | https://apps.apple.com/us/app/streisand/id6450534064 |
| Windows / macOS / Linux | Clash Verge Rev (Clash YAML) | https://github.com/clash-verge-rev/clash-verge-rev/releases |
| Android / Desktop | FlClash (URL / Xray JSON / Share Links / Clash) | https://github.com/concord-net/FlClash/releases |

اگر مبتدی هستید و فقط می‌خواهید سریع راه‌اندازی کنید:

- **Android:** V2rayNG
- **Windows:** v2rayN
- **iPhone / iPad:** NPV Tunnel
- **چندسکویی:** Hiddify

---

# 📱 V2rayNG — Android

**Repository:**

https://github.com/2dust/v2rayNG

**Releases:**

https://github.com/2dust/v2rayNG/releases

V2rayNG یکی از کلاینت‌های رایج Android برای V2Ray/Xray است.

### انتخاب فایل APK

در Releaseها معمولاً معماری فایل در نام آن مشخص می‌شود.

| فایل | مناسب برای |
|---|---|
| `arm64-v8a.apk` | اکثر گوشی‌های Android جدید |
| `armeabi-v7a.apk` | دستگاه‌های ARM قدیمی‌تر |
| `x86.apk` | برخی شبیه‌سازها / دستگاه‌های x86 |
| `x86_64.apk` | دستگاه‌ها یا شبیه‌سازهای x86_64 |
| `universal.apk` | سازگاری عمومی‌تر، معمولاً با حجم بیشتر |

**برای اکثر گوشی‌های امروزی، ابتدا `arm64-v8a` را بررسی کنید.**

### بررسی Release رسمی

[🔗 V2rayNG Releases](https://github.com/2dust/v2rayNG/releases)

> در صفحهٔ Release رسمی، علاوه بر APKها ممکن است فایل‌های `.sig`، کلید GPG و Source Code هم وجود داشته باشد. برای نصب عادی APK را انتخاب کنید و فایل‌های Signature/Source را با APK اشتباه نگیرید.

---

# 🪟 v2rayN — Windows / Linux / macOS / Linux / macOS

**Repository:**

https://github.com/2dust/v2rayN

**Releases:**

https://github.com/2dust/v2rayN/releases

v2rayN یک کلاینت دسکتاپ برای اکوسیستم V2Ray/Xray و ابزارهای مرتبط است.

### Windows

در صفحهٔ Release به دنبال Asset مناسب Windows/x64 بگردید.

### Linux

Releaseهای جدید می‌توانند Assetهایی مانند موارد زیر داشته باشند:

```text
v2rayN-linux-64.zip
v2rayN-linux-arm64.zip
v2rayN-linux-64.deb
v2rayN-linux-arm64.deb
```

برای نمونه، Releaseهای رسمی اخیر v2rayN شامل فایل‌های Linux x64 و ARM64 به‌صورت ZIP و DEB بوده‌اند. citeturn318687search3

### نکته برای Windows

اگر بین چند فایل مردد هستید:

- `x64` → معمولاً برای Windows 64-bit معمولی
- `arm64` → برای Windows روی سخت‌افزار ARM
- `Source code` → برای دانلود سورس، نه نصب معمولی

**Release رسمی:**

https://github.com/2dust/v2rayN/releases

---

# 🌍 Hiddify — Multi-platform

**Repository:**

https://github.com/hiddify/hiddify-app

**Releases:**

https://github.com/hiddify/hiddify-app/releases

Hiddify یک کلاینت چندسکویی بر پایهٔ Sing-box است و از Android، iOS، Windows، macOS و Linux پشتیبانی می‌کند. خود پروژه قابلیت‌هایی مانند Node Selection بر اساس Delay، Subscription/Remote Profile، به‌روزرسانی خودکار Subscription و نمایش اطلاعات پروفایل را ذکر می‌کند. citeturn332389search0turn332389search3

### دانلود مستقیم

صفحهٔ رسمی پروژه لینک‌های مستقیم برای OSهای مختلف ارائه می‌کند. citeturn332389search1

| سیستم‌عامل | نمونهٔ فایل/مسیر |
|---|---|
| Android | `Hiddify-Android-arm64.apk` |
| Android قدیمی‌تر | `Hiddify-Android-arm7.apk` |
| Android Universal | `Hiddify-Android-universal.apk` |
| Windows | `Hiddify-Windows-Portable-x64.zip` |
| macOS | `Hiddify-MacOS.dmg` |
| Linux | `Hiddify-Linux-x64-AppImage.AppImage` |
| Debian | `Hiddify-Debian-x64.deb` |

Release رسمی `v4.1.1` نیز Assetهای Android، Linux، macOS و Windows داشته و برای فایل‌ها SHA-256 منتشر کرده است. citeturn332389search2turn332389search7

### انتخاب سریع

```text
Android جدید       → Hiddify-Android-arm64.apk
Android قدیمی      → Hiddify-Android-arm7.apk
Windows x64        → Hiddify-Windows-Portable-x64.zip
macOS              → Hiddify-MacOS.dmg
Linux x64          → Hiddify-Linux-x64-AppImage.AppImage
```

> برای آخرین Assetها همیشه صفحهٔ Release رسمی را باز کنید؛ نام و نسخهٔ فایل‌ها ممکن است تغییر کند.

---

# 🍎 NPV Tunnel (iOS) / NapsternetV (Android)

**App Store:**

https://apps.apple.com/us/app/npv-tunnel/id1629465476

**Google Play:**

https://play.google.com/store/apps/details?id=com.napsternetlabs.napsternetv&hl=en

NPV Tunnel نام نسخه iOS است؛ نسخه Android با نام NapsternetV عرضه می‌شود. مراحل تصویری این پوشه برای رابط NPV Tunnel در iOS تهیه شده‌اند.

## 🧩 افزودن Mix Subscription به NPV Tunnel

### Step 1 — برنامه را باز کنید

برنامه را اجرا کنید و وارد بخش **Config** شوید.

![NPV Tunnel Step 1](Pic/NPV%20tunnel/1.jpg)

### Step 2 — دکمه `+` را بزنید

در پایین صفحه، دکمهٔ `+` را انتخاب کنید.

![NPV Tunnel Step 2](Pic/NPV%20tunnel/2.jpg)

### Step 3 — Add Subscription

از منوی بازشده، گزینهٔ **Add Subscription** را انتخاب کنید.

![NPV Tunnel Step 3](Pic/NPV%20tunnel/3.jpg)

### Step 4 — نام و URL

یک نام دلخواه برای Subscription وارد کنید و URL زیر را در بخش Subscription URL قرار دهید:

```text
https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/Mix.txt
```

![NPV Tunnel Step 4](Pic/NPV%20tunnel/4.jpg)

### Step 5 — تأیید، Refresh و Ping

Subscription را ذخیره/تأیید کنید، سپس:

```text
Refresh → Ping → Select Server
```

![NPV Tunnel Step 5](Pic/NPV%20tunnel/5.jpg)

> **تمام شد ✅**  
> بعد از دریافت سرورها، یک کانفیگ مناسب را انتخاب و اتصال را فعال کنید.

---

# 📦 V2Box — Android / iOS

**Android:**

https://play.google.com/store/apps/details?id=dev.hexasoftware.v2box&hl=en

**iOS:**

https://apps.apple.com/us/app/v2box-v2ray-client/id6446814690

V2Box نسخه Android و Apple دارد و فهرست رسمی آن از V2Ray/Xray Subscription Link و JSON V2ray نام می‌برد. لینک Google Play و App Store را فقط از صفحه‌های رسمی باز کن.

---


# 🧩 کلاینت‌های تکمیلی: Streisand، Clash Verge Rev و FlClash

### Streisand — iPhone / iPad

Streisand یک کلاینت iOS با پشتیبانی از VLESS (Reality)، VMess، Trojan، Shadowsocks، SOCKS، SSH، Hysteria و WireGuard است. صفحه App Store را از اینجا باز کن:

https://apps.apple.com/us/app/streisand/id6450534064

پشتیبانی از یک پروتکل الزاماً به معنی قبول هر Subscription URL نیست؛ اگر فید کامل وارد نشد، URI یا QR سازگار را امتحان کن.

### Clash Verge Rev — Windows / macOS / Linux

https://github.com/clash-verge-rev/clash-verge-rev/releases

این کلاینت برای Remote Profileهای Clash/Mihomo مناسب است. برای آن باید خروجی YAML سازگار دریافت کنی؛ `Mix.txt` فعلی پروژه لیست URIهای V2Ray است و مستقیماً فایل YAML محسوب نمی‌شود.

### FlClash — Android / Windows / macOS / Linux

https://github.com/concord-net/FlClash/releases

راهنمای رسمی FlClash روش‌هایی مانند Subscription URL، Xray JSON و ورود فایل شامل Share Link/Base64 را شرح می‌دهد. قابلیت و قالب دقیق ممکن است با نسخه فرق کند؛ اگر لینک Mix وارد نشد، از خروجی متناسب با Parser برنامه استفاده کن.


# 🖼 افزودن Subscription در V2rayNG

راهنمای تصویری اصلی پروژه شامل شش مرحله است:

1. اجرای V2rayNG
2. ورود به بخش Subscription
3. افزودن Subscription جدید
4. وارد کردن نام و URL
5. ذخیره / Update
6. دریافت لیست و انتخاب کانفیگ

تصاویر در پوشهٔ زیر قرار دارند:

```text
Pic/
├── Screenshot_2025-02-27-14-41-55-096_com.v2ray.ang-edit.jpg
├── Screenshot_2025-02-27-14-42-51-665_com.v2ray.ang-edit.jpg
├── Screenshot_2025-02-27-14-43-25-782_com.v2ray.ang-edit.jpg
├── Screenshot_2025-02-27-14-44-08-341_com.v2ray.ang-edit.jpg
├── Screenshot_2025-02-27-14-46-29-900_com.v2ray.ang-edit.jpg
└── Screenshot_2025-02-27-14-46-54-915_com.v2ray.ang.jpg
```

---

# 🧪 مدیریت و بررسی کانفیگ‌ها

نسخهٔ وب پروژه امکان بررسی Subscriptionها و کانفیگ‌های دریافت‌شده را نیز دارد.

### قابلیت‌های اصلی

- دریافت واقعی فایل Subscription
- حذف Duplicateها
- تشخیص پروتکل
- استخراج Host / IP
- استخراج Port
- استخراج نام کانفیگ
- تشخیص کشور بر اساس Flag موجود در نام
- فیلتر بر اساس Protocol
- فیلتر بر اساس Country
- جستجو در Name / IP
- کپی یک کانفیگ
- دانلود همهٔ کانفیگ‌ها
- دانلود خروجی فیلترشده
- نمودار توزیع کشورها

### جدول اصلی

اطلاعاتی مانند این موارد نمایش داده می‌شوند:

```text
Protocol
Name / IP
Port
Country
Encryption
Copy
```

در نسخهٔ مرجع، کلیک روی ردیف نیز برای Copy سریع کانفیگ در نظر گرفته شده است.

---

# 🔐 فرمت‌ها و پروتکل‌های پشتیبانی‌شده

Parser پروژه در نسخهٔ مرجع برای این موارد آماده شده است:

```text
VLESS
VMess
Trojan
Shadowsocks
```

در UI نیز اطلاعاتی مانند:

```text
Reality
TLS
Transport
Host
Port
```

می‌تواند در مسیرهای توسعهٔ پروژه نمایش داده شود.

> پشتیبانی واقعی هر کلاینت به نسخهٔ همان کلاینت و Core مورد استفاده نیز وابسته است.

---

# 📥 دانلود و Releaseها

برای دانلود کلاینت‌ها، **ترجیحاً از صفحهٔ Release رسمی GitHub همان پروژه استفاده کنید**.

### V2rayNG

https://github.com/2dust/v2rayNG/releases

در Release رسمی فعلی که توسط GitHub قابل مشاهده است، Assetهایی مانند:

```text
v2rayNG_2.2.6_arm64-v8a.apk
v2rayNG_2.2.6-fdroid_arm64-v8a.apk
v2rayNG_2.2.6-fdroid_armeabi-v7a.apk
v2rayNG_2.2.6-fdroid_x86.apk
v2rayNG_2.2.6-fdroid_x86_64.apk
```

و فایل‌های Signature نیز دیده می‌شوند. citeturn318687search0turn318687search1

### v2rayN

https://github.com/2dust/v2rayN/releases

Releaseهای رسمی می‌توانند Assetهای Windows، Linux و معماری‌های مختلف را ارائه کنند؛ صفحهٔ Release رسمی را برای انتخاب دقیق فایل بررسی کنید. citeturn318687search3

### Hiddify

https://github.com/hiddify/hiddify-app/releases

صفحهٔ رسمی Release شامل Assetهای OSهای مختلف و SHA-256 است. citeturn332389search2

---

# 🏷 جزئیات GitHub پروژه

**Repository اصلی:**

https://github.com/mehrdadmb2/V2ray_Sub

**Branch اصلی:**

```text
main
```

**GitHub Pages:**

https://mehrdadmb2.github.io/V2ray_Sub/

### Badgeهای پیشنهادی برای صفحهٔ GitHub

![Stars](https://img.shields.io/github/stars/mehrdadmb2/V2ray_Sub?style=flat-square)
![Forks](https://img.shields.io/github/forks/mehrdadmb2/V2ray_Sub?style=flat-square)
![Issues](https://img.shields.io/github/issues/mehrdadmb2/V2ray_Sub?style=flat-square)
![Last Commit](https://img.shields.io/github/last-commit/mehrdadmb2/V2ray_Sub?style=flat-square)
![Repo Size](https://img.shields.io/github/repo-size/mehrdadmb2/V2ray_Sub?style=flat-square)
![Languages](https://img.shields.io/github/languages/top/mehrdadmb2/V2ray_Sub?style=flat-square)

> Badgeهای GitHub زنده هستند و مقادیر آن‌ها باید توسط خود GitHub به‌روزرسانی شوند.

---

# 🌐 اگر فقط GitHub را می‌خواهید

بدون باز کردن سایت نیز همین مسیر کافی است:

### 1) Subscription

[Mix.txt](https://github.com/mehrdadmb2/V2ray_Sub/blob/main/Mix.txt)

یا:

```text
https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/Mix.txt
```

### 2) کلاینت

Android → [V2rayNG Releases](https://github.com/2dust/v2rayNG/releases)

Windows → [v2rayN Releases](https://github.com/2dust/v2rayN/releases)

Multi-platform → [Hiddify Releases](https://github.com/hiddify/hiddify-app/releases)

### 3) راه‌اندازی

Subscription URL را Copy کنید و داخل بخش Subscription/Profile کلاینت Paste کنید.

---

# 🛠 اجرا و توسعهٔ محلی

ساختار UI پروژه برای اجرا به‌صورت Static طراحی شده است و می‌توان آن را با یک HTTP server ساده اجرا کرد.

### روش ساده

```bash
git clone https://github.com/mehrdadmb2/V2ray_Sub.git
cd V2ray_Sub
```

سپس یک Static Server اجرا کنید.

### Python

```bash
python -m http.server 8080
```

و سپس:

```text
http://localhost:8080
```

> اجرای سایت با HTTP server محلی برای بررسی مسیر فایل‌ها و تصاویر نسبت به باز کردن مستقیم `file://` مناسب‌تر است.

---

# 📁 ساختار پروژه

ساختار اصلی فعلی پروژه شامل مواردی شبیه زیر است:

```text
V2ray_Sub/
├── index.html
├── Mix.txt
├── Irancell.txt
├── Mci.txt
├── LICENSE
├── README.md
│
└── Pic/
    ├── iconv2rayng.jpg
    ├── Screenshot_2025-02-27-14-41-55-096_com.v2ray.ang-edit.jpg
    ├── Screenshot_2025-02-27-14-42-51-665_com.v2ray.ang-edit.jpg
    ├── Screenshot_2025-02-27-14-43-25-782_com.v2ray.ang-edit.jpg
    ├── Screenshot_2025-02-27-14-44-08-341_com.v2ray.ang-edit.jpg
    ├── Screenshot_2025-02-27-14-46-29-900_com.v2ray.ang-edit.jpg
    ├── Screenshot_2025-02-27-14-46-54-915_com.v2ray.ang.jpg
    │
    └── NPV tunnel/
        ├── icon.jpg
        ├── 1.jpg
        ├── 2.jpg
        ├── 3.jpg
        ├── 4.jpg
        ├── 5.jpg
        └── readme.md
```

---

# 🧯 رفع اشکال

## Subscription لود نمی‌شود

این موارد را بررسی کنید:

```text
1. اینترنت فعال باشد
2. URL دقیقاً با https:// شروع شود
3. URL را بدون کوتاه‌کنندهٔ لینک استفاده کنید
4. در صورت خطای موقت GitHub چند ثانیه بعد دوباره Update کنید
```

برای Mix از این URL استفاده کنید:

```text
https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/Mix.txt
```

---

## کانفیگ‌ها نمایش داده نمی‌شوند

اگر از نسخهٔ وب استفاده می‌کنید:

- صفحه را Refresh کنید.
- Cache مرورگر را بررسی کنید.
- DevTools → Console را بررسی کنید.
- مستقیم URL `Mix.txt` را باز کنید و ببینید پاسخ دریافت می‌شود یا خیر.

---

## عکس‌های راهنما نمایش داده نمی‌شوند

مطمئن شوید نام و مسیر فایل‌ها تغییر نکرده است:

```text
Pic/NPV tunnel/1.jpg
Pic/NPV tunnel/2.jpg
Pic/NPV tunnel/3.jpg
Pic/NPV tunnel/4.jpg
Pic/NPV tunnel/5.jpg
```

فاصلهٔ موجود در نام پوشهٔ `NPV tunnel` را نیز حفظ کنید.

---

# 🔒 امنیت و حریم خصوصی

این پروژه یک رابط/مدیر Subscription و نمایش‌دهندهٔ فایل‌های عمومی GitHub است.

### نکات مهم

- هیچ Password، Token یا Credential شخصی را داخل URL Subscription قرار ندهید.
- فقط لینک‌هایی را استفاده کنید که به آن‌ها اعتماد دارید.
- قبل از اجرای فایل‌های دانلودی، منبع Release را بررسی کنید.
- در صورت وجود SHA-256 در Release رسمی، مقدار فایل را با آن مقایسه کنید.
- Signatureها را با APK/ZIP اصلی اشتباه نگیرید.

---

# ⚠️ نکات مهم دربارهٔ Subscription

Subscription با کانفیگ منفرد یکسان نیست.

### Subscription

```text
URL → چندین کانفیگ
```

### Single Config

```text
vless://...
vmess://...
trojan://...
ss://...
```

بنابراین:

- برای Subscription، URL فایل را وارد کنید.
- برای کانفیگ تکی، همان URI را Import/Copy کنید.

---

# 🧩 نکات حرفه‌ای برای کاربران مبتدی

### اشتباه رایج ۱

این را کپی نکنید:

```text
https://github.com/mehrdadmb2/V2ray_Sub
```

برای Subscription باید URL فایل را استفاده کنید:

```text
https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/Mix.txt
```

### اشتباه رایج ۲

فایل `Source code (zip)` کلاینت را برای نصب عادی دانلود نکنید.

### اشتباه رایج ۳

فایل معماری اشتباه را انتخاب نکنید.

مثلاً در Android اگر دستگاه ARM64 است، فایل `arm64-v8a` انتخاب منطقی‌تری است.

---

# 🤝 مشارکت

برای مشارکت:

```bash
git clone https://github.com/mehrdadmb2/V2ray_Sub.git
cd V2ray_Sub
```

سپس:

```text
1. یک Branch جدید بسازید
2. تغییرات را اعمال کنید
3. تست کنید
4. Commit کنید
5. Pull Request ارسال کنید
```

پیشنهاد می‌شود قبل از Pull Request این موارد را بررسی کنید:

- لینک‌های Subscription
- مسیر تصاویر
- Responsive UI
- JavaScript Console
- لینک Releaseها
- سازگاری GitHub Pages
- Markdown rendering در GitHub

---

# 📝 نکات نگهداری README

برای اینکه این فایل حتی بدون سایت هم کاربردی بماند:

- URLهای Subscription را به‌صورت Plain Text نگه دارید.
- لینک‌های Release رسمی را به GitHub همان پروژه متصل نگه دارید.
- آموزش‌های مبتدی را قبل از جزئیات پیشرفته قرار دهید.
- نام Assetها را به‌صورت مثال توضیح دهید، ولی آخرین نام فایل را از Release رسمی بررسی کنید.
- Badgeهای GitHub را از URLهای رسمی `img.shields.io` استفاده کنید.

---

# 📚 منابع رسمی

### پروژهٔ اصلی

- https://github.com/mehrdadmb2/V2ray_Sub
- https://mehrdadmb2.github.io/V2ray_Sub/

### V2rayNG

- https://github.com/2dust/v2rayNG
- https://github.com/2dust/v2rayNG/releases

### v2rayN

- https://github.com/2dust/v2rayN
- https://github.com/2dust/v2rayN/releases

### Hiddify

- https://github.com/hiddify/hiddify-app
- https://github.com/hiddify/hiddify-app/releases

### NPV Tunnel / NapsternetV

- iOS: https://apps.apple.com/us/app/npv-tunnel/id1629465476
- Android: https://play.google.com/store/apps/details?id=com.napsternetlabs.napsternetv

### V2Box

- Android: https://play.google.com/store/apps/details?id=dev.hexasoftware.v2box
- iOS / iPadOS: https://apps.apple.com/us/app/v2box-v2ray-client/id6446814690

---

# ❤️ دربارهٔ پروژه

`V2ray_Sub` با هدف ساده‌تر کردن دسترسی به Subscriptionها و راه‌اندازی آن‌ها برای کاربران مبتدی و حرفه‌ای توسعه داده شده است.

راهکار پیشنهادی پروژه این است:

```text
Subscription
     ↓
Choose Client
     ↓
Copy URL
     ↓
Paste / Add Subscription
     ↓
Refresh
     ↓
Ping / Test
     ↓
Connect
```

---

## ⭐ اگر پروژه برایتان مفید بود

می‌توانید با این کارها از پروژه حمایت کنید:

- ⭐ Star
- 🍴 Fork
- 🐛 گزارش Issue
- 💡 پیشنهاد Feature
- 🔧 ارسال Pull Request

**Repository:**

https://github.com/mehrdadmb2/V2ray_Sub

---

## 📄 License

This project is licensed under the **MIT License**.

See [`LICENSE`](LICENSE) for the full license text.

---

<p align="center">
  <sub>V2ray_Sub · GitHub-based Subscription & Client Guide</sub>
</p>
