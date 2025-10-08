using Microsoft.AspNetCore.Mvc;
using StudyAssistant.API.DTOs;
using StudyAssistant.API.Services;
using System.ComponentModel.DataAnnotations;

namespace StudyAssistant.API.Controllers;

[ApiController]
[Route("api")]
public class StudyController : ControllerBase
{
    private readonly IStudyService _studyService;

    public StudyController(IStudyService studyService)
    {
        _studyService = studyService;
    }

    [HttpPost("text/analyze")]
    public async Task<ActionResult<TextAnalysisResponse>> AnalyzeText([FromBody] TextAnalysisRequest request)
    {
        try
        {
            // Validation
            if (request == null)
                return BadRequest("Request body is required");

            if (string.IsNullOrWhiteSpace(request.Text))
                return BadRequest("Text field is required");

            if (request.Text.Length < 10)
                return BadRequest("Text must be at least 10 characters long");

            if (request.Text.Length > 10000)
                return BadRequest("Text must not exceed 10,000 characters");

            var response = await _studyService.AnalyzeTextAsync(request);
            return Ok(response);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while analyzing the text", details = ex.Message });
        }
    }

    [HttpGet("flashcards/{id}")]
    public async Task<ActionResult<List<Flashcard>>> GetFlashcards(string id)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(id))
                return BadRequest("ID is required");

            if (!Guid.TryParse(id, out _))
                return BadRequest("Invalid ID format");

            var flashcards = await _studyService.GetFlashcardsAsync(id);

            if (!flashcards.Any())
                return NotFound("No flashcards found for the specified ID");

            return Ok(flashcards);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while retrieving flashcards", details = ex.Message });
        }
    }

    [HttpGet("audio/{id}")]
    public async Task<ActionResult<AudioResponse>> GetAudio(string id)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(id))
                return BadRequest("ID is required");

            if (!Guid.TryParse(id, out _))
                return BadRequest("Invalid ID format");

            var response = await _studyService.GetAudioAsync(id);

            if (string.IsNullOrEmpty(response.AudioUrl))
                return NotFound("No audio found for the specified ID");

            return Ok(response);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while retrieving audio", details = ex.Message });
        }
    }
}