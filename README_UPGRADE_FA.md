# راهنمای ارتقای کامل V2ray_Sub · نسخه 5.3

این بسته، نسخهٔ فعلی سایت، ربات Cloudflare Worker، دیتابیس D1، تاریخچهٔ نسخه‌ها و GitHub Actions را تکمیل می‌کند. هدف این ارتقا حفظ ساختار موجود است، نه بازنویسی سبک یا حذف امکانات قبلی.

## قابلیت‌های اضافه‌شده

| بخش | ارتقا |
|---|---|
| تاریخچهٔ مرکزی | `config-history.json` به‌عنوان مرجع شمارنده، Revision فعال، SHA-256 و آرشیو |
| آرشیو واقعی | ذخیرهٔ نسخهٔ قبلی `Mix.txt` زیر `archive/configs/` قبل از جایگزینی |
| دفترچهٔ قابل‌خواندن | تولید خودکار `CONFIG_HISTORY.md` همراه لینک آرشیوها |
| تشخیص تغییر | تغییر مستقیم `Mix.txt` در GitHub نیز از مسیر تاریخچه عبور می‌کند |
| آپلود تلگرام | دریافت فایل `.txt`، `.conf`، `.sub` یا Paste کردن URI خام توسط مدیر |
| امن‌سازی ورودی | محدودیت حجم، UTF-8، بررسی URI، حذف تکراری، Rate limit و دسترسی مدیر |
| مخزن عمومی | محتوای خام تلگرام در GitHub Commit نمی‌شود؛ صف موقت خصوصی در D1 است |
| همگام‌سازی | پس از Commit، Worker برای Sync D1 و اعلان مشترکان فراخوانی می‌شود |
| داشبورد | کارت واکنش‌گرا برای شمارنده، نسخه، تعداد کانفیگ و شش نسخهٔ آرشیو اخیر |
| README | Badgeهای Workflow و مقادیر Dynamic برای Update Count، Revision و تعداد کانفیگ |
| Service Worker | داده‌های JSON متغیر با اولویت Network و Cache فقط برای حالت آفلاین |

## معماری تاریخچه و شماره‌گذاری

- نسخهٔ پایهٔ موجود در ZIP با `version: 0` و `updateCount: 0` ثبت شده است.
- اولین تغییر واقعی `Mix.txt`، نسخهٔ پایه را به آرشیو منتقل می‌کند و نسخهٔ جاری `v1` می‌شود؛ شمارنده `1` خواهد شد.
- هر جایگزینی واقعی بعدی دقیقاً یک Revision و یک واحد به شمارنده اضافه می‌کند.
- در مسیر آپلود تلگرام، تغییر صرف نام/Fragment یا ارسال دوبارهٔ همان مجموعهٔ منطقی، آپدیت جدید محسوب نمی‌شود. در مقابل، تغییر محتوایی مستقیم `Mix.txt` در Commit GitHub به‌عنوان Revision جدید ثبت می‌شود.
- فایل آرشیو با نامی شامل شمارهٔ نسخه، زمان تهران و بخشی از SHA-256 ذخیره می‌شود.
- `CONFIG_HISTORY.md` از `config-history.json` بازتولید می‌شود؛ فایل JSON را مرجع اصلی در نظر بگیر.

**نکته:** عدد اولیه صفر است، نه تعداد دفعاتی که فایل در گذشته و پیش از این سیستم به‌روزرسانی شده بود؛ تاریخچهٔ قدیمی‌تر در Git قابل بازیابی است، اما از ZIP فعلی نمی‌توان شمارندهٔ تاریخی واقعی را با قطعیت محاسبه کرد.

## مسیر آپلود تلگرام

در گفت‌وگوی خصوصی ربات `@V2raySubRadarBot` دستور `/uploadhelp` را بزن. فایل متنی خام را به‌صورت Document ارسال کن یا URIها را در یک پیام Paste کن.

نام‌گذاری خروجی مانند فرآیند External Renamer است: شماره‌گذاری از صفر، پیشوند `SkyBit-` و Timestamp با منطقهٔ زمانی `Asia/Tehran`. نام VMess داخل فیلد `ps` بازنویسی می‌شود و برای پروتکل‌های دیگر نام در Fragment قرار می‌گیرد. داده‌های اتصال تغییر نمی‌کنند.

پیش‌فرض‌های محافظتی:

- حداکثر اندازهٔ آپلود: ۲٬۰۰۰٬۰۰۰ بایت (۲ مگابایت)
- حداکثر ۳ آپلود برای هر مدیر در بازهٔ ۱۰ دقیقه
- پسوند فایل: `.txt`، `.conf`، `.sub`
- متن UTF-8؛ فایل ZIP یا محتوای باینری پذیرفته نمی‌شود
- تنها شناسه‌های `ADMIN_TELEGRAM_IDS` و فقط چت خصوصی مجاز هستند
- URIهای نامعتبر و تکراری از خروجی حذف می‌شوند
- اگر هیچ کانفیگ معتبر باقی نماند یا مجموعهٔ ارسالی با Mix فعلی یکسان باشد، فایل فعال و شمارنده تغییر نمی‌کنند

### چرا D1 برای صف موقت استفاده شده است؟

مخزن عمومی است. اگر فایل خام ابتدا به GitHub Commit و سپس حذف شود، نسخهٔ اولیه همچنان در تاریخچهٔ Git باقی می‌ماند. برای جلوگیری از افشای ناخواسته، Worker متن را به قطعه‌های Base64 در جدول `config_upload_chunks` تقسیم می‌کند. Action فقط از Endpoint داخلی احراز هویت‌شده محتوا را دریافت می‌کند. بعد از Callback نتیجه، قطعه‌های خام حذف می‌شوند و فقط متادیتای Audit در جدول `config_uploads` باقی می‌ماند.

## پیش‌نیازها و Secrets

### ۱. GitHub Repository Secrets

در `GitHub → V2ray_Sub → Settings → Secrets and variables → Actions → Repository secrets` این موارد را بررسی/اضافه کن:

| نام Secret | مقدار |
|---|---|
| `V2RAY_RADAR_WORKER_URL` | آدرس Worker مستقرشده، با `https://` و بدون اسلش اضافی انتهایی |
| `V2RAY_RADAR_ACTION_SECRET` | همان مقدار Secret به نام `GITHUB_ACTION_SECRET` در Cloudflare Worker |
| `ADMIN_KEY` | دقیقاً همان مقدار Secret به نام `ADMIN_KEY` در Cloudflare Worker |

هیچ‌کدام را در فایل‌های ریپو یا README قرار نده.

### ۲. Cloudflare Worker Secret

در Worker توکن GitHub را با نام `GITHUB_WRITE_TOKEN` اضافه کن. توکن Fine-grained باید فقط به Repository زیر محدود باشد:

`mehrdadmb2/V2ray_Sub`

سطح دسترسی لازم: `Contents: Read and write`. این مجوز برای ارسال `repository_dispatch` است. از Personal Access Token کلاسیک با دسترسی گسترده استفاده نکن، مگر محدودیت حساب/GitHub اجازهٔ Fine-grained ندهد.

در PowerShell، از پوشهٔ `telegram-bot`:

```powershell
npx wrangler secret put GITHUB_WRITE_TOKEN
```

مقدار را در Prompt وارد کن. Secretهای قبلی Worker را حذف یا جایگزین نکن.

### ۳. GitHub Actions permission

در مسیر `Settings → Actions → General → Workflow permissions` گزینهٔ زیر را فعال کن:

`Read and write permissions`

این مجوز برای Commit آرشیو و `Mix.txt` توسط Workflow لازم است. محدودیت Branch Protection نیز نباید Push مربوط به `github-actions[bot]` را مسدود کند.

### ۴. فهرست مدیران تلگرام

در Cloudflare Worker متغیر/Secret `ADMIN_TELEGRAM_IDS` باید شناسهٔ عددی مدیران را داشته باشد. ارسال در گروه‌ها یا توسط افراد خارج از این فهرست مجاز نیست. برای یافتن شناسه، در ربات `/id` را بزن.

## مراحل استقرار در Windows PowerShell

### مرحلهٔ ۱ ـ Backup

قبل از تغییر، از پوشهٔ پروژه و D1 موجود Backup بگیر. نام Worker، Binding و شناسهٔ D1 مستقرشده را یادداشت کن.

### مرحلهٔ ۲ ـ جایگزینی فایل‌ها در GitHub

فایل‌های ZIP را با حفظ مسیرهای نسبی روی Repository فعلی اعمال کن. `Mix.txt` و فایل‌های قدیمی `Irancell.txt` و `Mci.txt` را از ZIP جدید دوباره جایگزین نکن؛ فایل‌های کانفیگ فعال و آرشیوی موجود را حفظ کن.

فایل جدید `.github/workflows/config-history.yml` را اضافه کن. Workflowهای موجود به‌روزرسانی‌شده را نیز جایگزین کن.

### مرحلهٔ ۳ ـ اعمال Migration چهارم روی همان D1

در PowerShell:

```powershell
cd "$HOME\Downloads\V2ray_Sub-main\telegram-bot"
npx wrangler d1 execute v2ray-sub-radar --remote --file=./database/upgrade_004_config_uploads.sql
```

اگر نام D1 واقعی متفاوت است، نام واقعی همان دیتابیس را استفاده کن. **دیتابیس جدید نساز، Migration اولیه را دوباره اجرا نکن و شناسهٔ D1 را تغییر نده.** Migration شمارهٔ ۰۰۴ افزایشی است و دو جدول صف آپلود و Audit را می‌سازد.

### مرحلهٔ ۴ ـ تنظیم Worker

فایل `telegram-bot/wrangler.toml` داخل ZIP دارای Placeholder برای `database_id` است. آن را کورکورانه روی فایل مستقرشده کپی نکن. در فایل Wrangler فعلی فقط این سه متغیر را در بخش `[vars]` ادغام کن:

```toml
CONFIG_UPLOAD_MAX_BYTES = "2000000"
CONFIG_UPLOAD_RATE_LIMIT = "3"
CONFIG_UPLOAD_RATE_WINDOW_MINUTES = "10"
```

نام Worker، `database_name`، `database_id`، Bindingها و سایر متغیرهای واقعی را حفظ کن.

### مرحلهٔ ۵ ـ تست و Deploy ربات

از داخل `telegram-bot`:

```powershell
npm install
npm run check
npm test
npx wrangler deploy
```

پس از Deploy، Endpoint سلامت را باز کن:

```text
https://YOUR-WORKER.workers.dev/health
```

در خروجی باید `githubUploadConfigured: true` و `telegramAdminConfigured: true` باشد. این فقط پیکربندی را نشان می‌دهد؛ تست واقعی آپلود را در مراحل بعد انجام بده.

### مرحلهٔ ۶ ـ ثبت دوبارهٔ دستورات تلگرام

برای نمایش دستورهای جدید `/confighistory` و `/uploadhelp`، فهرست دستورات BotFather را از Endpoint مدیریتی موجود Worker دوباره ثبت کن. این Endpoint با `ADMIN_KEY` محافظت می‌شود:

```powershell
$WorkerUrl = "https://YOUR-WORKER.workers.dev"
$AdminKey = Read-Host "ADMIN_KEY"
Invoke-RestMethod -Method Post -Uri "$WorkerUrl/admin/setup" -Headers @{ "x-admin-key" = $AdminKey }
```

### مرحلهٔ ۷ ـ فعال‌سازی GitHub Actions

پس از اضافه‌کردن Secrets و مجوز Write، از تب `Actions` این Workflow را یک بار با `workflow_dispatch` اجرا کن:

`Config History & Telegram Upload Processor`

اگر Push مستقیم `Mix.txt` انجام شود، همین Workflow باید به‌صورت خودکار آرشیو را ثبت کند. Commit اولیهٔ اضافه‌کردن فایل‌ها به‌تنهایی شمارنده را زیاد نمی‌کند.

### مرحلهٔ ۸ ـ تست با کانفیگ آزمایشی

ابتدا `/confighistory` را بزن و مقدار شمارندهٔ فعلی را ببین. سپس یک فایل کوچک شامل یک URI معتبر و غیرحساس در گفت‌وگوی خصوصی ربات ارسال کن. ربات باید ابتدا پیام «در صف پردازش» و بعد نتیجهٔ نهایی را بفرستد. در صورت موفقیت بررسی کن:

1. `Mix.txt` جدید شامل نام‌های `SkyBit-0_...` باشد.
2. شمارنده دقیقاً یک واحد افزایش یافته باشد.
3. Mix قبلی در `archive/configs/` وجود داشته باشد.
4. `CONFIG_HISTORY.md` و داشبورد نسخهٔ جدید را نمایش دهند.
5. بخش `/adminstatus` تعداد آپلودها را گزارش کند.
6. Worker، D1 و اعلان مشترکان Sync شده باشند.

برای تست نامعتبر یا تکراری از کانفیگ‌های واقعی کاربران استفاده نکن؛ از دادهٔ آزمایشی بساز. ورودی تکراری نباید شمارنده را افزایش دهد.

## عیب‌یابی

| علامت | بررسی |
|---|---|
| ربات می‌گوید `GITHUB_WRITE_TOKEN` تنظیم نشده | Secret را روی همان Worker و نام دقیق ثبت کن |
| خطای `403` در دریافت دادهٔ Action | Secret GitHub Actions با نام `ADMIN_KEY` باید با Worker یکسان باشد |
| `repository_dispatch` شروع نمی‌شود | Token باید روی همین Repository مجوز `Contents: Read and write` داشته باشد و Workflow فعال باشد |
| آپلود در وضعیت queued/processing می‌ماند | تب Actions، آخرین اجرای Config History، و بخش آپلودهای `/adminstatus` را بررسی کن؛ Workflow را با همان upload_id دوباره اجرا کن |
| Migration خطای table already exists می‌دهد | از `CREATE TABLE IF NOT EXISTS` استفاده شده؛ نسخهٔ Migration را بررسی کن و دیتابیس را حذف نکن |
| شمارنده در آپلود تلگرام تغییر نمی‌کند | محتوا ممکن است از نظر منطقی با Mix فعلی یکسان باشد و فقط نام‌ها/Fragments عوض شده باشند؛ در ویرایش مستقیم GitHub، هر تغییر محتوایی Commit‌شده یک Revision محسوب می‌شود |
| داشبورد مقدار قدیمی نشان می‌دهد | Hard Refresh بزن؛ Service Worker نسخهٔ v6 است و Manifest را Network-first می‌خواند |
| Git Push رد می‌شود | Branch protection، مجوز Write و هم‌زمانی Workflowهای دیگر را بررسی کن |

## محدودیت‌های فنی

- معتبر بودن URI به معنی موفقیت اتصال، TLS handshake، سرعت یا پایداری سرور نیست؛ این پردازش‌گر فقط قالب و مقصد/پورت را اعتبارسنجی می‌کند.
- کشور از نام/Fragment قبلی تشخیص داده می‌شود؛ سیستم GeoIP زنده انجام نمی‌دهد.
- ورودی آپلود فقط متن UTF-8 است؛ آرشیو ZIP، فایل‌های باینری یا فایل‌های فشرده خودکار استخراج نمی‌شوند.
- صف خام در D1 تا رسیدن Callback نتیجه باقی می‌ماند. اگر اجرای Action متوقف شود، می‌توان همان Workflow را دستی با `upload_id` دوباره اجرا کرد.
- بسته به سیاست‌های Branch Protection، Push مستقیم Action ممکن است نیازمند اجازهٔ مشخص برای Bot باشد.

## فایل‌ها و نقاط کلیدی

- `config-history.json` — Manifest اصلی نسخه‌ها و شمارنده
- `CONFIG_HISTORY.md` — گزارش خودکار قابل‌خواندن
- `archive/configs/` — نسخه‌های قبلی کامل
- `scripts/config-history.mjs` — API تاریخچه و آرشیو
- `scripts/sync-config-history.mjs` — تشخیص تغییر دستی Mix
- `scripts/process-telegram-uploads.mjs` — اعتبارسنجی و نام‌گذاری آپلودهای تلگرام
- `.github/workflows/config-history.yml` — اتوماسیون مرکزی تاریخچه/آپلود
- `telegram-bot/database/upgrade_004_config_uploads.sql` — Migration افزایشی D1
- `telegram-bot/src/index.js` — Worker و وب‌هوک تلگرام
- `assets/js/config-history.js` و `assets/css/config-history.css` — نمایش زندهٔ تاریخچه
