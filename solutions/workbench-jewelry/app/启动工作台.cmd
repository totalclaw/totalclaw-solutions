@echo off
setlocal
cd /d "%~dp0"
set "FORMA_NODE="
for /f "delims=" %%N in ('where.exe node.exe 2^>nul') do if not defined FORMA_NODE set "FORMA_NODE=%%N"
if not defined FORMA_NODE for /f "usebackq delims=" %%N in (`powershell -NoProfile -Command "Get-AppxPackage '*CodexPrimaryRuntime*' | Sort-Object Version -Descending | ForEach-Object { Join-Path $_.InstallLocation 'dependencies/node/bin/node.exe' } | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1"`) do set "FORMA_NODE=%%N"
if not defined FORMA_NODE (
  echo Install Node.js 20 or newer, then run this launcher again.
  pause
  exit /b 1
)
"%FORMA_NODE%" start.mjs
if errorlevel 1 pause
