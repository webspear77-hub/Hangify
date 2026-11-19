$ErrorActionPreference = "Stop"

$workspace = "C:\Users\DYPIU\.gemini\antigravity\scratch\orbitkeeps-web"
$releaseApp = Join-Path $workspace "release-app\win-unpacked\resources\app"

Write-Host "Syncing electron to release-app..."
Copy-Item -Path "$workspace\electron\*" -Destination (Join-Path $releaseApp "electron") -Recurse -Force

Write-Host "Syncing dist to release-app..."
Copy-Item -Path "$workspace\dist\*" -Destination (Join-Path $releaseApp "dist") -Recurse -Force
Remove-Item -Path (Join-Path $releaseApp "dist\downloads") -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path (Join-Path $releaseApp "public\downloads") -Recurse -Force -ErrorAction SilentlyContinue

Write-Host "Sync complete!"
