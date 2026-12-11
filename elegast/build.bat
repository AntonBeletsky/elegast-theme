@echo off
setlocal
cd /d "%~dp0"

if not exist "node_modules\.bin\sass.cmd" goto install_dependencies
if not exist "node_modules\bootstrap\scss\bootstrap.scss" goto install_dependencies
goto build_theme

:install_dependencies
echo Installing the pinned Bootstrap and Sass dependencies...
call npm ci --no-audit --no-fund
if errorlevel 1 goto failed

:build_theme
call node_modules\.bin\sass.cmd --quiet-deps --silence-deprecation=import --load-path=node_modules --no-source-map --style=expanded theme-lux-gpt.scss theme-lux-gpt.css
if errorlevel 1 goto failed

echo [OK] theme-lux-gpt.css built with Bootstrap 5.3.9
exit /b 0

:failed
echo [ERROR] Theme build failed.
exit /b 1

