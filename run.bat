@echo off
setlocal
title Seatwise - start all services
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found. Install it from https://nodejs.org and run this again.
  pause
  exit /b 1
)

echo [1/4] Backend dependencies
if not exist "backend\node_modules" (
  pushd backend
  call npm install
  if errorlevel 1 popd & goto :fail
  popd
) else (
  echo       already installed
)

echo [2/4] Backend database
pushd backend
if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo       created .env from .env.example
)
call npx prisma migrate deploy
if errorlevel 1 popd & goto :fail
call npx prisma generate
if errorlevel 1 popd & goto :fail
call npm run seed
if errorlevel 1 popd & goto :fail
popd

echo [3/4] Frontend dependencies
if not exist "frontend\node_modules" (
  pushd frontend
  call npm install
  if errorlevel 1 popd & goto :fail
  popd
) else (
  echo       already installed
)

echo [4/4] Starting the servers in their own windows
start "Seatwise API - http://localhost:4000" /d "%~dp0backend" cmd /k npm run dev
start "Seatwise app - http://localhost:5173" /d "%~dp0frontend" cmd /k npm run dev

echo.
echo   API   http://localhost:4000/api/health
echo   App   http://localhost:5173
echo.
echo   Sign in as admin@example.com / Admin123!  or  user@example.com / User1234!
echo   Close the two server windows to stop everything.
echo.
ping -n 5 127.0.0.1 >nul
start "" http://localhost:5173
exit /b 0

:fail
echo.
echo A step above failed. Fix it and run this again.
pause
exit /b 1
