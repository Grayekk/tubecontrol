@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0aktualizuj.ps1" %*
pause
