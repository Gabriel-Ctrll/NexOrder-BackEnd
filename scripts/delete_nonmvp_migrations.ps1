<#
Script para apagar permanentemente todas as migrations que NÃO fazem parte do MVP.
Use com cuidado — operação irreversível.

Como usar:
1) Abra PowerShell no diretório do projeto:
   cd C:\PROJETOS\NexOrder-BackEnd
2) Para simular (listar arquivos que seriam apagados):
   .\scripts\delete_nonmvp_migrations.ps1 -WhatIf
3) Para executar sem confirmação interativa (forçar):
   .\scripts\delete_nonmvp_migrations.ps1 -Force
4) Para executar com confirmação interativa (padrão):
   .\scripts\delete_nonmvp_migrations.ps1
#>

param(
    [switch]$Force
)

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition | Resolve-Path | Select-Object -ExpandProperty Path
$projectRoot = Join-Path $projectRoot ".." | Resolve-Path | Select-Object -ExpandProperty Path
$src = Join-Path $projectRoot "database\migrations"

if (-not (Test-Path $src)) {
    Write-Error "Pasta de migrations não encontrada: $src"
    exit 1
}

# Arquivos do MVP que devem permanecer
$keep = @(
    '1720000000000_places.ts',
    '1720000000001_items.ts',
    '1720000000002_orders.ts',
    '1720000000003_order_items.ts',
    '1720000000004_token_sequences.ts'
)

$filesToDelete = Get-ChildItem -Path $src -File -Filter '*.ts' | Where-Object { $keep -notcontains $_.Name }

if ($filesToDelete.Count -eq 0) {
    Write-Host "Nenhuma migration não-MVP encontrada. Nada a remover."
    exit 0
}

Write-Host "As seguintes migrations serão DELETADAS permanentemente:" -ForegroundColor Yellow
$filesToDelete | ForEach-Object { Write-Host " - $($_.FullName)" }

if (-not $Force) {
    $confirmation = Read-Host "Deseja prosseguir e apagar esses arquivos? Digite 'SIM' para confirmar"
    if ($confirmation -ne 'SIM') {
        Write-Host "Operação cancelada pelo usuário." -ForegroundColor Cyan
        exit 0
    }
}

foreach ($f in $filesToDelete) {
    try {
        Remove-Item -Path $f.FullName -Force -ErrorAction Stop
        Write-Host "Apagado: $($f.Name)" -ForegroundColor Green
    }
    catch {
        Write-Warning "Falha ao apagar $($f.Name): $($_.Exception.Message)"
    }
}

Write-Host "Operação concluída." -ForegroundColor Green
