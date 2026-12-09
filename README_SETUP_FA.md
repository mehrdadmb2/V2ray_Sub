# راهنمای سریع استقرار V2ray_Sub v5.5

این راهنما نسخهٔ جاری را معرفی می‌کند. برای مراحل کامل، جدول Secretها، راه‌اندازی بکاپ رمزگذاری‌شده، رفع خطای 403 و انتشار خودکار Release، فایل [README_UPGRADE_FA_V5_5.md](README_UPGRADE_FA_V5_5.md) را دنبال کن.

1. از ریپوی فعلی، D1 و تنظیمات Worker نسخهٔ پشتیبان بگیر.
2. فایل‌های نسخهٔ جدید را با حفظ مسیرها Merge کن؛ `Mix.txt`، `Irancell.txt`، `Mci.txt` و تاریخچه/آرشیو عملیاتی فعلی را از ZIP بازنویسی نکن.
3. فایل `telegram-bot/wrangler.toml` داخل ZIP نمونه است؛ `database_id` واقعی و همهٔ تنظیمات مستقرشده را نگه دار.
4. Migration جدیدی برای v5.5 نیاز نیست؛ جدول `external_subscriptions` مربوط به Migration 005 باید قبلاً وجود داشته باشد.
5. کلید `EXTERNAL_SOURCES_BACKUP_KEY` را هم به‌عنوان Secret در Worker و هم در GitHub Actions تنظیم کن. از همان مقدار در هر دو سمت استفاده کن.
6. `ADMIN_KEY` در GitHub Actions باید دقیقاً با Secret هم‌نام در Cloudflare Worker یکسان باشد.
7. از پوشهٔ `telegram-bot` اجرا کن: `npm run check`، `npm test` و `npx wrangler deploy`.
8. در Actions، Workflow با نام `External Subscriptions · Health & Parser` را با `reconcile_d1=true` اجرا کن تا منابع D1 فعلی داخل بکاپ رمزگذاری‌شدهٔ ریپو همگام شوند.
9. در `/health` مقدار `externalSubscriptionBackupConfigured` باید `true` باشد.
10. از این پس هر افزودن/حذف در ربات، بکاپ GitHub را به‌روزرسانی می‌کند و Workflow انتشار خودکار بعد از Push نسخهٔ Release جدید را می‌سازد.

**نکتهٔ امنیتی:** URLهای Subscription ممکن است خودشان توکن دسترسی باشند. فایل بکاپ رمزگذاری‌شده است؛ هیچ‌وقت لینک کامل خصوصی یا کلید رمزگذاری را در README یا فایل‌های عمومی قرار نده. اگر یک GitHub token واقعی داخل URL اشتراک منتشر شده باشد، آن را فوراً Revoke و جایگزین کن.
