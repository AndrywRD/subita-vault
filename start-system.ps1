param(
    [switch]$SkipDocker,
    [switch]$SkipInstall,
    [switch]$SkipMigrate,
    [switch]$CheckOnly
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Write-Step {
    param([string]$Message)
    Write-Host "==> $Message" -ForegroundColor Cyan
}

function Assert-Command {
    param([string]$Name)
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Required command '$Name' was not found in PATH."
    }
}

function Ensure-FromExample {
    param(
        [string]$ExamplePath,
        [string]$TargetPath
    )
    if (Test-Path $TargetPath) {
        return
    }
    if (-not (Test-Path $ExamplePath)) {
        throw "Could not find example file: $ExamplePath"
    }
    Copy-Item -Path $ExamplePath -Destination $TargetPath
    Write-Host "Created $TargetPath from example file."
}

$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$apiDir = Join-Path $rootDir "apps\api"
$webDir = Join-Path $rootDir "apps\web"
$composeFile = Join-Path $rootDir "infra\docker\docker-compose.yml"
$apiPython = Join-Path $apiDir ".venv\Scripts\python.exe"
$apiActivate = Join-Path $apiDir ".venv\Scripts\Activate.ps1"

Write-Step "Checking required commands"
Assert-Command "python"
Assert-Command "npm"
if (-not $SkipDocker) {
    Assert-Command "docker"
}

Write-Step "Ensuring local env files"
Ensure-FromExample -ExamplePath (Join-Path $apiDir ".env.example") -TargetPath (Join-Path $apiDir ".env")
Ensure-FromExample -ExamplePath (Join-Path $webDir ".env.local.example") -TargetPath (Join-Path $webDir ".env.local")

if (-not $SkipDocker) {
    Write-Step "Starting PostgreSQL container"
    & docker compose -f $composeFile up -d
}

if (-not (Test-Path $apiPython)) {
    Write-Step "Creating API virtual environment"
    Push-Location $apiDir
    try {
        & python -m venv .venv
    }
    finally {
        Pop-Location
    }
}

if (-not $SkipInstall) {
    Write-Step "Installing API dependencies"
    Push-Location $apiDir
    try {
        & $apiPython -m pip install -e ".[dev]"
    }
    finally {
        Pop-Location
    }

    Write-Step "Installing web dependencies"
    Push-Location $rootDir
    try {
        & npm install
    }
    finally {
        Pop-Location
    }
}

if (-not $SkipMigrate) {
    Write-Step "Applying API migrations"
    Push-Location $apiDir
    try {
        & $apiPython -m alembic upgrade head
    }
    finally {
        Pop-Location
    }
}

if ($CheckOnly) {
    Write-Step "CheckOnly finished. No long-running services were started."
    exit 0
}

Write-Step "Starting API server in a new terminal window"
$apiCommand = "Set-Location '$apiDir'; . '$apiActivate'; uvicorn app.main:app --reload --port 8000"
Start-Process -FilePath "powershell.exe" -ArgumentList @("-NoExit", "-Command", $apiCommand) | Out-Null

Write-Step "Starting web server in a new terminal window"
$webCommand = "Set-Location '$webDir'; npm run dev"
Start-Process -FilePath "powershell.exe" -ArgumentList @("-NoExit", "-Command", $webCommand) | Out-Null

Write-Host ""
Write-Host "System startup triggered successfully."
Write-Host "API:  http://localhost:8000"
Write-Host "WEB:  http://localhost:3000"
Write-Host ""
Write-Host "To stop only database:"
Write-Host "docker compose -f infra/docker/docker-compose.yml down"
