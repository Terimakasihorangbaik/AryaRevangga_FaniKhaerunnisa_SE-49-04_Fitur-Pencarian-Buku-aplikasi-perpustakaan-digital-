$ErrorActionPreference = 'Stop'
$browser = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (!$browser) { throw 'Chrome atau Edge tidak ditemukan. Gunakan Win + Shift + S.' }
$root = Split-Path $PSScriptRoot
$url = ([uri](Join-Path $PSScriptRoot 'index.html')).AbsoluteUri + '#demo'
$file = Join-Path $root 'screenshots\cari.png'
$profile = Join-Path $env:TEMP ('RakBuku-' + [guid]::NewGuid())
& $browser '--headless' '--disable-gpu' "--user-data-dir=$profile" '--window-size=1280,960' "--screenshot=$file" $url | Out-Null
if (!(Test-Path $file)) { throw 'Gagal mengambil gambar.' }
$readme = Join-Path $root 'README.md'
$content = [IO.File]::ReadAllText($readme)
$content = $content.Replace('<!--DEMO-->','![Pencarian Goat Brothers dengan Binary Search](screenshots/cari.png)')
[IO.File]::WriteAllText($readme,$content)
Write-Host "Gambar tersimpan di $file"
