# راهنمای سریع استقرار V2ray_Sub v5.4

این راهنمای کوتاه جایگزین مراحل قدیمی v5.3 است. برای نصب کامل، جدول Secretها، Migrationهای D1 و راهنمای خطاها، فایل اصلی [README_UPGRADE_FA_V5_4.md](README_UPGRADE_FA_V5_4.md) را دنبال کن.

1. از Repository، D1 و تنظیمات Worker فعلی Backup بگیر.
2. فایل‌های v5.4 را با حفظ مسیرها Merge کن؛ `Mix.txt`، `Irancell.txt`، `Mci.txt` و آرشیوهای عملیاتی را از ZIP بازنویسی نکن.
3. `telegram-bot/wrangler.toml` نمونه را با Worker فعلی تطبیق بده. نام Worker، D1 binding و `database_id` واقعی را عیناً حفظ کن.
4. روی دیتابیس D1 فعلی، Migration شماره 005 را اجرا کن (Migrationهای قبلی را دوباره اجرا نکن):

```powershell
cd "$HOME\Downloads\V2ray_Sub-main\telegram-bot"
npx wrangler d1 execute v2ray-sub-radar --remote --file=./database/upgrade_005_external_subscriptions.sql
```

5. Secretهای موجود Worker را حفظ کن و در صورت نبودن `GITHUB_WRITE_TOKEN` آن را با Wrangler تنظیم کن.
6. در GitHub Actions Secrets، `V2RAY_RADAR_WORKER_URL` و همان `ADMIN_KEY` سمت Worker را تنظیم کن.
7. در تنظیمات Actions، `Read and write permissions` را فعال کن.
8. از پوشه `telegram-bot` اجرا کن:

```powershell
npm install
npm run check
npm test
npx wrangler deploy
```

9. Endpoint مدیریتی `/admin/setup` را یک بار اجرا کن تا Webhook و منوی BotFather به‌روز شود.
10. در تلگرام `/guide` را برای منوی ۸ کلاینت، `/siteguide` را برای راهنمای سایت و `/externaladd` را برای افزودن لینک Subscription متفرقه (فقط مدیر در چت خصوصی) آزمایش کن.

**مهم:** لینک Subscription متفرقه باید HTTPS و دارای URIهای V2Ray یا Base64 قابل استخراج باشد. این منبع فقط به `External.txt` اضافه می‌شود و Mix اصلی را تغییر نمی‌دهد.
