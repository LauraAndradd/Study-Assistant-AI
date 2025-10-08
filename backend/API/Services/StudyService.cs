using StudyAssistant.API.DTOs;
using System.Text.RegularExpressions;

namespace StudyAssistant.API.Services;

public class StudyService : IStudyService
{
    private readonly Dictionary<string, TextAnalysisResponse> _analysisCache = new();

    public async Task<TextAnalysisResponse> AnalyzeTextAsync(TextAnalysisRequest request)
    {
        await Task.Delay(500); // Simulate processing time

        var id = Guid.NewGuid().ToString();

        // Extract key concepts and generate better content
        var keyPhrases = ExtractKeyPhrases(request.Text);
        var sentences = SplitIntoSentences(request.Text);

        var flashcards = GenerateFlashcards(request.Text, keyPhrases);
        var summary = GenerateSummary(request.Text, sentences);

        var response = new TextAnalysisResponse
        {
            Id = id,
            Summary = summary,
            Flashcards = flashcards
        };

        _analysisCache[id] = response;
        return response;
    }

    private List<string> ExtractKeyPhrases(string text)
    {
        // Simple keyword extraction - in production, use NLP libraries
        var words = Regex.Matches(text.ToLower(), @"\b[a-zA-ZÀ-ÿ]{4,}\b")
            .Cast<Match>()
            .Select(m => m.Value)
            .Where(w => !IsStopWord(w))
            .GroupBy(w => w)
            .OrderByDescending(g => g.Count())
            .Take(5)
            .Select(g => g.Key)
            .ToList();

        return words;
    }

    private bool IsStopWord(string word)
    {
        var stopWords = new HashSet<string>
        {
            "para", "com", "uma", "que", "por", "mais", "como", "quando", "onde",
            "porque", "pode", "deve", "muito", "todos", "entre", "sobre", "até"
        };
        return stopWords.Contains(word.ToLower());
    }

    private List<string> SplitIntoSentences(string text)
    {
        return text.Split(new[] { '.', '!', '?' }, StringSplitOptions.RemoveEmptyEntries)
                   .Select(s => s.Trim())
                   .Where(s => s.Length > 10)
                   .ToList();
    }

    private string GenerateSummary(string text, List<string> sentences)
    {
        if (text.Length <= 200)
            return text;

        // Take first sentence and most important sentences
        var summary = sentences.FirstOrDefault() ?? "";

        if (sentences.Count > 3)
        {
            var middleSentence = sentences[sentences.Count / 2];
            var lastSentence = sentences.Last();
            summary += $" {middleSentence} {lastSentence}";
        }

        return summary.Length > 500 ? summary.Substring(0, 500) + "..." : summary;
    }

    private List<Flashcard> GenerateFlashcards(string text, List<string> keyPhrases)
    {
        var flashcards = new List<Flashcard>();
        var sentences = SplitIntoSentences(text);

        // Generate concept-based flashcards
        foreach (var phrase in keyPhrases.Take(3))
        {
            var relatedSentence = sentences.FirstOrDefault(s =>
                s.ToLower().Contains(phrase.ToLower()));

            if (!string.IsNullOrEmpty(relatedSentence))
            {
                flashcards.Add(new Flashcard
                {
                    Id = Guid.NewGuid().ToString(),
                    Question = $"O que significa '{phrase}' no contexto do texto?",
                    Answer = relatedSentence.Trim(),
                    IsLearned = false
                });
            }
        }

        // Generate definition flashcards
        if (sentences.Count > 0)
        {
            flashcards.Add(new Flashcard
            {
                Id = Guid.NewGuid().ToString(),
                Question = "Qual é a ideia principal deste texto?",
                Answer = sentences.First().Trim(),
                IsLearned = false
            });
        }

        // Generate application flashcards
        if (keyPhrases.Any())
        {
            flashcards.Add(new Flashcard
            {
                Id = Guid.NewGuid().ToString(),
                Question = $"Como você aplicaria o conceito de '{keyPhrases.First()}' na prática?",
                Answer = "Identifique situações reais onde este conceito se aplica e crie exemplos específicos baseados no contexto estudado.",
                IsLearned = false
            });
        }

        return flashcards.Take(5).ToList(); // Limit to 5 flashcards
    }

    public async Task<List<Flashcard>> GetFlashcardsAsync(string id)
    {
        await Task.Delay(100);

        if (_analysisCache.ContainsKey(id))
        {
            return _analysisCache[id].Flashcards;
        }

        return new List<Flashcard>();
    }

    public async Task<AudioResponse> GetAudioAsync(string id)
    {
        await Task.Delay(1000); // Simulate audio generation time

        if (_analysisCache.ContainsKey(id))
        {
            // In production, this would generate actual audio using TTS services
            // For now, simulate audio generation with a mock URL
            return new AudioResponse
            {
                AudioUrl = $"data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmUdCDGH0fPTgjMGHm7A7+OZSA0PVqzn77dhGgU7k9n41H4yBSV+zPLaizsIGGq+8+OWTQwLUarm7blmHgg2jdXzzn0vBSF8yO/emkULElyx6OyrWBUIQ5zd8sFuIAU3jNDy0oQ2Bhxqvu7mnEoODlOq5O2+ZhwIOIvU8s5+LwUhfcjv3ppFCxJcsejoq1gVCEOc3fLBbiAFN4zQ8tKENgYcar7u5pxKDg5TquTtv2YcCDiL1PLOfS8FIX3I796aRQsSXLHo6KtYFQhDnN3ywW4gBTeM0PLShDYGHGq+7uacSg4OU6rk7b9mHAg4i9TyznM="
            };
        }

        // Return empty audio URL for non-existent analysis
        return new AudioResponse
        {
            AudioUrl = ""
        };
    }
}