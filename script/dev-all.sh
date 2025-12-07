#!/bin/bash
# Start both backend and frontend in parallel

echo "Starting backend server (port 3000)..."
NODE_ENV=development PORT=3000 npx tsx server/index.ts &
BACKEND_PID=$!

sleep 2

echo "Starting frontend server (port 5000)..."
npx vite dev --port 5000 &
FRONTEND_PID=$!

# Handle signals to kill both processes
trap "kill $BACKEND_PID $FRONTEND_PID" EXIT

# Wait for both processes
wait
