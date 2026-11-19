$ErrorActionPreference = "Stop"

$workspace = "C:\Users\DYPIU\.gemini\antigravity\scratch\orbitkeeps-web"
$tempZip = Join-Path $env:TEMP "orbitkeeps_payload_$([Guid]::NewGuid().ToString('N')).zip"
$stubCs = Join-Path $workspace "builder\SetupInstaller.cs"
$stubExe = Join-Path $env:TEMP "SetupStub.exe"
$iconPath = Join-Path $workspace "app-icon.ico"
$outputExe = Join-Path $workspace "public\downloads\OrbitKeeps-win-x64-Setup.exe"
$distExe = Join-Path $workspace "dist\downloads\OrbitKeeps-win-x64-Setup.exe"

# Ensure no recursive downloads folder exists in release-app
Remove-Item -Path "$workspace\release-app\win-unpacked\resources\app\dist\downloads" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$workspace\release-app\win-unpacked\resources\app\public\downloads" -Recurse -Force -ErrorAction SilentlyContinue

Write-Host "==> Step 1: Compressing release-app\win-unpacked to temporary zip..."
if (Test-Path $tempZip) { Remove-Item $tempZip -Force }

Add-Type -AssemblyName System.IO.Compression.FileSystem
$sourceDir = Join-Path $workspace "release-app\win-unpacked"
[System.IO.Compression.ZipFile]::CreateFromDirectory($sourceDir, $tempZip, [System.IO.Compression.CompressionLevel]::Fastest, $false)

$zipSizeMb = [math]::Round((Get-Item $tempZip).Length / 1MB, 1)
Write-Host "    Payload zip size: $zipSizeMb MB"

Write-Host "==> Step 2: Compiling SetupStub.exe with C# compiler (target:winexe)..."
$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$cscArgs = @(
    "/target:winexe",
    "/platform:x64",
    "/optimize+",
    "/r:System.Windows.Forms.dll",
    "/r:System.Drawing.dll",
    "/r:System.IO.Compression.dll",
    "/r:System.IO.Compression.FileSystem.dll",
    "/out:$stubExe"
)
if (Test-Path $iconPath) {
    $bytes = [System.IO.File]::ReadAllBytes($iconPath)
    # Check for valid ICO header (00 00 01 00)
    if ($bytes.Length -gt 4 -and $bytes[0] -eq 0 -and $bytes[1] -eq 0 -and $bytes[2] -eq 1 -and $bytes[3] -eq 0) {
        $cscArgs += "/win32icon:$iconPath"
    }
}
$cscArgs += $stubCs

& $csc $cscArgs
if ($LASTEXITCODE -ne 0) {
    throw "CSC compilation failed with code $LASTEXITCODE"
}

$stubBytes = [System.IO.File]::ReadAllBytes($stubExe)
Write-Host "    Stub exe size: $($stubBytes.Length) bytes"

Write-Host "==> Step 3: Packaging standalone Setup.exe..."
$downloadsDir = Split-Path $outputExe -Parent
if (-not (Test-Path $downloadsDir)) { New-Item -ItemType Directory -Path $downloadsDir -Force }

$distDownloadsDir = Split-Path $distExe -Parent
if (-not (Test-Path $distDownloadsDir)) { New-Item -ItemType Directory -Path $distDownloadsDir -Force }

$tempOut = "$outputExe.tmp"
$fsOut = [System.IO.File]::Create($tempOut)
$fsOut.Write($stubBytes, 0, $stubBytes.Length)

$fsZip = [System.IO.File]::OpenRead($tempZip)
$fsZip.CopyTo($fsOut)
$fsZip.Close()

$lenBytes = [BitConverter]::GetBytes([long]$stubBytes.Length)
$fsOut.Write($lenBytes, 0, 8)
$fsOut.Close()

Move-Item $tempOut $outputExe -Force

# Copy to dist/downloads as well
Copy-Item $outputExe $distExe -Force
Copy-Item $outputExe (Join-Path $workspace "public\downloads\Hangify-win-x64-Setup.exe") -Force
Copy-Item $outputExe (Join-Path $workspace "dist\downloads\Hangify-win-x64-Setup.exe") -Force

# Copy to user's Downloads & Desktop folders so their installer is the updated version
$userDownloads = "C:\Users\DYPIU\Downloads\Hangify-win-x64-Setup.exe"
if (Test-Path (Split-Path $userDownloads)) {
    Copy-Item $outputExe $userDownloads -Force
    Copy-Item $outputExe "C:\Users\DYPIU\Downloads\OrbitKeeps-win-x64-Setup.exe" -Force
    Write-Host "    Also copied to $userDownloads"
}

$userDesktop = "C:\Users\DYPIU\Desktop\Hangify-win-x64-Setup.exe"
if (Test-Path (Split-Path $userDesktop)) {
    Copy-Item $outputExe $userDesktop -Force
    Write-Host "    Also copied to $userDesktop"
}

# Cleanup temp files
Remove-Item $tempZip -Force -ErrorAction SilentlyContinue
Remove-Item $stubExe -Force -ErrorAction SilentlyContinue

$finalSizeMb = [math]::Round((Get-Item $outputExe).Length / 1MB, 1)
Write-Host "==> SUCCESS! Standalone Setup.exe created:"
Write-Host "    File: $outputExe"
Write-Host "    Size: $finalSizeMb MB"
