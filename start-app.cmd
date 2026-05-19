@echo off
cd /d "%~dp0"
title Concert Cost Tracker

if not exist "node_modules\" (
  echo Installing dependencies first - this may take a few minutes...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo Install failed. Check the errors above.
    goto :done
  )
)

if not exist ".env.local" (
  echo.
  echo NOTE: .env.local was not found.
  echo Copy .env.local.example to .env.local and add your Supabase keys.
  echo.
  timeout /t 4 /nobreak >nul
)

netstat -ano 2>nul | findstr /C:":3000 " | findstr /C:"LISTENING" >nul 2>&1
if %errorlevel%==0 (
  echo.
  echo ============================================
  echo   Port 3000 is already in use
  echo ============================================
  echo.
  echo The app may ALREADY be running. Try this in your browser first:
  echo   http://localhost:3000
  echo.
  echo If that page loads, you do not need to start again.
  echo To start fresh: close the other black window running the server,
  echo then run this file again.
  echo.
  goto :done
)

echo.
echo ============================================
echo   Concert Cost Tracker
echo ============================================
echo.
echo Starting the server...
echo When you see "Ready" below, open:
echo   http://localhost:3000
echo.
echo KEEP THIS WINDOW OPEN while using the app.
echo To stop: press Ctrl+C in this window.
echo.

call npm.cmd run dev

echo.
echo Server stopped. (If you pressed Ctrl+C, that is normal.)
goto :done

:done
echo.
echo Press any key to close this window...
pause >nul
