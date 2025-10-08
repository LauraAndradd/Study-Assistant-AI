#!/bin/bash

# Study Assistant - Development Startup Script

echo "🚀 Starting Study Assistant Development Environment..."

# Function to kill background processes on script exit
cleanup() {
    echo "🛑 Stopping development servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

# Set up cleanup on script exit
trap cleanup SIGINT SIGTERM

# Start Backend
echo "📦 Starting Backend (ASP.NET Core)..."
cd backend/API
dotnet run --urls="http://localhost:5000" &
BACKEND_PID=$!
cd ../..

# Wait a moment for backend to start
sleep 3

# Start Frontend
echo "🎨 Starting Frontend (Vite)..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Development servers started!"
echo "📊 Backend:  http://localhost:5000"
echo "🎯 Frontend: http://localhost:8080"
echo "📚 Swagger:  http://localhost:5000/swagger"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for processes
wait $BACKEND_PID $FRONTEND_PID