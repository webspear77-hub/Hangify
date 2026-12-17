# SPEC — Real macOS installer (.dmg) for Hangify

## Overview
Hangify ships on Windows as a Setup .exe, but macOS users currently get
`Hangify-macOS.zip`. Mac users expect a **.dmg** (open it, drag HANGIFY to
Applications). This spec adds a real macOS build.

Key constraint: **a .dmg cannot be produced on Windows.** `electron-builder` only
builds `dmg` on macOS (it needs Apple's `hdiutil` + `iconutil`). So the build runs
on a GitHub Actions macOS runner — the project already uses GitHub Actions for the
website deploy. Users do not need a Mac.

Second constraint: no Apple Developer ID certificate is available, so the app is
**unsigned and un-notarised**. Gatekeeper will warn on first launch; the site tells
users the right-click → Open workaround. Signing can be switched on later by adding
secrets (documented, no code change needed).

Who runs it: the developer (you), by pushing a `v*` tag or pressing "Run workflow".
Who consumes it: Mac visitors on hangifyweb.com.

## What is built
1. `mac` + `dmg` targets added to the electron-builder config in `package.json`
   (Windows config untouched — the existing C# Setup .exe flow still wins on Windows).
2. Universal binary (Apple Silicon **and** Intel) in one file, so the site needs one
   link and no CPU detection.
3. `resources/icon.png` (1024×1024) — the committed Dock icon, generated once from
   `public/favicon.svg` by `scripts/make-mac-icon.cjs`. macOS rejects small/missing
   icons; the site's own `public/app-icon.png` is only 101×103. The script only
   re-creates the file when it is missing, so the committed icon always wins.
4. `.github/workflows/macos-release.yml` — builds the .dmg (+ .zip fallback) on
   `macos-15` and publishes both to a **GitHub Release** with fixed file names, giving
   one permanent URL: `…/releases/latest/download/Hangify-macOS.dmg`.
   A GitHub Release is used instead of the Hostinger `/downloads/` folder because a
   ~200 MB binary is not something to FTP every release, and GitHub's CDN handles the
   bandwidth.
5. Site + API updated to hand out the .dmg: `src/utils/download.ts`,
   `public/api/version.json`, `public/api/version.php`, Hero "All versions" menu text.

## Colour / typography
No new visual design. Only label text changes (".zip" → ".dmg", install hint).
Existing palette (#90B800 / #E1E100 / neutral-900) and existing button styles kept.

## Components and states
- Hero "Download for macOS" button: unchanged behaviour, still `handleDownload('mac')`.
- "All versions" menu entry renamed to **macOS Disk Image (.dmg)**, sub-label
  "Apple Silicon & Intel · drag to Applications".
- `download.ts` `mac` platform → GitHub Releases .dmg URL; new `mac-zip` platform for
  the zip fallback (same helper, same confetti/sound/tracking).
- Empty/error state: if the Release has not been published yet the URL 404s — the
  release notes file tells you the order to do things in.

## Behaviour and data
- Tag push `v2.5.0` → workflow reads version from `package.json`, builds, then
  `gh release create v2.5.0` (or `--clobber` upload if it exists).
- `electron-builder` output names are version-free (`Hangify-macOS.dmg`) so
  `/releases/latest/download/…` always points at the newest release.
- `version.json` gains `macDownloadUrl`, `macInstallerName`, `macFileSize`; the app's
  own auto-update path is Windows-only (`electron/main.cjs:150`) and is not touched.

## Edge cases
- Unsigned build → macOS says "cannot be opened because the developer cannot be
  verified". Fix documented: right-click → Open, or
  `xattr -dr com.apple.quarantine "/Applications/HANGIFY.app"`.
- Universal builds merge two architectures; if it ever fails in CI the workflow can be
  re-run with the `archs` input set to `arm64` (then two dmgs, needs a site change).
- Icon: SVG rasterising needs `sharp`. If it is missing the script warns and the build
  falls back to Electron's default icon instead of failing.
- The .dmg must not be built on `ubuntu`/`windows` runners — workflow pins `macos-14`.
- Gatekeeper also needs the app to be first-launch-runnable from a read-only volume:
  the dmg contains an "Applications" shortcut so users copy it, they don't run it from
  the mounted image.

## Acceptance checklist
- [ ] `package.json` has `mac` + `dmg` config, `identity: null`, universal arch,
      `artifactName` without `${version}`, and `electron:dist:mac` script.
- [ ] Windows config unchanged (`win.target: ["dir"]`, same artifactName).
- [ ] `node -e "JSON.parse(...)"` on `package.json` succeeds.
- [ ] Workflow exists, runs on `macos-14`, has `contents: write`, publishes a Release,
      and uploads `dist-electron/*.dmg` + `*.zip`.
- [ ] `download.ts`, `version.json`, `version.php` and the Hero menu all say `.dmg`.
- [ ] Nothing references `Hangify-macOS.zip` as the primary macOS download.
- [ ] `docs/MACOS-BUILD.md` explains: how to trigger the build, how to install on a
      Mac, how to add Apple signing later.
- [ ] Not verifiable from this Windows machine: the actual .dmg contents (needs the CI
      run). Stated, not assumed.

---

# SPEC — Windows installer served from GitHub Releases (added 2026-12-16)

## Overview
Windows visitors clicked "Download for Windows" and got
*"The file or directory is corrupted and unreadable"*. Cause:
`/downloads/Hangify-win-x64-Setup.exe` no longer exists anywhere (nothing in the repository or
on the hosting creates it), and the site's SPA fallback answers a missing path with
200 OK + `text/html` + the home page — a web page saved as a `.exe`. Same audience as the mac
work: visitors on hangifyweb.com / the Hostinger domain. Run by the developer, by tag or
"Run workflow".

## What is built
1. `nsis` (one-click Setup) + `portable` targets in `build.win`, with version-free names
   `Hangify-win-x64-Setup.exe` / `Hangify-win-x64-Portable.exe` (`build.nsis`,
   `build.portable`). `dir` stays so the unpacked build is still available.
2. `.github/workflows/windows-release.yml` — mirror of `macos-release.yml` on
   `windows-latest`, `--publish never`, publishes both files to the **same** GitHub Release as
   the .dmg, and republishes the build log tail as a public `::error::` annotation.
3. `src/utils/download.ts`: the three Windows entries point at
   `…/releases/latest/download/…`; `windows-portable` now gets the portable file instead of a
   second copy of the Setup. Hero's "Windows Standalone" menu row becomes
   "Windows Portable (.exe)" (same slot, real file behind it).
4. `public/api/version.json` + `version.php`: Windows URLs repointed, `fileSize` no longer the
   invented "412 MB" — `version.php` reads real asset sizes from the GitHub Release API (file
   cache, 15 min, falls back to the JSON text). `macFileSize` set to the measured 461 MB.
5. `docs/WINDOWS-BUILD.md`; `docs/MACOS-BUILD.md` no longer claims Windows is built "the old
   way".

## Colour / typography
None new — one menu label and its sub-label.

## Edge cases
- Unsigned → SmartScreen "Windows protected your PC" once; the install steps already say
  More info → Run anyway. Authenticode later via `CSC_LINK`/`CSC_KEY_PASSWORD` secrets.
- Both release workflows create the Release if it is missing and `--clobber` upload if it
  exists, so they can run in either order.
- Before the first Windows release exists the URL 404s (an honest 404, not a fake .exe).
- `builder/build-setup-exe.ps1` is documented as legacy reference only, not deleted.

## Acceptance checklist
- [ ] `package.json` parses; `win.target` includes `dir`, `nsis`, `portable`; `nsis` and
      `portable` blocks have version-free `artifactName`.
- [ ] `windows-release.yml` has `contents: write`, `--publish never`, uploads both `.exe`.
- [ ] Nothing in `src/` or `public/api/` still hands out
      `…hostingersite.com/downloads/Hangify-win-x64-Setup.exe`.
- [ ] `npx tsc --noEmit` clean.
- [ ] Not verifiable here: the CI build and the installer on a real machine — CI has not run
      yet, and PHP is not installed locally so `version.php` is unchecked by a linter.

---

# SPEC — Windows installers served from the website (added 2026-12-16)

## Overview
GitHub Releases fixed the *corrupted file* bug but not the *download*: measured from the same
network at the same moment, a GitHub Release asset ran at **9.6 KB/s** while a Cloudflare-hosted
installer for a competing product ran at **2.4 MB/s** and the site's own Hostinger files ran at
**285 KB/s**. This network (and any others that choke github.com) makes a 359 MB download read as
"6 days left". The reference site the developer showed also never leaves a blank tab, because a
same-origin link with `download` starts the file in place, and Apache sends `Accept-Ranges` so
Edge can pause/resume — GitHub gave neither.

Decision (developer's choice): **serve the Windows installers from the website's own
`/downloads/` folder again**, keep GitHub Releases as the build archive and mirror. macOS stays on
GitHub (unchanged, out of scope here).

Root cause of the original "the file disappeared" is now known and is part of this spec:
`deploy.yml` uses FTP-Deploy-Action with `local-dir: ./dist/`, and that action **deletes remote
files that are not in the local folder**. `public_html/downloads/*.exe` is never in `dist/`, so
every website deploy wiped it. Any fix that does not stop that pruning will break again on the
next push.

## What is built
1. `deploy.yml`: `exclude` the `downloads/` folder (plus the action's default patterns, which must
   be re-specified when overwriting it), so website deploys never delete the installers again.
2. `windows-release.yml`: after publishing to GitHub, stage the two `.exe` files in
   `installer-ftp/` and FTP them to `public_html/downloads/` with the same proven action and
   secrets, `server-dir: ./public_html/downloads/`. A 359 MB upload gets `timeout: 600000`.
   Skipped (not failed) when `FTP_SERVER` is not configured, like `deploy.yml`.
3. `.htaccess` (root + `public/`, kept identical; `dist/` is generated): a request under
   `/downloads/` whose file does not exist returns **404** instead of falling through to
   `index.html`. This is the guard that makes a missing installer impossible to save as a `.exe`.
4. `src/utils/download.ts`: the Windows entries become same-origin `/downloads/…`, so the button
   uses the existing same-origin branch (no new tab, no blank page, resume works). GitHub URLs
   stay as `windowsMirror`. macOS unchanged.
5. `public/api/version.json` + `version.php`: Windows `downloadUrl` / `portableDownloadUrl` are
   built from the request host (`…://<host>/downloads/Hangify-win-x64-Setup.exe`) so they follow
   the domain, with the GitHub link kept as the fallback. Sizes keep coming from the GitHub
   Release API — the mirror always holds a copy, so the number stays exact.
6. `docs/WINDOWS-BUILD.md`: replace "why GitHub" with the real trade-off, the pruning cause, and
   the traffic arithmetic.

## Behaviour and data
- Order at release time: run the Windows workflow (it uploads to GitHub *and* to the site) →
  website files land last, so there is no window where a button points at a missing file.
- Nothing in git ever holds a binary: the `.exe` is produced on the runner and FTP'd.
- The 404 rule means a stale link degrades honestly everywhere, including search engines.

## Edge cases
- FTP upload of 359 MB from a GitHub runner is the one genuinely new thing here; if it fails the
  GitHub Release copy still exists and `windowsMirror` still serves users, so a failure is a
  warning, not an outage. Not verifiable from this PC.
- Hostinger shared hosting: ~365 MB stored (Setup 195 MB + Portable 168 MB, halved by the size work below) and roughly 195 MB of
  traffic per download — on a typical plan that is on the order of a few thousand downloads a
  month, so a spike is a hosting conversation, not a code fix.
- If the hosting domain changes, nothing needs editing: the URLs are same-origin/derived.
- The Portable build writes nothing and needs no admin rights; unchanged.

## Acceptance checklist
- [ ] `deploy.yml` cannot delete `public_html/downloads/` (exclude list present and includes the
      action's default `.git`/`node_modules` patterns).
- [ ] `windows-release.yml` still builds, still publishes to GitHub, then FTPs both files, and is
      skipped cleanly when the FTP secrets are missing.
- [ ] `.htaccess`: request for a missing `/downloads/nope.exe` is a 404, an existing
      `/downloads/<file>` still serves, and the SPA routes (`/#download`, `/install`) still work.
- [ ] `npx tsc --noEmit` clean; the Windows button hands out `/downloads/Hangify-win-x64-Setup.exe`.
- [ ] `version.php` answers with same-host `/downloads/...` URLs (checked with a syntax lint only
      — PHP is not installed here).
- [ ] Not verifiable from this PC: the real FTP upload and the download speed from the site after
      the release workflow has run.

---

# Smaller download, same charm artwork (2026-12-16)

## Overview
Visitors complained the Windows download is too big and takes days. Size was attacked only where
nothing the user can see changes: no artwork removed, no resolution lowered, no features cut. The
two wins were pure duplication — the same bytes shipped twice — which is why this can be done
without asking "what quality do we lose?".

## What was duplicated
- `build.files` listed `dist/**/*` **and** `public/**/*`; Vite copies `public/` into `dist/`, so the
  packaged app carried every charm, rope and mediapipe model twice.
- On disk, each charm existed twice: `charms/<Category>/<Name>.svg` was a byte-identical copy of
  `charms/<Name>.svg` (145 copies, 61 MB; charm folder 152 MB → 90 MB).

## Components and behaviour
- `scripts/dedupe-charms.cjs` — deletes only byte-identical category copies, rewrites the source
  references to the surviving flat path, prunes empty folders. Idempotent.
- `scripts/check-charm-refs.cjs [--fix]` — reports charm paths in source that match no file; with
  `--fix` rewrites a wrongly-cased name when exactly one case-insensitive match exists (the host is
  case-sensitive, Windows is not, so those were already broken in production).
- `.htaccess` folds `/charms/<Category>/<name>.svg` onto the flat file for old installed builds and
  bookmarks. `electron/main.cjs` does the same for the packaged app when a path is missing.

## Edge cases
- A charm saved by an older installed build references the two-part path → served by both nets.
- A category file whose pixels differ from the flat one is kept by design (`kept: 0` on this run).
- Charm ids built at runtime (`/charms/${canonicalId}.svg`) cannot be checked against the disk; the
  reference checker skips them.
- Not done, on purpose: extracting the base64 PNGs out of the SVGs (~25-30 % more, lossless) and
  WebP conversion (much more, but softens art on close zoom). Size does not fix the 9.6 KB/s GitHub
  pipe — the site's own host does.

## Acceptance checklist
- [x] `node scripts/check-charm-refs.cjs` reports 0 missing paths (302 checked).
- [x] No two-segment `/charms/<folder>/<file>` reference anywhere in `src/`, `electron/`, `index.html`.
- [x] `npm run build` succeeds after the changes.
- [x] `dist-electron/` Setup and Portable are materially smaller: 360 MB -> 195 MB, 250 MB -> 168 MB (built 2026-12-17, `node scripts/check-package-payload.cjs` clean).
- [ ] `dist/charms/` contains only flat files, and every artwork still loads in the gallery
      (visual check on the built site) and in the installed desktop overlay.
- [ ] An older saved charm config (two-part path) still shows the charm — checked on the packaged
      app, not only in dev.
