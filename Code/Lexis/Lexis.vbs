' Double-click (or use the Desktop icon) to open Lexis as its own app window.
' It starts the local server in the background (no console window) and opens/focuses the Lexis window.
Option Explicit
Dim shell, fso, root
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
root = fso.GetParentFolderName(WScript.ScriptFullName)
' 0 = hidden window, False = do not wait
shell.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & root & "\launch-lexis.ps1""", 0, False
