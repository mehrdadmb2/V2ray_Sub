# راهنمای سریع استقرار V2ray_Sub v5.3

1. از فایل‌ها و D1 مستقرشده Backup بگیر.
2. فایل‌های ZIP را با حفظ ساختار مسیر جایگزین کن؛ `Mix.txt`، `Irancell.txt` و `Mci.txt` فعلی را دست‌نخورده نگه دار.
3. از داخل `telegram-bot` و روی دیتابیس D1 فعلی، Migration شمارهٔ ۰۰۴ را اجرا کن:

```powershell
npx wrangler d1 execute v2ray-sub-radar --remote --file=./database/upgrade_004_config_uploads.sql
```

4. `telegram-bot/wrangler.toml` داخل ZIP شناسهٔ جایگزین دارد؛ آن را روی فایل Worker واقعی کپی نکن. سه متغیر `CONFIG_UPLOAD_MAX_BYTES`، `CONFIG_UPLOAD_RATE_LIMIT` و `CONFIG_UPLOAD_RATE_WINDOW_MINUTES` را به `[vars]` فایل واقعی اضافه کن.
5. در Cloudflare Worker Secret به نام `GITHUB_WRITE_TOKEN` را با Fine-grained token فقط برای `mehrdadmb2/V2ray_Sub` و مجوز `Contents: Read and write` تنظیم کن.
6. در GitHub Repository Secrets این‌ها را قرار بده: `V2RAY_RADAR_WORKER_URL`، `V2RAY_RADAR_ACTION_SECRET` (همان `GITHUB_ACTION_SECRET` Worker) و `ADMIN_KEY` (عین Secret موجود Worker).
7. در `Settings → Actions → General` مجوز `Read and write permissions` را فعال کن.
8. از پوشهٔ `telegram-bot` اجرا کن:

```powershell
npm run check
npm test
npx wrangler deploy
```

9. برای ثبت فرمان‌های جدید تلگرام `/confighistory` و `/uploadhelp`، Endpoint مدیریتی `/admin/setup` را یک بار با Header `x-admin-key` فراخوانی کن.
10. Workflow با نام `Config History & Telegram Upload Processor` را از تب Actions یک‌بار دستی اجرا کن.
11. در ربات `/confighistory` و سپس `/uploadhelp` را امتحان کن. آپلود باید فقط در گفت‌وگوی خصوصی مدیر و به‌شکل Document یا متن URI انجام شود.

جزئیات کامل، جدول Secrets، تست مرحله‌ای، عیب‌یابی و معماری امن صف D1 در [`README_UPGRADE_FA.md`](README_UPGRADE_FA.md) آمده است.

**مهم:** هیچ دیتابیس جدیدی نساز، Migrationهای قبلی را حذف نکن و مقدار واقعی `database_id` را تغییر نده.
