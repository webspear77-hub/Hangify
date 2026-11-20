Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$workspace = "C:\Users\DYPIU\.gemini\antigravity\scratch\orbitkeeps-web"
$dist = Join-Path $workspace "dist"
$localZipDir = Join-Path $workspace "dist-zip"
if (-not (Test-Path $localZipDir)) { New-Item -ItemType Directory -Path $localZipDir -Force | Out-Null }
$localZip = Join-Path $localZipDir "hangify-website-ready.zip"
$outZip = "C:\Users\DYPIU\Downloads\hangify-website-ready.zip"
$desktopZip = "C:\Users\DYPIU\Desktop\hangify-website-ready.zip"

if (Test-Path $localZip) { Remove-Item $localZip -Force }

Write-Host "Creating zip with POSIX forward-slash entries for Linux compatibility..."

$zip = [System.IO.Compression.ZipFile]::Open($localZip, [System.IO.Compression.ZipArchiveMode]::Create)

$files = Get-ChildItem -Path $dist -Recurse -File | Where-Object { $_.FullName -notmatch '\\downloads\\' }

$count = 0
foreach ($file in $files) {
    # Calculate relative path from dist directory
    $relPath = $file.FullName.Substring($dist.Length).TrimStart('\', '/')
    # CRITICAL: Force POSIX forward slash '/' for Linux hostings like Hostinger!
    $posixPath = $relPath.Replace('\', '/')
    
    $entry = $zip.CreateEntry($posixPath, [System.IO.Compression.CompressionLevel]::Optimal)
    $entryStream = $entry.Open()
    $fileStream = [System.IO.File]::OpenRead($file.FullName)
    $fileStream.CopyTo($entryStream)
    $fileStream.Close()
    $entryStream.Close()
    $count++
}

$zip.Dispose()

Write-Host "Added $count files with clean forward slashes!"

$mb = [math]::Round((Get-Item $localZip).Length / 1MB, 1)
Write-Host "SUCCESS! $mb MB zip created at: $localZip"

try {
    Copy-Item $localZip $outZip -Force
    Copy-Item $localZip $desktopZip -Force
    Write-Host "Copied to Desktop & Downloads successfully!"
} catch {
    Write-Host "Note: External copy skipped or requires elevated permission."
}
