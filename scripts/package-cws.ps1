<#
.SYNOPSIS
    Packages AuraTab into a clean, lightweight ZIP archive ready for Chrome Web Store submission.

.DESCRIPTION
    By default, excludes development folders (.git, docs, scripts, dist) and personal third-party
    videos in Live_WP/ so the CWS package stays tiny (<150 KB) and trademark/copyright safe.
    Pass -IncludeLocalWallpapers to create a full personal archive with Live_WP included.
#>

param(
    [switch]$IncludeLocalWallpapers
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$Root = Split-Path -Parent $PSScriptRoot
$ManifestPath = Join-Path $Root "manifest.json"
$Manifest = [System.IO.File]::ReadAllText($ManifestPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$Version = $Manifest.version

$DistDir = Join-Path $Root "dist"
$StageDir = Join-Path $DistDir "stage"
$Suffix = if ($IncludeLocalWallpapers) { "personal" } else { "cws" }
$ZipName = "auratab-$Suffix-v$Version.zip"
$ZipPath = Join-Path $DistDir $ZipName

if (Test-Path $StageDir) { Remove-Item -Recurse -Force $StageDir }
if (Test-Path $ZipPath) { Remove-Item -Force $ZipPath }
New-Item -ItemType Directory -Force -Path $StageDir | Out-Null

# Core extension runtime files
Copy-Item -Path (Join-Path $Root "manifest.json") -Destination $StageDir
Copy-Item -Path (Join-Path $Root "newtab.html") -Destination $StageDir
Copy-Item -Recurse -Path (Join-Path $Root "assets") -Destination (Join-Path $StageDir "assets")
Copy-Item -Recurse -Path (Join-Path $Root "src") -Destination (Join-Path $StageDir "src")

# For pure CWS build, default wallpaper smoothly uses procedural Ember Aura without missing-video warning
if (-not $IncludeLocalWallpapers) {
    $StorageJs = Join-Path $StageDir "src\js\storage.js"
    $Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    $Content = [System.IO.File]::ReadAllText($StorageJs, $Utf8NoBom)
    $Content = $Content -replace "source: 'local', // 'local' \| 'procedural' \| 'custom'\r?\n\s*id: 'naruto-main'", "source: 'procedural', // CWS lightweight default`n    id: 'ember-aura'"
    [System.IO.File]::WriteAllText($StorageJs, $Content, $Utf8NoBom)
} else {
    $LiveWp = Join-Path $Root "Live_WP"
    if (Test-Path $LiveWp) {
        Copy-Item -Recurse -Path $LiveWp -Destination (Join-Path $StageDir "Live_WP")
    }
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($StageDir, $ZipPath, [System.IO.Compression.CompressionLevel]::Optimal, $false)
Remove-Item -Recurse -Force $StageDir

$SizeKB = [math]::Round((Get-Item $ZipPath).Length / 1KB, 2)
Write-Host "Successfully packaged: $ZipPath ($SizeKB KB)" -ForegroundColor Green
