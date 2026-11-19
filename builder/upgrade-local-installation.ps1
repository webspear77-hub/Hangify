$ErrorActionPreference = "Stop"

Write-Host "==> Step 1: Terminating any running OrbitKeeps process..."
Get-Process -Name "OrbitKeeps" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 1

$installedDir = "C:\Users\DYPIU\AppData\Local\OrbitKeeps"
$installedApp = Join-Path $installedDir "resources\app"
$exePath = Join-Path $installedDir "OrbitKeeps.exe"
$workspace = "C:\Users\DYPIU\.gemini\antigravity\scratch\orbitkeeps-web"

Write-Host "==> Step 2: Syncing latest electron code to local installation..."
Copy-Item -Path "$workspace\electron\*" -Destination (Join-Path $installedApp "electron") -Recurse -Force

Write-Host "==> Step 3: Syncing latest dist bundle to local installation..."
Copy-Item -Path "$workspace\dist\*" -Destination (Join-Path $installedApp "dist") -Recurse -Force
Remove-Item -Path (Join-Path $installedApp "dist\downloads") -Recurse -Force -ErrorAction SilentlyContinue

Write-Host "==> Step 4: Seeding persistent desktop charm config..."
$configJson = @'
{
  "charmIds": ["hulkFist"],
  "ropeLength": 105,
  "ropeWidth": 8.5,
  "ropeStyle": "thread",
  "scale": 1.45,
  "anchorXRatio": 0.88,
  "visible": true,
  "verticalOffset": 0,
  "opacity": 100,
  "glow": "off",
  "isElastic": false,
  "mouseInteraction": "reactive",
  "swingOnLaunch": true,
  "alwaysOnTop": true,
  "onTheDesktop": false,
  "autoHideFullscreen": false
}
'@

$dirs = @(
    "C:\Users\DYPIU\AppData\Roaming\ORBITKEEPS",
    "C:\Users\DYPIU\AppData\Roaming\hangify-web"
)
foreach ($d in $dirs) {
    if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
    $cfg = Join-Path $d "desktop-charm-config.json"
    if (-not (Test-Path $cfg)) {
        [System.IO.File]::WriteAllText($cfg, $configJson, [System.Text.Encoding]::UTF8)
    }
}

Write-Host "==> Step 5: Registering Windows Registry Run keys (HKCU\...\Run)..."
& reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\Run" /v "HANGIFY" /t REG_SZ /d "`"$exePath`" --hidden --startup" /f
& reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\Run" /v "OrbitKeeps" /t REG_SZ /d "`"$exePath`" --hidden --startup" /f

Write-Host "==> Step 6: Creating Windows Startup Folder items..."
$startupDir = [System.IO.Path]::Combine($env:APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup')
if (Test-Path $startupDir) {
    $vbsPath = Join-Path $startupDir "HangifyStartup.vbs"
    $vbsContent = "Set WshShell = CreateObject(`"WScript.Shell`")`r`nWshShell.Run `"`"`"$exePath`"`" --hidden --startup`", 0, False`r`n"
    [System.IO.File]::WriteAllText($vbsPath, $vbsContent, [System.Text.Encoding]::UTF8)

    $wsh = New-Object -ComObject WScript.Shell
    $shortcut = $wsh.CreateShortcut((Join-Path $startupDir "Hangify.lnk"))
    $shortcut.TargetPath = $exePath
    $shortcut.Arguments = "--hidden --startup"
    $shortcut.WorkingDirectory = $installedDir
    $shortcut.Description = "HANGIFY Desktop Auto-Start"
    $shortcut.Save()
}

Write-Host "==> Step 7: Launching upgraded OrbitKeeps with new engine..."
Start-Process -FilePath $exePath -WorkingDirectory $installedDir

Write-Host "==> SUCCESS! Upgraded installed app & registered Windows Startup!"
