' Double-click this file to open Dual Lyrics.
' It starts the local server in the background (no console window) and opens the app window.
' Run "Create Shortcuts.vbs" once to get a Desktop / Start Menu icon you can pin to the taskbar.
Option Explicit

Dim shell, fso, root, command
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
root = fso.GetParentFolderName(WScript.ScriptFullName)

command = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & _
    root & "\launch-dual-lyrics.ps1"""

' 0 = hidden window, False = do not wait
shell.Run command, 0, False
