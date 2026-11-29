#!/usr/bin/env bash

# SpendWise Local One-Click Startup Script
set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$PROJECT_ROOT/backend"
FRONTEND_DIR="$PROJECT_ROOT/frontend"

echo "========================================="
echo "   🚀 Starting SpendWise (Offline / Dev)  "
echo "========================================="

# 1. Kill any stale processes on 8080 or 5173
lsof -ti :8080 | xargs kill -9 2>/dev/null || true
lsof -ti :5173 | xargs kill -9 2>/dev/null || true

# 2. Start Backend
echo "Starting Spring Boot Backend on http://localhost:8080..."
cd "$BACKEND_DIR"
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev > "$PROJECT_ROOT/backend.log" 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID (Logs: backend.log)"

# 3. Wait for backend to be ready
echo "Waiting for Backend to initialize..."
for i in {1..30}; do
    if curl -s http://localhost:8080/api/health | grep -q "UP"; then
        echo "✅ Backend is healthy and ready!"
        break
    fi
    sleep 1
done

# 4. Start Frontend
echo "Starting React Frontend on http://localhost:5173..."
cd "$FRONTEND_DIR"
npm run dev -- --port 5173 --strictPort > "$PROJECT_ROOT/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID (Logs: frontend.log)"

sleep 2

# 5. Open in default browser
open "http://localhost:5173" 2>/dev/null || true

echo "========================================="
echo "   ✨ SpendWise is running!              "
echo "   URL: http://localhost:5173            "
echo "   Press Ctrl+C to stop both servers     "
echo "========================================="

# Trap exit signals to clean up background processes
trap "echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true; exit" SIGINT SIGTERM

wait
