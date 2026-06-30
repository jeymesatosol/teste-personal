#!/usr/bin/env powershell.exe
<#
.SYNOPSIS
  Equivalente em PowerShell do Makefile do Personal Sound para devs no Windows.

.DESCRIPTION
  Espelha os alvos do Makefile (up, down, logs, smoke, backup, etc.) usando
  docker compose. Sempre rode da raiz do repositório.

.PARAMETER Target
  Alvo a executar (help, up, down, restart, logs, ps, build, pull, migrate,
  shell-back, shell-front, shell-db, shell-redis, backup, smoke, certs-dev,
  config, clean).

.PARAMETER Env
  Ambiente: dev | hom | prod (default: dev).

.PARAMETER Svc
  Serviço para logs/restart (opcional, ex.: backend, frontend, postgres, redis).

.EXAMPLE
  .\make.ps1 up -Env dev
  .\make.ps1 logs -Env hom -Svc backend
  .\make.ps1 shell-db -Env dev
#>

[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [string]$Target = 'help',

    [ValidateSet('dev', 'hom', 'prod')]
    [string]$Env = 'dev',

    [string]$Svc = ''
)

$ErrorActionPreference = 'Stop'

$RepoRoot = $PSScriptRoot
$ComposeFiles = @(
    '-f', (Join-Path $RepoRoot 'docker-compose.yml'),
    '-f', (Join-Path $RepoRoot "docker-compose.$Env.yml")
)
$EnvFileCandidate = Join-Path $RepoRoot ".env.$Env"
$DefaultEnvFile = Join-Path $RepoRoot '.env'
$EnvFile = if (Test-Path $EnvFileCandidate) { $EnvFileCandidate } else { $DefaultEnvFile }
$ComposeEnvFile = if (Test-Path $EnvFile) { @('--env-file', $EnvFile) } else { @() }

function Test-DockerCommand {
    param([string[]]$DockerArgs)

    # No Windows PowerShell 5, stderr de executaveis nativos pode virar um erro
    # terminante quando ErrorActionPreference=Stop, mesmo com redirecionamento.
    $previousErrorActionPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'SilentlyContinue'
        & docker @DockerArgs *> $null
        return ($LASTEXITCODE -eq 0)
    }
    finally {
        $ErrorActionPreference = $previousErrorActionPreference
    }
}

function Assert-DockerAvailable {
    param([switch]$RequireDaemon)

    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        Write-Host "ERRO: o comando 'docker' nao foi encontrado." -ForegroundColor Red
        Write-Host "Instale/inicie o Docker Desktop e confirme que 'docker compose version' funciona."
        exit 1
    }

    if (-not (Test-DockerCommand @('compose', 'version'))) {
        Write-Host "ERRO: o Docker Compose v2 nao esta disponivel." -ForegroundColor Red
        Write-Host "Atualize o Docker Desktop e confirme que 'docker compose version' funciona."
        exit 1
    }

    if ($RequireDaemon -and -not (Test-DockerCommand @('info'))) {
        Write-Host "ERRO: nao foi possivel conectar ao Docker Engine." -ForegroundColor Red
        Write-Host "Inicie o Docker Desktop, aguarde o Engine ficar pronto e tente novamente."
        exit 1
    }
}

function Invoke-Compose {
    param(
        [string[]]$ComposeArgs,
        [switch]$SkipDaemonCheck
    )

    Assert-DockerAvailable -RequireDaemon:(-not $SkipDaemonCheck)
    & docker compose @ComposeFiles @ComposeEnvFile @ComposeArgs
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

function Show-Help {
    Write-Host "Personal Sound - comandos disponiveis (Env=$Env)"
    Write-Host ""
    Write-Host "  .\make.ps1 up        -Env dev|hom|prod        sobe o ambiente em segundo plano"
    Write-Host "  .\make.ps1 down      -Env ...                 derruba mantendo volumes"
    Write-Host "  .\make.ps1 restart   -Env ... [-Svc backend]  reinicia"
    Write-Host "  .\make.ps1 logs      -Env ... [-Svc backend]  segue logs"
    Write-Host "  .\make.ps1 ps        -Env ...                 status dos containers"
    Write-Host "  .\make.ps1 build     -Env ...                 rebuild das imagens"
    Write-Host "  .\make.ps1 pull      -Env ...                 baixa imagens"
    Write-Host "  .\make.ps1 migrate   -Env ...                 placeholder - ORM ainda nao conectado"
    Write-Host "  .\make.ps1 smoke     -Env ...                 smoke test pos-deploy (DAT 9.2)"
    Write-Host "  .\make.ps1 backup    -Env hom|prod            dump do PostgreSQL para docker/postgres/backups"
    Write-Host "  .\make.ps1 certs-dev                          gera cert auto-assinado para hom local"
    Write-Host "  .\make.ps1 config    -Env ...                 valida a composicao (docker compose config)"
    Write-Host "  .\make.ps1 shell-back|shell-front|shell-db|shell-redis   abre shell no container"
    Write-Host "  .\make.ps1 clean     -Env ...                 remove containers, volumes e redes (CUIDADO)"
}

switch ($Target) {
    'help'    { Show-Help }

    'up'      { Invoke-Compose 'up', '-d', '--build' }
    'down'    { Invoke-Compose 'down' }
    'restart' {
        if ($Svc) { Invoke-Compose 'restart', $Svc }
        else      { Invoke-Compose 'restart' }
    }
    'logs'    {
        if ($Svc) { Invoke-Compose 'logs', '-f', $Svc }
        else      { Invoke-Compose 'logs', '-f' }
    }
    'ps'      { Invoke-Compose 'ps' }
    'build'   { Invoke-Compose 'build', '--pull' }
    'pull'    { Invoke-Compose 'pull' }

    # Placeholder: o ORM (Prisma/TypeORM) ainda nao foi conectado. Ver db/README.md.
    'migrate' { Write-Host "migrate: ORM ainda nao conectado neste esqueleto - ver db/README.md (DAT 5)." }

    'shell-back'  { Invoke-Compose 'exec', 'backend', '/bin/sh' }
    'shell-front' { Invoke-Compose 'exec', 'frontend', '/bin/sh' }
    'shell-db' {
        $user = if ($env:POSTGRES_USER) { $env:POSTGRES_USER } else { 'personal_sound_owner' }
        $db   = if ($env:POSTGRES_DB)   { $env:POSTGRES_DB }   else { 'personal_sound' }
        Invoke-Compose 'exec', 'postgres', 'psql', '-U', $user, '-d', $db
    }
    'shell-redis' { Invoke-Compose 'exec', 'redis', 'redis-cli' }

    'backup' {
        $user = if ($env:POSTGRES_USER) { $env:POSTGRES_USER } else { 'personal_sound_owner' }
        $db   = if ($env:POSTGRES_DB)   { $env:POSTGRES_DB }   else { 'personal_sound' }
        New-Item -ItemType Directory -Force -Path 'docker/postgres/backups' | Out-Null
        $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
        $out   = "docker/postgres/backups/personal-sound-$stamp.sql.gz"
        # PowerShell nao tem pipe binario seguro -> usamos cmd para pipear pg_dump | gzip
        $cmd = "docker compose $($ComposeFiles -join ' ') $($ComposeEnvFile -join ' ') exec -T postgres pg_dump -U $user -d $db | gzip > `"$out`""
        cmd.exe /c $cmd
        if ($LASTEXITCODE -ne 0) { Write-Error "Backup falhou"; exit $LASTEXITCODE }
        Write-Host "Backup salvo em $out"
    }

    'smoke' {
        Write-Host "-> /health do backend (porta 3000)..."
        & docker compose @ComposeFiles @ComposeEnvFile exec -T backend wget -qO- http://localhost:3000/health | Out-Null
        if ($LASTEXITCODE -ne 0) { Write-Error "FALHOU: backend /health"; exit 1 }
        Write-Host ""
        Write-Host "-> index do frontend (porta 8080)..."
        & docker compose @ComposeFiles @ComposeEnvFile exec -T frontend wget -qO- http://localhost:8080/ | Out-Null
        if ($LASTEXITCODE -ne 0) { Write-Error "FALHOU: frontend index"; exit 1 }
        Write-Host "Smoke OK."
    }

    'certs-dev' {
        New-Item -ItemType Directory -Force -Path 'docker/proxy/certs' | Out-Null
        & openssl req -x509 -nodes -days 365 -newkey rsa:2048 `
            -keyout docker/proxy/certs/server.key `
            -out    docker/proxy/certs/server.crt `
            -subj "/C=BR/ST=SP/L=Local/O=Personal Sound/CN=personal-sound.local"
        if ($LASTEXITCODE -ne 0) {
            Write-Error "openssl falhou. Instale via 'choco install openssl' ou use o Git Bash."
            exit $LASTEXITCODE
        }
        Write-Host "Cert auto-assinado gerado em docker/proxy/certs/"
    }

    'config' {
        Invoke-Compose -ComposeArgs @('config', '--quiet') -SkipDaemonCheck
        Write-Host "Composicao valida (Env=$Env)."
    }

    'clean' { Invoke-Compose 'down', '-v', '--remove-orphans' }

    default {
        Write-Error "Alvo desconhecido: '$Target'. Rode '.\make.ps1 help' para a lista."
        exit 2
    }
}
