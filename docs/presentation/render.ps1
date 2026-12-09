# render slides to PNG (needs PowerPoint): powershell -File render.ps1 [-Pattern *7*.pptx]
param([string]$Pattern = "*.pptx")
$f = (Get-ChildItem $PSScriptRoot -Filter $Pattern | Select-Object -First 1).FullName
$o = Join-Path $PSScriptRoot "render7"
New-Item -ItemType Directory -Force $o | Out-Null
Get-ChildItem $o | Remove-Item -Force
$a = New-Object -ComObject PowerPoint.Application
$d = $a.Presentations.Open($f, $true, $false, $false)
$d.Export($o, "PNG", 1600, 900)
$d.Close(); $a.Quit()
Get-ChildItem $o | Select-Object -ExpandProperty Name
