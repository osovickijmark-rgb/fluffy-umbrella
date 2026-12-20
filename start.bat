@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"
title Twinfy - запуск проекта
echo ==============================================
echo   Twinfy: запуск мобильной версии
echo ==============================================
where node >nul 2>&1 || goto nodeError
where npm >nul 2>&1 || goto nodeError
node -e "const [major,minor]=process.versions.node.split('.').map(Number);if(major<20||(major===20&&minor<9))process.exit(1)" || goto nodeError
node -v
if exist ".env.local" goto config
echo Выберите базу данных PostgreSQL:
echo   1 - Docker Desktop, контейнер twinfy-db
echo   2 - Локальный Postgres, база app_db
echo   3 - Своя строка подключения
choice /c 123 /n /m "Ваш выбор [1/2/3]: "
if errorlevel 3 goto custom
if errorlevel 2 goto local
where docker >nul 2>&1 || goto dockerError
docker info >nul 2>&1 || goto dockerError
>".env.local" echo TWINFY_DOCKER=1
>>".env.local" echo DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
goto config
:local
>".env.local" echo DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
goto config
:custom
set "TW_URL="
set /p "TW_URL=Введите DATABASE_URL: "
node -e "const s=process.env.TW_URL;if(!s||!['postgresql:','postgres:'].includes(new URL(s).protocol))process.exit(1);require('fs').writeFileSync('.env.local','DATABASE_URL='+s.replaceAll('$','\\$')+'\n')" || goto dbError
set "TW_URL="
:config
set "DATABASE_URL="
findstr /b /c:"DATABASE_URL=" .env.local >nul || goto dbError
findstr /x /c:"TWINFY_DOCKER=1" .env.local >nul || goto install
docker info >nul 2>&1 || goto dockerError
docker start twinfy-db >nul 2>&1
if errorlevel 1 docker run -d --name twinfy-db -p 127.0.0.1:5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=app_db postgres:16 || goto dockerError
echo Ожидаю готовности PostgreSQL...
for /l %%i in (1,1,60) do (
  docker exec twinfy-db pg_isready -h 127.0.0.1 -U postgres -d app_db >nul 2>&1 && goto install
  timeout /t 1 /nobreak >nul
)
goto dbError
:install
if exist node_modules\.bin\next.cmd if exist node_modules\.bin\drizzle-kit.cmd if exist node_modules\@fontsource-variable\manrope goto schema
echo Устанавливаю зависимости...
call npm ci --include=dev || goto failed
:schema
echo Проверяю таблицы базы данных...
call npx drizzle-kit push --config=drizzle.config.ts || goto dbError
echo Запускаю http://localhost:3000. Для остановки нажмите Ctrl+C.
start "" /b powershell -NoProfile -Command "for($i=0;$i -lt 90;$i++){try{if((Invoke-WebRequest -UseBasicParsing -TimeoutSec 4 http://localhost:3000/api/health).StatusCode -eq 200){Start-Process 'http://localhost:3000';break}}catch{};Start-Sleep -Seconds 1}"
call npm run dev -- --port 3000
if errorlevel 1 goto failed
exit /b 0
:nodeError
echo Установите Node.js LTS 22 или новее с https://nodejs.org
goto failed
:dockerError
echo Проверьте Docker Desktop, контейнер twinfy-db и порт 5432.
goto failed
:dbError
echo Проверьте DATABASE_URL в .env.local, наличие базы и доступность PostgreSQL.
:failed
echo Запуск не выполнен. См. сообщение выше.
pause
exit /b 1
