using System.ComponentModel.DataAnnotations;

namespace StudyAssistant.API.DTOs;

public class TextAnalysisRequest
{
    [Required(ErrorMessage = "Text is required")]
    [MinLength(10, ErrorMessage = "Text must be at least 10 characters long")]
    [MaxLength(10000, ErrorMessage = "Text must not exceed 10,000 characters")]
    public string Text { get; set; } = string.Empty;
}