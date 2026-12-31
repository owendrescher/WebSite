[CmdletBinding()]
param(
    [int]$Port = 8765,
    # Open in a normal browser tab instead of a standalone app window.
    [switch]$BrowserTab,
    # Full path to a specific browser exe, if you want to force one.
    [string]$Browser = ""
)

# Started by "Lexis.vbs" (and the Desktop / pinned taskbar icon) so no console window appears.
# 1. Make sure the Lexis server is running (start it hidden if not).
# 2. If a Lexis window is already open, bring it forward. Otherwise open one as its own app window.
# 3. Tag the window so it gets the Lexis icon on the taskbar and relaunches through Lexis.vbs.

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$appUrl = "http://localhost:$Port/"   # same address as before, so the microphone permission carries over
$windowTitle = "Lexis"
$iconPath = Join-Path $projectRoot "Lexis.ico"

. (Join-Path $projectRoot "lexis-windows.ps1")

function Show-LaunchError {
    param([string]$Message)
    try { Add-Content -LiteralPath (Join-Path $projectRoot "lexis-launch.log") -Value ("{0}  {1}" -f (Get-Date), $Message) } catch {}
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show($Message, "Lexis", "OK", "Error") | Out-Null
}

function Test-LexisServer {
    try {
        $request = [System.Net.WebRequest]::Create("${appUrl}api/ping")
        $request.Timeout = 3000
        $request.Proxy = $null
        $response = $request.GetResponse()
        $reader = New-Object System.IO.StreamReader($response.GetResponseStream())
        $body = $reader.ReadToEnd()
        $reader.Close(); $response.Close()
        return ($body -eq "lexis")
    }
    catch { return $false }
}

function Start-LexisServer {
    $serverScript = Join-Path $projectRoot "lexis-server.ps1"
    if (-not (Test-Path -LiteralPath $serverScript -PathType Leaf)) {
        Show-LaunchError "Could not find lexis-server.ps1 next to the launcher."
        exit 1
    }
    $arguments = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File", ('"{0}"' -f $serverScript), "-NoBrowser")
    Start-Process -FilePath "powershell.exe" -ArgumentList $arguments -WindowStyle Hidden | Out-Null
    $deadline = (Get-Date).AddSeconds(25)
    while ((Get-Date) -lt $deadline) {
        Start-Sleep -Milliseconds 300
        if (Test-LexisServer) { return }
    }
    $tail = ""
    $log = Join-Path $projectRoot "lexis-launch.log"
    if (Test-Path -LiteralPath $log) { $tail = (Get-Content -LiteralPath $log -Tail 5 -ErrorAction SilentlyContinue) -join "`n" }
    Show-LaunchError ("The Lexis server did not start on port {0}.`n`n{1}" -f $Port, $tail)
    exit 1
}

function Find-AppWindows {
    param([string]$BrowserPath)
    if (-not $script:windowHelpers) { return @() }
    $name = [IO.Path]::GetFileNameWithoutExtension($BrowserPath)
    $ids = [int[]]@(Get-Process -Name $name -ErrorAction SilentlyContinue | ForEach-Object { $_.Id })
    if ($ids.Count -eq 0) { return @() }
    return @([LexisApp.Win]::FindWindows($windowTitle, $ids))
}

function Set-AppWindowIdentity {
    param([IntPtr]$Handle)
    try { [LexisApp.Win]::TagWindow($Handle, $script:LexisAppId, (Get-LexisRelaunchCommand -ProjectRoot $projectRoot), "Lexis", $iconPath) | Out-Null } catch {}
}

$script:windowHelpers = $false
try { Import-LexisWin; $script:windowHelpers = $true } catch {}

# Give the Desktop / Start Menu / pinned shortcuts the same taskbar identity as the window.
if ($script:windowHelpers) {
    $links = @(
        (Join-Path ([Environment]::GetFolderPath("Desktop")) "Lexis.lnk"),
        (Join-Path ([Environment]::GetFolderPath("Programs")) "Lexis.lnk"),
        (Join-Path $env:APPDATA "Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar\Lexis.lnk")
    )
    foreach ($l in $links) { if (Test-Path -LiteralPath $l) { try { [LexisApp.Win]::TagShortcut($l, $script:LexisAppId) } catch {} } }
}

if (-not (Test-LexisServer)) { Start-LexisServer }

$browserInfo = Get-LexisBrowser -Override $Browser

if ($BrowserTab -or -not $browserInfo.Path) {
    if ($browserInfo.Path) { Start-Process -FilePath $browserInfo.Path -ArgumentList @($appUrl) } else { Start-Process $appUrl }
    exit 0
}
if (-not $browserInfo.AppMode) {
    Start-Process -FilePath $browserInfo.Path -ArgumentList @("-new-window", $appUrl)
    exit 0
}

# Already open? Bring it forward instead of opening a second window.
$existing = @(Find-AppWindows -BrowserPath $browserInfo.Path)
if ($existing.Count -gt 0) {
    foreach ($handle in $existing) { Set-AppWindowIdentity -Handle $handle }
    [LexisApp.Win]::Focus($existing[0])
    exit 0
}

# --app gives a clean standalone window (no tabs or address bar).
Start-Process -FilePath $browserInfo.Path -ArgumentList @("--app=$appUrl", "--start-maximized")

$deadline = (Get-Date).AddSeconds(20)
while ((Get-Date) -lt $deadline) {
    Start-Sleep -Milliseconds 250
    $windows = @(Find-AppWindows -BrowserPath $browserInfo.Path)
    if ($windows.Count -gt 0) {
        foreach ($handle in $windows) { Set-AppWindowIdentity -Handle $handle }
        break
    }
}
