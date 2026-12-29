# Starts the backend in the background and the frontend here. Ctrl+C stops both.
$root = Split-Path $PSScriptRoot
$api = Start-Process -PassThru -NoNewWindow -WorkingDirectory "$root\backend" "$root\backend\.venv\Scripts\python.exe" -ArgumentList "-m uvicorn app.main:app --app-dir src --port 8000"
try { npm --prefix "$root\frontend" run dev } finally { Stop-Process -Id $api.Id -ErrorAction SilentlyContinue }
