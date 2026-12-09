# V2ray_Sub v5.5.0

Release date: 2026-12-09 (Asia/Tehran)

## External subscriptions and backup

- Telegram-managed external subscriptions are backed up to `data/external-telegram-sources.enc.json` with AES-256-GCM encryption.
- Cloudflare Worker updates the encrypted repository snapshot after each add/remove operation using GitHub Contents API; the resulting push starts the collector workflow.
- The external collector now reads the repository backup first and uses D1 only for recovery, explicit reconciliation and the daily scheduled safety sync.
- A `403` from the D1 recovery endpoint is reported clearly and no longer blocks collection if a valid encrypted repository backup is available.
- Added backup format validation, safe temporary-file handling and encryption/decryption regression tests.

## GitHub automation

- Added automatic semantic patch Releases after pushes to `main`, with an Asia/Tehran date in the release title.
- Release creation uses the repository's built-in GitHub Actions token and `contents: write` permissions.

## Website

- Added SEO metadata, canonical URL, Open Graph/Twitter metadata, WebSite and SoftwareApplication structured data, `robots.txt` and `sitemap.xml`.
- Added a low-cost Canvas network background with no mouse tracking, visibility throttling and reduced-motion support.
- Added a lightweight latest-release badge updater.
- Added custom 404, 403, 500, 502, 503, 504, 505 and offline pages. GitHub Pages uses the custom 404 page automatically; the other numeric pages are direct-access diagnostics.
- Replaced available client placeholders with official V2rayNG, NPV Tunnel, Hiddify, v2rayN, V2Box and FlClash app artwork (local assets where available, official project/CDN assets otherwise).
- Bumped the Service Worker cache to v8 and added offline fallback support.

## Compatibility and deployment

- No new D1 migration is required. Preserve the deployed Worker name, D1 database ID and current bindings.
- Add `EXTERNAL_SOURCES_BACKUP_KEY` as a secret in Cloudflare Worker and GitHub Actions. `ADMIN_KEY` in Actions must exactly match the Worker secret for D1 recovery.
- Run the manual D1 reconciliation once after deployment to back up Telegram subscriptions that were already registered before v5.5.
