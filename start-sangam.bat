@echo off
title Sangam AI - Nirman Lab Companion
echo Starting Sangam AI on http://127.0.0.1:4173 ...
python "%~dp0server.py" --port 4173 --open
pause
