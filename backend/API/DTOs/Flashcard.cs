namespace StudyAssistant.API.DTOs;

public class Flashcard
{
    public string Question { get; set; } = string.Empty;
    public string Answer { get; set; } = string.Empty;
    public string? Id { get; set; }
    public bool? IsLearned { get; set; }
}