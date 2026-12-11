@echo off
setlocal
cd /d "%~dp0"

if not exist "node_modules\bootstrap\scss\bootstrap.scss" (
    echo [ERROR] Bootstrap dependencies are missing. Run: npm install
    exit /b 1
)

if not exist "node_modules\bootswatch\dist\lux\_variables.scss" (
    echo [ERROR] Bootswatch dependencies are missing. Run: npm install
    exit /b 1
)

call npm run build
exit /b %errorlevel%
