param(
  [Parameter(Position = 0)]
  [ValidateSet("start", "stop", "status")]
  [string]$Action = "start"
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$DataDir = Join-Path $ProjectRoot ".local-postgres"
$LogPath = Join-Path $ProjectRoot ".local-postgres.log"
$Port = 55432

$PgBin = $null
$candidates = @(
  "C:\Program Files\PostgreSQL\18\bin",
  "C:\Program Files\PostgreSQL\17\bin",
  "C:\Program Files\PostgreSQL\16\bin",
  "C:\Program Files\PostgreSQL\15\bin"
)

foreach ($candidate in $candidates) {
  if (Test-Path (Join-Path $candidate "initdb.exe")) {
    $PgBin = $candidate
    break
  }
}

if (-not $PgBin) {
  $command = Get-Command initdb -ErrorAction SilentlyContinue
  if ($command) {
    $PgBin = Split-Path -Parent $command.Source
  }
}

if (-not $PgBin) {
  throw "PostgreSQL tools were not found. Install PostgreSQL or add its bin folder to PATH."
}

$PgCtl = Join-Path $PgBin "pg_ctl.exe"
$InitDb = Join-Path $PgBin "initdb.exe"
$Psql = Join-Path $PgBin "psql.exe"
$CreateDb = Join-Path $PgBin "createdb.exe"

function Test-ServerRunning {
  & $PgCtl status -D $DataDir *> $null
  return $LASTEXITCODE -eq 0
}

function Start-LocalPostgres {
  if (-not (Test-Path $DataDir)) {
    Write-Host "Initialising local PostgreSQL cluster in $DataDir..."
    & $InitDb -D $DataDir -U postgres --auth=trust --encoding=UTF8 --no-locale | Out-Host
    if ($LASTEXITCODE -ne 0) {
      throw "initdb failed."
    }
  }

  if (Test-ServerRunning) {
    Write-Host "Local PostgreSQL is already running on port $Port."
  } else {
    $portInUse = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($portInUse) {
      throw "Port $Port is already in use by another process."
    }

    Write-Host "Starting local PostgreSQL on port $Port..."
    & $PgCtl -D $DataDir -l $LogPath -o "-p $Port" start | Out-Host
    if ($LASTEXITCODE -ne 0) {
      throw "pg_ctl failed to start. Check $LogPath."
    }
  }

  $exists = & $Psql -h 127.0.0.1 -p $Port -U postgres -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = 'nocturne'"
  if ($exists.Trim() -ne "1") {
    Write-Host "Creating the nocturne database..."
    & $CreateDb -h 127.0.0.1 -p $Port -U postgres nocturne | Out-Host
    if ($LASTEXITCODE -ne 0) {
      throw "createdb failed."
    }
  }

  Write-Host ""
  Write-Host "Local database is ready. Add these lines to .env.local:"
  Write-Host 'DATABASE_DRIVER="postgres"'
  Write-Host 'DATABASE_URL="postgresql://postgres@127.0.0.1:55432/nocturne"'
  Write-Host ""
  Write-Host "Then run: npm run db:migrate"
}

function Stop-LocalPostgres {
  if (-not (Test-Path $DataDir)) {
    Write-Host "No local cluster exists at $DataDir."
    return
  }

  if (-not (Test-ServerRunning)) {
    Write-Host "Local PostgreSQL is not running."
    return
  }

  Write-Host "Stopping local PostgreSQL..."
  & $PgCtl -D $DataDir -m fast stop | Out-Host
}

switch ($Action) {
  "start" { Start-LocalPostgres }
  "stop" { Stop-LocalPostgres }
  "status" {
    if (Test-ServerRunning) {
      Write-Host "Local PostgreSQL is running on port $Port."
    } else {
      Write-Host "Local PostgreSQL is not running."
    }
  }
}
