# Lexis local server
# Serves Lexis-Speak.html at http://localhost:8765/ (so the browser remembers microphone permission)
# and saves your progress into lexis-data.json in this folder.
# It shuts itself down 20 minutes after the last Lexis tab is closed.

param(
  # Set by launch-lexis.ps1, which opens Lexis in its own app window instead of a browser tab.
  [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'
$root  = Split-Path -Parent $MyInvocation.MyCommand.Path
$app   = Join-Path $root 'Lexis-Speak.html'
$data  = Join-Path $root 'lexis-data.json'
$bdir  = Join-Path $root 'backups'
$port  = 8765
$url   = "http://localhost:$port/"

function Show-Message([string]$text) {
  try { Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.MessageBox]::Show($text, 'Lexis') | Out-Null } catch {}
}

# Any startup failure is written to lexis-launch.log and shown, instead of failing silently.
trap {
  try { Add-Content -LiteralPath (Join-Path $root 'lexis-launch.log') -Value ("{0}  {1}" -f (Get-Date), $_) } catch {}
  Show-Message "Lexis couldn't start:`n`n$_"
  exit 1
}

# Already running? Just open it.
try {
  $r = Invoke-WebRequest -UseBasicParsing -Uri ($url + 'api/ping') -TimeoutSec 2
  if ($r.Content -eq 'lexis') { if (-not $NoBrowser) { Start-Process $url }; exit 0 }
} catch {}

if (-not (Test-Path $app)) { Show-Message "Lexis-Speak.html is missing from $root"; exit 1 }

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($url)
try { $listener.Start() }
catch { Show-Message "Lexis couldn't start because port $port is in use by another program.`n`n$($_.Exception.Message)"; exit 1 }

# Desktop shortcut: created on first run, and re-pointed here if the folder has moved.
# It launches Lexis.vbs through wscript (no console window) with the Lexis ring icon.
try {
  $desk = [Environment]::GetFolderPath('Desktop')
  $lnk  = Join-Path $desk 'Lexis.lnk'
  $vbs  = Join-Path $root 'Lexis.vbs'
  $ico  = Join-Path $root 'Lexis.ico'
  $sh = New-Object -ComObject WScript.Shell
  $s = $sh.CreateShortcut($lnk)          # opens the existing shortcut if there is one
  if (Test-Path $vbs) { $target = "$env:SystemRoot\System32\wscript.exe"; $largs = '"' + $vbs + '"' }
  else { $target = Join-Path $root 'Start Lexis.bat'; $largs = '' }
  if ($desk -and ($s.TargetPath -ne $target -or $s.Arguments -ne $largs)) {
    $s.TargetPath = $target
    $s.Arguments = $largs
    $s.WorkingDirectory = $root
    $s.WindowStyle = 1
    $s.IconLocation = if (Test-Path $ico) { "$ico,0" } else { "$env:SystemRoot\System32\shell32.dll,13" }
    $s.Description = 'Lexis language trainer'
    $s.Save()
  }
} catch {}

$utf8 = New-Object System.Text.UTF8Encoding($false)

function Send($ctx, [int]$code, [byte[]]$bytes, [string]$type) {
  $res = $ctx.Response
  $res.StatusCode = $code
  $res.AddHeader('Cache-Control', 'no-store')
  if ($type) { $res.ContentType = $type }
  if ($bytes -and $bytes.Length -gt 0) {
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
  } else { $res.ContentLength64 = 0 }
  $res.OutputStream.Close()
}

function Save-Data([byte[]]$body) {
  $tmp = "$data.tmp"
  [System.IO.File]::WriteAllBytes($tmp, $body)
  if (Test-Path $data) {
    try { [System.IO.File]::Replace($tmp, $data, $null) }
    catch { [System.IO.File]::Copy($tmp, $data, $true); Remove-Item $tmp -Force -ErrorAction SilentlyContinue }
  } else { [System.IO.File]::Move($tmp, $data) }
  # one dated copy per day, last 30 days kept
  try {
    if (-not (Test-Path $bdir)) { New-Item -ItemType Directory -Path $bdir | Out-Null }
    $today = Join-Path $bdir ('lexis-data-' + (Get-Date -Format 'yyyy-MM-dd') + '.json')
    Copy-Item -LiteralPath $data -Destination $today -Force
    Get-ChildItem -LiteralPath $bdir -Filter 'lexis-data-*.json' | Sort-Object Name -Descending | Select-Object -Skip 30 | Remove-Item -Force
  } catch {}
}

function Handle($ctx) {
  $req = $ctx.Request
  $path = $req.Url.AbsolutePath
  try {
    if ($path -eq '/api/ping') { Send $ctx 200 ($utf8.GetBytes('lexis')) 'text/plain'; return }
    if ($path -eq '/api/data') {
      if ($req.HttpMethod -eq 'GET') {
        $src = $null
        if (Test-Path $data) { $src = $data }
        elseif (Test-Path (Join-Path $root 'lexis-backup.json')) { $src = Join-Path $root 'lexis-backup.json' }
        if ($src) { Send $ctx 200 ([System.IO.File]::ReadAllBytes($src)) 'application/json; charset=utf-8' }
        else { Send $ctx 200 ($utf8.GetBytes('{}')) 'application/json' }
        return
      }
      if ($req.HttpMethod -eq 'PUT' -or $req.HttpMethod -eq 'POST') {
        $ms = New-Object System.IO.MemoryStream
        $req.InputStream.CopyTo($ms)
        $body = $ms.ToArray()
        $head = $utf8.GetString($body, 0, [Math]::Min(300, $body.Length))
        if ($body.Length -lt 20 -or $head -notmatch '"app"\s*:\s*"lexis"') { Send $ctx 400 $null $null; return }
        Save-Data $body
        Send $ctx 204 $null $null
        return
      }
    }
    if ($path -eq '/' -or $path -eq '/index.html' -or $path -eq '/Lexis-Speak.html') {
      Send $ctx 200 ([System.IO.File]::ReadAllBytes($app)) 'text/html; charset=utf-8'; return
    }
    Send $ctx 404 $null $null
  } catch {
    try { Send $ctx 500 $null $null } catch {}
  }
}

if (-not $NoBrowser) { Start-Process $url }
$last = Get-Date
$task = $listener.GetContextAsync()
while ($true) {
  if (-not $task.Wait(30000)) {
    if (((Get-Date) - $last).TotalMinutes -gt 20) { break }
    continue
  }
  $ctx = $task.Result
  $task = $listener.GetContextAsync()
  $last = Get-Date
  Handle $ctx
}
$listener.Stop()
