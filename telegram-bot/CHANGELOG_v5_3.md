# Changelog · V2ray Sub Radar 5.3

## Config versioning
- Added a canonical `config-history.json` manifest with an exact update counter, current revision metadata, SHA-256 hashes and archived revision index.
- Added immutable `archive/configs/` snapshots and generated `CONFIG_HISTORY.md`.
- Added a workflow that detects direct `Mix.txt` pushes and records the prior file before a new version becomes current.
- Identical content does not spend an update counter.

## Telegram raw config intake
- Added admin-only private-chat upload by Document (`.txt`, `.conf`, `.sub`) or pasted URI text.
- Added D1 chunk staging and authenticated Worker delivery to GitHub Actions; raw configs are not committed to the public repository.
- Added file type/size checks, URI parsing, duplicate removal, upload rate limits and failure-safe replacement.
- Added retry-safe revision tracking, D1 audit status and result callbacks to Telegram.
- Added a durable queue-drain endpoint; every Action run recovers up to 100 queued/processing uploads, with a 10-minute scheduled safety sweep.
- Reconciles all intermediate manual `Mix.txt` commits since the last manifest revision, so delayed Action runs do not skip history entries.
- Persists the originating Git commit SHA alongside each manual revision.
- Added `/confighistory`, `/uploadhelp` and admin status indicators.

## GitHub Pages and docs
- Added a responsive live config history panel.
- Added dynamic README badges and a Persian upgrade/install guide.
- Updated Actions to current v7 major actions with Node.js 24.
- Updated Wrangler dependency to 4.171.1.
