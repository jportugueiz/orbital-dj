$ErrorActionPreference = 'Stop'
if ($env:RUNNER_ENVIRONMENT -ne 'github-hosted') { throw 'This step is for disposable GitHub-hosted runners only.' }
$zip = Join-Path $env:RUNNER_TEMP 'scream-4.0.zip'
curl.exe -fLsS --retry 3 'https://github.com/duncanthrax/scream/releases/download/4.0/Scream4.0.zip' -o $zip
if ($LASTEXITCODE -ne 0 -or (Get-FileHash $zip).Hash -ne 'FA33E25F9A46C61E4E0CD83362C51C3D2A45C6FE4091AAD7507E240E40F1A520') { throw 'Audio test driver integrity check failed' }
$dir = Join-Path $env:RUNNER_TEMP 'test-audio'
Expand-Archive $zip $dir
# Use the Microsoft-signed Windows 10 x64 render driver. The pinned package
# above provides DevCon. This endpoint keeps all test audio inside the VM.
$cable = Join-Path $env:RUNNER_TEMP 'vb-cable.zip'
curl.exe -fLsS --retry 3 'https://download.vb-audio.com/Download_CABLE/VBCABLE_Driver_Pack45.zip' -o $cable
if ($LASTEXITCODE -ne 0 -or (Get-FileHash $cable).Hash -ne 'B950E39F01AF1D04EA623C8F6D8EB9B6EA5C477C637295FABF20631C85116BFB') { throw 'Virtual cable integrity check failed' }
$driver = Join-Path $env:RUNNER_TEMP 'vb-cable'
Expand-Archive $cable $driver
$signature = Get-AuthenticodeSignature "$driver/vbaudio_cable64_win10.cat"
if ($signature.Status -ne 'Valid') { throw "Invalid driver signature: $($signature.Status)" }
& "$dir\Install\helpers\devcon-x64.exe" install "$driver\vbMmeCable64_win10.inf" VBAudioVACWDM
if ($LASTEXITCODE -ne 0) { throw 'Virtual audio endpoint installation failed' }
Restart-Service AudioEndpointBuilder -Force
Start-Service Audiosrv
# WASAPI is the final readiness check. Server editions do not always expose
# a Win32_PnPEntity for each endpoint registered with MMDevice.
$render = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\MMDevices\Audio\Render'
for ($i=0; $i -lt 20; $i++) {
  $active = @(Get-ChildItem $render -ErrorAction SilentlyContinue | Where-Object { $_.GetValue('DeviceState') -eq 1 })
  if ($active.Count) { break }
  Start-Sleep 1
}
Get-CimInstance Win32_SoundDevice | Format-Table Name,Status,ConfigManagerErrorCode
Write-Output "Active Windows render endpoints: $($active.Count)"