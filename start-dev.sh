#!/bin/bash

# Study Assistant - Development Startup Script
# Ensures proper encoding and validates prerequisites

set -e  # Exit on any error

echo "🚀 Starting Study Assistant Development Environment..."

# Function to kill background processes on script exit
cleanup() {
    echo ""
    echo "🛑 Stopping development servers..."
    if [[ -n "$BACKEND_PID" ]]; then
        kill $BACKEND_PID 2>/dev/null || true
    fi
    if [[ -n "$FRONTEND_PID" ]]; then
        kill $FRONTEND_PID 2>/dev/null || true
    fi
    echo "✅ Cleanup completed"
    exit 0
}

# Set up cleanup on script exit
trap cleanup SIGINT SIGTERM EXIT

# Validate prerequisites
echo "🔍 Validating prerequisites..."

# Check if required tools are installed
if ! command -v dotnet &> /dev/null; then
    echo "❌ .NET is not installed. Please install .NET 9.0 or later"
    echo "   Download from: https://dotnet.microsoft.com/download"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js"
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm"
    exit 1
fi

# Check if directories exist
if [[ ! -d "backend/API" ]]; then
    echo "❌ Backend directory not found. Please run this script from the project root"
    exit 1
fi

if [[ ! -d "frontend" ]]; then
    echo "❌ Frontend directory not found. Please run this script from the project root"
    exit 1
fi

# Check if frontend dependencies are installed
if [[ ! -d "frontend/node_modules" ]]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
fi

# Check if ports are available
echo "🔍 Checking port availability..."

if lsof -Pi :5433 -sTCP:LISTEN -t >/dev/null ; then
    echo "❌ Port 5433 is already in use. Please stop the process using this port:"
    lsof -Pi :5433 -sTCP:LISTEN
    echo "You can kill it with: kill -9 \$(lsof -ti :5433)"
    exit 1
fi

if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null ; then
    echo "❌ Port 8080 is already in use. Please stop the process using this port:"
    lsof -Pi :8080 -sTCP:LISTEN
    echo "You can kill it with: kill -9 \$(lsof -ti :8080)"
    exit 1
fi

echo "✅ All prerequisites validated"

# Start Backend
echo "📦 Starting Backend (ASP.NET Core) on port 5433..."
cd backend/API
dotnet run --urls="http://localhost:5433" &
BACKEND_PID=$!
cd ../..

echo "⏱️  Waiting for backend to start..."
sleep 5

# Check if backend started successfully
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ Backend failed to start"
    exit 1
fi

# Start Frontend
echo "🎨 Starting Frontend (Vite) on port 8080..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "⏱️  Waiting for frontend to start..."
sleep 3

# Check if frontend started successfully
if ! kill -0 $FRONTEND_PID 2>/dev/null; then
    echo "❌ Frontend failed to start"
    exit 1
fi

echo ""
echo "✅ Development servers started successfully!"
echo "📊 Backend:  http://localhost:5433"
echo "🎯 Frontend: http://localhost:8080"
echo "📚 Swagger:  http://localhost:5433/swagger"
echo ""
echo "💡 Press Ctrl+C to stop both servers"

# Wait for processes
wait $BACKEND_PID $FRONTEND_PID