[CmdletBinding()]
param(
    [int]$Port = 8974,
    [string]$TargetLanguage = "en",
    # The hidden server stops itself after this many idle minutes (or ~20s after the window closes).
    [int]$IdleExitMinutes = 20,
    # Open in a normal browser tab instead of a standalone app window.
    [switch]$BrowserTab,
    # Full path to a specific browser exe, if you want to force one.
    [string]$Browser = ""
)

# Started by "Dual Lyrics.vbs" (and the pinned taskbar icon) so no console window appears.
# 1. Make sure the local server is running (start it hidden if not).
# 2. If a Dual Lyrics window is already open, bring it forward. Otherwise open one.
# 3. Tag the window so it shares the pinned taskbar icon and relaunches through this script.

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$appUrl = "http://127.0.0.1:$Port/"  # IPv4 directly: "localhost" tries IPv6 first, which Windows takes ~2s to refuse
$logPath = Join-Path $env:TEMP "dual-lyrics-server.log"
$windowTitle = "Dual Lyrics"

. (Join-Path $projectRoot "dual-lyrics-windows.ps1")

function Test-DualLyricsServer {
    try {
        $request = [System.Net.WebRequest]::Create("${appUrl}api/config")
        $request.Timeout = 4000
        $request.Proxy = $null
        $response = $request.GetResponse()
        $ok = ([int]$response.StatusCode -eq 200)
        $response.Close()
        return $ok
    }
    catch {
        return $false
    }
}

function Get-DualLyricsServerBuild {
    # The server reports when its code was last changed (as of its own start-up).
    try {
        $request = [System.Net.WebRequest]::Create("${appUrl}api/config")
        $request.Timeout = 4000
        $request.Proxy = $null
        $response = $request.GetResponse()
        $reader = New-Object System.IO.StreamReader($response.GetResponseStream())
        $json = $reader.ReadToEnd()
        $reader.Close()
        $response.Close()
        $build = [string](($json | ConvertFrom-Json).serverBuild)
        if ($build) { return [DateTimeOffset]::Parse($build) }
    }
    catch {
    }
    return $null
}

function Test-DualLyricsServerStale {
    # True when the server or lyrics code on disk is newer than what the running server loaded.
    $build = Get-DualLyricsServerBuild
    if ($null -eq $build) { return $false }
    $codeFiles = @(
        (Join-Path $projectRoot "dual-lyrics-server.ps1"),
        (Join-Path $projectRoot "SpotifyLyrics.Core.psm1")
    ) | Where-Object { Test-Path -LiteralPath $_ }
    if ($codeFiles.Count -eq 0) { return $false }
    $newest = (Get-Item -LiteralPath $codeFiles | Sort-Object LastWriteTime -Descending | Select-Object -First 1).LastWriteTime
    return ([DateTimeOffset]$newest) -gt $build.AddSeconds(1)
}

function Stop-DualLyricsServer {
    try {
        Get-CimInstance Win32_Process -Filter "Name='powershell.exe' OR Name='pwsh.exe'" -ErrorAction Stop |
            Where-Object { $_.CommandLine -and $_.CommandLine -like "*dual-lyrics-server.ps1*" } |
            ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    }
    catch {
    }

    $deadline = (Get-Date).AddSeconds(8)
    while ((Get-Date) -lt $deadline -and (Test-DualLyricsServer)) {
        Start-Sleep -Milliseconds 250
    }
}

function Show-LaunchError {
    param([string]$Message)

    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show($Message, "Dual Lyrics", "OK", "Error") | Out-Null
}

function Start-DualLyricsServer {
    $serverScript = Join-Path $projectRoot "dual-lyrics-server.ps1"
    if (-not (Test-Path -LiteralPath $serverScript -PathType Leaf)) {
        Show-LaunchError "Could not find dual-lyrics-server.ps1 next to the launcher."
        exit 1
    }

    $arguments = @(
        "-NoProfile",
        "-ExecutionPolicy", "Bypass",
        "-WindowStyle", "Hidden",
        "-File", ('"{0}"' -f $serverScript),
        "-Port", $Port,
        "-TargetLanguage", $TargetLanguage,
        "-IdleExitMinutes", $IdleExitMinutes,
        "-LogPath", ('"{0}"' -f $logPath)
    )
    Start-Process -FilePath "powershell.exe" -ArgumentList $arguments -WindowStyle Hidden | Out-Null

    $deadline = (Get-Date).AddSeconds(25)
    while ((Get-Date) -lt $deadline) {
        Start-Sleep -Milliseconds 300
        if (Test-DualLyricsServer) { return }
    }

    $tail = ""
    if (Test-Path -LiteralPath $logPath) {
        $tail = (Get-Content -LiteralPath $logPath -Tail 8 -ErrorAction SilentlyContinue) -join "`n"
    }
    Show-LaunchError ("The Dual Lyrics server did not start on port {0}.`n`nLog: {1}`n`n{2}" -f $Port, $logPath, $tail)
    exit 1
}

function Get-BrowserProcessIds {
    param([string]$BrowserPath)
    $name = [IO.Path]::GetFileNameWithoutExtension($BrowserPath)
    return [int[]]@(Get-Process -Name $name -ErrorAction SilentlyContinue | ForEach-Object { $_.Id })
}

function Find-AppWindows {
    param([string]$BrowserPath)
    if (-not $script:windowHelpers) { return @() }
    $ids = Get-BrowserProcessIds -BrowserPath $BrowserPath
    if ($ids.Count -eq 0) { return @() }
    return @([DualLyrics.Win]::FindWindows($windowTitle, $ids))
}

function Set-AppWindowIdentity {
    param([IntPtr]$Handle)
    try {
        [DualLyrics.Win]::TagWindow(
            $Handle,
            $script:DualLyricsAppId,
            (Get-DualLyricsRelaunchCommand -ProjectRoot $projectRoot),
            "Dual Lyrics",
            (Join-Path $projectRoot "app\icon.ico")
        ) | Out-Null
    }
    catch {
    }
}

$script:windowHelpers = $false
try {
    Import-DualLyricsWin
    $script:windowHelpers = $true
}
catch {
    # Without the helper the app still opens; it just may not group with the pinned icon.
}

if (Test-DualLyricsServer) {
    # Code was updated since this server started: restart it so the changes take effect.
    if (Test-DualLyricsServerStale) {
        Stop-DualLyricsServer
        Start-DualLyricsServer
    }
}
else {
    Start-DualLyricsServer
}

$browserInfo = Get-DualLyricsBrowser -Override $Browser

if ($BrowserTab -or -not $browserInfo.Path) {
    if ($browserInfo.Path) {
        Start-Process -FilePath $browserInfo.Path -ArgumentList @($appUrl)
    }
    else {
        Start-Process $appUrl
    }
    exit 0
}

if (-not $browserInfo.AppMode) {
    # e.g. Firefox: no app-window mode, so open a fresh normal window.
    Start-Process -FilePath $browserInfo.Path -ArgumentList @("-new-window", $appUrl)
    exit 0
}

# Already open? Bring it forward instead of opening a second window.
$existing = @(Find-AppWindows -BrowserPath $browserInfo.Path)
if ($existing.Count -gt 0) {
    foreach ($handle in $existing) { Set-AppWindowIdentity -Handle $handle }
    [DualLyrics.Win]::Focus($existing[0])
    exit 0
}

# --app gives a clean standalone window (no tabs or address bar).
Start-Process -FilePath $browserInfo.Path -ArgumentList @("--app=$appUrl", "--window-size=1380,880")

# Wait for the window to appear (its title comes from the page), then tag it.
$deadline = (Get-Date).AddSeconds(20)
while ((Get-Date) -lt $deadline) {
    Start-Sleep -Milliseconds 250
    $windows = @(Find-AppWindows -BrowserPath $browserInfo.Path)
    if ($windows.Count -gt 0) {
        foreach ($handle in $windows) { Set-AppWindowIdentity -Handle $handle }
        break
    }
}
