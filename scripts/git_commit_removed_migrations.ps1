<#
Script para commitar as remoções de migrations e opcionalmente dar push.
Uso:
  # Execução interativa (mostra alterações e pede confirmação)
  .\scripts\git_commit_removed_migrations.ps1

  # Forçar sem prompt e dar push para o branch atual
  .\scripts\git_commit_removed_migrations.ps1 -Force -Push

Parâmetros:
  -Message <string>  Mensagem do commit (padrão: "chore(migrations): remove non-MVP migrations")
  -Push              Faz push para o branch remoto atual após o commit
  -Force             Não pede confirmação
#>
param(
    [string]$Message = "chore(migrations): remove non-MVP migrations",
    [switch]$Push,
    [switch]$Force
)

function ExecGit([string]$args) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = "git"
    $psi.Arguments = $args
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.UseShellExecute = $false
    $proc = [System.Diagnostics.Process]::Start($psi)
    $out = $proc.StandardOutput.ReadToEnd()
    $err = $proc.StandardError.ReadToEnd()
    $proc.WaitForExit()
    return @{exitCode=$proc.ExitCode; stdout=$out; stderr=$err}
}

# Verifica se estamos em um repo git
$check = ExecGit('rev-parse --is-inside-work-tree')
if ($check.exitCode -ne 0) {
    Write-Error "Este diretório não parece ser um repositório Git. Saindo."
    exit 1
}

# Mostra status antes
$status = ExecGit('status --porcelain')
if ($status.exitCode -ne 0) {
    Write-Error "Falha ao obter status do Git: $($status.stderr)"
    exit 1
}

if ([string]::IsNullOrWhiteSpace($status.stdout)) {
    Write-Host "Nenhuma alteração detectada no repositório. Nada para commitar."
    exit 0
}

Write-Host "Alterações detectadas (porcelain):" -ForegroundColor Yellow
Write-Host $status.stdout

if (-not $Force) {
    $confirmation = Read-Host "Deseja adicionar todas as alterações e commitar com a mensagem:`n`"$Message`"`nDigite 'SIM' para confirmar"
    if ($confirmation -ne 'SIM') {
        Write-Host "Operação cancelada pelo usuário." -ForegroundColor Cyan
        exit 0
    }
}

# Stage all changes
$add = ExecGit('add -A')
if ($add.exitCode -ne 0) {
    Write-Error "Falha ao executar 'git add -A': $($add.stderr)"
    exit 1
}

# Commit
$commit = ExecGit('commit -m "' + $Message.Replace('"','\"') + '"')
if ($commit.exitCode -ne 0) {
    Write-Error "Falha ao commitar: $($commit.stderr)"
    exit 1
}

Write-Host "Commit realizado com sucesso:" -ForegroundColor Green
Write-Host $commit.stdout

if ($Push) {
    # Descobre branch atual
    $branchResult = ExecGit('rev-parse --abbrev-ref HEAD')
    if ($branchResult.exitCode -ne 0) {
        Write-Warning "Não foi possível determinar o branch atual: $($branchResult.stderr)"
    }
    else {
        $branch = $branchResult.stdout.Trim()
        Write-Host "Fazendo push para origin/$branch..."
        $pushResult = ExecGit('push origin ' + $branch)
        if ($pushResult.exitCode -ne 0) {
            Write-Warning "Push falhou: $($pushResult.stderr)"
            exit 1
        }
        Write-Host "Push concluído." -ForegroundColor Green
    }
}

exit 0
