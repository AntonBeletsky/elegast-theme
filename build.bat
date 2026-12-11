@echo off
sass --no-source-map theme.scss theme.css
if errorlevel 1 (
    echo [ERROR] Failed to build theme.css
) else (
    echo [OK] theme.css built successfully
)
pause
