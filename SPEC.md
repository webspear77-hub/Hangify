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
