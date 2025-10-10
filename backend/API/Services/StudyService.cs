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

        var summary = GenerateStructuredSummary(text, sentences);
        return summary;
    }

    private string GenerateStructuredSummary(string text, List<string> sentences)
    {
        // Analyze text characteristics
        var wordCount = text.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
        var isLongText = wordCount > 300;

        // Select important sentences using multiple criteria
        var importantSentences = SelectImportantSentences(sentences, text);

        if (isLongText)
        {
            return GenerateDetailedSummary(text, sentences, importantSentences);
        }
        else
        {
            return GenerateCompactSummary(text, sentences, importantSentences);
        }
    }

    private List<string> SelectImportantSentences(List<string> sentences, string fullText)
    {
        var scoredSentences = new List<(string sentence, double score)>();
        var allWords = fullText.ToLower().Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var wordFreq = allWords.GroupBy(w => w).ToDictionary(g => g.Key, g => g.Count());

        foreach (var sentence in sentences)
        {
            double score = 0;
            var sentenceWords = sentence.ToLower().Split(' ', StringSplitOptions.RemoveEmptyEntries);

            // Score based on word frequency and position
            foreach (var word in sentenceWords.Where(w => w.Length > 3 && !IsStopWord(w)))
            {
                if (wordFreq.ContainsKey(word))
                {
                    score += wordFreq[word];
                }
            }

            // Bonus for first and last sentences
            if (sentences.IndexOf(sentence) == 0) score += 10;
            if (sentences.IndexOf(sentence) == sentences.Count - 1) score += 5;

            // Bonus for sentences with numbers, dates, or key indicators
            if (sentence.Any(char.IsDigit)) score += 3;
            if (sentence.Contains("importante") || sentence.Contains("principal") ||
                sentence.Contains("conclusão") || sentence.Contains("resultado")) score += 5;

            // Penalty for very short sentences
            if (sentenceWords.Length < 5) score -= 2;

            scoredSentences.Add((sentence, score));
        }

        // Return top sentences, ensuring we get first sentence and maintain some order
        var topSentences = scoredSentences
            .OrderByDescending(s => s.score)
            .Take(Math.Max(3, sentences.Count / 3))
            .Select(s => s.sentence)
            .ToList();

        // Always include first sentence
        if (!topSentences.Contains(sentences.First()))
        {
            topSentences.Insert(0, sentences.First());
        }

        // Reorder by original appearance
        return topSentences.OrderBy(s => sentences.IndexOf(s)).ToList();
    }

    private string GenerateCompactSummary(string text, List<string> sentences, List<string> importantSentences)
    {
        // For shorter texts (< 300 words), create a concise but informative summary
        var summary = new List<string>();

        // Add the most important sentences, but limit to avoid being too long
        var selectedSentences = importantSentences.Take(3).ToList();

        foreach (var sentence in selectedSentences)
        {
            // Clean up the sentence
            var cleanSentence = sentence.Trim();
            if (!string.IsNullOrEmpty(cleanSentence))
            {
                summary.Add(cleanSentence);
            }
        }

        var result = string.Join(" ", summary);

        // Ensure summary is meaningful length (100-400 characters)
        if (result.Length < 100 && importantSentences.Count > selectedSentences.Count)
        {
            // Add one more sentence if too short
            var nextSentence = importantSentences.Skip(3).FirstOrDefault();
            if (!string.IsNullOrEmpty(nextSentence))
            {
                result += " " + nextSentence.Trim();
            }
        }

        return result.Length > 500 ? result.Substring(0, 497) + "..." : result;
    }

    private string GenerateDetailedSummary(string text, List<string> sentences, List<string> importantSentences)
    {
        // For longer texts (> 300 words), create a more structured summary
        var summary = new List<string>();

        // Introduction (main topic)
        summary.Add(sentences.First().Trim());

        // Key points (middle content)
        var middleSentences = importantSentences
            .Skip(1) // Skip first (already added)
            .Where(s => sentences.IndexOf(s) > 0 && sentences.IndexOf(s) < sentences.Count - 1)
            .Take(4)
            .ToList();

        summary.AddRange(middleSentences.Select(s => s.Trim()));

        // Conclusion (if available)
        var lastSentence = sentences.Last().Trim();
        if (!summary.Contains(lastSentence) &&
            (lastSentence.Contains("conclusão") || lastSentence.Contains("portanto") ||
             lastSentence.Contains("assim") || lastSentence.Contains("resultado")))
        {
            summary.Add(lastSentence);
        }

        var result = string.Join(" ", summary.Where(s => !string.IsNullOrWhiteSpace(s)));

        // Ensure summary is substantial but not too long (200-800 characters)
        if (result.Length < 200 && sentences.Count > summary.Count)
        {
            // Add more context if too brief
            var additionalSentences = importantSentences
                .Where(s => !summary.Contains(s.Trim()))
                .Take(2);

            foreach (var sentence in additionalSentences)
            {
                result += " " + sentence.Trim();
                if (result.Length > 600) break;
            }
        }

        return result.Length > 800 ? result.Substring(0, 797) + "..." : result;
    }

    private List<Flashcard> GenerateFlashcards(string text, List<string> keyPhrases)
    {
        var flashcards = new List<Flashcard>();
        var sentences = SplitIntoSentences(text);
        var textType = AnalyzeTextType(text);

        // Generate different types of questions based on content
        flashcards.AddRange(GenerateDefinitionQuestions(text, sentences, keyPhrases));
        flashcards.AddRange(GenerateComprehensionQuestions(text, sentences));
        flashcards.AddRange(GenerateAnalysisQuestions(text, sentences, keyPhrases, textType));
        flashcards.AddRange(GenerateApplicationQuestions(text, sentences, keyPhrases));
        flashcards.AddRange(GenerateFactualQuestions(text, sentences));

        // Return up to 5 most diverse and relevant flashcards
        return SelectBestFlashcards(flashcards, text).Take(5).ToList();
    }

    private string AnalyzeTextType(string text)
    {
        var lowerText = text.ToLower();

        if (lowerText.Contains("processo") || lowerText.Contains("etapa") || lowerText.Contains("passo"))
            return "process";
        if (lowerText.Contains("comparar") || lowerText.Contains("diferença") || lowerText.Contains("versus"))
            return "comparison";
        if (lowerText.Contains("história") || lowerText.Contains("período") || text.Any(char.IsDigit))
            return "historical";
        if (lowerText.Contains("conceito") || lowerText.Contains("definição") || lowerText.Contains("significa"))
            return "conceptual";

        return "general";
    }

    private List<Flashcard> GenerateDefinitionQuestions(string text, List<string> sentences, List<string> keyPhrases)
    {
        var flashcards = new List<Flashcard>();

        foreach (var phrase in keyPhrases.Take(2))
        {
            var contextSentences = sentences.Where(s => s.ToLower().Contains(phrase.ToLower())).ToList();
            if (contextSentences.Any())
            {
                var bestContext = contextSentences.OrderByDescending(s => s.Length).First();
                flashcards.Add(new Flashcard
                {
                    Id = Guid.NewGuid().ToString(),
                    Question = $"Baseado no texto, explique o conceito de '{phrase}' e sua importância.",
                    Answer = bestContext.Trim(),
                    IsLearned = false
                });
            }
        }

        return flashcards;
    }

    private List<Flashcard> GenerateComprehensionQuestions(string text, List<string> sentences)
    {
        var flashcards = new List<Flashcard>();

        // Main idea question
        flashcards.Add(new Flashcard
        {
            Id = Guid.NewGuid().ToString(),
            Question = "Qual é a principal mensagem ou tese defendida no texto?",
            Answer = sentences.First().Trim() + (sentences.Count > 1 ? " " + sentences.Skip(1).FirstOrDefault()?.Trim() : ""),
            IsLearned = false
        });

        // Conclusion/result question
        if (sentences.Count > 2)
        {
            var lastSentences = sentences.TakeLast(2).ToList();
            var conclusion = string.Join(" ", lastSentences.Select(s => s.Trim()));

            flashcards.Add(new Flashcard
            {
                Id = Guid.NewGuid().ToString(),
                Question = "Quais são as principais conclusões ou resultados apresentados no texto?",
                Answer = conclusion,
                IsLearned = false
            });
        }

        return flashcards;
    }

    private List<Flashcard> GenerateAnalysisQuestions(string text, List<string> sentences, List<string> keyPhrases, string textType)
    {
        var flashcards = new List<Flashcard>();

        if (textType == "process")
        {
            flashcards.Add(new Flashcard
            {
                Id = Guid.NewGuid().ToString(),
                Question = "Descreva as etapas ou processos mencionados no texto e sua sequência lógica.",
                Answer = ExtractProcessInformation(sentences),
                IsLearned = false
            });
        }
        else if (textType == "comparison")
        {
            flashcards.Add(new Flashcard
            {
                Id = Guid.NewGuid().ToString(),
                Question = "Quais são as principais diferenças ou semelhanças apresentadas no texto?",
                Answer = ExtractComparisonInformation(sentences),
                IsLearned = false
            });
        }
        else if (keyPhrases.Count > 1)
        {
            flashcards.Add(new Flashcard
            {
                Id = Guid.NewGuid().ToString(),
                Question = $"Como os conceitos '{keyPhrases[0]}' e '{keyPhrases[1]}' se relacionam segundo o texto?",
                Answer = FindRelationshipBetweenConcepts(sentences, keyPhrases[0], keyPhrases[1]),
                IsLearned = false
            });
        }

        return flashcards;
    }

    private List<Flashcard> GenerateApplicationQuestions(string text, List<string> sentences, List<string> keyPhrases)
    {
        var flashcards = new List<Flashcard>();

        if (keyPhrases.Any())
        {
            var contextSentence = sentences.FirstOrDefault(s => keyPhrases.Any(k => s.ToLower().Contains(k.ToLower())));
            if (contextSentence != null)
            {
                flashcards.Add(new Flashcard
                {
                    Id = Guid.NewGuid().ToString(),
                    Question = $"Dê um exemplo prático de como os conceitos do texto podem ser aplicados na vida real.",
                    Answer = $"Baseado no texto: {contextSentence.Trim()}",
                    IsLearned = false
                });
            }
        }

        return flashcards;
    }

    private List<Flashcard> GenerateFactualQuestions(string text, List<string> sentences)
    {
        var flashcards = new List<Flashcard>();

        // Look for sentences with specific facts, numbers, dates, names
        var factualSentences = sentences.Where(s =>
            s.Any(char.IsDigit) ||
            s.Contains("%") ||
            ContainsProperNouns(s) ||
            s.Length > 50
        ).ToList();

        foreach (var sentence in factualSentences.Take(2))
        {
            var question = GenerateFactualQuestion(sentence);
            if (!string.IsNullOrEmpty(question))
            {
                flashcards.Add(new Flashcard
                {
                    Id = Guid.NewGuid().ToString(),
                    Question = question,
                    Answer = sentence.Trim(),
                    IsLearned = false
                });
            }
        }

        return flashcards;
    }

    private bool ContainsProperNouns(string sentence)
    {
        // Simple heuristic: words that start with capital letter in middle of sentence
        var words = sentence.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return words.Skip(1).Any(w => char.IsUpper(w[0]) && w.Length > 2);
    }

    private string GenerateFactualQuestion(string sentence)
    {
        if (sentence.Any(char.IsDigit))
            return "Quais dados numéricos ou estatísticas são mencionados? Qual sua significância?";
        if (ContainsProperNouns(sentence))
            return "Quais nomes, lugares ou pessoas específicas são mencionados e qual seu papel?";
        if (sentence.Contains("causa") || sentence.Contains("porque") || sentence.Contains("resultado"))
            return "Quais relações de causa e efeito são estabelecidas no texto?";

        return "Quais fatos específicos são apresentados e como eles apoiam a argumentação?";
    }

    private string ExtractProcessInformation(List<string> sentences)
    {
        var processSentences = sentences.Where(s =>
            s.ToLower().Contains("primeiro") || s.ToLower().Contains("segundo") ||
            s.ToLower().Contains("etapa") || s.ToLower().Contains("passo") ||
            s.ToLower().Contains("depois") || s.ToLower().Contains("em seguida")
        ).ToList();

        return processSentences.Any() ? string.Join(" ", processSentences) : sentences.FirstOrDefault() ?? "";
    }

    private string ExtractComparisonInformation(List<string> sentences)
    {
        var comparisonSentences = sentences.Where(s =>
            s.ToLower().Contains("diferença") || s.ToLower().Contains("semelhança") ||
            s.ToLower().Contains("comparar") || s.ToLower().Contains("versus") ||
            s.ToLower().Contains("enquanto") || s.ToLower().Contains("porém")
        ).ToList();

        return comparisonSentences.Any() ? string.Join(" ", comparisonSentences) : sentences.FirstOrDefault() ?? "";
    }

    private string FindRelationshipBetweenConcepts(List<string> sentences, string concept1, string concept2)
    {
        var relationshipSentence = sentences.FirstOrDefault(s =>
            s.ToLower().Contains(concept1.ToLower()) && s.ToLower().Contains(concept2.ToLower())
        );

        if (relationshipSentence != null)
            return relationshipSentence;

        // Find sentences that mention either concept
        var relevantSentences = sentences.Where(s =>
            s.ToLower().Contains(concept1.ToLower()) || s.ToLower().Contains(concept2.ToLower())
        ).Take(2).ToList();

        return string.Join(" ", relevantSentences);
    }

    private List<Flashcard> SelectBestFlashcards(List<Flashcard> allFlashcards, string originalText)
    {
        // Score flashcards based on quality criteria
        var scoredFlashcards = allFlashcards.Select(fc => new
        {
            Flashcard = fc,
            Score = ScoreFlashcard(fc, originalText)
        }).OrderByDescending(x => x.Score).ToList();

        // Ensure variety in question types
        var selectedCards = new List<Flashcard>();
        var usedTypes = new HashSet<string>();

        foreach (var scored in scoredFlashcards)
        {
            var questionType = GetQuestionType(scored.Flashcard.Question);
            if (!usedTypes.Contains(questionType) || selectedCards.Count < 3)
            {
                selectedCards.Add(scored.Flashcard);
                usedTypes.Add(questionType);
            }
        }

        return selectedCards;
    }

    private double ScoreFlashcard(Flashcard flashcard, string originalText)
    {
        double score = 0;

        // Prefer questions with specific content from the text
        if (flashcard.Answer.Length > 50) score += 2;
        if (flashcard.Answer.Length > 100) score += 1;

        // Prefer questions that reference specific concepts
        if (flashcard.Question.Contains("'")) score += 1;

        // Prefer factual or analysis questions over generic ones
        if (flashcard.Question.Contains("específ") || flashcard.Question.Contains("exemplo")) score += 2;
        if (flashcard.Question.Contains("como") || flashcard.Question.Contains("por que")) score += 1;

        return score;
    }

    private string GetQuestionType(string question)
    {
        if (question.Contains("conceito") || question.Contains("significa")) return "definition";
        if (question.Contains("principal") || question.Contains("tese")) return "comprehension";
        if (question.Contains("como") || question.Contains("relacion")) return "analysis";
        if (question.Contains("exemplo") || question.Contains("prática")) return "application";
        if (question.Contains("dados") || question.Contains("fatos")) return "factual";

        return "general";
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