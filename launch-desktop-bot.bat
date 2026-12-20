@echo off
title Sangam AI - Floating Desktop Toggle
start "" pythonw "%~dp0desktop_companion.pyw"
if errorlevel 1 (
  python "%~dp0desktop_companion.pyw"
)
