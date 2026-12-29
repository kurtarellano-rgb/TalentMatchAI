@echo off
setlocal
cd /d "%~dp0"
if not exist "backend\.env" (
  node setup.cjs
  echo Edit backend\.env before starting.
  exit /b 1
)
set "profiles=local"
if /i "%~1"=="live" set "profiles=local,live"
pushd frontend
if not exist node_modules\.bin\vite.cmd (
  call npm.cmd ci
  if errorlevel 1 exit /b 1
)
start "KensAI frontend" cmd /k npm.cmd run dev
popd
cd backend
echo Once BackendApplication has started, open http://127.0.0.1:5173
call mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=%profiles%"
