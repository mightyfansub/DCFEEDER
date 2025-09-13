@echo off
setlocal

REM Proje dizini olarak bulunduğun klasörü kullan
set "PROJECT_DIR=%~dp0"
cd /d "%PROJECT_DIR%"

REM Node kurulu mu kontrol et
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Node.js bulunamadi. Kuruluma baslaniyor...

    set "NODE_INSTALLER=%TEMP%\node-setup.msi"
    powershell -Command "Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.12.2/node-v20.12.2-x64.msi' -OutFile '%NODE_INSTALLER%'"
    msiexec /i "%NODE_INSTALLER%" /quiet /norestart

    REM Ortama eklemek için bekle
    echo Kurulum tamamlandi. Degisikliklerin aktif olmasi icin pencereyi kapatip yeniden acmaniz gerekebilir.
    pause
    exit /b
) else (
    echo Node.js zaten kurulu.
)

REM npm install
echo.
echo Bagimliliklar yukleniyor...
call npm install

REM npm install concurrently
echo.
echo concurrently yukleniyor...
call npm install concurrently -g

REM npm run dev
echo.
echo Gelistirme sunucusu baslatiliyor...
call npm run dev

endlocal
