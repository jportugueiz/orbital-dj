$ErrorActionPreference = 'Stop'
if ($env:RUNNER_ENVIRONMENT -ne 'github-hosted') { throw 'This step is for disposable GitHub-hosted runners only.' }
$zip = Join-Path $env:RUNNER_TEMP 'scream-4.0.zip'
curl.exe -fLsS --retry 3 'https://github.com/duncanthrax/scream/releases/download/4.0/Scream4.0.zip' -o $zip
if ($LASTEXITCODE -ne 0 -or (Get-FileHash $zip).Hash -ne 'FA33E25F9A46C61E4E0CD83362C51C3D2A45C6FE4091AAD7507E240E40F1A520') { throw 'Audio test driver integrity check failed' }
$dir = Join-Path $env:RUNNER_TEMP 'test-audio'
Expand-Archive $zip $dir
$key = 'HKLM:\SYSTEM\CurrentControlSet\Services\Scream\Options'
New-Item $key -Force | Out-Null
New-ItemProperty $key -Name UnicastIPv4 -PropertyType String -Value '127.0.0.1' -Force | Out-Null
New-ItemProperty $key -Name UnicastPort -PropertyType DWord -Value 4010 -Force | Out-Null
& "$dir\Install\helpers\devcon-x64.exe" install "$dir\Install\driver\x64\Scream.inf" '*Scream'
if ($LASTEXITCODE -ne 0) { throw 'Virtual audio endpoint installation failed' }
$ready = $false
for ($i=0; $i -lt 30; $i++) {
  if (Get-PnpDevice -Class AudioEndpoint -PresentOnly | Where-Object { $_.Status -eq 'OK' -and $_.FriendlyName -match 'Scream' }) { $ready=$true; break }
  Start-Sleep 1
}
if (!$ready) { throw 'Virtual render endpoint did not become ready' }
