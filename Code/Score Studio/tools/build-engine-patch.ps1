$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$jdkRoot = (Get-ChildItem (Join-Path $projectRoot '.runtime/jdk') -Directory | Select-Object -First 1).FullName
$appRoot = Join-Path $projectRoot '.runtime/audiveris/Audiveris/app'
$patchTools = Join-Path $projectRoot '.runtime/patch-tools'
& (Join-Path $jdkRoot 'bin/javac.exe') -cp (Join-Path $appRoot 'javassist-3.28.0-GA.jar') -d $patchTools (Join-Path $PSScriptRoot 'PatchStemBuilder.java')
if ($LASTEXITCODE -ne 0) { throw 'Patch compilation failed.' }
& (Join-Path $jdkRoot 'bin/java.exe') -cp ($patchTools + ';' + (Join-Path $appRoot 'javassist-3.28.0-GA.jar')) PatchStemBuilder (Join-Path $appRoot 'audiveris.jar') (Join-Path $projectRoot '.runtime/engine-patch')
if ($LASTEXITCODE -ne 0) { throw 'Patch generation failed.' }
& (Join-Path $jdkRoot 'bin/javac.exe') -cp (Join-Path $appRoot 'javassist-3.28.0-GA.jar') -d $patchTools (Join-Path $PSScriptRoot 'PatchWholeNotes.java')
if ($LASTEXITCODE -ne 0) { throw 'Whole-note patch compilation failed.' }
& (Join-Path $jdkRoot 'bin/java.exe') -cp ($patchTools + ';' + (Join-Path $appRoot 'javassist-3.28.0-GA.jar')) PatchWholeNotes (Join-Path $appRoot 'audiveris.jar') (Join-Path $projectRoot '.runtime/engine-patch')
if ($LASTEXITCODE -ne 0) { throw 'Whole-note patch generation failed.' }
& (Join-Path $jdkRoot 'bin/javac.exe') -cp (Join-Path $appRoot 'javassist-3.28.0-GA.jar') -d $patchTools (Join-Path $PSScriptRoot 'PatchTupletTiming.java')
if ($LASTEXITCODE -ne 0) { throw 'Tuplet timing patch compilation failed.' }
& (Join-Path $jdkRoot 'bin/java.exe') -cp ($patchTools + ';' + (Join-Path $appRoot 'javassist-3.28.0-GA.jar')) PatchTupletTiming (Join-Path $appRoot 'audiveris.jar') (Join-Path $projectRoot '.runtime/engine-patch')
if ($LASTEXITCODE -ne 0) { throw 'Tuplet timing patch generation failed.' }
& (Join-Path $jdkRoot 'bin/javac.exe') -cp (Join-Path $appRoot 'javassist-3.28.0-GA.jar') -d $patchTools (Join-Path $PSScriptRoot 'PatchParallelStubs.java')
if ($LASTEXITCODE -ne 0) { throw 'Parallel-page patch compilation failed.' }
& (Join-Path $jdkRoot 'bin/java.exe') -cp ($patchTools + ';' + (Join-Path $appRoot 'javassist-3.28.0-GA.jar')) PatchParallelStubs (Join-Path $appRoot 'audiveris.jar') (Join-Path $projectRoot '.runtime/engine-patch')
if ($LASTEXITCODE -ne 0) { throw 'Parallel-page patch generation failed.' }
