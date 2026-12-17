# Building and shipping the Windows Setup .exe

Two files go out to Windows users:

| File | What it is | Who wants it |
| --- | --- | --- |
| `Hangify-win-x64-Setup.exe` | One-click installer, installs for the current user into `%LocalAppData%\Programs\HANGIFY`, adds the Start-menu entry | almost everyone |
| `Hangify-win-x64-Portable.exe` | Runs straight from wherever it is downloaded, installs nothing | people who cannot or do not want to install |

Both are 64-bit (x64). They also run on Windows ARM machines through Windows' built-in
x64 emulator, so the site needs only one link; a native arm64 build is the `archs` input on
the workflow if it is ever wanted.

## Where the download lives, and why

The Download buttons serve the files from **the website itself**:

    https://<the site's own domain>/downloads/Hangify-win-x64-Setup.exe
    https://<the site's own domain>/downloads/Hangify-win-x64-Portable.exe

GitHub Releases keeps an identical copy of both (the archive, the mirror, and the source of the
exact file size `version.php` prints). Two more reasons the site is the better front door: a
same-origin link honours the `download` attribute, so the click starts the file without the
"blank tab" visitors read as a crash, and Apache answers `Accept-Ranges`, so pausing and
resuming works.

Measured on one network, same time, three hosts (2026-12-16): a GitHub Release asset ran at
**9.6 KB/s**, this site's own files at **285 KB/s**, and a comparable product's installer on
Cloudflare at **2.4 MB/s**. Networks that intercept or throttle github.com are common enough
(both this college network and the developer's own were doing it) that a 359 MB file must not
depend on GitHub being reachable at speed — there it read as *"6 days left"*.

### The two ways this could break, and what now stops each

1. **The file could vanish.** `deploy.yml` uses FTP-Deploy-Action with `local-dir: ./dist/`, and that
   action deploys *by difference*: a file on the server that is not in the local folder is
   deleted. `public_html/downloads/*.exe` is never in `dist/`, so once website deploys start
   running, **every deploy would delete the installer**. `deploy.yml` now excludes `downloads/`,
   and `windows-release.yml` uploads the files to that folder on every build.
   *Working as intended since 2026-12-17 09:21 UTC.* A per-domain Hostinger FTP account logs in
   *inside* that domain's `public_html`, so the first real deploy (run #49) published into
   `public_html/public_html/`; `server-dir` is `./` in `deploy.yml` and `./downloads/` in
   `windows-release.yml` for that reason. Both then went green on re-run — deploy run #50 and
   Windows run #2 — and the live site now serves `downloads/Hangify-win-x64-Setup.exe`
   (204,030,127 bytes) and `downloads/Hangify-win-x64-Portable.exe` (175,414,099 bytes), byte for
   byte the same sizes as the GitHub Release assets. Measured from a normal connection the site
   served **19 MB/s** for these files, against 9.6 KB/s from GitHub on the network that started
   this.
   Two host-side habits to know about: FTP from GitHub runners is sometimes refused outright
   (`ECONNRESET` on the data socket) for several minutes after a ~350 MB burst — it recovers, so
   **re-run the failed job** before assuming the credentials are wrong. And the stray
   `public_html/public_html/` left by run #49 is *not* cleaned by the next deploy: the action
   deletes files recorded in its previous sync state, and that state belonged to the old root.
   Delete it by hand in the File Manager (it is ~150 MB of dead copies).
2. **A missing file looked like a corrupted download.** The SPA fallback answered the missing
   path with *200 OK, `text/html`, home page as the body*, and the browser saved that page under
   the `.exe` name — Windows then said *"The file or directory is corrupted and unreadable"*,
   with a 200 status that hid it from every monitor. `.htaccess` now returns **404** for any
   `/downloads/` path whose file is absent, so the mistake cannot repeat; a real 404 in a browser
   means "the build has not been uploaded yet", nothing else.

Hosting arithmetic worth knowing (after the trims below): the two files are ~365 MB of storage and
every Setup download costs 195 MB of transfer — half of what it was. Before the trims it was
~600 MB stored and 359 MB per download, which on a shared Hostinger plan made a heavy spike a
hosting conversation rather than a code change.

## 0. What is actually in the download, and what has been trimmed

Measured on 2026-12-17 from a local build of both trims: **Setup 360 MB → 195 MB, Portable
250 MB → 168 MB**, with every charm still in the package (`node scripts/check-package-payload.cjs`).

The installer is not a big program: it is the Electron runtime (about 200 MB unpacked, fixed cost
for any Electron app) plus the website bundle, and the website bundle is almost entirely charm
artwork. Two size cuts were made with **no change to what the user sees**, because neither removes
a single pixel of artwork:

1. **The artwork was packaged twice.** `build.files` listed both `dist/**/*` and `public/**/*`, and
   Vite already copies `public/` into `dist/`, so every charm, rope and mediapipe file went into the
   installer twice. `electron/main.cjs` only ever reads these files out of `dist/`, so `public/**/*`
   is now dropped from `build.files`.
2. **Each charm was stored twice on disk.** Category folders held byte-identical copies of the flat
   files (`charms/Football/Messi.svg` = `charms/Messi.svg`); 145 such copies, 61 MB.
   `node scripts/dedupe-charms.cjs` removed them and rewrote the source paths; that also halved the
   website's charm folder (152 MB → 90 MB), which speeds up hosting and page loads too.
   `node scripts/check-charm-refs.cjs --fix` then repaired charm names written with the wrong
   capital — those were already broken for visitors (the host's filesystem is case-sensitive,
   Windows' is not) and are now correct.

Two safety nets cover anyone who already has the old paths: `.htaccess` folds
`/charms/<Category>/<name>.svg` back onto the flat file, and `electron/main.cjs` retries by file
name when a packaged path is missing — so a charm saved by an older installed build still shows.

Still possible, not done: the SVGs wrap a base64-embedded PNG (base64 costs ~33 % and compresses
poorly), so extracting those into real image files is worth another 25-30 % with no quality loss at
all; converting the artwork to WebP would cut far more but softens the art when zoomed in close.
Neither is worth doing before the download is served from the site's own host — a 195 MB file still
takes hours on a 9.6 KB/s connection, while the same file takes under 5 minutes at the 285 KB/s
measured from the site. **Size is not the fix for the slow download; the host is.**

## 1. Make an installer

Either:

- **Push a tag** — `git tag v2.5.0 && git push origin v2.5.0`, or
- **By hand** — GitHub → Actions → *Build Windows installer (.exe)* → **Run workflow**.

`.github/workflows/windows-release.yml` then runs `npm ci` → `npm run build` →
`npx electron-builder --win nsis portable --x64 --publish never`, uploads both `.exe` files to
the GitHub Release tagged `v<version from package.json>`, and keeps copies as workflow
artifacts. `--publish never` is required, for the same reason as the macOS workflow: without
it electron-builder tries to publish its own update metadata and fails the build with
"GitHub Personal Access Token is not set".

The same works locally on this PC: `npm run electron:dist` (the files land in
`dist-electron/`). CI is still the place to publish, because it is reproducible.

The Windows icon must be at least 256x256 pixels: `build.win.icon` points at the committed
1024x1024 `resources/icon.png` (the same artwork macOS uses) for that reason. It used to point at
`public/app-icon.png`, which is 101x103, and electron-builder aborted with *"Icon must be at least
256x256 pixels, provided: 103x103"* — after packaging, near the end of the job, so it looked like a
mysterious late failure. Any replacement icon must be 256x256 or larger (512x512 is comfortable).

The build is **not code-signed**, so Windows SmartScreen shows "Windows protected your PC"
once. The site's install steps already tell users to click **More info → Run anyway**. The
permanent fix is an Authenticode certificate (paid); when one is available, keep it as a
repository secret and pass `CSC_LINK`/`CSC_KEY_PASSWORD` to the workflow — no other config
change is needed.

## 2. Order of operations for a release

1. Run the Windows workflow **and** the macOS workflow (tag push runs both).
2. Check the Release page shows both Windows files plus `Hangify-macOS.dmg`.
3. Check the same two `.exe` files landed in `public_html/downloads/` — the Windows workflow's
   *Upload the installers to the website's downloads folder* step does this, so it happens by
   itself whenever the FTP secrets are set. If that step was skipped or failed, the buttons still
   work (they fall back to nothing until the file exists, and the file 404s honestly); say so
   rather than leaving users with a stale build.
4. Deploying the website afterwards is safe — `downloads/` is excluded from that sync.

`public/api/version.php` reads the real asset sizes from the GitHub API (cached 15 minutes),
so the size on the app's "Download & Update" button is the actual upload size, not a number
typed into a file. If GitHub is unreachable it falls back to the text in
`public/api/version.json`.

## 3. Legacy: `builder/build-setup-exe.ps1`

That script built the old hand-made installer: zipped `release-app\win-unpacked`, compiled
`builder/SetupInstaller.cs` with `csc.exe`, and concatenated the two. It is kept for
reference only — its paths still point at a `…\scratch\orbitkeeps-web` folder that no longer
exists, it writes under a `public/downloads/` folder the site no longer serves, and the CI
pipeline above replaces it. Do not run it to produce a shipping installer.

## 4. Checking a build

CI only proves the files were produced. Before telling users it is fine, run
`Hangify-win-x64-Setup.exe` on a real Windows 10/11 machine and check:

- the app starts from the Start menu after install, and the charm/rope settings survive a
  restart (auto-start is written to the registry and the Startup folder by
  `registerStartupHelper` in `electron/main.cjs`)
- the uninstaller in *Settings → Apps* removes it cleanly
- `Hangify-win-x64-Portable.exe` runs from a `Downloads` folder without admin rights

Checked this way on 2026-12-16 from a local `npm run electron:dist` (Setup 360 MB, Portable 250 MB,
both **before** the size cuts in section 0): it installed for the current user and launched.
The workflow has since run by hand and passed, and visitors do get the file from
`releases/latest/download/...` — slowly, which is the whole reason for section 0 and for serving it
from the site instead. Re-run the checklist above on the first build made after a size cut, and
compare the sizes in `dist-electron/` against the numbers here.
