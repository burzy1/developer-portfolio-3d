param([string]$PhpDirectory = 'E:\php84')
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
if (Test-Path $PhpDirectory) { $env:Path = "$PhpDirectory;" + $env:Path }
function Invoke-Checked([string]$Program, [string[]]$Arguments) {
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Program $Arguments failed (exit $LASTEXITCODE)." }
}
if (!(Test-Path .env)) { throw 'Restore your existing .env before running this script.' }
if (!(Test-Path vendor/autoload.php)) { throw 'Run composer install first.' }
if (!(Test-Path node_modules/typescript/bin/tsc)) { throw 'Run npm ci first.' }
Invoke-Checked php @('scripts/check-extensions.php')
Invoke-Checked php @('artisan','config:clear')
Invoke-Checked php @('artisan','wayfinder:generate','--with-form')
Invoke-Checked php @('scripts/verify-content-schema.php')
Invoke-Checked node @('scripts/verify-dashboard-schema.mjs')
Invoke-Checked node @('node_modules/typescript/bin/tsc','--noEmit')
Invoke-Checked npm.cmd @('run','build')
# PHPUnit is forced to SQLite :memory:; Tests/TestCase.php also rejects unsafe DB settings before migration.
Invoke-Checked php @('artisan','test')
Write-Host 'All local verification commands passed.' -ForegroundColor Green
