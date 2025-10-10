// React Context for managing analyzed texts and application state

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AnalyzedText, LoadingState, LearningProgress } from '../types';

interface StudyState {
  analyzedTexts: AnalyzedText[];
  currentAnalysis: AnalyzedText | null;
  loadingState: LoadingState;
}

type StudyAction =
  | { type: 'ADD_ANALYZED_TEXT'; payload: AnalyzedText }
  | { type: 'SET_CURRENT_ANALYSIS'; payload: AnalyzedText | null }
  | { type: 'UPDATE_FLASHCARD_STATUS'; payload: { textId: string; flashcardIndex: number; isLearned: boolean } }
  | { type: 'SET_AUDIO_URL'; payload: { textId: string; audioUrl: string } }
  | { type: 'SET_LOADING_ANALYSIS'; payload: boolean }
  | { type: 'SET_LOADING_AUDIO'; payload: boolean }
  | { type: 'SET_LOADING_FLASHCARDS'; payload: boolean }
  | { type: 'UPDATE_ANALYZED_TEXT'; payload: AnalyzedText }
  | { type: 'CLEAR_ALL_DATA' };

const initialState: StudyState = {
  analyzedTexts: [],
  currentAnalysis: null,
  loadingState: {
    isAnalyzing: false,
    isLoadingAudio: false,
    isLoadingFlashcards: false,
  },
};

function studyReducer(state: StudyState, action: StudyAction): StudyState {
  switch (action.type) {
    case 'ADD_ANALYZED_TEXT':
      return {
        ...state,
        analyzedTexts: [action.payload, ...state.analyzedTexts],
        currentAnalysis: action.payload,
      };

    case 'SET_CURRENT_ANALYSIS':
      return {
        ...state,
        currentAnalysis: action.payload,
      };

    case 'UPDATE_FLASHCARD_STATUS':
      const updatedTexts = state.analyzedTexts.map(text => {
        if (text.id === action.payload.textId) {
          const updatedFlashcards = [...text.flashcards];
          updatedFlashcards[action.payload.flashcardIndex] = {
            ...updatedFlashcards[action.payload.flashcardIndex],
            isLearned: action.payload.isLearned,
          };
          return { ...text, flashcards: updatedFlashcards };
        }
        return text;
      });

      return {
        ...state,
        analyzedTexts: updatedTexts,
        currentAnalysis: state.currentAnalysis?.id === action.payload.textId
          ? { ...state.currentAnalysis, flashcards: updatedTexts.find(t => t.id === action.payload.textId)?.flashcards || [] }
          : state.currentAnalysis,
      };

    case 'SET_AUDIO_URL':
      const textsWithAudio = state.analyzedTexts.map(text =>
        text.id === action.payload.textId
          ? { ...text, audioUrl: action.payload.audioUrl }
          : text
      );

      return {
        ...state,
        analyzedTexts: textsWithAudio,
        currentAnalysis: state.currentAnalysis?.id === action.payload.textId
          ? { ...state.currentAnalysis, audioUrl: action.payload.audioUrl }
          : state.currentAnalysis,
      };

    case 'SET_LOADING_ANALYSIS':
      return {
        ...state,
        loadingState: { ...state.loadingState, isAnalyzing: action.payload },
      };

    case 'SET_LOADING_AUDIO':
      return {
        ...state,
        loadingState: { ...state.loadingState, isLoadingAudio: action.payload },
      };

    case 'SET_LOADING_FLASHCARDS':
      return {
        ...state,
        loadingState: { ...state.loadingState, isLoadingFlashcards: action.payload },
      };

    case 'UPDATE_ANALYZED_TEXT':
      const updatedTextsList = state.analyzedTexts.map(text =>
        text.id === action.payload.id ? action.payload : text
      );

      return {
        ...state,
        analyzedTexts: updatedTextsList,
        currentAnalysis: state.currentAnalysis?.id === action.payload.id
          ? action.payload
          : state.currentAnalysis,
      };

    case 'CLEAR_ALL_DATA':
      return initialState;

    default:
      return state;
  }
}

const StudyContext = createContext<{
  state: StudyState;
  dispatch: React.Dispatch<StudyAction>;
  getLearningProgress: (textId: string) => LearningProgress;
} | null>(null);

export function StudyProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(studyReducer, initialState);

  const getLearningProgress = (textId: string): LearningProgress => {
    const text = state.analyzedTexts.find(t => t.id === textId);
    if (!text) return { totalCards: 0, learnedCards: 0, percentage: 0 };

    const totalCards = text.flashcards.length;
    const learnedCards = text.flashcards.filter(card => card.isLearned).length;
    const percentage = totalCards > 0 ? Math.round((learnedCards / totalCards) * 100) : 0;

    return { totalCards, learnedCards, percentage };
  };

  return (
    <StudyContext.Provider value={{ state, dispatch, getLearningProgress }}>
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudy must be used within a StudyProvider');
  }
  return context;
}