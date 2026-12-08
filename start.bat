@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Installing packages, this happens once...
  call npm install
)
call npm run dev
