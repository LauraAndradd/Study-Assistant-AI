# Study Assistant API - Development Guide

## Commands

### Development
- **Start Both Services**: `./start-dev.sh` (from project root)
- **Start Backend Only**: `dotnet run` (from backend/API)
- **Start Frontend Only**: `npm run dev` (from frontend)
- **Build Backend**: `dotnet build`
- **Watch Backend**: `dotnet watch run`

### Testing
- **Run Tests**: `dotnet test` (when tests are added)
- **Check Code**: `dotnet build --no-restore`

### Configuration
- **Backend Port**: 5433 (custom port to avoid conflicts)
- **Frontend Port**: 8080 (standardized)
- **API Base URL**: `http://localhost:5433/api`

### Prerequisites
- .NET 9.0 or later
- Node.js and npm
- All dependencies installed

## Endpoints
- POST `/api/text/analyze` - Analyze text and generate summary + flashcards
- GET `/api/flashcards/{id}` - Get flashcards for analysis ID
- GET `/api/audio/{id}` - Get audio URL for analysis ID