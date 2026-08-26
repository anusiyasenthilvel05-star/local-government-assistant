$python = "C:\Users\lenovo\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
$server = Join-Path $PSScriptRoot "server.py"
Set-Location $PSScriptRoot
& $python $server
