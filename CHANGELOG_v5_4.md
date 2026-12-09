# V2ray_Sub v5.4.0

## Website / UI
- Rebuilt the guides area into a responsive client guide hub with eight client choices.
- Repaired the screenshot gallery layout: bounded dimensions, consistent image fit, desktop three-column and mobile two/one-column grids, and full-screen viewing.
- Added six coordinated guide illustrations in WebP for the site and JPEG variants for Telegram. Actual V2rayNG and NPV screenshots remain intact and clearly distinguished from concept art.
- Added glass/liquid-style surfaces, controlled gradients, subtle hover/motion effects and reduced-motion fallbacks.
- Updated app cards with OS and import-format labels; added Hiddify, Streisand, Clash Verge Rev and FlClash guides/cards, and clarified NPV Tunnel / NapsternetV and V2Box platforms.
- Bumped PWA static cache to `v2ray-sub-pro-v7`.

## Telegram Worker
- `/guide` is now an eight-client selector. `/siteguide` retains the general website walkthrough; `/npvguide` stays compatible.
- V2rayNG and NPV send all available real project screenshots. Other client guides send a labelled concept illustration, full step-by-step text and official source links.
- Added automatic detection of HTTPS subscription URLs sent by an allowlisted admin in a private chat.
- Added `/externaladd` and `/externalremove <source_id>` as admin-only manual helpers; they remain hidden from the public BotFather command menu.
- Added safe redirects, DNS public-address checks, URL/content validation, duplicate detection, rate limits and an active-source cap.

## D1 / GitHub Actions / External Lab
- Added `upgrade_005_external_subscriptions.sql`.
- Added the authenticated Worker endpoint `/internal/external-subscriptions`.
- Added `external-subscription-queued` repository_dispatch support to the external collector workflow.
- The collector merges static sources with private D1-managed sources, checks DNS before connecting, and writes processed feeds only to the separate External pipeline.
- Public reports expose only the origin and a `[redacted]` path for Telegram-managed URLs; raw URLs remain in D1 and runner temporary storage.
- Added regression tests for dynamic source merge, private IP rejection and redaction.

## Client-format notes
- Clash Verge Rev uses Clash/Mihomo remote profiles (YAML); the raw URI Mix feed is not a YAML profile.
- FlClash documents Subscription URL, Xray JSON, Share Link/Base64 and Clash profiles; verify any specific Feed with the installed version.
- V2Box is listed for Android and Apple devices. NPV Tunnel is the iOS app; NapsternetV is the Android counterpart.
- NekoBox for Android is not presented as a primary new-install choice because its repository was archived on 2026-11-21.

## Validation performed
- Worker and site JavaScript syntax checks passed.
- Existing Node test suite plus new external-source tests: 20 tests passed.
- Migration 005 was applied to an isolated SQLite test database and its unique URL-hash constraint was verified.
- HTML local asset checks and workflow YAML parsing passed.
