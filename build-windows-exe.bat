@echo off
title Biddagriha (বিদ্যাগৃহ) - Windows EXE Builder
echo ================================================================
echo           BIDDAGRIHA - SCHOOL & INSTITUTION MANAGEMENT
echo                        Contact: Ruhul Amin
echo ================================================================
echo.
echo [1/4] Checking dependencies and generating brand assets...
call npm install --ignore-scripts
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies. Please ensure Node.js 22+ is installed.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/4] Building Web Application & Multi-Resolution Icons...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Failed to compile React application.
    pause
    exit /b %errorlevel%
)

echo.
echo [3/4] Packaging Windows (.exe) Installer & Portable App...
call npx electron-builder --win nsis portable --publish never
if %errorlevel% neq 0 (
    echo [ERROR] Failed to create .exe package.
    pause
    exit /b %errorlevel%
)

echo.
echo [4/4] Generating Cryptographic Release Manifests...
call node scripts/generate-release-artifacts.cjs
if %errorlevel% neq 0 (
    echo [ERROR] Failed to generate release manifests.
    pause
    exit /b %errorlevel%
)

echo.
echo ================================================================
echo   BUILD COMPLETED SUCCESSFULLY!
echo   Your .exe files are ready in the "release" folder:
echo   - Biddagriha-Setup-1.1.1.exe     (Full NSIS Installer)
echo   - Biddagriha-Portable-1.1.1.exe  (Portable Edition)
echo ================================================================
echo.
pause
