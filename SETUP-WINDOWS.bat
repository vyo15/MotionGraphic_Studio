@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1 || goto missing
where npm.cmd >nul 2>&1 || goto missing
node -e "if(+process.versions.node.split('.')[0]<22)process.exit(1)" || goto missing
rem predev installs missing npm dependencies with npm ci; one setup route.
call npm run dev
exit /b %errorlevel%
:missing
echo Git clone requires Git. Install Node.js LTS 22 or newer through an approved source first.
echo https://nodejs.org/en/download
exit /b 1
