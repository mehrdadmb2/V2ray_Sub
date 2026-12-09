# V2ray Sub Radar v5.6 — Cloudflare Worker + D1 + encrypted GitHub backup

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

The existing GitHub Action is still the source of update signals; no Cloudflare Worker Cron trigger is required. GitHub Actions also has a 15-minute scheduled queue-recovery run for pending Telegram uploads. Its current path filter watches `Mix.txt`. When Mix changes, the Worker broadcasts the Mix update and Mix file only. Irancell/MCI remain accessible through `/irancell`, `/mci`, and `/files` for manual download.


## v5.1 — historical guide and isolated external sources

- In v5.1, `/guide` opened the four-step GitHub Pages walkthrough. In v5.4 this behavior moved to `/siteguide`; `/guide` now opens the eight-client selector.
- `/npvguide` still sends the five existing NPV Tunnel screenshots. v5.4 adds the V2rayNG screenshot guide and illustrated textual guides for the other supported clients.
- Every normal Mix update includes the direct link to the current primary subscription in its update details.
- Two optional commands are intentionally kept out of `/start`, `/help`, the regular inline keyboard and BotFather's command menu:
  - `/external` — show the separate third-party source report and openable links only after a user explicitly asks.
  - `/externalmix` — send the separately generated `External.txt` bundle, if it contains valid configurations.
- External source checks are performed by the repository workflow. They never modify `Mix.txt` and do not trigger the normal Mix broadcast. v5.4 adds Migration 005 for Telegram-managed sources.
- The collector workflow reads `data/external-sources.json` plus authenticated D1-managed Telegram sources and writes `External-raw.txt`, `data/external-raw-index.json`, and the source status report. A second workflow, triggered by `workflow_run`, renames and indexes the feed into `External.txt` and `data/external-processed.json`. The two workflows are isolated from the main Mix notification pipeline.

After deploying `src/index.js`, refresh Telegram's command list using the existing authenticated setup endpoint (`POST /admin/setup`). Use `/externaladd` and `/externalremove <source_id>` privately as an allowlisted admin; these two admin commands intentionally stay out of the public BotFather menu. Do not change the existing D1 ID or redeploy any other Worker settings from a placeholder template.


## External Lab (on-demand)

برای دیدن گزارش منابع شخص ثالث و فیلتر خروجی پردازش‌شده، دستورهای مخفی `/external`، `/externalmix`، `/externalprotocol` و `/externalcountry` را مستقیماً ارسال کن. این دستورها به منوی عمومی BotFather، پیام `/start` و اعلان‌های معمولی اضافه نشده‌اند. توضیحات کامل در `EXTERNAL_LAB_FA.md` است.


## v5.2 — processed External Lab

- Read the root `README_SETUP_FA.md` for current installation, recovery and workflow details.
- The External collector and renamer are separate workflows; the renamer follows the collector through `workflow_run`.
- The final `External.txt` is renamed and de-duplicated; `External-raw.txt` is retained separately for audit/reprocessing.
- See `EXTERNAL_LAB_FA.md` and the root `README_SETUP_FA.md` for the current setup, filtering and deployment instructions.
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

Full current PowerShell deployment and troubleshooting steps are in the root `README_SETUP_FA.md`.


### پایداری صف آپلود در نسخه 5.3

Workflow مرکزی همهٔ آپلودهای `queued` و `processing` را از Endpoint داخلی صف D1 بازیابی می‌کند؛ یک Sweep زمان‌بندی‌شدهٔ ۱۵ دقیقه‌ای نیز برای بازیابی رویدادهای ازدست‌رفته در نظر گرفته شده است. در هر اجرا حداکثر ۱۰۰ مورد دریافت می‌شود. محتوای خام هرگز Commit نمی‌شود.


## v5.4 — Client Guides & Telegram-managed External Subscriptions

### Guide menu

`/guide` opens the client selector. It contains V2rayNG, v2rayN, Hiddify, NPV Tunnel, V2Box, Streisand, Clash Verge Rev and FlClash. `/siteguide` retains the GitHub Pages visual walkthrough, and `/npvguide` remains available for compatibility. The Telegram bot sends the available real screenshots for V2rayNG and NPV Tunnel; other clients receive a labelled concept illustration plus complete step text and the official download link.

### Add an external subscription

Only an allowlisted Telegram admin in a private chat can add or remove a source. Send `/externaladd`, then send one direct HTTPS URL by itself (or prefix it with a label, such as `My source: https://provider.example/sub`). The Worker probes the response and registers the source only when it finds supported V2Ray URI lines or a Base64-encoded URI feed. HTML pages, private/local hosts, IP-literal hosts, plain websites and unsupported Clash YAML are rejected.

New sources are stored in D1 (`external_subscriptions`). The Worker also encrypts the complete source inventory with AES-256-GCM and commits only the ciphertext to `data/external-telegram-sources.enc.json`. This commit triggers the external collector from the encrypted repository backup. The raw URLs are never written to a public repository file or workflow log. GitHub Actions decrypts the repository backup in the runner's temporary directory first; it contacts `/internal/external-subscriptions` only when the backup is absent/unreadable, a recovery run is requested, or the daily reconciliation schedule runs. A D1 `403` does not interrupt a run when a valid repository backup is available. `data/external-sources-status.json` exposes only the origin with a redacted path for Telegram-managed sources. Their parsed configurations go to the separate `External-raw.txt` / `External.txt` pipeline and never modify `Mix.txt`.

Commands:

- `/external` — view the external source report.
- `/externaladd` — show instructions to register a source.
- `/externalremove <source_id>` — delete a Telegram-managed source; copy its `tg_...` ID from `/external`.

### Migration and deployment

Apply `database/upgrade_005_external_subscriptions.sql` to the existing D1 database after the earlier migrations. Keep the current database ID and Worker name. Existing Secrets are retained; the external collector workflow also needs the GitHub repository secrets `V2RAY_RADAR_WORKER_URL` and `ADMIN_KEY`. The Worker needs `GITHUB_WRITE_TOKEN` (or its existing `GITHUB_TOKEN` fallback) with repository **Contents: Read and write** permission. This is the historical v5.4 migration note; for the current v5.6 deployment, follow [`../README_SETUP_FA.md`](../README_SETUP_FA.md).


## v5.6 — stale-upload protection, workflow quality gate and background refresh

- After every Telegram source add or remove, the Worker reads the current D1 inventory, encrypts it using AES-256-GCM and updates `data/external-telegram-sources.enc.json` through the GitHub Contents API. The backup contains ciphertext only; keep the encryption key outside Git.
- Configure the same `EXTERNAL_SOURCES_BACKUP_KEY` (at least 32 characters) as a Cloudflare Worker secret and a GitHub Actions repository secret. Generate a fresh key with `openssl rand -base64 32` or PowerShell's `RandomNumberGenerator`; do not commit it.
- The Worker PAT must be fine-grained and restricted to `mehrdadmb2/V2ray_Sub` with `Contents: Read and write`. The token is used for the encrypted backup commit and `repository_dispatch`.
- The Actions secret `ADMIN_KEY` must exactly match the Cloudflare Worker secret `ADMIN_KEY`; this is the required header for D1 recovery. The Actions workflow first decrypts the repository file and continues from it when the D1 endpoint returns 403.
- Recovery can be requested from Actions → `External Subscriptions · Health & Parser` → Run workflow → `reconcile_d1 = true`. A daily scheduled reconciliation also attempts D1 after loading the repository backup.
- `.github/workflows/automatic-release.yml` creates the next semantic patch Release after the `Project Quality Gate` succeeds for a `main` push, with a title containing the Tehran date. Generated commits made by Actions explicitly dispatch the release workflow because GitHub does not chain normal `push` workflows for the built-in token.
- `Project Quality Gate` runs actionlint against every workflow, checks embedded Bash syntax, checks JavaScript syntax, executes all regression tests and validates data files.
- A shared concurrency group serializes the workflows that commit generated files to `main`. External collection always runs before the rename/index workflow.
- Telegram config uploads carry their D1 `created_at` timestamp. A delayed upload older than the active `Mix.txt` commit is marked superseded and is not allowed to overwrite the newer file. Scheduled queue recovery still handles pending uploads.
- The live Mix counter reads `Mix.txt` and compares it with `config-history.json`; the current baseline is 170 valid URI lines. Strict history validation checks SHA-256, byte count and every archived revision before commits.
- The site background uses low-cost Canvas data ribbons and aurora layers, stops when the tab is hidden, caps device-pixel ratio, and respects reduced-motion preferences.
- GitHub Pages serves the custom `404.html`; other numeric error pages are available as standalone diagnostics, but static GitHub Pages cannot force an upstream HTTP 403/5xx response to render those pages.
- No new D1 migration is required for v5.6. Preserve the deployed D1 ID, Worker name, bindings and existing secrets.

See [`../README_SETUP_FA.md`](../README_SETUP_FA.md) for PowerShell setup and recovery steps.
