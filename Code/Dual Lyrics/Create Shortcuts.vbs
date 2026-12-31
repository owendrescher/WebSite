' Run once. Creates "Dual Lyrics" shortcuts on the Desktop and in the Start Menu,
' with the app icon. Pin either one to the taskbar; it starts everything even when
' nothing is running. Run again if you move this folder.
Option Explicit

Dim shell, fso, root
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
root = fso.GetParentFolderName(WScript.ScriptFullName)

shell.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & _
    root & "\create-shortcuts.ps1""", 0, False
