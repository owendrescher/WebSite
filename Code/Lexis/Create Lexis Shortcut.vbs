' Double-click to (re)create the Lexis shortcut on your Desktop.
' It runs Lexis.vbs through wscript, so no console window appears, and uses the Lexis ring icon.
Option Explicit
Dim shell, fso, root, desk, s
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
root = fso.GetParentFolderName(WScript.ScriptFullName)
desk = shell.SpecialFolders("Desktop")
Set s = shell.CreateShortcut(desk & "\Lexis.lnk")
s.TargetPath = shell.ExpandEnvironmentStrings("%SystemRoot%") & "\System32\wscript.exe"
s.Arguments = """" & root & "\Lexis.vbs"""
s.WorkingDirectory = root
s.IconLocation = root & "\Lexis.ico,0"
s.Description = "Lexis language trainer"
s.WindowStyle = 1
s.Save
MsgBox "Lexis shortcut created on your Desktop.", 64, "Lexis"
