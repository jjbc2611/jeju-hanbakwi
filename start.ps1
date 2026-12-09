# 제주 술 도감 · 탐라아라길 — 서버(api)와 웹(web)을 한 번에 켭니다.
#   .\start.ps1            서버 8000 + 웹 3000 을 켜고 브라우저로 도감 홈을 엽니다
#   .\start.ps1 -App       Flutter 앱(크롬)도 함께 켭니다
#   .\start.ps1 -NoBrowser 브라우저를 열지 않습니다
# 끌 때는 .\stop.ps1
# 창을 따로 띄우는 까닭: 서버 · 웹의 로그를 눈으로 보면서 고칠 수 있게.
param(
    [switch]$App,
    [switch]$NoBrowser,
    [int]$ApiPort = 8000,
    [int]$WebPort = 3000
)

$root = $PSScriptRoot
$runDir = Join-Path $root ".run"
$pidFile = Join-Path $runDir "pids.txt"

function Test-PortBusy([int]$port) {
    $null -ne (Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
}

# 처음 한 번 하는 설치가 안 되어 있으면 켜지 않고 알려 줍니다 (README "처음 실행하기")
$python = Join-Path $root "api\.venv\Scripts\python.exe"
if (-not (Test-Path $python)) { Write-Host "api\.venv 가 없습니다. README 의 '2. 서버' 설치를 먼저 하세요." -ForegroundColor Red; exit 1 }
if (-not (Test-Path (Join-Path $root "web\node_modules"))) { Write-Host "web\node_modules 가 없습니다. web 폴더에서 npm install 을 먼저 하세요." -ForegroundColor Red; exit 1 }
if (-not (Test-Path (Join-Path $root "api\.env"))) { Write-Host "api\.env 가 없어 도감은 파일 자료로 나옵니다. (로그인 · 찜은 안 됨)" -ForegroundColor Yellow }

New-Item -ItemType Directory -Force $runDir | Out-Null
$started = @()

if (Test-PortBusy $ApiPort) {
    Write-Host "서버 포트 $ApiPort 이 이미 쓰이고 있어 서버는 새로 켜지 않습니다." -ForegroundColor Yellow
} else {
    $cmd = "`$host.UI.RawUI.WindowTitle='api $ApiPort'; Set-Location '$root\api'; & '$python' -m uvicorn main:app --reload --port $ApiPort"
    $p = Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd -PassThru
    $started += $p.Id
    Write-Host "서버를 켰습니다: http://localhost:$ApiPort/docs"
}

if (Test-PortBusy $WebPort) {
    Write-Host "웹 포트 $WebPort 이 이미 쓰이고 있어 웹은 새로 켜지 않습니다." -ForegroundColor Yellow
} else {
    # 이 창에서만 서버 주소를 덮어씁니다 (.env.local 보다 먼저 적용됨). 포트를 바꿔 켤 때도 웹이 그 서버를 부르게.
    $cmd = "`$host.UI.RawUI.WindowTitle='web $WebPort'; `$env:NEXT_PUBLIC_API_URL='http://localhost:$ApiPort'; Set-Location '$root\web'; npm run dev -- -p $WebPort"
    $p = Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd -PassThru
    $started += $p.Id
    Write-Host "웹을 켰습니다: http://localhost:$WebPort/dogam"
}

if ($App) {
    if (-not (Test-Path (Join-Path $root "app\env.json"))) { Copy-Item (Join-Path $root "app\env.example.json") (Join-Path $root "app\env.json") }
    $cmd = "`$host.UI.RawUI.WindowTitle='app'; Set-Location '$root\app'; flutter run -d chrome --dart-define-from-file=env.json --dart-define=API_URL=http://localhost:$ApiPort"
    $p = Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd -PassThru
    $started += $p.Id
    Write-Host "앱(크롬)을 켜는 중입니다. 처음에는 1~2분 걸립니다."
}

# 끌 때 쓰도록 띄운 창 번호와 포트를 적어 둡니다
if ($started.Count -gt 0) { Add-Content -Path $pidFile -Value $started -Encoding ascii }
Set-Content -Path (Join-Path $runDir "ports.txt") -Value "$ApiPort,$WebPort" -Encoding ascii

# 서버 · 웹이 응답할 때까지 최대 60초 기다립니다
$deadline = (Get-Date).AddSeconds(60)
$apiOk = $false; $webOk = $false
while ((Get-Date) -lt $deadline -and -not ($apiOk -and $webOk)) {
    if (-not $apiOk) { try { Invoke-WebRequest "http://localhost:$ApiPort/health" -UseBasicParsing -TimeoutSec 3 | Out-Null; $apiOk = $true } catch {} }
    if (-not $webOk) { try { Invoke-WebRequest "http://localhost:$WebPort/dogam" -UseBasicParsing -TimeoutSec 30 | Out-Null; $webOk = $true } catch {} }
    if (-not ($apiOk -and $webOk)) { Start-Sleep -Seconds 2 }
}
Write-Host ("서버: " + $(if ($apiOk) { "응답함" } else { "아직 응답 없음 (서버 창의 로그를 보세요)" }))
Write-Host ("웹: " + $(if ($webOk) { "응답함" } else { "아직 응답 없음 (웹 창의 로그를 보세요)" }))

if (-not $NoBrowser -and $webOk) { Start-Process "http://localhost:$WebPort/dogam" }
Write-Host "끌 때는 .\stop.ps1" -ForegroundColor Cyan
