@echo off
cd /d "%~dp0"
set /p carpeta=Ruta de carpeta con archivos Excel: 
python convertir.py "%carpeta%"
pause
