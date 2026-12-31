# Run by "Create Shortcuts.vbs". Creates Desktop and Start Menu shortcuts that start
# Dual Lyrics (server included) and share one taskbar icon with the app window.

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
. (Join-Path $projectRoot "dual-lyrics-windows.ps1")
Add-Type -AssemblyName System.Windows.Forms

$tagged = $true
try {
    Import-DualLyricsWin
}
catch {
    $tagged = $false
}

$shell = New-Object -ComObject WScript.Shell
$wscript = Join-Path $env:SystemRoot "System32\wscript.exe"
$launcher = Join-Path $projectRoot "Dual Lyrics.vbs"
$icon = Join-Path $projectRoot "app\icon.ico"

$targets = @(
    (Join-Path ([Environment]::GetFolderPath("Desktop")) "Dual Lyrics.lnk"),
    (Join-Path ([Environment]::GetFolderPath("Programs")) "Dual Lyrics.lnk")
)

# If an older Dual Lyrics shortcut is already pinned, update it in place too.
$pinned = Join-Path $env:APPDATA "Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar\Dual Lyrics.lnk"
if (Test-Path -LiteralPath $pinned) { $targets += $pinned }

$created = @()
foreach ($path in $targets) {
    try {
        $shortcut = $shell.CreateShortcut($path)
        $shortcut.TargetPath = $wscript
        $shortcut.Arguments = ('"{0}"' -f $launcher)
        $shortcut.WorkingDirectory = $projectRoot
        $shortcut.IconLocation = "$icon,0"
        $shortcut.Description = "Live Spotify lyrics with translations"
        $shortcut.Save()
        if ($tagged) {
            try { [DualLyrics.Win]::TagShortcut($path, $script:DualLyricsAppId) } catch { $tagged = $false }
        }
        $created += "  " + (Split-Path -Parent $path)
    }
    catch {
    }
}

$message = "Dual Lyrics shortcuts created in:`n" + ($created -join "`n") + "`n`n" +
    "To pin it: open Start, find Dual Lyrics, right-click it and choose ""Pin to taskbar"". " +
    "You can also right-click the app window's taskbar button while it is open and pin that.`n`n" +
    "If you pinned an Edge window earlier, unpin that one."
if (-not $tagged) {
    $message += "`n`n(Note: could not set the taskbar grouping id, so the window may show as a separate taskbar button.)"
}
[System.Windows.Forms.MessageBox]::Show($message, "Dual Lyrics", "OK", "Information") | Out-Null
