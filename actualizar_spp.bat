@echo off
cd /d "%~dp0"
set /p archivo=Ruta del Excel exportado Matriz SPP-PVD: 
python scripts\actualizar_spp.py --xlsx "%archivo%"
pause
