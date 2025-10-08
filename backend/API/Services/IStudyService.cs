using StudyAssistant.API.DTOs;

namespace StudyAssistant.API.Services;

public interface IStudyService
{
    Task<TextAnalysisResponse> AnalyzeTextAsync(TextAnalysisRequest request);
    Task<List<Flashcard>> GetFlashcardsAsync(string id);
    Task<AudioResponse> GetAudioAsync(string id);
}