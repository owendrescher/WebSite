$ErrorActionPreference = 'Stop'
$studioRoot = $PSScriptRoot
$studioPort = 8765
$studioUrl = "http://127.0.0.1:$studioPort"
function Test-Studio {
    try { return (Invoke-RestMethod "$studioUrl/api/health" -TimeoutSec 2).app -eq 'score-studio' } catch { return $false }
}
function Get-PortOwner {
    # Something other than the studio may already be listening on the port.
    try {
        $listener = Get-NetTCPConnection -LocalPort $studioPort -State Listen -ErrorAction Stop | Select-Object -First 1
    } catch { return $null }
    if (-not $listener) { return $null }
    $process = Get-CimInstance Win32_Process -Filter "ProcessId=$($listener.OwningProcess)" -ErrorAction SilentlyContinue
    $commandLine = if ($process -and $process.CommandLine) { $process.CommandLine } else { '(command line unavailable)' }
    return [pscustomobject]@{ Id = $listener.OwningProcess; Name = $(if ($process) { $process.Name } else { 'unknown' }); CommandLine = $commandLine }
}
if (-not (Test-Studio)) {
    $owner = Get-PortOwner
    if ($owner) {
        throw ("Port $studioPort is already used by another program, so Score Studio cannot start.`n" +
               "  Process $($owner.Id) ($($owner.Name)): $($owner.CommandLine)`n" +
               "Close that program (or run: Stop-Process -Id $($owner.Id)) and start the studio again.")
    }
    $pythonCommand = (Get-Command python.exe -ErrorAction Stop).Source
    $logFolder = Join-Path $studioRoot '.runtime'
    New-Item -ItemType Directory -Force $logFolder | Out-Null
    $errorLog = Join-Path $logFolder 'server-errors.log'
    $server = Start-Process -FilePath $pythonCommand -ArgumentList @('-u', ('"' + (Join-Path $studioRoot 'server.py') + '"')) -WorkingDirectory $studioRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $logFolder 'server.log') -RedirectStandardError $errorLog -PassThru
    $studioReady = $false
    for ($attempt = 0; $attempt -lt 40; $attempt++) {
        if (Test-Studio) { $studioReady = $true; break }
        if ($server.HasExited) { break }
        Start-Sleep -Milliseconds 300
    }
    if (-not $studioReady) {
        $detail = ''
        if (Test-Path $errorLog) { $detail = (Get-Content $errorLog -Tail 8) -join "`n" }
        throw "Studio did not start. Last lines of .runtime/server-errors.log:`n$detail"
    }
}
Start-Process $studioUrl
