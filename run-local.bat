@echo off
setlocal

REM Root directory of the repo
set "ROOT=%~dp0"

REM Database connection details (matches Server/db.js)
set "DB_NAME=GPS Staff Attendance"
set "DB_USER=postgres"
set "DB_PASSWORD=magdanny"
set "DB_HOST=localhost"
set "DB_PORT=5432"

REM Optional: configure your local PostgreSQL binaries/data directory
REM Example:
REM set "PG_BIN=C:\Program Files\PostgreSQL\16\bin"
REM set "PGDATA=C:\Program Files\PostgreSQL\16\data"

REM Optional: run npm install before starting (set to 1 to enable)
set "RUN_NPM_INSTALL=0"

echo Starting PostgreSQL (if PG_BIN and PGDATA are configured)...
if defined PG_BIN if defined PGDATA (
  "%PG_BIN%\pg_ctl.exe" -D "%PGDATA%" -l "%ROOT%postgres.log" start
) else (
  echo PG_BIN or PGDATA not set. Skipping postgres start.
)

echo.
echo Starting server on http://localhost:3000 ...
start "Staff Server" cmd /k "cd /d %ROOT%Server && node server.js"

echo.
echo Starting client on http://localhost:5173 ...
if "%RUN_NPM_INSTALL%"=="1" (
  start "Staff Client" cmd /k "cd /d %ROOT%Client && npm install && npm run dev"
) else (
  start "Staff Client" cmd /k "cd /d %ROOT%Client && npm run dev"
)

echo.
echo Local services launched. Database settings:
echo   DB_NAME=%DB_NAME%
echo   DB_USER=%DB_USER%
echo   DB_PASSWORD=%DB_PASSWORD%
echo   DB_HOST=%DB_HOST%
echo   DB_PORT=%DB_PORT%
echo.
pause
