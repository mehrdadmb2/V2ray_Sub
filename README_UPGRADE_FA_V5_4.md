# راهنمای ارتقای V2ray_Sub به نسخه 5.4

این راهنما مخصوص فایل پروژه‌ای است که در نسخه 5.4 ارتقا یافته است. مسیر استقرار Worker فقط با **Wrangler** انجام می‌شود. هیچ دیتابیس جدیدی نساز و شناسه D1 واقعی فعلی را نگه دار.

## تغییرات نسخه 5.4

- بازطراحی مرکز راهنما و کارت کلاینت‌ها، گالری تصاویر واکنش‌گرا، Lightbox و اصلاح اندازه تصاویر برای دسکتاپ و موبایل.
- راهنمای انتخاب ۸ کلاینت در سایت و تلگرام: V2rayNG، v2rayN، Hiddify، NPV Tunnel، V2Box، Streisand، Clash Verge Rev و FlClash.
- تصاویر واقعی قبلی V2rayNG و NPV حفظ شده‌اند. تصاویر جدید پوشه `Pic/guide-art/` تصویرسازی معرفی هستند و به‌عنوان اسکرین‌شات واقعی برنامه معرفی نشده‌اند.
- `/guide` منوی انتخاب کلاینت را باز می‌کند؛ `/siteguide` راهنمای عمومی سایت را نگه می‌دارد و `/npvguide` برای سازگاری قبلی همچنان فعال است.
- مدیر می‌تواند با ارسال یک لینک Subscription در چت خصوصی ربات، منبعی را به External Lab اضافه کند. لینک قبل از ثبت از نظر HTTPS، Redirect، DNS عمومی و محتوای Subscription بررسی می‌شود.
- منابع جدید در D1 ذخیره می‌شوند و با رویداد GitHub Actions جمع‌آوری می‌شوند. خروجی آن‌ها در `External.txt` است و هیچ تغییری در `Mix.txt` ایجاد نمی‌شود.
- مسیر/Query محرمانه لینک‌های تلگرامی در گزارش عمومی مخفی می‌ماند؛ گزارش فقط دامنه و عبارت `[redacted]` را نشان می‌دهد.

## ۱. تهیه نسخه پشتیبان

قبل از جایگزینی فایل‌ها:

1. از Repository یک ZIP یا Tag پشتیبان بگیر.
2. از D1 موجود Export/Backup بگیر.
3. فایل `telegram-bot/wrangler.toml` مستقرشده را جداگانه نگه دار.
4. مقادیر Secretهای Cloudflare و GitHub را در جای امن خودت نگه دار؛ Secretها از ZIP قابل بازیابی نیستند.

## ۲. جایگزینی فایل‌ها

ZIP نسخه 5.4 را استخراج کن و فایل‌ها را با حفظ ساختار پوشه‌ها روی Repository فعلی Merge کن.

فایل‌های عملیاتی زیر را از نسخه فعلی خودت حفظ کن و بدون بررسی جایگزین نکن:

- `Mix.txt`، `Irancell.txt`، `Mci.txt`
- `config-history.json` و پوشه `archive/`
- `External.txt`، `External-raw.txt` و گزارش‌های فعلی داده
- `.github/workflows` یا Secrets موجودی که برای پروژه‌های دیگر هم استفاده می‌شوند
- نام Worker، `database_id` و تمام Secretهای واقعی

کد جدید Worker در `telegram-bot/src/index.js` است. در `telegram-bot/wrangler.toml` این مقادیر را با مقادیر Deploy فعلی تطبیق بده:

- `name`
- `database_name`
- `database_id`
- `REPO_OWNER`، `REPO_NAME`، `REPO_BRANCH`
- `BOT_USERNAME` و `SITE_URL`

فایل نمونه داخل ZIP برای `database_id` مقدار Placeholder دارد. شناسه واقعی را از فایل Deploy فعلی خودت بردار؛ آن را حدس نزن.

## ۳. اجرای Migration شماره 005 با Wrangler

PowerShell را باز کن و وارد پوشه ربات شو:

```powershell
cd "$HOME\Downloads\V2ray_Sub-main\telegram-bot"
```

ابتدا حساب و دیتابیس را بررسی کن:

```powershell
npx wrangler whoami
npx wrangler d1 list
```

از خروجی D1 مطمئن شو که دیتابیس همان `v2ray-sub-radar` یا نام واقعی دیتابیس مستقرشده است.

Migration جدید را روی همان D1 اجرا کن:

```powershell
npx wrangler d1 execute v2ray-sub-radar --remote --file=./database/upgrade_005_external_subscriptions.sql
```

اگر نام دیتابیس تو متفاوت است، فقط `v2ray-sub-radar` را با نام واقعی جایگزین کن. Migrationهای 001 تا 004 را دوباره اجرا نکن.

بررسی ایجاد جدول:

```powershell
npx wrangler d1 execute v2ray-sub-radar --remote --command "SELECT name FROM sqlite_master WHERE type='table' AND name='external_subscriptions';"
```

باید جدول `external_subscriptions` نمایش داده شود.

## ۴. بررسی Secretهای Cloudflare با Wrangler

ابتدا نام Secretهای فعلی را ببین:

```powershell
npx wrangler secret list
```

Secretهای موجود ربات را حذف یا با مقدار جدید جایگزین نکن. برای نسخه 5.4 این موارد باید موجود باشند:

| Secret | محل استفاده |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Telegram Bot API |
| `TELEGRAM_WEBHOOK_SECRET` | امضای درخواست Webhook تلگرام |
| `ADMIN_KEY` | Endpointهای مدیریتی و ارتباط خصوصی Worker با GitHub Actions |
| `ADMIN_TELEGRAM_IDS` | شناسه عددی مدیران مجاز |
| `GITHUB_ACTION_SECRET` | احراز هویت Callbackهای GitHub Actions |
| `GITHUB_WRITE_TOKEN` | `repository_dispatch` برای فراخوانی Workflowها |

اگر `GITHUB_WRITE_TOKEN` هنوز وجود ندارد:

```powershell
npx wrangler secret put GITHUB_WRITE_TOKEN
```

از Fine-grained Personal Access Token محدود به Repository `mehrdadmb2/V2ray_Sub` استفاده کن. مجوز `Contents: Read and write` را فعال کن تا Worker بتواند `repository_dispatch` را فراخوانی کند. مقدار توکن را در فایل یا Git Commit قرار نده.

`ADMIN_KEY` و `ADMIN_TELEGRAM_IDS` را همان مقادیر واقعی فعلی نگه دار. اگر Secret جدیدی می‌سازی، `wrangler secret put` را برای همان نام اجرا کن و مقدار را در Prompt وارد کن.

## ۵. تنظیم GitHub Actions Secrets

در Repository برو به:

`Settings → Secrets and variables → Actions → Repository secrets`

این دو Secret برای جمع‌آوری منابع تلگرامی لازم‌اند:

| Secret | مقدار |
|---|---|
| `V2RAY_RADAR_WORKER_URL` | آدرس Worker مستقرشده، بدون اسلش انتهایی |
| `ADMIN_KEY` | دقیقاً همان `ADMIN_KEY` سمت Cloudflare Worker |

Secretهای قبلی نسخه 5.3 را حفظ کن:

- `V2RAY_RADAR_ACTION_SECRET`
- `ADMIN_KEY`
- هر Secret دیگری که Workflowهای فعلی مصرف می‌کنند.

سپس در مسیر `Settings → Actions → General → Workflow permissions` گزینه `Read and write permissions` را فعال کن تا Action بتواند گزارش‌ها و فایل‌های External را Commit کند.

## ۶. بررسی کد، تست و Deploy با Wrangler

همچنان در پوشه `telegram-bot` اجرا کن:

```powershell
npm install
npm run check
npm test
```

در نسخه فعلی، ۲۰ تست خودکار باید موفق شوند. در صورت خطا Deploy نکن.

سپس Worker را منتشر کن:

```powershell
npx wrangler deploy
```

اگر برای تنظیم Secretها از `wrangler secret put` استفاده کردی، Wrangler همان زمان Deploy جدیدی می‌سازد؛ در پایان `npx wrangler deploy` را اجرا کن تا کد جدید نیز منتشر شود.

## ۷. به‌روزرسانی Webhook و فهرست دستورات تلگرام

آدرس Worker فعلی را وارد کن:

```powershell
$WorkerUrl = "https://YOUR-WORKER.workers.dev"
$AdminKey = Read-Host "Enter ADMIN_KEY"
Invoke-RestMethod -Method Post -Uri "$WorkerUrl/admin/setup" -Headers @{ "x-admin-key" = $AdminKey }
```

به‌جای `YOUR-WORKER` نام Worker مستقرشده خودت را بنویس. اجرای Setup باید Webhook و فهرست دستورات BotFather را تازه کند.

## ۸. آزمایش قابلیت Subscription متفرقه

این قابلیت فقط برای مدیرانی فعال است که در `ADMIN_TELEGRAM_IDS` ثبت شده‌اند و باید از چت خصوصی استفاده شود.

1. در تلگرام `/externaladd` را بفرست.
2. سپس فقط یک لینک HTTPS مستقیم را ارسال کن؛ می‌توانی قبل از URL یک برچسب قرار بدهی:

```text
Provider One: https://provider.example/subscription
```

3. Worker لینک را بررسی می‌کند. باید به دامنه عمومی Resolve شود، Redirectهای آن امن باشند و پاسخ شامل URIهای قابل‌شناسایی V2Ray یا Subscription رمزگذاری‌شده Base64 باشد.
4. پس از تأیید، رکورد در D1 ثبت می‌شود و GitHub Workflow با رویداد `external-subscription-queued` فراخوانی می‌شود.
5. برای مشاهده وضعیت `/external` را بفرست.
6. برای حذف منبع، شناسه `tg_...` را از گزارش بردار و اجرا کن:

```text
/externalremove tg_123456789_abcd
```

شناسه بالا نمونه است؛ شناسه واقعی را از خروجی ربات کپی کن.

### محدودیت‌های ورودی

- فقط HTTPS پذیرفته می‌شود.
- در هر پیام فقط یک URL ثبت می‌شود.
- صفحه HTML و لینک معمولی وب‌سایت Subscription محسوب نمی‌شود.
- IP مستقیم، دامنه محلی/خصوصی و مقصدی که به IP خصوصی Resolve شود رد می‌شود.
- پاسخ بیش از ۱٫۵ مگابایت یا بیش از ۲ Redirect پذیرفته نمی‌شود.
- تنها فید URIهای V2Ray و Base64 قابل استخراج در این نسخه به External Lab اضافه می‌شود. Feed خام Clash YAML در این پردازشگر ثبت نمی‌شود.
- سقف منابع تلگرامی فعال ۸۰ است و هر مدیر حداکثر ۱۰ منبع در ۱۵ دقیقه می‌تواند اضافه کند.

**حریم خصوصی:** URL اصلی ممکن است در Query یا Path دارای توکن باشد؛ این URL فقط در D1 و فایل موقت Runner استفاده می‌شود. گزارش عمومی فقط دامنه را به همراه `[redacted]` نمایش می‌دهد. خود کانفیگ‌های استخراج‌شده، مانند سایر منابع External، در خروجی عمومی `External.txt` قرار می‌گیرند؛ فقط منابعی را اضافه کن که انتشار کانفیگ‌هایشان مجاز است.

## ۹. کلاینت‌های تازه و سازگاری فرمت

| برنامه | سیستم‌عامل | ملاحظه |
|---|---|---|
| V2rayNG | Android | گزینه اصلی برای URIهای V2Ray و Subscriptionهای Base64/plain |
| v2rayN | Windows / Linux / macOS | نسخه دسکتاپ رسمی Xray / sing-box |
| Hiddify | Android / iOS / Windows / macOS / Linux | فرمت‌های متداول V2Ray، Base64، Clash و sing-box |
| NPV Tunnel / NapsternetV | iOS / Android | نام برنامه در دو سیستم‌عامل متفاوت است؛ راهنمای تصویری فعلی برای NPV iOS است |
| V2Box | Android / iOS | Google Play نسخه Android از V2Ray/Xray Subscription Link و JSON پشتیبانی می‌کند |
| Streisand | iOS / iPadOS | از پروتکل‌های متعددی پشتیبانی می‌کند؛ نوع Subscription URL را با نسخه بررسی کن |
| Clash Verge Rev | Windows / macOS / Linux | Remote Profile از نوع Clash/Mihomo YAML؛ Mix URI-only مستقیماً YAML نیست |
| FlClash | Android / Windows / macOS / Linux | Subscription URL، Xray JSON، Share Link و پروفایل Clash؛ سازگاری Feed را آزمایش کن |

صفحه سایت و BotFather راهنمای انتخاب هر ۸ کلاینت را ارائه می‌کنند. تصاویر `Pic/guide-art/*.webp` برای سایت و نسخه‌های JPEG متناظر برای ارسال تلگرام طراحی شده‌اند. این تصاویر تصویرسازی مفهومی هستند؛ از آن‌ها به‌عنوان اسکرین‌شات رابط واقعی برنامه برداشت نکن.

## ۱۰. بررسی نهایی

سلامت Worker:

```text
https://YOUR-WORKER.workers.dev/health
```

فیلدهای جدید را بررسی کن:

- `externalSubscriptionStoreReady: true` — Migration 005 اجرا شده و جدول D1 در دسترس است.
- `externalSubscriptionAutomationConfigured: true` — Worker توکن لازم برای فراخوانی GitHub Actions را دارد.
- `telegramGuideCount: 8` — فهرست راهنماهای تلگرام بارگذاری شده است.

در GitHub، Workflow مربوط به External Sources باید با `external-subscription-queued` اجرا شود. پس از تکمیل، `data/external-sources-status.json` و `External.txt` را بررسی کن.

## ۱۱. رفع اشکال

**`externalSubscriptionStoreReady: false`**: Migration 005 را روی همان D1 اجرا کن و مطمئن شو Binding با نام `DB` به همان دیتابیس متصل است.

**`GitHub dispatch failed` یا اجرای فوری شروع نمی‌شود**: Secret `GITHUB_WRITE_TOKEN` و مجوز Contents: Read and write را بررسی کن. اگر Dispatch در دسترس نباشد، منبع در D1 باقی می‌ماند و اجرای زمان‌بندی‌شده بعدی آن را می‌خواند.

**`DNS امن در دسترس نیست` یا `دامنه Resolve نشد`**: دامنه عمومی را بررسی کن. لینک باید HTTPS و دارای رکورد عمومی A یا AAAA باشد؛ URLهای داخل شبکه خصوصی مجاز نیستند.

**`URI قابل‌شناسایی پیدا نشد`**: URL باید مستقیماً محتوای Subscription را برگرداند، نه صفحه لاگین، HTML، QR page یا فایل Clash YAML.

**منبع ثبت شده ولی در External.txt نیست**: گزارش `/external`، وضعیت Workflow، پاسخ Provider و تعداد URIهای معتبر را بررسی کن. ثبت در D1 به‌تنهایی به معنی معتبر بودن همه Nodeهای Provider نیست.

**تصاویر قدیمی در سایت دیده می‌شوند**: کش PWA نسخه قبلی را پاک/Refresh کن. Service Worker در v5.4 به Cache `v2ray-sub-pro-v7` تغییر کرده است. در مرورگر یک بار Hard Refresh بزن.

---

### مرزهای این ارتقا

این فایل‌ها و Migration جدید آماده‌اند، اما هیچ تغییری روی GitHub، Cloudflare D1 یا Worker زنده اعمال نشده است. پس از جایگزینی و اجرای دستورات بالا، فرآیند واقعی Deploy و آزمایش End-to-End در حساب تو انجام می‌شود.
