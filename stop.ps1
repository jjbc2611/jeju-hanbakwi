# 제주 술 도감 · 탐라아라길 — start.ps1 로 켠 서버 · 웹 · 앱을 끕니다.
#   .\stop.ps1                       start.ps1 이 띄운 창과 그 포트(기본 8000 · 3000)를 끕니다
#   .\stop.ps1 -ApiPort 8001 -WebPort 3001   다른 포트로 켰을 때
# 창만 닫으면 node · python 이 남아 포트를 잡고 있을 수 있어, 포트를 쥔 프로그램까지 찾아 끕니다.
param(
    [int]$ApiPort = 0,
    [int]$WebPort = 0
)

$root = $PSScriptRoot
$runDir = Join-Path $root ".run"
$pidFile = Join-Path $runDir "pids.txt"
$portFile = Join-Path $runDir "ports.txt"

# 포트를 주지 않으면 start.ps1 이 마지막에 쓴 포트, 그것도 없으면 8000 · 3000
if ($ApiPort -eq 0 -or $WebPort -eq 0) {
    $saved = if (Test-Path $portFile) { (Get-Content $portFile -Raw).Trim().Split(",") } else { @("8000", "3000") }
    if ($ApiPort -eq 0) { $ApiPort = [int]$saved[0] }
    if ($WebPort -eq 0) { $WebPort = [int]$saved[1] }
}

function Stop-Tree([int]$id, [string]$what) {
    if (Get-Process -Id $id -ErrorAction SilentlyContinue) {
        # /T: 그 프로그램이 띄운 자식(node, python)까지 함께 끕니다
        taskkill /PID $id /T /F | Out-Null
        Write-Host "껐습니다: $what (번호 $id)"
    }
}

if (Test-Path $pidFile) {
    foreach ($line in Get-Content $pidFile) {
        if ($line.Trim()) { Stop-Tree ([int]$line) "start.ps1 이 띄운 창" }
    }
    Remove-Item $pidFile
}

foreach ($port in @($ApiPort, $WebPort)) {
    $conns = Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue
    foreach ($id in ($conns | Select-Object -ExpandProperty OwningProcess -Unique)) {
        Stop-Tree $id "포트 $port"
    }
}

Write-Host "모두 껐습니다. 다시 켤 때는 .\start.ps1" -ForegroundColor Cyan
