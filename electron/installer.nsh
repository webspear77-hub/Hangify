; Hangify NSIS custom uninstall hook
; Notifies the Hangify license API when a user actually uninstalls (not during updates/reinstalls).
!macro customUnInstall
  ${IfNot} ${isUpdated}
    nsExec::Exec 'powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -Command "try { $$f = Join-Path $$env:APPDATA $\'HANGIFY\license.json$\'; if (-not (Test-Path $$f)) { $$f = Join-Path $$env:APPDATA $\'hangify-web\license.json$\' }; if (Test-Path $$f) { $$j = Get-Content -Raw -Path $$f | ConvertFrom-Json; if ($$j.key -and $$j.deviceIdHash) { $$b = @{ key = $$j.key; deviceId = $$j.deviceIdHash } | ConvertTo-Json -Compress; Invoke-RestMethod -Method Post -Uri $\'https://dainty-lightskyblue-gull-75.hostingersite.com/api/license.php?action=uninstall$\' -ContentType $\'application/json$\' -Body $$b -TimeoutSec 5 | Out-Null } } } catch {}"'
  ${EndIf}
!macroend
