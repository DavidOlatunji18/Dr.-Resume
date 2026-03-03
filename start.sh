#!/bin/bash

ROOT="$(cd "$(dirname "$0")" && pwd)"

# Kill both servers on Ctrl+C
cleanup() {
  echo ""
  echo "Shutting down..."
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null
  exit 0
}
trap cleanup SIGINT SIGTERM

# Free ports if already in use
echo "Checking for processes on ports 8000 and 3000..."
lsof -ti tcp:8000 | xargs kill -9 2>/dev/null
lsof -ti tcp:3000 | xargs kill -9 2>/dev/null

# Start backend
echo "Starting backend..."
source "$ROOT/backend/venv/bin/activate"
cd "$ROOT/backend"
uvicorn main:app --reload &
BACKEND_PID=$!

# Start frontend
echo "Starting frontend..."
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "  Backend:  http://localhost:8000"
echo "  Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers."

wait
