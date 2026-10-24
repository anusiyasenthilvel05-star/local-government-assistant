$python = "C:\Users\lenovo\AppData\Local\Programs\Python\Python313\python.exe"
$server = Join-Path $PSScriptRoot "server.py"
Set-Location $PSScriptRoot
& $python $server
