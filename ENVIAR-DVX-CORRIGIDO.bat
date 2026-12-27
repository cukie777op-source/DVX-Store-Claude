@echo off
setlocal EnableExtensions
title ENVIAR DVX STORE - GitHub

set "REPO_URL=https://github.com/cukie777op-source/DVX-Store-Claude.git"
set "BRANCH=main"
set "SOURCE=%~dp0"
rem Remove the final backslash to avoid quote parsing problems with paths containing spaces.
if "%SOURCE:~-1%"=="\" set "SOURCE=%SOURCE:~0,-1%"
set "WORK=%TEMP%\DVX-Store-Claude-upload"
set "LOG=%TEMP%\DVX-Store-copy.log"

echo.
echo ================================================
echo          ENVIAR DVX STORE PARA O GITHUB
echo ================================================
echo.
echo Repositorio: cukie777op-source/DVX-Store-Claude
echo Pasta local: "%SOURCE%"
echo Log da copia: "%LOG%"
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Git nao foi encontrado.
    echo Instale o Git: https://git-scm.com/downloads
    pause
    exit /b 1
)

if not exist "%SOURCE%\package.json" (
    echo [ERRO] Nao encontrei package.json nesta pasta.
    echo Coloque este BAT na pasta principal do projeto.
    pause
    exit /b 1
)

echo [1/5] Preparando uma copia limpa do repositorio...
if exist "%WORK%" rmdir /s /q "%WORK%"

git clone "%REPO_URL%" "%WORK%"
if errorlevel 1 (
    echo.
    echo [ERRO] Nao foi possivel clonar o repositorio.
    echo Verifique internet, endereco e autenticacao do GitHub.
    pause
    exit /b 1
)

echo.
echo [2/5] Copiando os arquivos do projeto...
echo A saida detalhada sera exibida abaixo e salva no log.
echo.

if exist "%LOG%" del "%LOG%" >nul 2>&1

robocopy "%SOURCE%" "%WORK%" /E /COPY:DAT /DCOPY:DAT /R:1 /W:1 /XJ /XD ".git" "node_modules" "dist" ".vercel" /XF ".env" ".env.*" "*.log" /TEE /LOG:"%LOG%"
set "ROBO_RESULT=%ERRORLEVEL%"

echo.
echo Codigo retornado pelo Robocopy: %ROBO_RESULT%
if %ROBO_RESULT% GEQ 8 (
    echo.
    echo [ERRO] A copia falhou. O log completo esta em:
    echo "%LOG%"
    echo.
    echo Envie esse arquivo para identificar o problema.
    pause
    exit /b 1
)

cd /d "%WORK%"
if errorlevel 1 (
    echo [ERRO] Nao foi possivel acessar a pasta temporaria.
    pause
    exit /b 1
)

echo.
echo [3/5] Preparando o Git...
git checkout -B "%BRANCH%"
if errorlevel 1 (
    echo [ERRO] Nao foi possivel preparar a branch %BRANCH%.
    pause
    exit /b 1
)

git add -A
if errorlevel 1 (
    echo [ERRO] O Git nao conseguiu adicionar os arquivos.
    pause
    exit /b 1
)

git diff --cached --quiet
if not errorlevel 1 (
    echo.
    echo [OK] O repositorio ja esta atualizado. Nada novo para enviar.
    pause
    exit /b 0
)

echo.
echo [4/5] Criando commit...
git -c user.name="DVX Store Upload" -c user.email="dvx-upload@users.noreply.github.com" commit -m "Atualiza projeto DVX Store"
if errorlevel 1 (
    echo [ERRO] Nao foi possivel criar o commit.
    pause
    exit /b 1
)

echo.
echo [5/5] Enviando para o GitHub...
git push -u origin "%BRANCH%"
if errorlevel 1 (
    echo.
    echo [ERRO] O envio falhou. Confira autenticacao ou limites de tamanho do GitHub.
    pause
    exit /b 1
)

echo.
echo ================================================
echo                 ENVIO CONCLUIDO!
echo ================================================
echo https://github.com/cukie777op-source/DVX-Store-Claude
echo.
pause
exit /b 0
