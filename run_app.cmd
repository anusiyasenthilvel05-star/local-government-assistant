@echo off
cd /d "%~dp0"
"C:\Users\lenovo\AppData\Local\Programs\Python\Python313\python.exe" "%~dp0server.py" > "%~dp0server.out.log" 2> "%~dp0server.err.log"
