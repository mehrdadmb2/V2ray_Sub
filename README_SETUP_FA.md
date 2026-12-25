# راهنمای استقرار و بازیابی V2ray_Sub — نسخهٔ 5.6.0

این فایل راهنمای واحد نصب/ارتقاست. راهنماهای قدیمی نسخه‌ای حذف شده‌اند تا مراحل متناقض باقی نماند. پروژه از GitHub Pages، GitHub Actions، Cloudflare Worker و D1 استفاده می‌کند.

## ارتقای رابط کاربری (بدون تغییر داده‌ها)

برای دریافت نمودار تاریخچه، کارت سلامت منابع و جلوه‌های سبک رابط، از بستهٔ تغییرات رابط استفاده کن؛ این بسته فقط فایل‌های کد/استایل و مستندات را در مسیرهای موجود جایگزین می‌کند و شامل `Mix.txt`، `External.txt`، آرشیو کانفیگ‌ها، فایل‌های رمزگذاری‌شده، تنظیمات Worker یا Secretها نیست. فهرست دقیق اجزای جدید در [`docs/VISUAL_COMPONENT_INTEGRATION_FA.md`](docs/VISUAL_COMPONENT_INTEGRATION_FA.md) قرار دارد.

## نکته‌های مهم قبل از جایگزینی فایل‌ها

1. از ریپوی فعلی و D1 نسخهٔ پشتیبان تهیه کن.
2. فایل‌ها را با حفظ مسیرها جایگزین و سپس Commit کن.
3. برای حفظ داده‌های واقعی، `telegram-bot/wrangler.toml` فعلی را نگه دار؛ `database_id` داخل ZIP ممکن است نمونه/مقدار غیرواقعی باشد.
4. فایل‌های اصلی `Mix.txt`، `Irancell.txt` و `Mci.txt` را فقط وقتی جایگزین کن که محتوای نسخهٔ ZIP را عمداً می‌خواهی. این نسخه `Mix.txt` را روی Revision آرشیوشدهٔ ۳۴۳ کانفیگی برگردانده است.
5. پوشهٔ `archive/configs/` و `config-history.json` عملیاتی‌اند؛ آن‌ها را پاک یا با نسخهٔ قدیمی Merge نکن.
6. Migrationهای D1 را حذف یا دوباره اجرا نکن. نسخهٔ 5.6.0 به Migration جدید نیاز ندارد؛ Migrationهای 004 و 005 برای آپلود و منابع متفرقه باید از قبل روی همان D1 نصب شده باشند.

## Secretها و تنظیمات

### GitHub Repository → Settings → Secrets and variables → Actions

| Secret | کاربرد |
|---|---|
| `V2RAY_RADAR_WORKER_URL` | آدرس Worker، مثلاً `https://...workers.dev` |
| `ADMIN_KEY` | باید دقیقاً با Secret هم‌نام در Cloudflare Worker برابر باشد؛ برای Endpointهای داخلی D1 و صف آپلود |
| `V2RAY_RADAR_ACTION_SECRET` | باید با `GITHUB_ACTION_SECRET` در Worker برابر باشد؛ اعلان همگام‌سازی `Mix.txt` |
| `EXTERNAL_SOURCES_BACKUP_KEY` | کلید مستقل رمزگذاری بکاپ منابع تلگرامی؛ حداقل ۳۲ کاراکتر |
| `EXTERNAL_GITHUB_TOKEN` | اختیاری؛ فقط در صورت نیاز به محدودیت نرخ بیشتر برای دریافت فایل‌های GitHub |

### Cloudflare Worker → Settings → Variables and Secrets

این مقادیر باید در Worker نیز وجود داشته باشند:

- `ADMIN_KEY`
- `GITHUB_ACTION_SECRET`
- `GITHUB_WRITE_TOKEN` با مجوز Fine-grained `Contents: Read and write` روی ریپوی `mehrdadmb2/V2ray_Sub` و مجوز لازم برای Repository Dispatch
- `EXTERNAL_SOURCES_BACKUP_KEY` دقیقاً همان مقدار GitHub Actions
- `TELEGRAM_BOT_TOKEN` و `TELEGRAM_WEBHOOK_SECRET`
- `ADMIN_TELEGRAM_IDS`

کلید `EXTERNAL_SOURCES_BACKUP_KEY` را با مولد تصادفی بساز؛ نمونهٔ PowerShell:

```powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
[Convert]::ToBase64String($bytes)
```

کلید را در README، کد، `wrangler.toml` یا هیچ فایل Commitشده‌ای قرار نده. تنها در پنل Cloudflare و GitHub Secrets ذخیره کن.

## Deploy کردن Worker

در PowerShell:

```powershell
cd telegram-bot
npm run check
npm test
npx wrangler deploy
```

`wrangler.toml` فعلی و D1 ID مستقرشده را حفظ کن. قبل از Deploy از خروجی `/health` بررسی کن که `externalSubscriptionBackupConfigured` برابر `true` باشد. اگر `false` بود، Secretهای GitHub و Cloudflare یا دسترسی Token هنوز کامل نیست.

## یک‌بار بازیابی بکاپ منابع متفرقه

پس از Deploy:

1. در GitHub به **Actions → External Subscriptions · Health & Parser** برو.
2. **Run workflow** را بزن.
3. مقدار `reconcile_d1` را `true` انتخاب کن.
4. اجرای Workflow را بررسی کن. فایل `data/external-telegram-sources.enc.json` باید ساخته/به‌روز شود.

از این پس ربات پس از `/externaladd` یا `/externalremove`، موجودی کامل D1 را رمزگذاری می‌کند و مستقیماً در فایل بکاپ GitHub می‌نویسد. GitHub Actions ابتدا بکاپ رمزگذاری‌شدهٔ ریپو را می‌خواند و تنها در زمان Recovery، نبودن/خرابی بکاپ یا همگام‌سازی برنامه‌ریزی‌شده به D1 مراجعه می‌کند. اگر D1 با 403 پاسخ دهد و بکاپ قابل رمزگشایی باشد، جمع‌آوری منابع از بکاپ ادامه می‌یابد.

`data/external-telegram-sources.enc.json` شامل Ciphertext است؛ URL خام اشتراک‌ها نباید در فایل یا لاگ Workflow نمایش داده شود.

## رفع مشکل `403` در Endpoint داخلی Worker

درخواست داخلی با هدر `X-Text-Queue-Key` احراز هویت می‌شود. مقدار GitHub Secret با نام `ADMIN_KEY` باید **کاراکتر به کاراکتر** با Secret `ADMIN_KEY` در Worker برابر باشد. ابتدا `/health` را بررسی کن، سپس مقدارها را در هر دو محل دوباره ثبت کن و Worker را Deploy کن. کلید را در Log یا پیام عمومی چاپ نکن.

در نسخهٔ فعلی، بکاپ رمزگذاری‌شدهٔ ریپو منبع اول Action است. 403 فقط Recovery از D1 را ناموفق می‌کند؛ با بکاپ سالم، فایل `External-raw.txt` همچنان قابل ساخت است.

## پردازش `Mix.txt` و جلوگیری از بازگشت شمارنده

- GitHub Actions پیش از پردازش صف تلگرام، زمان آخرین Commit فایل فعال `Mix.txt` را ثبت می‌کند.
- هر آپلودی که `created_at` آن قدیمی‌تر یا مساوی آخرین تغییر `Mix.txt` باشد، به‌عنوان آپلود منسوخ رد می‌شود و فایل فعال را بازنویسی نمی‌کند.
- رویداد Repository Dispatch فقط همان `upload_id` را پردازش می‌کند؛ اجرای زمان‌بندی‌شده/بازیابی صف ماندگار را بررسی می‌کند.
- Push دستی `Mix.txt` مرجع معتبر است و باعث تخلیهٔ صف قدیمی تلگرام نمی‌شود.
- پس از پردازش، `scripts/validate-project.mjs --strict-history` تطابق تعداد، اندازه و SHA-256 فایل زنده با `config-history.json` و صحت آرشیوها را بررسی می‌کند.
- تکرار منطقی همان مجموعه کانفیگ Revision جدید نمی‌سازد. ورودی فاقد URI معتبر هم فایل قبلی را دست‌نخورده نگه می‌دارد.

## ترتیب و نقش GitHub Actions

| Workflow | فعال‌سازی | نقش |
|---|---|---|
| `Project Quality Gate` | Pull Request، Push تغییرات کد/داده و اجرای دستی | بررسی YAML/Expression تمام Workflowها با actionlint، نحو Bash، نحو JavaScript، تست‌ها و فایل‌های داده |
| `Config History & Telegram Upload Processor` | Push به `Mix.txt`، Repository Dispatch از ربات، اجرای دستی و هر ۱۵ دقیقه | اول ثبت Revisionهای دستی، سپس دریافت صف مجاز، رد آپلود قدیمی، آرشیو و ثبت Manifest |
| `External Subscriptions · Health & Parser` | Repository Dispatch از ربات، تغییر فایل‌های منابع، زمان‌بندی و اجرای دستی | خواندن بکاپ ریپو، Recovery از D1 در سناریوهای مشخص، واکشی منابع و ساخت گزارش خام |
| `External Subscriptions · Rename & Index` | فقط پس از تکمیل موفق Workflow جمع‌آوری یا اجرای دستی | ساخت `External.txt` نهایی، نام‌گذاری، حذف تکراری‌ها و به‌روزرسانی Index |
| `V2ray Sub Radar — notify Cloudflare Worker` | Push به `Mix.txt` یا اجرای دستی | ارسال SHA-256 فایل جدید برای همگام‌سازی Worker |
| `Automatic Release` | پس از موفقیت `Project Quality Gate` برای Pushهای `main` یا Dispatch از Workflowهای Commitسازِ اعتبارسنجی‌شده | انتشار Release نسخه‌دار و تاریخ‌دار، با جلوگیری از انتشار تکراری برای همان Commit |

سه Workflow که روی `main` فایل می‌نویسند از یک گروه هم‌زمانی مشترک استفاده می‌کنند تا تغییرات `Mix.txt`، تاریخچه و فایل‌های External هم‌زمان روی هم نوشته نشوند. صف آپلود D1 ماندگار است و Sweep هر ۱۵ دقیقه رویداد ازدست‌رفته را بازیابی می‌کند.

برای بررسی دستی:

- **Mix/Telegram:** Actions → `Config History & Telegram Upload Processor` → Run workflow. `upload_id` را خالی بگذار تا صف ماندگار پردازش شود؛ فقط برای بررسی یک آپلود مشخص، شناسهٔ همان آپلود را وارد کن.
- **External/D1:** Actions → `External Subscriptions · Health & Parser` → Run workflow. فقط هنگام Recovery مقدار `reconcile_d1=true` را فعال کن.
- **External Rename:** فقط برای بازسازی دستی `External.txt` پس از اطمینان از آماده بودن `External-raw.txt` اجرا کن.
- **Release:** معمولاً نیازی به اجرای دستی نیست؛ Pushها و Commitهای تولیدشده توسط Actions، انتشار را فعال می‌کنند.

## بررسی پس از استقرار

```powershell
cd telegram-bot
npm run check
npm test
node ../scripts/validate-project.mjs --strict-history
```

در GitHub نیز مطمئن شو همهٔ Workflowها سبز شده‌اند و این موارد برقرارند:

- `Mix.txt` دارای ۳۴۳ URI معتبر است و `config-history.json` همان تعداد و SHA-256 را ثبت می‌کند.
- `data/external-telegram-sources.enc.json` وجود دارد و هر لینک افزوده/حذف‌شده در ربات در آن منعکس می‌شود.
- `External-raw.txt` پس از جمع‌آوری و `External.txt` پس از Workflow Rename به‌روز می‌شوند.
- Workflow خودکار Release برای Commitهای جدید یک Tag تکراری نمی‌سازد.
- Service Worker نسخهٔ قبلی Cache را پاک و نسخهٔ جدید سایت را دریافت می‌کند.

## محدودیت میزبانی GitHub Pages

GitHub Pages صفحهٔ سفارشی 404 را با `404.html` پشتیبانی می‌کند. صفحه‌های 403 و 5xx در ریپو برای سرورهای قابل‌تنظیم یا استفادهٔ مستقیم نگهداری می‌شوند؛ GitHub Pages نمی‌تواند پاسخ 403/5xx خود زیرساخت GitHub را به‌صورت سفارشی جایگزین کند.

## امنیت

URLهای اشتراک ممکن است به‌خودی‌خود توکن دسترسی باشند. فایل بکاپ منابع تلگرام رمزگذاری‌شده است، اما فایل‌های اصلی `Mix.txt` و `External.txt` به‌صورت عمومی منتشر می‌شوند. URL خصوصی یا دارای Token را در آن‌ها، README یا GitHub Actions Log قرار نده. Token افشاشده را Revoke و جایگزین کن.
