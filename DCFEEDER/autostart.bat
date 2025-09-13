@echo off
setlocal

REM Proje dizini olarak bulunduğun klasörü kullan
set "PROJECT_DIR=%~dp0"
cd /d "%PROJECT_DIR%"

REM npm run dev
echo.
echo Gelistirme sunucusu baslatiliyor...
call npm run dev

endlocal
