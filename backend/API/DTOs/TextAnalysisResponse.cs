namespace StudyAssistant.API.DTOs;

public class TextAnalysisResponse
{
    public string Summary { get; set; } = string.Empty;
    public List<Flashcard> Flashcards { get; set; } = new();
    public string? Id { get; set; }
}