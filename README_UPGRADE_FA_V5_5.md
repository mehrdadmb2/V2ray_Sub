# راهنمای ارتقای V2ray_Sub به نسخهٔ 5.5

این بسته مسیر بکاپ‌گیری منابع متفرقهٔ تلگرام در GitHub، پردازش Repository-first، رفع اثر خطای 403 در سناریوی بازیابی، انتشار خودکار Release، و بهبودهای سایت را اضافه می‌کند. این راهنما برای **همان ریپوی فعلی و همان Cloudflare D1 موجود** است.

> **مهم:** فایل `telegram-bot/wrangler.toml` داخل ZIP نمونه است و شناسهٔ D1 آن Placeholder دارد. فایل مستقرشدهٔ خودت را حفظ کن؛ نام Worker، `database_id`، bindingها و Secretهای قبلی را تغییر نده.

## 1) بکاپ و جایگزینی فایل‌ها

1. از Repository، تنظیمات Worker و D1 بکاپ بگیر.
2. فایل‌های ZIP را با حفظ ساختار روی ریپوی فعلی Merge کن.
3. فایل‌های عملیاتی `Mix.txt`، `Irancell.txt`، `Mci.txt`، `config-history.json` و پوشهٔ `archive/` را از نسخهٔ ZIP جایگزین نکن؛ نسخهٔ جاری ریپوی خودت باید حفظ شود.
4. محتوای فایل‌های جدید را بررسی کن و مطمئن شو هیچ URL یا token خصوصی را دستی داخل `data/external-sources.json` یا README قرار نداده‌ای.

## 2) چرا Action خطای 403 می‌داد؟

مسیر `/internal/external-subscriptions` در Worker با هدر `X-Text-Queue-Key` محافظت می‌شود. مقدار هدر در GitHub Actions از Secret با نام `ADMIN_KEY` خوانده می‌شود و باید دقیقاً با Secret `ADMIN_KEY` در Cloudflare Worker یکی باشد. حتی یک فاصلهٔ اضافه یا کلید قدیمی باعث پاسخ 403 می‌شود.

برای رفع قطعی اختلاف، یک کلید تازه بساز و هر دو طرف را با همان مقدار به‌روزرسانی کن. در PowerShell:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$AdminKey = [Convert]::ToBase64String($bytes)
$rng.Dispose()
$AdminKey | Set-Clipboard
```

از پوشهٔ `telegram-bot`، Secret سمت Worker را تنظیم کن:

```powershell
npx wrangler secret put ADMIN_KEY
```

مقدار Clipboard را Paste کن. سپس در GitHub برو به:

`Repository → Settings → Secrets and variables → Actions`

Secret با نام `ADMIN_KEY` را بساز/ویرایش کن و **همان مقدار دقیق** را وارد کن. توجه: Wrangler مقدار قبلی Secret را نمایش نمی‌دهد؛ به همین دلیل ساختن یک کلید مشترک تازه و تنظیم دوبارهٔ هر دو سمت مطمئن‌ترین روش است.

این کلید برای endpointهای داخلی دیگر پروژه هم استفاده می‌شود؛ Secret قدیمی را در Worker و GitHub Actions به‌صورت ناهماهنگ باقی نگذار.

## 3) ساخت کلید بکاپ رمزگذاری‌شده

URL اشتراک‌ها ممکن است در مسیر یا Query خود توکن دسترسی داشته باشند. به همین دلیل ریپو فقط فایل رمزگذاری‌شده را نگه می‌دارد و URLهای خام را عمومی نمی‌کند.

یک کلید مستقل از `ADMIN_KEY` بساز:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$BackupKey = [Convert]::ToBase64String($bytes)
$rng.Dispose()
$BackupKey | Set-Clipboard
```

همین مقدار را به‌عنوان Cloudflare Worker Secret ثبت کن:

```powershell
npx wrangler secret put EXTERNAL_SOURCES_BACKUP_KEY
```

سپس در GitHub Actions Repository Secrets یک Secret دقیقاً با همین نام بساز:

`EXTERNAL_SOURCES_BACKUP_KEY`

مقدار Clipboard باید در هر دو سمت کاملاً یکسان باشد. این کلید را در فایل، README، Git commit یا پیام ربات قرار نده. در صورت گم‌شدن کلید، بکاپ رمزگذاری‌شدهٔ قبلی قابل بازیابی نیست؛ کلید را در Password Manager امن نگهداری کن.

## 4) مجوز GitHub Token و Actions

Worker از `GITHUB_WRITE_TOKEN` (یا fallback قدیمی `GITHUB_TOKEN`) برای نوشتن فایل رمزگذاری‌شده و ایجاد `repository_dispatch` استفاده می‌کند. توکن Fine-grained باید فقط به ریپوی `mehrdadmb2/V2ray_Sub` دسترسی داشته باشد و دست‌کم مجوز زیر را داشته باشد:

- Repository permissions → Contents: Read and write

در GitHub نیز به مسیر زیر برو و مجوز نوشتن Workflowها را فعال کن:

`Repository → Settings → Actions → General → Workflow permissions → Read and write permissions`

Secretهای موجود دیگر مانند `GITHUB_ACTION_SECRET`، `GITHUB_WEBHOOK_SECRET`، `TELEGRAM_BOT_TOKEN` و `ADMIN_TELEGRAM_IDS` را حفظ کن.

## 5) Deploy Worker بدون تغییر D1

در پوشهٔ `telegram-bot`:

```powershell
npm install
npm run check
npm test
npx wrangler deploy
```

برای v5.5 هیچ Migration جدیدی لازم نیست. جدول `external_subscriptions` باید از Migration 005 نسخهٔ قبلی موجود باشد. دیتابیس تازه نساز و Migrationهای قبلی را مجدداً اجرا نکن.

بعد از Deploy، این آدرس را باز کن:

```text
https://v2ray-sub-radar-bot.game-developer-mb.workers.dev/health
```

در JSON سلامت باید این مقدارها را بررسی کنی:

- `externalSubscriptionStoreReady: true`
- `externalSubscriptionAutomationConfigured: true`
- `externalSubscriptionBackupConfigured: true`

این پرچم‌ها فقط وجود تنظیمات و جدول را نشان می‌دهند؛ تست واقعی با ثبت یک لینک انجام می‌شود.

## 6) همگام‌سازی سه منبعی که قبلاً در D1 ثبت شده‌اند

بعد از Deploy، وارد GitHub شو:

`Actions → External Subscriptions · Health & Parser → Run workflow`

گزینهٔ `reconcile_d1` را روی `true` قرار بده و اجرا کن. Workflow ابتدا تلاش می‌کند فایل رمزگذاری‌شدهٔ ریپو را بخواند، سپس در حالت Recovery از endpoint محافظت‌شدهٔ D1 فهرست فعلی را می‌گیرد، فایل رمزگذاری‌شده را به‌روزرسانی می‌کند و منابع متفرقه را پردازش می‌کند.

پس از اجرای موفق، وجود فایل زیر را در ریپو بررسی کن:

`data/external-telegram-sources.enc.json`

محتوای آن باید ساختار ciphertext داشته باشد؛ URL خام، token یا مسیر خصوصی نباید در این فایل به‌صورت متن خوانا دیده شود.

## 7) رفتار جدید GitHub Actions

- **اولویت اول:** خواندن و رمزگشایی بکاپ داخل خود ریپو.
- **Fallback:** اگر بکاپ وجود نداشته باشد یا قابل رمزگشایی نباشد، Workflow تلاش می‌کند از D1 بازیابی کند.
- **Recovery دستی:** با `reconcile_d1=true` فهرست D1 با نسخهٔ ریپو همگام می‌شود.
- **Safety sync روزانه:** یک اجرای روزانه پس از خواندن نسخهٔ ریپو D1 را هم بررسی می‌کند.
- **خطای 403:** اگر بکاپ رمزگذاری‌شده سالم باشد، Workflow با بکاپ ادامه می‌دهد و 403 را به‌عنوان هشدار ثبت می‌کند. اگر هم بکاپ سالم نباشد و هم D1 قابل‌دسترسی نباشد، اجرای کار متوقف می‌شود تا دادهٔ ناقص منتشر نشود.
- **افزودن/حذف از ربات:** Worker بعد از هر تغییر موفق D1، Snapshot رمزگذاری‌شده را در GitHub Commit می‌کند؛ Push همان فایل Workflow جمع‌آوری را خودکار اجرا می‌کند. فقط اگر بکاپ‌گیری مستقیم شکست بخورد، Worker از `repository_dispatch` برای Recovery از D1 استفاده می‌کند.

این طراحی به معنی ذخیرهٔ لینک‌های خصوصی به‌صورت Plain Text در GitHub Pages نیست. فایل رمزگذاری‌شده فقط برای بازیابی و اجرای Action استفاده می‌شود؛ وضعیت عمومی منابع همچنان مسیر URL را Redact می‌کند.

## 8) انتشار خودکار Release

Workflow جدید:

`.github/workflows/automatic-release.yml`

با هر Push به `main`، آخرین tag نسخه را می‌خواند و Patch بعدی را می‌سازد؛ برای مثال `v5.5.0`، سپس `v5.5.1`. عنوان Release تاریخ روز را با منطقهٔ زمانی `Asia/Tehran` درج می‌کند و توضیحات تغییرات را از GitHub تولید می‌کند.

برای اجرای دستی، از Actions → Automatic Release → Run workflow استفاده کن. تکرار اجرای همان commit که قبلاً Release شده است، Release تکراری نمی‌سازد.

## 9) سایت، SEO، لوگو و صفحه‌های خطا

در نسخهٔ جدید موارد زیر اضافه شده‌اند:

- متادیتای عنوان/توضیح/Canonical، Open Graph، Twitter Card و Schema.org برای WebSite و SoftwareApplication.
- `robots.txt`، `sitemap.xml` و `security.txt`.
- پس‌زمینهٔ شبکه‌ای Canvas با تعداد ذرات کنترل‌شده، بدون Mouse Tracking، توقف هنگام مخفی‌شدن تب و رعایت `prefers-reduced-motion`.
- لوگوهای رسمی V2rayNG و NPV Tunnel (محلی)، Hiddify، v2rayN، V2Box و FlClash؛ برای برنامه‌هایی که Asset رسمی قابل‌اتکا پیدا نشد، آیکون عمومی حفظ شده تا لوگوی اشتباه نسبت داده نشود.
- صفحه‌های `403.html`، `404.html`، `500.html`، `502.html`، `503.html`، `504.html`، `505.html` و `offline.html`.
- Service Worker با Cache نسخهٔ v8 و fallback آفلاین.

**محدودیت GitHub Pages:** صفحهٔ `404.html` به‌طور خودکار برای پاسخ HTTP 404 استفاده می‌شود. GitHub Pages امکان تعیین صفحهٔ سفارشی جداگانه برای status codeهای HTTP 403 و 5xx را مانند یک وب‌سرور قابل‌پیکربندی نمی‌دهد؛ فایل‌های عددی دیگر برای دسترسی مستقیم/استفاده در هاست‌های قابل‌تنظیم اضافه شده‌اند، نه اینکه GitHub Pages الزاماً آن‌ها را هنگام خطای زیرساختی نشان دهد.

## 10) تست نهایی

1. `npm run check` و `npm test` داخل پوشهٔ `telegram-bot` باید موفق شوند.
2. `/health` باید نشان دهد `externalSubscriptionBackupConfigured` برابر true است.
3. Workflow را یک بار با `reconcile_d1=true` اجرا کن تا منبع‌های قدیمی D1 هم در بکاپ ریپو قرار گیرند.
4. در چت خصوصی ربات یک لینک جدید را با `/externaladd` ثبت کن.
5. بعد از پاسخ ربات، فایل رمزگذاری‌شدهٔ ریپو باید Commit جدید داشته باشد.
6. Workflow جمع‌آوری باید از نسخهٔ ریپو اجرا شود؛ در اجرای عادی نباید endpoint D1 لازم باشد.
7. `/externalremove <source_id>` را فقط برای یک منبع آزمایشی اجرا کن و حذف آن را در بکاپ رمزگذاری‌شده بررسی کن.
8. در Actions بررسی کن `Automatic Release` بعد از Push، نسخهٔ بعدی را در GitHub Releases ساخته باشد.
9. سایت را Hard Refresh کن تا Service Worker قبلی کنار گذاشته شود؛ صفحهٔ `404.html` را هم با یک مسیر ناموجود آزمایش کن.

## 11) هشدار امنیتی دربارهٔ URLهای اشتراک

URLهای اشتراک را مانند رمز عبور در نظر بگیر؛ هرکسی که URL کامل را داشته باشد ممکن است بتواند از Feed استفاده کند. در متن ارسالی قبلی، یک URL شامل پارامتر شبیه GitHub access token بود. اگر آن مقدار یک Token واقعی و فعال بوده، آن را از صفحهٔ تنظیمات GitHub Revoke کن و Token تازه بساز. Token را به فایل عمومی یا گزارش Action اضافه نکن.
