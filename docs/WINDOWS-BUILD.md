# Building and shipping the Windows Setup .exe

Two files go out to Windows users:

| File | What it is | Who wants it |
| --- | --- | --- |
| `Hangify-win-x64-Setup.exe` | One-click installer, installs for the current user into `%LocalAppData%\Programs\HANGIFY`, adds the Start-menu entry | almost everyone |
| `Hangify-win-x64-Portable.exe` | Runs straight from wherever it is downloaded, installs nothing | people who cannot or do not want to install |

Both are 64-bit (x64). They also run on Windows ARM machines through Windows' built-in
x64 emulator, so the site needs only one link; a native arm64 build is the `archs` input on
the workflow if it is ever wanted.

## Why the download lives on GitHub Releases, not on the website

The old link was `https://…hostingersite.com/downloads/Hangify-win-x64-Setup.exe`, and that
file stopped existing (nothing in the repository or on the hosting creates it any more). The
site's `.htaccess` SPA fallback answers a missing path with **200 OK, `Content-Type:
text/html`, and the home page as the body** — so the browser happily saved a web page under a
`.exe` name. Windows then said *"The file or directory is corrupted and unreadable."* and a
200 status hid it from every monitor.

A GitHub Release cannot do that: the URL 404s honestly, the CDN handles ~250 MB of
bandwidth, and the file name stays the same every release, so this link never needs editing:

    https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-win-x64-Setup.exe
    https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-win-x64-Portable.exe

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
3. Then deploy the website, so the API and buttons point at files that exist.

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

Checked this way on 2026-12-16 from a local `npm run electron:dist` (Setup 360 MB, Portable 250 MB):
it installed for the current user and launched. The GitHub Actions job has still never run, so the
public `releases/latest/download/...` link 404s until that first run happens — see the order of
operations above.
