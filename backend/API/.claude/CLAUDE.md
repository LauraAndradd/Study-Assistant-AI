# Study Assistant API - Development Guide

## Commands

### Development
- **Start Backend**: `dotnet run`
- **Build Backend**: `dotnet build`
- **Watch Backend**: `dotnet watch run`

### Testing
- **Run Tests**: `dotnet test` (when tests are added)
- **Check Code**: `dotnet build --no-restore`

### Configuration
- **Backend Port**: 5000 (default ASP.NET Core)
- **Frontend Port**: 8080 (Vite)
- **API Base URL**: `http://localhost:5000/api`

## Endpoints
- POST `/api/text/analyze` - Analyze text and generate summary + flashcards
- GET `/api/flashcards/{id}` - Get flashcards for analysis ID
- GET `/api/audio/{id}` - Get audio URL for analysis ID