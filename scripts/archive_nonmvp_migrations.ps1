# Arquiva todas as migrations que NÃO fazem parte do MVP
# Mantém apenas as migrations do MVP listadas em $keep
# Executar a partir do root do projeto (onde existe a pasta database/migrations)

$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $scriptRoot

$projectRoot = Resolve-Path ".." | Select-Object -ExpandProperty Path
Push-Location $projectRoot

$src = Join-Path $projectRoot "database\migrations"
$dest = Join-Path $projectRoot "archived_template\database\migrations"

if (-not (Test-Path $src)) {
    Write-Error "Pasta de migrations não encontrada: $src"
    Pop-Location
    exit 1
}

if (-not (Test-Path $dest)) {
    New-Item -ItemType Directory -Path $dest -Force | Out-Null
}

# Lista de arquivos a manter (migrations do MVP)
$keep = @(
    '1720000000000_places.ts',
    '1720000000001_items.ts',
    '1720000000002_orders.ts',
    '1720000000003_order_items.ts',
    '1720000000004_token_sequences.ts'
)

$files = Get-ChildItem -Path $src -File -Filter '*.ts'
$moved = @()

foreach ($f in $files) {
    if ($keep -contains $f.Name) {
        Write-Host "Mantendo (MVP): $($f.Name)"
        continue
    }

    $target = Join-Path $dest $f.Name
    Write-Host "Movendo: $($f.Name) -> $target"
    Move-Item -Path $f.FullName -Destination $target -Force
    $moved += $f.Name
}

Write-Host "Arquivamento concluído. Arquivos movidos: $($moved.Count)"
if ($moved.Count -gt 0) {
    $moved | ForEach-Object { Write-Host " - $_" }
}

Pop-Location
