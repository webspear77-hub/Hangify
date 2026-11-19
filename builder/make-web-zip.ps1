$ErrorActionPreference = "Stop"

$workspace = "C:\Users\DYPIU\.gemini\antigravity\scratch\orbitkeeps-web"
$dist = Join-Path $workspace "dist"
$tempDir = Join-Path $env:TEMP "hangify_web_pack"
$outZip = "C:\Users\DYPIU\Downloads\hangify-website-ready.zip"
$desktopZip = "C:\Users\DYPIU\Desktop\hangify-website-ready.zip"

if (Test-Path $tempDir) { Remove-Item $tempDir -Recurse -Force }
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

Write-Host "Copying dist to staging..."
Copy-Item -Path "$dist\*" -Destination $tempDir -Recurse -Force
Remove-Item -Path "$tempDir\downloads" -Recurse -Force -ErrorAction SilentlyContinue

# CRITICAL FIX: Ensure BOTH lowercase 'assets' and uppercase 'Assets' exist for Linux compatibility!
$tempAssets = Join-Path $tempDir "Assets"
$tempAssetsLower = Join-Path $tempDir "assets"
if (Test-Path $tempAssets) {
    if (-not (Test-Path $tempAssetsLower)) {
        Copy-Item -Path $tempAssets -Destination $tempAssetsLower -Recurse -Force
    }
}

# Ensure .htaccess exists with bulletproof rules
$htaccessContent = @'
# ----------------------------------------------------------------------
# Hangify - Apache .htaccess for Hostinger
# ----------------------------------------------------------------------

DirectoryIndex index.html index.php

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Normalize unicode accented charm URLs
  RewriteRule ^charms/Nazar.*Boncu.*\.svg$ charms/Nazar\ Boncugu.svg [NC,L]
  RewriteRule ^charms/Avengers/Thor.*Mj.*lnir\.svg$ charms/thor-hammer.svg [NC,L]
  RewriteRule ^charms/Thor.*Mj.*lnir\.svg$ charms/thor-hammer.svg [NC,L]
  RewriteRule ^charms/P.*nchang.*Ji.*\.svg$ charms/panchang-jie.svg [NC,L]

  # Serve existing physical files directly (JS, CSS, images, wasm, etc.)
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]

  # Case-insensitive resolution for assets directory on Linux hosting
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteRule ^assets/(.*)$ Assets/$1 [NC,L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteRule ^Assets/(.*)$ assets/$1 [NC,L]

  # Fallback for React SPA client-side routing
  RewriteRule ^ index.html [L]
</IfModule>

# MIME Types for WebAssembly, JSON, Vector and 3D Assets
<IfModule mod_mime.c>
  AddType application/wasm .wasm
  AddType application/json .json
  AddType image/svg+xml .svg .svgz
  AddType image/webp .webp
  AddType text/javascript .js .mjs
  AddType text/css .css
  AddEncoding gzip .svgz
</IfModule>

# Enable Browser Caching
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresDefault "access plus 1 month"
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType application/json "access plus 0 seconds"
</IfModule>
'@

Set-Content -Path (Join-Path $tempDir ".htaccess") -Value $htaccessContent -Encoding UTF8

Write-Host "Creating zip package..."
if (Test-Path $outZip) { Remove-Item $outZip -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($tempDir, $outZip, [System.IO.Compression.CompressionLevel]::Optimal, $false)

Copy-Item $outZip $desktopZip -Force

Remove-Item $tempDir -Recurse -Force -ErrorAction SilentlyContinue

$mb = [math]::Round((Get-Item $outZip).Length / 1MB, 1)
Write-Host "SUCCESS! Clean website zip created ($mb MB):"
Write-Host "  -> $outZip"
Write-Host "  -> $desktopZip"
