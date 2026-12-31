# Windows helpers shared by launch-dual-lyrics.ps1 and create-shortcuts.ps1.
# Dot-source this file. It compiles a small C# helper once and caches the DLL.
#
# Why: Windows groups taskbar buttons by "AppUserModelID". Giving the shortcut and the
# app window the same ID makes them one taskbar icon, and the window's "relaunch command"
# points back at Dual Lyrics.vbs, so a pinned icon always starts the server first.

$script:DualLyricsAppId = "OwenTools.DualLyrics"

$dualLyricsWinSource = @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

namespace DualLyrics
{
    [StructLayout(LayoutKind.Sequential, Pack = 4)]
    public struct PropertyKey
    {
        public Guid FormatId;
        public uint PropertyId;
        public PropertyKey(Guid formatId, uint propertyId) { FormatId = formatId; PropertyId = propertyId; }
    }

    [StructLayout(LayoutKind.Explicit, Size = 24)]
    public struct PropVariant
    {
        [FieldOffset(0)] public ushort VarType;
        [FieldOffset(8)] public IntPtr Pointer;
    }

    [ComImport, Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    public interface IPropertyStore
    {
        [PreserveSig] int GetCount(out uint count);
        [PreserveSig] int GetAt(uint index, out PropertyKey key);
        [PreserveSig] int GetValue(ref PropertyKey key, out PropVariant value);
        [PreserveSig] int SetValue(ref PropertyKey key, ref PropVariant value);
        [PreserveSig] int Commit();
    }

    [ComImport, Guid("00021401-0000-0000-C000-000000000046")]
    public class CShellLink { }

    public static class Win
    {
        static readonly Guid AppUserModelFormat = new Guid("9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3");
        public static PropertyKey RelaunchCommand { get { return new PropertyKey(AppUserModelFormat, 2); } }
        public static PropertyKey RelaunchIcon { get { return new PropertyKey(AppUserModelFormat, 3); } }
        public static PropertyKey RelaunchName { get { return new PropertyKey(AppUserModelFormat, 4); } }
        public static PropertyKey AppId { get { return new PropertyKey(AppUserModelFormat, 5); } }

        delegate bool EnumWindowsProc(IntPtr hwnd, IntPtr lParam);
        [DllImport("user32.dll")] static extern bool EnumWindows(EnumWindowsProc callback, IntPtr lParam);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr hwnd, StringBuilder text, int max);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr hwnd, StringBuilder text, int max);
        [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr hwnd);
        [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint processId);
        [DllImport("user32.dll")] static extern bool IsIconic(IntPtr hwnd);
        [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr hwnd, int command);
        [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr hwnd);
        [DllImport("shell32.dll")] static extern int SHGetPropertyStoreForWindow(IntPtr hwnd, ref Guid iid, [MarshalAs(UnmanagedType.Interface)] out IPropertyStore store);

        // Visible browser windows titled exactly this (app windows have no " - Google Chrome" suffix), owned by one of the given process ids.
        public static IntPtr[] FindWindows(string titlePart, int[] processIds)
        {
            HashSet<uint> allowed = new HashSet<uint>();
            foreach (int id in processIds) allowed.Add((uint)id);
            List<IntPtr> found = new List<IntPtr>();
            EnumWindows(delegate(IntPtr hwnd, IntPtr lParam)
            {
                if (!IsWindowVisible(hwnd)) return true;
                uint pid;
                GetWindowThreadProcessId(hwnd, out pid);
                if (!allowed.Contains(pid)) return true;
                StringBuilder cls = new StringBuilder(256);
                GetClassName(hwnd, cls, cls.Capacity);
                if (cls.ToString() != "Chrome_WidgetWin_1") return true;
                StringBuilder title = new StringBuilder(512);
                GetWindowText(hwnd, title, title.Capacity);
                if (string.Equals(title.ToString().Trim(), titlePart, StringComparison.OrdinalIgnoreCase)) found.Add(hwnd);
                return true;
            }, IntPtr.Zero);
            return found.ToArray();
        }

        public static void Focus(IntPtr hwnd)
        {
            if (IsIconic(hwnd)) ShowWindow(hwnd, 9);
            SetForegroundWindow(hwnd);
        }

        static void SetString(IPropertyStore store, PropertyKey key, string value)
        {
            PropVariant variant = new PropVariant();
            variant.VarType = 31; // VT_LPWSTR
            variant.Pointer = Marshal.StringToCoTaskMemUni(value);
            try { store.SetValue(ref key, ref variant); }
            finally { Marshal.FreeCoTaskMem(variant.Pointer); }
        }

        public static bool TagWindow(IntPtr hwnd, string appId, string relaunchCommand, string displayName, string iconPath)
        {
            Guid iid = typeof(IPropertyStore).GUID;
            IPropertyStore store;
            if (SHGetPropertyStoreForWindow(hwnd, ref iid, out store) != 0 || store == null) return false;
            try
            {
                // Relaunch details must be set before the id for the taskbar to pick them up.
                SetString(store, RelaunchCommand, relaunchCommand);
                SetString(store, RelaunchName, displayName);
                SetString(store, RelaunchIcon, iconPath);
                SetString(store, AppId, appId);
                store.Commit();
                return true;
            }
            finally { Marshal.ReleaseComObject(store); }
        }

        public static void TagShortcut(string lnkPath, string appId)
        {
            object link = new CShellLink();
            try
            {
                System.Runtime.InteropServices.ComTypes.IPersistFile file = (System.Runtime.InteropServices.ComTypes.IPersistFile)link;
                file.Load(lnkPath, 2);
                IPropertyStore store = (IPropertyStore)link;
                SetString(store, AppId, appId);
                store.Commit();
                file.Save(lnkPath, true);
            }
            finally { Marshal.ReleaseComObject(link); }
        }
    }
}
"@

function Import-DualLyricsWin {
    if ("DualLyrics.Win" -as [type]) { return }

    $hashBytes = [System.Security.Cryptography.SHA1]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($dualLyricsWinSource))
    $hash = ([BitConverter]::ToString($hashBytes) -replace "-", "").Substring(0, 12)
    $cacheDir = Join-Path $env:LOCALAPPDATA "DualLyrics"
    $dllPath = Join-Path $cacheDir "DualLyricsWin-$hash.dll"

    if (Test-Path -LiteralPath $dllPath) {
        try {
            Add-Type -LiteralPath $dllPath
            return
        }
        catch {
        }
    }

    try {
        New-Item -ItemType Directory -Path $cacheDir -Force | Out-Null
        Add-Type -TypeDefinition $dualLyricsWinSource -OutputAssembly $dllPath
        Add-Type -LiteralPath $dllPath
    }
    catch {
        # Could not write the cache; compile in memory instead.
        Add-Type -TypeDefinition $dualLyricsWinSource
    }
}

function Get-DualLyricsRelaunchCommand {
    param([string]$ProjectRoot)
    $wscript = Join-Path $env:SystemRoot "System32\wscript.exe"
    return ('"{0}" "{1}"' -f $wscript, (Join-Path $ProjectRoot "Dual Lyrics.vbs"))
}

# Chromium browsers with a clean "--app" window. Edge is deliberately left out.
$script:AppBrowserNames = @("chrome.exe", "brave.exe", "vivaldi.exe", "chromium.exe")

function Get-DefaultBrowserPath {
    try {
        $progId = (Get-ItemProperty -LiteralPath "HKCU:\Software\Microsoft\Windows\Shell\Associations\UrlAssociations\https\UserChoice" -ErrorAction Stop).ProgId
        if (-not $progId) { return "" }
        $command = (Get-ItemProperty -LiteralPath "Registry::HKEY_CLASSES_ROOT\$progId\shell\open\command" -ErrorAction Stop).'(default)'
        if ($command -match '^\s*"([^"]+)"') { return $matches[1] }
        if ($command -match '^\s*(\S+\.exe)') { return $matches[1] }
    }
    catch {
    }
    return ""
}

function Get-InstalledBrowserPath {
    param([string]$ExeName)

    foreach ($hive in @("HKCU:", "HKLM:")) {
        try {
            $value = (Get-ItemProperty -LiteralPath "$hive\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\$ExeName" -ErrorAction Stop).'(default)'
            if ($value) {
                $value = [string]$value.Trim('"')
                if (Test-Path -LiteralPath $value -PathType Leaf) { return $value }
            }
        }
        catch {
        }
    }

    $relative = switch ($ExeName) {
        "chrome.exe" { "Google\Chrome\Application\chrome.exe" }
        "brave.exe" { "BraveSoftware\Brave-Browser\Application\brave.exe" }
        "vivaldi.exe" { "Vivaldi\Application\vivaldi.exe" }
        default { "" }
    }
    if ($relative) {
        $programFilesX86 = [Environment]::GetEnvironmentVariable("ProgramFiles(x86)")
        foreach ($base in @($env:ProgramFiles, $programFilesX86, $env:LOCALAPPDATA)) {
            if ([string]::IsNullOrWhiteSpace($base)) { continue }
            $candidate = Join-Path $base $relative
            if (Test-Path -LiteralPath $candidate -PathType Leaf) { return $candidate }
        }
    }
    return ""
}

# Returns @{ Path = ...; AppMode = $true/$false }. Never picks Edge if anything else exists.
function Get-DualLyricsBrowser {
    param([string]$Override = "")

    if (-not [string]::IsNullOrWhiteSpace($Override) -and (Test-Path -LiteralPath $Override -PathType Leaf)) {
        $name = [IO.Path]::GetFileName($Override).ToLowerInvariant()
        return @{ Path = $Override; AppMode = ($script:AppBrowserNames -contains $name -or $name -eq "msedge.exe") }
    }

    $default = Get-DefaultBrowserPath
    $defaultName = if ($default) { [IO.Path]::GetFileName($default).ToLowerInvariant() } else { "" }

    # 1. Your default browser, if it supports app windows (Chrome, Brave, Vivaldi).
    if ($defaultName -and ($script:AppBrowserNames -contains $defaultName) -and (Test-Path -LiteralPath $default -PathType Leaf)) {
        return @{ Path = $default; AppMode = $true }
    }

    # 2. Any installed Chrome-family browser.
    foreach ($exe in $script:AppBrowserNames) {
        $found = Get-InstalledBrowserPath -ExeName $exe
        if ($found) { return @{ Path = $found; AppMode = $true } }
    }

    # 3. Your default browser as a normal window (e.g. Firefox), as long as it is not Edge.
    if ($defaultName -and $defaultName -ne "msedge.exe" -and (Test-Path -LiteralPath $default -PathType Leaf)) {
        return @{ Path = $default; AppMode = $false }
    }

    return @{ Path = ""; AppMode = $false }
}
