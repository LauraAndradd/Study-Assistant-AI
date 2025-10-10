// TypeScript interfaces for the StudyAI application

export interface Flashcard {
  question: string;
  answer: string;
  id?: string;
  isLearned?: boolean;
}

export interface TextAnalysisRequest {
  text: string;
}

export interface TextAnalysisResponse {
  summary: string;
  flashcards: Flashcard[];
  id?: string; // ID returned by backend for future reference
}

export interface AudioResponse {
  audioUrl: string;
}

export interface AnalyzedText {
  id: string;
  originalText: string;
  summary: string;
  flashcards: Flashcard[];
  audioUrl?: string;
  createdAt: Date;
  title: string; // First words of the original text
  keywords?: string[]; // Keywords extracted from the text
}

// Loading states
export interface LoadingState {
  isAnalyzing: boolean;
  isLoadingAudio: boolean;
  isLoadingFlashcards: boolean;
}

// API Error interface
export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

// Learning progress for flashcards
export interface LearningProgress {
  totalCards: number;
  learnedCards: number;
  percentage: number;
}