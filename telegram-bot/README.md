# V2ray Sub Radar v5 — Cloudflare Worker + D1

This upgrade targets the currently deployed `@V2raySubRadarBot` and the existing D1 database. It does not require Cron and must not create a new D1 database.

## v5 changes

- Broadcast selects every active subscriber with notifications enabled. A historical cursor can no longer permanently skip later users.
- A `broadcast_delivery` row tracks each recipient and digest independently. One user's send failure does not stop delivery to the rest.
- Non-blocking delivery failures are retried up to three times per recipient. Telegram-blocked/deactivated users are marked blocked/inactive; other recipients still receive the update.
- `/admin`, `/adminusers`, `/adminstatus`, and `/adminretry` provide admin-only tools. Admin identity comes from the Cloudflare secret `ADMIN_TELEGRAM_IDS`.
- A `Mix.txt` change sends only `Mix.txt`; the three-file `/files` command remains available for manual requests.
- Admin user list includes name, username when present, numeric Telegram ID, active/notification state, join time, last activity, and last successful update delivery. The ID is a `tg://user?id=...` link; whether Telegram can open the profile may depend on privacy/client settings.

## Deploy safely

1. Back up the current `src/index.js` and `wrangler.toml`.
2. Replace `src/index.js` with the v5 file. Keep your actual current `database_id` and all existing secrets.
3. Apply the additive migration to the existing D1:

   ```powershell
   npx wrangler d1 execute v2ray-sub-radar --remote --file=./database/upgrade_003_broadcast_delivery.sql
   ```

   If your D1 is named differently, use its real name. Do not rerun the initial schema or create a new database.
4. In Telegram, run `/id` and note your numeric `User ID`. In PowerShell, run:

   ```powershell
   npx wrangler secret put ADMIN_TELEGRAM_IDS
   ```

   Enter numeric admin IDs separated by commas, such as `123456789,987654321` (example IDs only).
5. Deploy the Worker:

   ```powershell
   npx wrangler deploy
   ```

6. In Telegram test `/admin`, `/adminusers`, `/adminstatus`, and `/adminretry`.

## Diagnosing a friend who did not receive updates

- `/adminusers` shows whether the friend is actually present in D1 and whether `active` and `notifications` are enabled.
- If notification state is off, the person should send `/unmute`.
- If the subscriber was deactivated after Telegram rejected a delivery, the person should send `/start` again.
- `/adminstatus` reports counts of successful, retry, failed, and blocked deliveries for the latest/current digest.
- `/adminretry` retries failed recipients for that digest, without resending to users already recorded as delivered.

## Automatic update behavior

The existing GitHub Action is still the source of update signals; no Cloudflare Worker Cron trigger is required. GitHub Actions also has a 10-minute scheduled queue-recovery run for pending Telegram uploads. Its current path filter watches `Mix.txt`. When Mix changes, the Worker broadcasts the Mix update and Mix file only. Irancell/MCI remain accessible through `/irancell`, `/mci`, and `/files` for manual download.


## v5.1 — isolated external sources and visual guide

- `/guide` sends a four-step illustrated GitHub Pages guide: open the site, copy the main subscription, enter the separate External workspace, and import a link in a client. The inline keyboard opens the same guide.
- `/npvguide` sends the five existing NPV Tunnel screenshots for users who need app-specific import steps.
- Every normal Mix update includes the direct link to the current primary subscription in its update details.
- Two optional commands are intentionally kept out of `/start`, `/help`, the regular inline keyboard and BotFather's command menu:
  - `/external` — show the separate third-party source report and openable links only after a user explicitly asks.
  - `/externalmix` — send the separately generated `External.txt` bundle, if it contains valid configurations.
- External source checks are performed by the repository workflow. They never modify `Mix.txt`, do not trigger the normal Mix broadcast and do not require a D1 migration.
- The collector workflow reads `data/external-sources.json` and writes `External-raw.txt`, `data/external-raw-index.json`, and the source status report. A second workflow, triggered by `workflow_run`, renames and indexes the feed into `External.txt` and `data/external-processed.json`. The two workflows are isolated from the main Mix notification pipeline.

After deploying `src/index.js`, refresh Telegram's command list using the existing authenticated setup endpoint (`POST /admin/setup`). Do not change the existing D1 ID or redeploy any other Worker settings from a placeholder template.


## External Lab (on-demand)

برای دیدن گزارش منابع شخص ثالث و فیلتر خروجی پردازش‌شده، دستورهای مخفی `/external`، `/externalmix`، `/externalprotocol` و `/externalcountry` را مستقیماً ارسال کن. این دستورها به منوی عمومی BotFather، پیام `/start` و اعلان‌های معمولی اضافه نشده‌اند. توضیحات کامل در `EXTERNAL_LAB_FA.md` است.


## v5.2 — processed External Lab

- Read `CHANGELOG_v5_2.md` for the current release details.
- The External collector and renamer are separate workflows; the renamer follows the collector through `workflow_run`.
- The final `External.txt` is renamed and de-duplicated; `External-raw.txt` is retained separately for audit/reprocessing.
- See `EXTERNAL_LAB_FA.md` and the root `README_UPGRADE_FA.md` for setup, filtering and deployment instructions.
- Preserve the deployed `wrangler.toml` and its real D1 ID.


## v5.3 — immutable Mix history and private Telegram uploads

- `/confighistory` shows the repository revision, actual update counter, active config count and the latest archived files. `/uploadhelp` explains the admin-only raw upload flow.
- An allowlisted administrator can send a `.txt`, `.conf` or `.sub` document in a private chat, or paste raw configuration URIs. The bot validates UTF-8, applies the 2 MB size ceiling and a default 3 uploads / 10 minutes rate limit.
- The upload is staged as Base64 chunks in D1. Raw data is not committed to the public Git repository. A `repository_dispatch` event starts the `Config History & Telegram Upload Processor` workflow; the Action fetches the payload from an authenticated Worker endpoint, validates and renames entries using the existing `SkyBit-<number>_yyyy-MM-dd_HH-mm` convention, archives the outgoing `Mix.txt`, updates the manifest and commits the result.
- After the Worker callback, D1 payload chunks are deleted. The audit row remains with file metadata, input/output hashes, status, duplicate/invalid counts and revision information.
- Uploads that contain no valid entries or are logically identical to the active set do not replace `Mix.txt` and do not consume an update count. The processing step is idempotent across a GitHub Actions retry.
- `/adminstatus` includes upload queue totals and the latest upload ID/status. The admin panel also links to `/uploadhelp` and `/confighistory`.

### Required v5.3 D1 migration

Run exactly once against the existing D1 database:

```powershell
npx wrangler d1 execute v2ray-sub-radar --remote --file=./database/upgrade_004_config_uploads.sql
```

### Required configuration

1. Add `GITHUB_WRITE_TOKEN` as a Cloudflare Worker secret. Use a fine-grained PAT restricted to `mehrdadmb2/V2ray_Sub` with `Contents: Read and write`, which is the documented permission for GitHub's Create repository dispatch event API.
2. In GitHub Repository Actions secrets, set `V2RAY_RADAR_WORKER_URL`, `V2RAY_RADAR_ACTION_SECRET` (same value as Worker `GITHUB_ACTION_SECRET`) and `ADMIN_KEY` (same value as the Worker's `ADMIN_KEY`).
3. Enable `Settings → Actions → General → Workflow permissions → Read and write permissions`.
4. Merge the three `CONFIG_UPLOAD_*` variables from this sample `wrangler.toml` into the deployed Worker config. Preserve the real D1 `database_id`; this repository ZIP contains a placeholder value.
5. Deploy and refresh Telegram's command list through the existing authenticated `POST /admin/setup` endpoint.

Full PowerShell deployment and troubleshooting steps are in the root `README_UPGRADE_FA.md`.


### پایداری صف آپلود در نسخه 5.3

Workflow مرکزی همهٔ آپلودهای `queued` و `processing` را از Endpoint داخلی صف D1 بازیابی می‌کند؛ یک Sweep زمان‌بندی‌شدهٔ ۱۰ دقیقه‌ای نیز برای بازیابی رویدادهای ازدست‌رفته در نظر گرفته شده است. در هر اجرا حداکثر ۱۰۰ مورد دریافت می‌شود. محتوای خام هرگز Commit نمی‌شود.
