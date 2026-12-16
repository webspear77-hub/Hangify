# Building and shipping the macOS .dmg

Hangify for macOS is a disk image: open `Hangify-macOS.dmg`, drag **HANGIFY** onto
**Applications**. It used to be a `.zip` of a build that was not a Mac build, which is
why it did not run on any Mac.

A `.dmg` can only be produced on macOS (`electron-builder` calls Apple's `hdiutil` and
`iconutil`). This repository builds it on a GitHub macOS runner, so nobody has to own a
Mac. The Windows `.exe` is published the same way, on a GitHub Windows runner — see
[WINDOWS-BUILD.md](WINDOWS-BUILD.md).

## 1. Make a .dmg

Either:

- **Push a tag** — `git tag v2.5.0 && git push origin v2.5.0`, or
- **By hand** — GitHub → Actions → *Build macOS installer (.dmg)* → **Run workflow**.

The workflow (`.github/workflows/macos-release.yml`) then:

1. `npm ci` → `npm run build` (the same `dist/` the website uses)
2. `npx electron-builder --mac --universal --publish never` →
   `dist-electron/Hangify-macOS.dmg` and `Hangify-macOS.zip`. `--publish never` matters:
   without it electron-builder tries to upload its own update metadata and fails the
   whole build with "GitHub Personal Access Token is not set". The Release is created by
   the next step with the workflow's own token.
3. Publishes both to a GitHub Release tagged `v<version from package.json>`
4. Keeps a copy as a workflow artifact, in case you don't want it public yet

One build covers **Apple Silicon and Intel** (`universal`), so the site needs a single
link and no CPU detection. If a universal build ever fails in CI, re-run the workflow
with **archs = arm64**; that produces a working arm64 image with the same file name, but
Intel Macs then need their own build.

## 2. The download link

Because the release asset keeps the same name every time, this URL always points at the
newest published release and never needs editing:

    https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-macOS.dmg

That URL is what `src/utils/download.ts`, `public/api/version.json` and
`public/api/version.php` hand out. Nothing large is uploaded to Hostinger any more — the
GitHub CDN serves it. After publishing, push the site so the changed `download.ts` and
API files go live (`npm run build`, then the normal Deploy workflow).

Before the very first release exists, that URL 404s. Order of operations for the first
ship: run the workflow → check the Release page → then deploy the site.

## 3. The app icon

`resources/icon.png` (1024×1024, committed) is what macOS shows in the Dock, and
`build.mac.icon` in `package.json` points at it. It must be committed: the icon used to
live in `build/`, which `.gitignore` excludes, so CI silently fell back to Electron's
default icon. The site's own `public/app-icon.png` is only 101×103 — electron-builder
refuses anything under 512×512.

To change the icon: replace `resources/icon.png` with your own 1024×1024 PNG and commit
it. `scripts/make-mac-icon.cjs` only re-creates it from `public/favicon.svg` when the
file is missing, so a committed icon always wins. Avoid a transparent background —
macOS shows a transparent icon as a hard-edged square.

## 4. Gatekeeper: "cannot be opened because the developer cannot be verified"

The build is unsigned and un-notarised (`mac.identity: null`, `notarize: false`), so
macOS warns once per Mac on first launch. Users get past it with either of:

- right-click **HANGIFY.app** → **Open** → **Open**, or
- `xattr -dr com.apple.quarantine "/Applications/HANGIFY.app"` in Terminal

Worth mentioning on the site if users complain. The permanent fix is to sign and
notarise with an Apple Developer ID (a paid Apple developer account is required): turn on
`hardenedRuntime` and `notarize` in `package.json` → `build.mac`, remove the `identity`
override, and keep the signing materials as GitHub repository secrets rather than in the
repository. Ask me to wire that up when the account is in place.

## 5. Building on your own Mac instead of CI

```bash
npm ci
npm run electron:dist:mac     # build + icon + electron-builder --mac
```

Output lands in `dist-electron/`. Same result, plus a real Mac to test on.

## 6. Checking a build

Test a `.dmg` on a real Mac before shipping — CI only proves it was produced, not that it
runs. Easy things to get wrong that the workflow does **not** verify:

- the app should be run from **Applications**, not from the mounted read-only image
- tray/companion icon: `electron/main.cjs` loads `public/app-icon.png` with
  `nativeImage.createFromPath`, which cannot read from inside an asar archive, so the tray
  may fall back to its plain green placeholder in the packaged Mac app. If you see that,
  set `"asar": false` in the electron-builder config (the Windows `--dir` build already
  runs unpacked) or ship the icon via `extraResources`.
- the overlay / always-on-top companion window may ask for macOS Accessibility permission
  the first time; check click-through behaviour after granting it
