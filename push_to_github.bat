@echo off
echo ========================================
echo   EVENTIFY GITHUB PUSH SCRIPT
echo ========================================
echo.

:: Check if git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed on this system. 
    echo Please install it from https://git-scm.com/ and try again.
    pause
    exit /b
)

echo [1/4] Initializing Git...
git init

echo [2/4] Setting up remote repository...
git remote add origin https://github.com/MacherlaRohith/project-1.git
git branch -M main

echo [3/4] Adding and Committing files...
git add .
git commit -m "Initial commit of Eventify project"

echo [4/4] Pushing to GitHub...
echo (You may be asked to log in to GitHub in a popup)
git push -u origin main

echo.
echo ========================================
echo   DONE! Code is now on GitHub.
echo ========================================
pause
