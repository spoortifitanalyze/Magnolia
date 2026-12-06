@echo off
cd /d "%~dp0"
echo Magnolia preview running at http://localhost:8080  (admin: http://localhost:8080/admin/)
echo Close this window to stop.
start "" http://localhost:8080/
node tools\preview-server.js . 8080
