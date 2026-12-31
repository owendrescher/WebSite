[CmdletBinding()]
param(
    [int]$Port = 8974,
    [string]$TargetLanguage = "en",
    [ValidateSet("googleweb", "none", "libretranslate")]
    [string]$TranslationProvider = "googleweb",
    [switch]$OpenBrowser,
    # 0 = run until stopped. The double-click launcher passes a value so the hidden
    # server shuts itself down once no window has talked to it for this long.
    [int]$IdleExitMinutes = 0,
    [string]$LogPath = "",
    # The page translates lyrics itself (much faster, in parallel). Pass this to also translate here.
    [switch]$ServerTranslation
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if (-not [string]::IsNullOrWhiteSpace($LogPath)) {
    try {
        Start-Transcript -LiteralPath $LogPath -Force | Out-Null
    }
    catch {
        # Logging is best effort only.
    }
}

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$script:lastRequestAt = Get-Date
$script:goodbyeExitAt = $null
$script:goodbyeGraceSeconds = 20
Import-Module (Join-Path $projectRoot "SpotifyLyrics.Core.psm1") -Force -DisableNameChecking
try {
    [Console]::TreatControlCAsInput = $false
}
catch {
    # Some non-console hosts do not expose a valid console handle.
}
$buildFiles = @(
    (Join-Path $projectRoot "dual-lyrics-server.ps1")
    (Join-Path $projectRoot "dual-lyrics.ps1")
    (Join-Path $projectRoot "SpotifyLyrics.Core.psm1")
    (Join-Path $projectRoot "app\\index.html")
    (Join-Path $projectRoot "app\\styles.css")
    (Join-Path $projectRoot "app\\app.js")
) | Where-Object { Test-Path -LiteralPath $_ }
$script:serverBuild = (
    Get-Item -LiteralPath $buildFiles |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1 -ExpandProperty LastWriteTime
).ToString("o")

$appRoot = Join-Path $projectRoot "app"
$translationCache = @{}
$script:cachedTrackKey = ""
$script:cachedLyrics = $null
$script:lyricsStateByTrackKey = @{}
# Misses are retried (a network blip shouldn't mean "no lyrics" for the rest of the session).
$script:lyricsMissAtByTrackKey = @{}
$script:lyricsRetryCountByTrackKey = @{}
$script:lyricsMissRetryLimit = 2
$script:lyricsMissRetrySeconds = 60
$script:lastLyricsLookupAttempts = @()
$script:lastLyricsLookupError = ""
$script:lyricsLookupJob = $null
$script:lyricsLookupRequestKey = ""
$script:cachedArtworkTrackKey = ""
$script:cachedArtworkUrl = ""
$script:artworkCacheBySearchKey = @{}
$script:currentTargetLanguage = $TargetLanguage
$script:currentTranslationProvider = $TranslationProvider
# Was 1000 (showed every line 1s early). Use the Aa > Lyric timing control to fine-tune instead.
$script:syncedLyricsLeadMs = 0
$script:pendingLookupArgs = $null
$script:languageChoices = @(
    @{ code = "en"; label = "English" },
    @{ code = "es"; label = "Spanish" },
    @{ code = "fr"; label = "French" },
    @{ code = "de"; label = "German" },
    @{ code = "it"; label = "Italian" },
    @{ code = "pt"; label = "Portuguese" },
    @{ code = "ja"; label = "Japanese" },
    @{ code = "ko"; label = "Korean" },
    @{ code = "zh-CN"; label = "Chinese (Simplified)" }
)

function Get-ContentType {
    param([string]$Path)

    switch ([IO.Path]::GetExtension($Path).ToLowerInvariant()) {
        ".html" { "text/html; charset=utf-8" }
        ".css" { "text/css; charset=utf-8" }
        ".js" { "application/javascript; charset=utf-8" }
        ".json" { "application/json; charset=utf-8" }
        ".png" { "image/png" }
        ".ico" { "image/x-icon" }
        ".svg" { "image/svg+xml" }
        default { "application/octet-stream" }
    }
}

function Write-HttpResponse {
    param(
        [Parameter(Mandatory = $true)]
        [System.Net.Sockets.NetworkStream]$Stream,

        [Parameter(Mandatory = $true)]
        [AllowEmptyCollection()]
        [byte[]]$BodyBytes,

        [string]$ContentType = "application/octet-stream",
        [int]$StatusCode = 200,
        [string]$StatusText = "OK"
    )

    $headerText = @(
        "HTTP/1.1 $StatusCode $StatusText"
        "Content-Type: $ContentType"
        "Content-Length: $($BodyBytes.Length)"
        "Access-Control-Allow-Origin: *"
        "Access-Control-Allow-Methods: GET, OPTIONS"
        "Access-Control-Allow-Headers: Content-Type"
        "Access-Control-Allow-Private-Network: true"
        "Access-Control-Max-Age: 600"
        "Cache-Control: no-store, no-cache, must-revalidate, max-age=0"
        "Pragma: no-cache"
        "Expires: 0"
        "Connection: close"
        ""
        ""
    ) -join "`r`n"

    $headerBytes = [Text.Encoding]::ASCII.GetBytes($headerText)

    try {
        $Stream.Write($headerBytes, 0, $headerBytes.Length)
        $Stream.Write($BodyBytes, 0, $BodyBytes.Length)
        $Stream.Flush()
    }
    catch [System.IO.IOException] {
        # The client closed the connection before reading the full response.
    }
    catch [System.ObjectDisposedException] {
        # The stream was already closed by the client.
    }
}

function Write-JsonResponse {
    param(
        [Parameter(Mandatory = $true)]
        [System.Net.Sockets.NetworkStream]$Stream,

        [Parameter(Mandatory = $true)]
        [object]$Data,

        [int]$StatusCode = 200,
        [string]$StatusText = "OK"
    )

    $json = $Data | ConvertTo-Json -Depth 8
    $bytes = [Text.Encoding]::UTF8.GetBytes($json)
    Write-HttpResponse -Stream $Stream -BodyBytes $bytes -ContentType "application/json; charset=utf-8" -StatusCode $StatusCode -StatusText $StatusText
}

function Write-FileResponse {
    param(
        [Parameter(Mandatory = $true)]
        [System.Net.Sockets.NetworkStream]$Stream,

        [Parameter(Mandatory = $true)]
        [string]$Path
    )

    $bytes = [IO.File]::ReadAllBytes($Path)
    Write-HttpResponse -Stream $Stream -BodyBytes $bytes -ContentType (Get-ContentType -Path $Path)
}

function Get-ArtworkCacheKey {
    param(
        [string]$Artist,
        [string]$Album,
        [string]$Title
    )

    return "{0}|{1}|{2}" -f `
        ([string]$Artist).Trim().ToLowerInvariant(), `
        ([string]$Album).Trim().ToLowerInvariant(), `
        ([string]$Title).Trim().ToLowerInvariant()
}

function Get-LineLanguageCodes {
    param(
        [object]$LyricsData
    )

    if ($null -eq $LyricsData) {
        return @()
    }

    return @(
        @($LyricsData.Synced) | ForEach-Object { [string]$_.SourceLanguage }
        @($LyricsData.Plain) | ForEach-Object { [string]$_.SourceLanguage }
    ) | Where-Object { -not [string]::IsNullOrWhiteSpace($_) } | ForEach-Object {
        if ($_ -match '^[a-z]{2}') { $matches[0] } else { $_ }
    } | Select-Object -Unique
}

function Test-SongNeedsTranslation {
    param(
        [object]$LyricsData,
        [string]$TargetLanguage
    )

    $lineLanguageCodes = @(Get-LineLanguageCodes -LyricsData $LyricsData)
    foreach ($languageCode in $lineLanguageCodes) {
        if (-not [string]::IsNullOrWhiteSpace($languageCode) -and ($TargetLanguage -notlike "$languageCode*") -and ($languageCode -notlike "$($TargetLanguage)*")) {
            return $true
        }
    }

    return $false
}

function Convert-VttTimestampToMilliseconds {
    param(
        [string]$Value
    )

    if ([string]::IsNullOrWhiteSpace($Value)) {
        return 0
    }

    $normalized = ([string]$Value).Trim().Replace(",", ".")
    $match = [regex]::Match($normalized, '^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?$')
    if (-not $match.Success) {
        return 0
    }

    $hours = if ($match.Groups[1].Success) { [int]$match.Groups[1].Value } else { 0 }
    $minutes = [int]$match.Groups[2].Value
    $seconds = [int]$match.Groups[3].Value
    $fraction = $match.Groups[4].Value
    $milliseconds = 0
    if (-not [string]::IsNullOrWhiteSpace($fraction)) {
        $milliseconds = [int]($fraction.PadRight(3, "0").Substring(0, 3))
    }

    return ($hours * 3600000) + ($minutes * 60000) + ($seconds * 1000) + $milliseconds
}

function Convert-HtmlCaptionTextToPlainText {
    param(
        [string]$Text
    )

    if ([string]::IsNullOrWhiteSpace($Text)) {
        return ""
    }

    $value = [System.Net.WebUtility]::HtmlDecode([string]$Text)
    $value = [regex]::Replace($value, '<[^>]+>', '')
    $value = [regex]::Replace($value, '\s+', ' ').Trim()
    return $value
}

function Convert-VttFileToCaptionSegments {
    param(
        [string]$Path
    )

    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
        return @()
    }

    $segments = New-Object System.Collections.Generic.List[object]
    $lines = Get-Content -LiteralPath $Path -Encoding UTF8
    for ($index = 0; $index -lt $lines.Count; $index++) {
        $line = [string]$lines[$index]
        if ($line -notmatch '-->') {
            continue
        }

        $timingParts = $line -split '\s+-->\s+', 2
        if ($timingParts.Count -lt 2) {
            continue
        }

        $startText = $timingParts[0].Trim()
        $endText = (($timingParts[1] -split '\s+')[0]).Trim()
        $textLines = New-Object System.Collections.Generic.List[string]
        $index += 1
        while ($index -lt $lines.Count -and -not [string]::IsNullOrWhiteSpace([string]$lines[$index])) {
            $captionLine = [string]$lines[$index]
            if ($captionLine -notmatch '^(NOTE|STYLE|REGION)\b') {
                $clean = Convert-HtmlCaptionTextToPlainText -Text $captionLine
                if (-not [string]::IsNullOrWhiteSpace($clean)) {
                    [void]$textLines.Add($clean)
                }
            }
            $index += 1
        }

        $text = Convert-HtmlCaptionTextToPlainText -Text ($textLines -join " ")
        if ([string]::IsNullOrWhiteSpace($text)) {
            continue
        }

        $startMs = Convert-VttTimestampToMilliseconds -Value $startText
        $endMs = Convert-VttTimestampToMilliseconds -Value $endText
        if ($endMs -lt $startMs) {
            $endMs = $startMs
        }

        $segments.Add([pscustomobject]@{
            start = [Math]::Round($startMs / 1000, 3)
            end = [Math]::Round($endMs / 1000, 3)
            duration = [Math]::Round(($endMs - $startMs) / 1000, 3)
            startMs = $startMs
            endMs = $endMs
            text = $text
        })
    }

    return @($segments.ToArray())
}

function Get-YouTubeVideoId {
    param(
        [string]$UrlOrId
    )

    if ([string]::IsNullOrWhiteSpace($UrlOrId)) {
        return ""
    }

    $value = ([string]$UrlOrId).Trim()
    if ($value -match '^[A-Za-z0-9_-]{11}$') {
        return $value
    }

    try {
        $uri = [uri]$value
        if ($uri.Host -match 'youtu\.be$') {
            return $uri.AbsolutePath.Trim("/").Split("/")[0]
        }

        $query = [System.Web.HttpUtility]::ParseQueryString($uri.Query)
        $videoId = [string]$query["v"]
        if ($videoId -match '^[A-Za-z0-9_-]{11}$') {
            return $videoId
        }
    }
    catch {
    }

    return ""
}

function Convert-CaptionsToLrc {
    param(
        [object[]]$Segments
    )

    return @(
        foreach ($segment in @($Segments)) {
            $timestampMs = [int]$segment.startMs
            $minutes = [Math]::Floor($timestampMs / 60000)
            $seconds = [Math]::Floor(($timestampMs % 60000) / 1000)
            $centiseconds = [Math]::Floor(($timestampMs % 1000) / 10)
            "[{0:00}:{1:00}.{2:00}] {3}" -f $minutes, $seconds, $centiseconds, ([string]$segment.text)
        }
    ) -join "`n"
}

function Get-YouTubeCaptionPayload {
    param(
        [string]$Url,
        [string]$Language = "en.*"
    )

    if ([string]::IsNullOrWhiteSpace($Url)) {
        throw "YouTube URL is required."
    }

    $ytDlp = Get-Command "yt-dlp" -ErrorAction SilentlyContinue
    $python = $null
    if ($null -eq $ytDlp) {
        $python = Get-Command "python" -ErrorAction SilentlyContinue
    }
    if ($null -eq $ytDlp -and $null -eq $python) {
        throw "yt-dlp is not installed or available. Install it with: python -m pip install yt-dlp"
    }
    $ytDlpPath = if ($null -ne $ytDlp) { [string]$ytDlp.Source } else { "" }
    $pythonPath = if ($null -ne $python) { [string]$python.Source } else { "" }

    $videoId = Get-YouTubeVideoId -UrlOrId $Url
    $safeLanguage = if ([string]::IsNullOrWhiteSpace($Language)) { "en.*" } else { [string]$Language }
    $tempDir = Join-Path ([IO.Path]::GetTempPath()) ("dual-lyrics-youtube-{0}" -f ([guid]::NewGuid().ToString("N")))

    New-Item -ItemType Directory -Path $tempDir -Force | Out-Null
    try {
        $outputTemplate = Join-Path $tempDir "%(id)s.%(ext)s"
        $arguments = @(
            "--skip-download",
            "--write-subs",
            "--write-auto-subs",
            "--sub-lang", $safeLanguage,
            "--sub-format", "vtt",
            "--convert-subs", "vtt",
            "-o", $outputTemplate,
            $Url
        )

        $output = if (-not [string]::IsNullOrWhiteSpace($ytDlpPath)) {
            & $ytDlpPath @arguments 2>&1
        }
        else {
            & $pythonPath -m yt_dlp @arguments 2>&1
        }
        $captionFiles = @(Get-ChildItem -LiteralPath $tempDir -Filter "*.vtt" -File | Sort-Object Length -Descending)
        if ($captionFiles.Count -eq 0) {
            throw ("No usable VTT captions were found. yt-dlp output: {0}" -f (($output | Select-Object -Last 6) -join " "))
        }

        $selectedFile = $captionFiles[0]
        $segments = @(Convert-VttFileToCaptionSegments -Path $selectedFile.FullName)
        if ($segments.Count -eq 0) {
            throw "The downloaded caption file did not contain timed caption segments."
        }

        $plainText = [regex]::Replace((($segments | ForEach-Object { [string]$_.text }) -join " "), '\s+', ' ').Trim()
        $wordCount = if ([string]::IsNullOrWhiteSpace($plainText)) {
            0
        }
        else {
            ([regex]::Matches($plainText, '\S+')).Count
        }

        return [pscustomobject]@{
            video_id = $videoId
            source = "youtube"
            language = $safeLanguage
            caption_type = if ($selectedFile.Name -match '\.auto\.|automatic') { "auto" } else { "manual_or_available" }
            file_name = $selectedFile.Name
            segments = $segments
            plain_text = $plainText
            lrc_text = Convert-CaptionsToLrc -Segments $segments
            word_count = $wordCount
        }
    }
    finally {
        Remove-Item -LiteralPath $tempDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}

function Convert-DisplayLyricsToApiPayload {
    param(
        [object]$LyricsData,
        [string]$FallbackMode = "missing",
        [object[]]$LookupAttempts = @(),
        [string]$LookupError = ""
    )

    $mode = $FallbackMode
    if ($null -ne $LyricsData) {
        if (@($LyricsData.Synced).Count -gt 0) {
            $mode = "synced"
        }
        elseif (@($LyricsData.Plain).Count -gt 0) {
            $mode = "plain"
        }
    }

    $syncedPayload = if ($null -ne $LyricsData) {
        @(
            foreach ($entry in @($LyricsData.Synced)) {
                [pscustomobject]@{
                    timestampMs = [Math]::Max(0, [int]$entry.TimestampMs - $script:syncedLyricsLeadMs)
                    text = $entry.Text
                    translation = $entry.Translation
                    phonetic = $entry.Phonetic
                    sourceLanguage = $entry.SourceLanguage
                }
            }
        )
    }
    else {
        @()
    }

    $plainPayload = if ($null -ne $LyricsData) {
        @(
            foreach ($line in @($LyricsData.Plain)) {
                [pscustomobject]@{
                    text = $line.Text
                    translation = $line.Translation
                    phonetic = $line.Phonetic
                    sourceLanguage = $line.SourceLanguage
                }
            }
        )
    }
    else {
        @()
    }

    $providerName = ""
    if ($null -ne $LyricsData -and $null -ne $LyricsData.Raw) {
        $providerProp = $LyricsData.Raw.PSObject.Properties["provider"]
        if ($null -ne $providerProp -and -not [string]::IsNullOrWhiteSpace([string]$providerProp.Value)) {
            $providerName = [string]$providerProp.Value
        }
        else {
            $providerName = "lrclib"
        }
    }

    $songNeedsTranslation = if ($null -ne $LyricsData) {
        Test-SongNeedsTranslation -LyricsData $LyricsData -TargetLanguage $script:currentTargetLanguage
    }
    else {
        $false
    }

    return [pscustomobject]@{
        mode = $mode
        synced = $syncedPayload
        plain = $plainPayload
        sourceLanguage = if ($null -ne $LyricsData) { $LyricsData.SourceLanguage } else { "" }
        translationVisible = $songNeedsTranslation
        provider = $providerName
        debug = [pscustomobject]@{
            lookupAttempts = @($LookupAttempts)
            lookupError = $LookupError
            serverBuild = $script:serverBuild
        }
    }
}

function New-LyricsStateEntry {
    param(
        [bool]$Completed = $false,
        [object]$LyricsData = $null,
        [object[]]$LookupAttempts = @(),
        [string]$LookupError = ""
    )

    return [pscustomobject]@{
        completed = $Completed
        lyricsData = $LyricsData
        lookupAttempts = @($LookupAttempts)
        lookupError = $LookupError
    }
}

function Get-LyricsRequestKey {
    param(
        [string]$TrackKey,
        [string]$TargetLanguage,
        [string]$TranslationProvider
    )

    if ([string]::IsNullOrWhiteSpace($TrackKey)) {
        return ""
    }

    return "{0}|{1}|{2}" -f `
        $TrackKey.Trim(), `
        ([string]$TargetLanguage).Trim().ToLowerInvariant(), `
        ([string]$TranslationProvider).Trim().ToLowerInvariant()
}

function Stop-LyricsLookupJob {
    if ($null -eq $script:lyricsLookupJob) {
        return
    }

    try {
        if ($script:lyricsLookupJob.State -eq "Running") {
            Stop-Job -Job $script:lyricsLookupJob -ErrorAction SilentlyContinue | Out-Null
        }
    }
    finally {
        Remove-Job -Job $script:lyricsLookupJob -Force -ErrorAction SilentlyContinue | Out-Null
        $script:lyricsLookupJob = $null
        $script:lyricsLookupRequestKey = ""
    }
}

function Receive-LyricsLookupJobIfReady {
    if ($null -eq $script:lyricsLookupJob) {
        return
    }

    if ($script:lyricsLookupJob.State -in @("Running", "NotStarted")) {
        return
    }

    $job = $script:lyricsLookupJob
    $requestKey = $script:lyricsLookupRequestKey
    $script:lyricsLookupJob = $null
    $script:lyricsLookupRequestKey = ""

    try {
        $jobResult = Receive-Job -Job $job -ErrorAction Stop
    }
    catch {
        if (-not [string]::IsNullOrWhiteSpace($script:cachedTrackKey)) {
            $script:lyricsStateByTrackKey[$script:cachedTrackKey] = New-LyricsStateEntry `
                -Completed $true `
                -LyricsData $null `
                -LookupAttempts @() `
                -LookupError $_.Exception.Message
        }
        return
    }
    finally {
        Remove-Job -Job $job -Force -ErrorAction SilentlyContinue | Out-Null
    }

    if ($null -eq $jobResult -or [string]::IsNullOrWhiteSpace([string]$jobResult.TrackKey)) {
        return
    }

    if ($jobResult.RequestKey -ne $requestKey) {
        return
    }

    $expectedRequestKey = Get-LyricsRequestKey `
        -TrackKey ([string]$jobResult.TrackKey) `
        -TargetLanguage $script:currentTargetLanguage `
        -TranslationProvider $script:currentTranslationProvider

    if ($expectedRequestKey -ne $jobResult.RequestKey) {
        return
    }

    if ($null -eq $jobResult.LyricsData) {
        $script:lyricsMissAtByTrackKey[[string]$jobResult.TrackKey] = Get-Date
    }

    $script:lyricsStateByTrackKey[[string]$jobResult.TrackKey] = New-LyricsStateEntry `
        -Completed $true `
        -LyricsData $jobResult.LyricsData `
        -LookupAttempts @($jobResult.LookupAttempts) `
        -LookupError ([string]$jobResult.LookupError)
}

function Start-LyricsLookupJob {
    param(
        [string]$TrackKey,
        [string]$Title,
        [string]$Artist,
        [string]$Album,
        [int]$DurationMs = 0
    )

    $requestKey = Get-LyricsRequestKey `
        -TrackKey $TrackKey `
        -TargetLanguage $script:currentTargetLanguage `
        -TranslationProvider $script:currentTranslationProvider

    if ([string]::IsNullOrWhiteSpace($requestKey)) {
        return
    }

    if ($script:lyricsLookupRequestKey -eq $requestKey -and $null -ne $script:lyricsLookupJob) {
        return
    }

    Stop-LyricsLookupJob

    $modulePath = Join-Path $projectRoot "SpotifyLyrics.Core.psm1"
    $targetLanguage = $script:currentTargetLanguage
    $translationProvider = if ($ServerTranslation) { $script:currentTranslationProvider } else { "none" }

    $script:lyricsLookupJob = Start-Job -ArgumentList @(
        $requestKey,
        $TrackKey,
        $Title,
        $Artist,
        $Album,
        $DurationMs,
        $modulePath,
        $targetLanguage,
        $translationProvider
    ) -ScriptBlock {
        param(
            [string]$RequestKey,
            [string]$TrackKey,
            [string]$Title,
            [string]$Artist,
            [string]$Album,
            [int]$DurationMs,
            [string]$ModulePath,
            [string]$TargetLanguage,
            [string]$TranslationProvider
        )

        Set-StrictMode -Version Latest
        $ErrorActionPreference = "Stop"
        Import-Module $ModulePath -Force -DisableNameChecking

        $track = [pscustomobject]@{
            Title = $Title
            Artist = $Artist
            Album = $Album
            EndTimeMs = $DurationMs
        }

        $translationCache = @{}
        $baseLyrics = Get-TrackLyricsData -Track $track
        $skipTranslation = ($TranslationProvider -eq "none")
        $lookupAttempts = @(Get-LastLyricsLookupAttempts)
        $lookupError = Get-LastLyricsLookupError

        if ($null -eq $baseLyrics) {
            return [pscustomobject]@{
                RequestKey = $RequestKey
                TrackKey = $TrackKey
                TargetLanguage = $TargetLanguage
                TranslationProvider = $TranslationProvider
                LyricsData = $null
                LookupAttempts = @($lookupAttempts)
                LookupError = $lookupError
            }
        }

        if ($skipTranslation) {
            return [pscustomobject]@{
                RequestKey = $RequestKey
                TrackKey = $TrackKey
                TargetLanguage = $TargetLanguage
                TranslationProvider = $TranslationProvider
                LyricsData = (Convert-LyricsDataToDisplayData -LyricsData $baseLyrics)
                LookupAttempts = @($lookupAttempts)
                LookupError = $lookupError
            }
        }

        try {
            $translatedLyrics = Add-TranslationsToLyrics `
                -LyricsData $baseLyrics `
                -TargetLanguage $TargetLanguage `
                -TranslationProvider $TranslationProvider `
                -TranslationCache $translationCache
        }
        catch {
            $translatedLyrics = Convert-LyricsDataToDisplayData -LyricsData $baseLyrics
        }

        return [pscustomobject]@{
            RequestKey = $RequestKey
            TrackKey = $TrackKey
            TargetLanguage = $TargetLanguage
            TranslationProvider = $TranslationProvider
            LyricsData = $translatedLyrics
            LookupAttempts = @($lookupAttempts)
            LookupError = $lookupError
        }
    }

    $script:lyricsLookupRequestKey = $requestKey
}

function Get-AppState {
    Receive-LyricsLookupJobIfReady
    $track = Get-SpotifyTrack
    if ($null -eq $track) {
        Stop-LyricsLookupJob
        $script:cachedTrackKey = ""
        $script:cachedLyrics = $null
        $script:lyricsStateByTrackKey = @{}
        $script:lastLyricsLookupAttempts = @()
        $script:lastLyricsLookupError = ""
        $script:cachedArtworkTrackKey = ""
        $script:cachedArtworkUrl = ""
        return [pscustomobject]@{
            status = "idle"
            timestampIso = (Get-Date).ToString("o")
            settings = @{
                targetLanguage = $script:currentTargetLanguage
                translationProvider = $script:currentTranslationProvider
                languageChoices = $script:languageChoices
                serverBuild = $script:serverBuild
            }
            track = $null
            lyrics = @{
                mode = "missing"
                synced = @()
                plain = @()
                sourceLanguage = ""
                translationVisible = $false
                provider = ""
            }
        }
    }

    if ($track.TrackKey -eq $script:cachedArtworkTrackKey -and [string]::IsNullOrWhiteSpace([string]$track.ArtworkUrl) -and -not [string]::IsNullOrWhiteSpace($script:cachedArtworkUrl)) {
        $track | Add-Member -NotePropertyName ArtworkUrl -NotePropertyValue $script:cachedArtworkUrl -Force
    }

    if ($track.TrackKey -ne $script:cachedTrackKey) {
        if ([string]::IsNullOrWhiteSpace([string]$track.ArtworkUrl) -and (-not [string]::IsNullOrWhiteSpace([string]$track.Artist)) -and (-not [string]::IsNullOrWhiteSpace([string]$track.Title))) {
            $artworkCacheKey = Get-ArtworkCacheKey -Artist $track.Artist -Album $track.Album -Title $track.Title
            if ($script:artworkCacheBySearchKey.ContainsKey($artworkCacheKey)) {
                $cachedArtwork = [string]$script:artworkCacheBySearchKey[$artworkCacheKey]
                if (-not [string]::IsNullOrWhiteSpace($cachedArtwork)) {
                    $track | Add-Member -NotePropertyName ArtworkUrl -NotePropertyValue $cachedArtwork -Force
                }
            }
            elseif ($ServerTranslation) {
                # Only in server-translation mode: this web call blocks the server, and the page
                # looks artwork up itself.
                $fallbackArt = Get-AlbumArtFallbackUrl -Artist $track.Artist -Album $track.Album -Title $track.Title
                $script:artworkCacheBySearchKey[$artworkCacheKey] = [string]$fallbackArt
                if (-not [string]::IsNullOrWhiteSpace($fallbackArt)) {
                    $track | Add-Member -NotePropertyName ArtworkUrl -NotePropertyValue $fallbackArt -Force
                }
            }
        }

        $script:cachedArtworkTrackKey = $track.TrackKey
        $script:cachedArtworkUrl = [string]$track.ArtworkUrl

        $script:lastLyricsLookupAttempts = @()
        $script:lastLyricsLookupError = ""
        $script:cachedTrackKey = $track.TrackKey
    }

    $lyricsStateEntry = if ($script:lyricsStateByTrackKey.ContainsKey($track.TrackKey)) {
        $script:lyricsStateByTrackKey[$track.TrackKey]
    }
    else {
        $null
    }

    if ($null -ne $lyricsStateEntry -and $lyricsStateEntry.completed -and $null -eq $lyricsStateEntry.lyricsData) {
        $trackKey = [string]$track.TrackKey
        $retries = if ($script:lyricsRetryCountByTrackKey.ContainsKey($trackKey)) { [int]$script:lyricsRetryCountByTrackKey[$trackKey] } else { 0 }
        $missAt = if ($script:lyricsMissAtByTrackKey.ContainsKey($trackKey)) { $script:lyricsMissAtByTrackKey[$trackKey] } else { $null }
        if ($retries -lt $script:lyricsMissRetryLimit -and $null -ne $missAt -and ((Get-Date) - $missAt).TotalSeconds -ge $script:lyricsMissRetrySeconds) {
            $script:lyricsRetryCountByTrackKey[$trackKey] = $retries + 1
            [void]$script:lyricsMissAtByTrackKey.Remove($trackKey)
            [void]$script:lyricsStateByTrackKey.Remove($trackKey)
            $lyricsStateEntry = $null
        }
    }

    if ($null -ne $lyricsStateEntry) {
        $script:cachedLyrics = $lyricsStateEntry.lyricsData
        $script:lastLyricsLookupAttempts = @($lyricsStateEntry.lookupAttempts)
        $script:lastLyricsLookupError = [string]$lyricsStateEntry.lookupError
    }
    else {
        $script:cachedLyrics = $null
        $script:lastLyricsLookupAttempts = @()
        $script:lastLyricsLookupError = ""
    }

    if ($null -eq $lyricsStateEntry -and (-not [string]::IsNullOrWhiteSpace([string]$track.Title)) -and (-not [string]::IsNullOrWhiteSpace([string]$track.Artist))) {
        # Started after the response is sent (Start-PendingLookupJob): launching a job takes a
        # moment, and the page should see the new song first.
        $script:pendingLookupArgs = @{
            TrackKey = [string]$track.TrackKey
            Title = [string]$track.Title
            Artist = [string]$track.Artist
            Album = [string]$track.Album
            DurationMs = [int]$track.EndTimeMs
        }
    }

    $lyricsFallbackMode = if ($null -ne $lyricsStateEntry -and $lyricsStateEntry.completed) {
        "missing"
    }
    elseif (-not [string]::IsNullOrWhiteSpace([string]$track.Title) -and -not [string]::IsNullOrWhiteSpace([string]$track.Artist)) {
        "loading"
    }
    else {
        "missing"
    }

    return [pscustomobject]@{
        status = "active"
        timestampIso = (Get-Date).ToString("o")
        settings = @{
            targetLanguage = $script:currentTargetLanguage
            translationProvider = $script:currentTranslationProvider
            languageChoices = $script:languageChoices
            serverBuild = $script:serverBuild
        }
        track = [pscustomobject]@{
            trackKey = $track.TrackKey
            sourceApp = $track.SourceApp
            title = $track.Title
            artist = $track.Artist
            album = $track.Album
            artworkUrl = $track.ArtworkUrl
            playbackStatus = $track.PlaybackStatus
            positionMs = $track.PositionMs
            endTimeMs = $track.EndTimeMs
            lastUpdatedIso = $track.LastUpdatedIso
            # Which playback controls Spotify accepts right now (fallback detectors have none).
            controls = if ($null -ne $track.PSObject.Properties["Controls"]) { $track.Controls } else { $null }
        }
        lyrics = Convert-DisplayLyricsToApiPayload -LyricsData $script:cachedLyrics -FallbackMode $lyricsFallbackMode -LookupAttempts $script:lastLyricsLookupAttempts -LookupError $script:lastLyricsLookupError
    }
}

function Start-PendingLookupJob {
    if ($null -eq $script:pendingLookupArgs) { return }
    $lookupArgs = $script:pendingLookupArgs
    $script:pendingLookupArgs = $null
    try {
        Start-LyricsLookupJob @lookupArgs
    }
    catch {
        $script:lastLyricsLookupError = $_.Exception.Message
    }
}

function Get-NowPlayingSnapshot {
    # Title/artist/position only: no album art, lyrics or background work, so it is fast
    # enough to poll several times a second and catch song changes right away.
    $track = $null
    try {
        $track = Get-SpotifyTrack -SkipArtwork -SessionOnly
    }
    catch {
        $track = $null
    }
    if ($null -eq $track) {
        return [pscustomobject]@{ trackKey = "" }
    }

    return [pscustomobject]@{
        trackKey = $track.TrackKey
        sourceApp = $track.SourceApp
        title = $track.Title
        artist = $track.Artist
        album = $track.Album
        playbackStatus = $track.PlaybackStatus
        positionMs = $track.PositionMs
        endTimeMs = $track.EndTimeMs
        lastUpdatedIso = $track.LastUpdatedIso
        controls = if ($null -ne $track.PSObject.Properties["Controls"]) { $track.Controls } else { $null }
    }
}

function Get-DebugState {
    $spotifyProcesses = @(
        Get-Process Spotify -ErrorAction SilentlyContinue |
            Select-Object ProcessName, Id, MainWindowTitle, MainWindowHandle
    )

    $track = $null
    $trackError = ""
    try {
        $track = Get-SpotifyTrack
    }
    catch {
        $trackError = $_.Exception.Message
    }

    return [pscustomobject]@{
        timestampIso = (Get-Date).ToString("o")
        spotifyProcessCount = $spotifyProcesses.Count
        spotifyProcesses = $spotifyProcesses
        detectedTrack = $track
        detectedTrackError = $trackError
        lyricsLookupAttempts = @($script:lastLyricsLookupAttempts)
        lyricsLookupError = $script:lastLyricsLookupError
        serverBuild = $script:serverBuild
    }
}

function Get-LyricsApiPayload {
    param(
        [string]$TrackKey,
        [string]$Title,
        [string]$Artist,
        [string]$Album,
        [int]$DurationMs = 0
    )

    Receive-LyricsLookupJobIfReady

    if (-not [string]::IsNullOrWhiteSpace($TrackKey) -and $script:lyricsStateByTrackKey.ContainsKey($TrackKey)) {
        $lyricsStateEntry = $script:lyricsStateByTrackKey[$TrackKey]
        $fallbackMode = if ($lyricsStateEntry.completed) { "missing" } else { "loading" }
        return Convert-DisplayLyricsToApiPayload `
            -LyricsData $lyricsStateEntry.lyricsData `
            -FallbackMode $fallbackMode `
            -LookupAttempts @($lyricsStateEntry.lookupAttempts) `
            -LookupError ([string]$lyricsStateEntry.lookupError)
    }

    if ([string]::IsNullOrWhiteSpace($Title) -or [string]::IsNullOrWhiteSpace($Artist)) {
        return Convert-DisplayLyricsToApiPayload -LyricsData $null -FallbackMode "missing"
    }

    if (-not [string]::IsNullOrWhiteSpace($TrackKey)) {
        Start-LyricsLookupJob `
            -TrackKey $TrackKey `
            -Title $Title `
            -Artist $Artist `
            -Album $Album `
            -DurationMs $DurationMs
    }

    return Convert-DisplayLyricsToApiPayload -LyricsData $null -FallbackMode "loading"
}

function Get-AlignmentPayload {
    param(
        [string]$OriginalText,
        [string]$TranslatedText,
        [string]$SourceLanguage
    )

    if ([string]::IsNullOrWhiteSpace($OriginalText) -or [string]::IsNullOrWhiteSpace($TranslatedText)) {
        return [pscustomobject]@{
            pairs = @()
        }
    }

    return [pscustomobject]@{
        pairs = @(Get-TokenAlignments `
            -OriginalText $OriginalText `
            -TranslatedText $TranslatedText `
            -SourceLanguage $SourceLanguage `
            -TargetLanguage $script:currentTargetLanguage `
            -TranslationProvider $script:currentTranslationProvider `
            -TranslationCache $translationCache)
    }
}

function Update-Preferences {
    param(
        [string]$TargetLanguage
    )

    if (-not [string]::IsNullOrWhiteSpace($TargetLanguage)) {
        Stop-LyricsLookupJob
        $script:currentTargetLanguage = $TargetLanguage
        $translationCache = @{}
        $script:lyricsStateByTrackKey = @{}
        $script:cachedTrackKey = ""
        $script:cachedLyrics = $null
        $script:lastLyricsLookupAttempts = @()
        $script:lastLyricsLookupError = ""
    }
}

$listener = [System.Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $Port)
try {
    $listener.Start()
}
catch {
    throw ("Dual Lyrics could not bind to port {0}. Another Dual Lyrics server may already be running." -f $Port)
}

Write-Host ("Dual Lyrics server running at http://localhost:{0}/" -f $Port)
Write-Host ("Build: {0}" -f $script:serverBuild)
Write-Host ("PID: {0}" -f $PID)
Write-Host "Press Ctrl+C to stop."

if ($OpenBrowser) {
    Start-Sleep -Milliseconds 500
    Start-Process "http://localhost:$Port/"
}

if ($IdleExitMinutes -gt 0) {
    Write-Host ("Auto-exit: {0} min idle, or {1}s after the last window closes." -f $IdleExitMinutes, $script:goodbyeGraceSeconds)
}

try {
    while ($true) {
        # Wait up to 25 ms for a request, but wake the moment one arrives (no fixed sleep).
        if (-not $listener.Server.Poll(25000, [System.Net.Sockets.SelectMode]::SelectRead)) {
            if ($IdleExitMinutes -gt 0) {
                $now = Get-Date
                if ($null -ne $script:goodbyeExitAt -and $now -ge $script:goodbyeExitAt) {
                    Write-Host "Window closed. Shutting down."
                    break
                }
                if (($now - $script:lastRequestAt).TotalMinutes -ge $IdleExitMinutes) {
                    Write-Host "No activity. Shutting down."
                    break
                }
            }
            continue
        }

        $client = $listener.AcceptTcpClient()
        $script:lastRequestAt = Get-Date
        $stream = $client.GetStream()
        $reader = [IO.StreamReader]::new($stream, [Text.Encoding]::ASCII, $false, 1024, $true)

        try {
            $requestLine = $reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($requestLine)) {
                $client.Close()
                continue
            }

            $requestHeaders = @{}
            while ($true) {
                $headerLine = $reader.ReadLine()
                if ([string]::IsNullOrEmpty($headerLine)) { break }
                $colon = $headerLine.IndexOf(":")
                if ($colon -gt 0) {
                    $requestHeaders[$headerLine.Substring(0, $colon).Trim().ToLowerInvariant()] = $headerLine.Substring($colon + 1).Trim()
                }
            }

            $parts = $requestLine.Split(" ")
            $method = if ($parts.Count -ge 1) { $parts[0] } else { "" }
            $rawPath = if ($parts.Count -ge 2) { $parts[1] } else { "/" }
            $path = $rawPath.Split("?")[0]

            if ($path -eq "/api/goodbye") {
                # A window is closing or reloading. Exit soon unless another request arrives.
                $script:goodbyeExitAt = (Get-Date).AddSeconds($script:goodbyeGraceSeconds)
                Write-HttpResponse -Stream $stream -BodyBytes (New-Object byte[] 0) -ContentType "text/plain; charset=utf-8" -StatusCode 204 -StatusText "No Content"
                continue
            }
            $script:goodbyeExitAt = $null

            if ($method -eq "OPTIONS") {
                Write-HttpResponse -Stream $stream -BodyBytes (New-Object byte[] 0) -ContentType "text/plain; charset=utf-8" -StatusCode 204 -StatusText "No Content"
                continue
            }

            if ($method -ne "GET") {
                Write-JsonResponse -Stream $stream -Data @{ error = "Method not allowed" } -StatusCode 405 -StatusText "Method Not Allowed"
                continue
            }

            if ($path -eq "/api/state") {
                $appState = Get-AppState
                # ?lyrics=0: the page already has this song's lyrics; skip sending them every second.
                if ($rawPath -match '[?&]lyrics=0(&|$)' -and $null -ne $appState.lyrics) {
                    $appState.lyrics = [pscustomobject]@{
                        mode = [string]$appState.lyrics.mode
                        synced = @()
                        plain = @()
                        sourceLanguage = ""
                        translationVisible = $false
                        provider = ""
                    }
                }
                Write-JsonResponse -Stream $stream -Data $appState
                Start-PendingLookupJob
                continue
            }

            if ($path -eq "/api/now") {
                Write-JsonResponse -Stream $stream -Data (Get-NowPlayingSnapshot)
                continue
            }

            if ($path -eq "/api/debug") {
                Write-JsonResponse -Stream $stream -Data (Get-DebugState)
                continue
            }

            if ($path -eq "/api/config") {
                Write-JsonResponse -Stream $stream -Data @{
                    targetLanguage = $script:currentTargetLanguage
                    translationProvider = $script:currentTranslationProvider
                    refreshIntervalMs = 1000
                    languageChoices = $script:languageChoices
                    serverBuild = $script:serverBuild
                }
                continue
            }

            if ($path -eq "/api/control") {
                # Only this app's own page may control playback: refuse requests that other
                # websites could trigger (they arrive with a foreign Origin or as cross-site).
                $origin = [string]$requestHeaders["origin"]
                $fetchSite = [string]$requestHeaders["sec-fetch-site"]
                $localOrigin = [string]::IsNullOrEmpty($origin) -or $origin -match '^https?://(127\.0\.0\.1|localhost)(:\d+)?$'
                $siteOk = [string]::IsNullOrEmpty($fetchSite) -or $fetchSite -in @("same-origin", "none")
                if (-not ($localOrigin -and $siteOk)) {
                    Write-JsonResponse -Stream $stream -Data @{ ok = $false; error = "Forbidden" } -StatusCode 403 -StatusText "Forbidden"
                    continue
                }

                $uri = [uri]("http://localhost:$Port" + $rawPath)
                $query = [System.Web.HttpUtility]::ParseQueryString($uri.Query)
                $positionMs = [long]-1
                [void][long]::TryParse([string]$query["positionMs"], [ref]$positionMs)
                try {
                    $result = Invoke-SpotifyControl -Action ([string]$query["action"]) -PositionMs $positionMs -Value ([string]$query["value"])
                    Write-JsonResponse -Stream $stream -Data $result
                }
                catch {
                    Write-JsonResponse -Stream $stream -Data @{ ok = $false; error = $_.Exception.Message } -StatusCode 400 -StatusText "Bad Request"
                }
                continue
            }

            if ($path -eq "/api/preferences") {
                $uri = [uri]("http://localhost:$Port" + $rawPath)
                $query = [System.Web.HttpUtility]::ParseQueryString($uri.Query)
                Update-Preferences -TargetLanguage ([string]$query["targetLanguage"])
                Write-JsonResponse -Stream $stream -Data @{
                    ok = $true
                    targetLanguage = $script:currentTargetLanguage
                }
                continue
            }

            if ($path -eq "/api/alignment") {
                $uri = [uri]("http://localhost:$Port" + $rawPath)
                $query = [System.Web.HttpUtility]::ParseQueryString($uri.Query)
                $payload = Get-AlignmentPayload `
                    -OriginalText ([string]$query["originalText"]) `
                    -TranslatedText ([string]$query["translatedText"]) `
                    -SourceLanguage ([string]$query["sourceLanguage"])

                Write-JsonResponse -Stream $stream -Data $payload
                continue
            }

            if ($path -eq "/api/lyrics") {
                $uri = [uri]("http://localhost:$Port" + $rawPath)
                $query = [System.Web.HttpUtility]::ParseQueryString($uri.Query)
                $durationMs = 0
                if (-not [int]::TryParse([string]$query["durationMs"], [ref]$durationMs)) {
                    $durationMs = 0
                }

                $payload = Get-LyricsApiPayload `
                    -TrackKey ([string]$query["trackKey"]) `
                    -Title ([string]$query["title"]) `
                    -Artist ([string]$query["artist"]) `
                    -Album ([string]$query["album"]) `
                    -DurationMs $durationMs

                Write-JsonResponse -Stream $stream -Data $payload
                continue
            }

            if ($path -eq "/api/youtube-captions") {
                $uri = [uri]("http://localhost:$Port" + $rawPath)
                $query = [System.Web.HttpUtility]::ParseQueryString($uri.Query)
                try {
                    $payload = Get-YouTubeCaptionPayload `
                        -Url ([string]$query["url"]) `
                        -Language ([string]$query["language"])

                    Write-JsonResponse -Stream $stream -Data $payload
                }
                catch {
                    Write-JsonResponse -Stream $stream -Data @{ error = $_.Exception.Message } -StatusCode 502 -StatusText "Bad Gateway"
                }
                continue
            }

            if ($path -eq "/") {
                Write-FileResponse -Stream $stream -Path (Join-Path $appRoot "index.html")
                continue
            }

            if ($path -match '(^|/)favicon\.(png|ico)$') {
                # The page links to the website's favicon; serve the app icon locally instead.
                $localIcon = Join-Path $appRoot "icon.png"
                if (Test-Path -LiteralPath $localIcon -PathType Leaf) {
                    Write-FileResponse -Stream $stream -Path $localIcon
                    continue
                }
            }

            $relativePath = $path.TrimStart("/").Replace("/", "\")
            $fullPath = Join-Path $appRoot $relativePath
            $resolved = [IO.Path]::GetFullPath($fullPath)
            if (-not $resolved.StartsWith([IO.Path]::GetFullPath($appRoot), [System.StringComparison]::OrdinalIgnoreCase)) {
                Write-JsonResponse -Stream $stream -Data @{ error = "Forbidden" } -StatusCode 403 -StatusText "Forbidden"
                continue
            }

            if (Test-Path -LiteralPath $resolved -PathType Leaf) {
                Write-FileResponse -Stream $stream -Path $resolved
                continue
            }

            Write-JsonResponse -Stream $stream -Data @{ error = "Not found" } -StatusCode 404 -StatusText "Not Found"
        }
        catch {
            if ($stream.CanWrite) {
                Write-JsonResponse -Stream $stream -Data @{ error = $_.Exception.Message } -StatusCode 500 -StatusText "Internal Server Error"
            }
        }
        finally {
            $reader.Dispose()
            $stream.Dispose()
            $client.Close()
        }
    }
}
finally {
    Stop-LyricsLookupJob
    $listener.Stop()
}
