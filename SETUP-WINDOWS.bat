@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0"
where node.exe >nul 2>&1 || goto missing
where npm.cmd >nul 2>&1 || goto missing
node -e "if(![22,24].includes(+process.versions.node.split('.')[0]) || (+process.versions.node.split('.')[0]===22 && +process.versions.node.split('.')[1]<16))process.exit(1)" || goto missing
rem dev installs missing npm dependencies with npm ci; one setup route.
call npm run dev
exit /b %errorlevel%
:missing
echo Git clone requires Git. Install Node.js LTS 22 (22.16.0+) or 24 through an approved source first.
echo https://nodejs.org/en/download
exit /b 1
