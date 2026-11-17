param([string]$PhpPath = $env:CCS_PHP_BINARY)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
Set-Location -LiteralPath $projectRoot

if (-not (Test-Path 'vendor/autoload.php') -or -not (Test-Path 'node_modules/concurrently/dist/bin/concurrently.js')) {
    throw 'Dependencies are missing. Install the locked Composer and npm dependencies first.'
}

$candidates = @()
if ($PhpPath) {
    $candidates += $PhpPath
} else {
    # Laragon projects normally live under <laragon>/www/<project>.
    $laragonPhp = Join-Path (Split-Path (Split-Path $projectRoot -Parent) -Parent) 'bin/php'
    if (Test-Path $laragonPhp) {
        $candidates += Get-ChildItem -LiteralPath $laragonPhp -Directory |
            Sort-Object { if ($_.Name -match '(\d+\.\d+\.\d+)') { [version]$Matches[1] } else { [version]'0.0.0' } } -Descending |
            ForEach-Object { Join-Path $_.FullName 'php.exe' }
    }
    $pathPhp = Get-Command php -ErrorAction SilentlyContinue
    if ($pathPhp) { $candidates += $pathPhp.Source }
}

$selectedPhp = $null
foreach ($candidate in ($candidates | Select-Object -Unique)) {
    if (-not (Test-Path -LiteralPath $candidate -PathType Leaf)) { continue }
    $versionId = & $candidate -r 'echo PHP_VERSION_ID;'
    if ($LASTEXITCODE -eq 0 -and "$versionId" -match '^\d+$' -and [int]$versionId -ge 80401) {
        $selectedPhp = (Resolve-Path -LiteralPath $candidate).Path
        break
    }
}
if (-not $selectedPhp) {
    throw 'PHP 8.4.1+ is required. Select it in Laragon, or set CCS_PHP_BINARY to its php.exe path.'
}

$originalPath = $env:PATH
try {
    # Artisan child processes must inherit the same compatible PHP binary.
    $env:PATH = (Split-Path $selectedPhp -Parent) + [IO.Path]::PathSeparator + $originalPath
    Write-Host "Using $selectedPhp"
    & $selectedPhp artisan ccs:check
    if ($LASTEXITCODE -ne 0) { throw 'Local database readiness check failed. Start MySQL in Laragon and check the local .env.' }
    Write-Host 'Open http://127.0.0.1:8000. Press Ctrl+C to stop both servers.'
    & node node_modules/concurrently/dist/bin/concurrently.js --kill-others --names laravel,vite 'php artisan serve --host=127.0.0.1 --port=8000' 'npm.cmd run dev'
    exit $LASTEXITCODE
} finally {
    $env:PATH = $originalPath
}
