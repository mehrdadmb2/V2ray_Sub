# V2ray_Sub / Telegram Worker v5.4.0

## UI / UX
- Rebuilt the client guide hub into a responsive 8-client guide selector.
- Replaced conflicting legacy guide-gallery sizing with bounded image cards and a mobile-friendly two/one-column layout.
- Added six coordinated, generated guide illustrations; actual V2rayNG and NPV screenshots remain clearly separated from concept art.
- Reworked app cards with OS badges, format-compatibility labels, glass surfaces and reduced-motion fallbacks.

## Telegram
- `/guide` now opens an 8-client guide selector.
- `/siteguide` preserves the old website walkthrough; `/npvguide` remains compatible.
- The bot can send complete V2rayNG and NPV screenshots and illustrated textual guides for v2rayN, Hiddify, V2Box, Streisand, Clash Verge Rev and FlClash.
- Added `/externaladd` and `/externalremove`; admins can register a direct HTTPS V2Ray subscription by sending its URL in private chat.

## External Sources / D1 / Actions
- Added `external_subscriptions` with Migration 005.
- Authenticated internal endpoint exposes the D1 source list only to GitHub Actions.
- External Sources workflow listens for `external-subscription-queued`, merges D1-managed sources with the fixed manifest and then runs the existing isolated collector/renamer pipeline.
- Raw token-bearing URLs remain in D1 and runner temporary storage; public status exposes only the source origin and `[redacted]` path.
- Added external-source merge, private-address rejection and public-URL redaction tests.

## Compatibility notes
- Clash Verge Rev and FlClash are listed as Clash/Mihomo YAML clients; the project's raw URI Mix feed is not a Clash YAML profile.
- NekoBox for Android is not recommended as a new primary option because its upstream repository was archived on 2026-11-21.
