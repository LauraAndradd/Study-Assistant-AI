// API service for communicating with ASP.NET Core Web API

import { TextAnalysisRequest, TextAnalysisResponse, Flashcard, AudioResponse, ApiError } from '../types';

// Configure your API base URL here
const API_BASE_URL = 'http://localhost:5433/api'; // Custom port to avoid conflicts

class ApiService {
  private async makeRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error occurred' }));
        throw new ApiError(`HTTP ${response.status}: ${errorData.message || response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      // Handle network errors or other issues
      throw new ApiError(
        error instanceof Error ? error.message : 'Network error occurred'
      );
    }
  }

  /**
   * Analyze text to generate summary and flashcards
   * POST /api/text/analyze
   */
  async analyzeText(request: TextAnalysisRequest): Promise<TextAnalysisResponse> {
    return this.makeRequest<TextAnalysisResponse>('/text/analyze', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  /**
   * Get flashcards for a specific text ID
   * GET /api/flashcards/{id}
   */
  async getFlashcards(id: string): Promise<Flashcard[]> {
    return this.makeRequest<Flashcard[]>(`/flashcards/${id}`);
  }

  /**
   * Generate and get audio URL for a text
   * GET /api/audio/{id}
   */
  async getAudio(id: string): Promise<AudioResponse> {
    return this.makeRequest<AudioResponse>(`/audio/${id}`);
  }
}

// Export singleton instance
export const apiService = new ApiService();
export { ApiError };