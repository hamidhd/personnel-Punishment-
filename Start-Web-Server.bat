@echo off
setlocal
cd /d "%~dp0"
title SafeWatch HSE - Enterprise Intranet Web Server Console
color 0B

echo ====================================================================
echo        SafeWatch HSE Enterprise Web Server (v4.17.0)
echo    Central Intranet Server for Safety and Health Department
echo ====================================================================
echo.

:: 1. Search for Node.js in PATH and common installation directories
where node >nul 2>nul
if %errorlevel% neq 0 (
    if exist "%ProgramFiles%\nodejs\node.exe" (
        set "PATH=%ProgramFiles%\nodejs;%PATH%"
    ) else if exist "%ProgramFiles(x86)%\nodejs\node.exe" (
        set "PATH=%ProgramFiles(x86)%\nodejs;%PATH%"
    ) else if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" (
        set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
    ) else if exist "%APPDATA%\npm" (
        set "PATH=%APPDATA%\npm;%PATH%"
    )
)

where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Node.js is not found on this computer.
    echo.
    echo Please install Node.js (LTS version recommended) from:
    echo https://nodejs.org
    echo.
    echo After installing Node.js, run this file again.
    echo.
    pause
    exit /b 1
)

:: 2. Set server port (default: 3000, or first argument)
set SERVER_PORT=3000
if not "%~1"=="" set SERVER_PORT=%~1

:: 3. Configure Windows Firewall for the target port
echo [*] Checking Windows Firewall rule for Port %SERVER_PORT%...
netsh advfirewall firewall show rule name="SafeWatch HSE Web Server Port %SERVER_PORT%" >nul 2>nul
if %errorlevel% neq 0 (
    netsh advfirewall firewall add rule name="SafeWatch HSE Web Server Port %SERVER_PORT%" dir=in action=allow protocol=TCP localport=%SERVER_PORT% >nul 2>nul
    if %errorlevel% equ 0 (
        echo [OK] Port %SERVER_PORT% opened in Windows Firewall.
    ) else (
        echo [!] Note: To configure Windows Firewall automatically, run as Administrator.
    )
) else (
    echo [OK] Firewall rule for Port %SERVER_PORT% is active.
)

:: 4. Set environment and launch
set PORT=%SERVER_PORT%
set HOST=0.0.0.0
set RUN_STANDALONE=true

echo.
echo [*] Launching Intranet Server on Port %SERVER_PORT%...
echo.

node scripts\start-server.js %SERVER_PORT%

echo.
echo [!] Server process has stopped.
pause
