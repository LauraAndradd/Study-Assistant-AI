// Dashboard component for managing analyzed texts

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  FileText,
  Calendar,
  Brain,
  Volume2,
  Trash2,
  Eye,
  BookOpen,
  TrendingUp
} from 'lucide-react';
import { useStudy } from '@/contexts/StudyContext';
import { AnalyzedText } from '@/types';
import { TextDetailsModal } from './TextDetailsModal';
import { apiService } from '@/services/api';
import { toast } from 'sonner';

interface DashboardItemProps {
  analyzedText: AnalyzedText;
  onSelect: (text: AnalyzedText) => void;
  onViewDetails: (text: AnalyzedText) => void;
}

function DashboardItem({ analyzedText, onSelect, onViewDetails }: DashboardItemProps) {
  const { getLearningProgress } = useStudy();
  const progress = getLearningProgress(analyzedText.id);

  return (
    <Card className="hover:shadow-medium transition-all duration-300 cursor-pointer group">
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header with title and date */}
          <div className="flex justify-between items-start">
            <h3 className="font-semibold text-base line-clamp-2 group-hover:text-primary transition-colors">
              {analyzedText.title}
            </h3>
            <Badge variant="outline" className="ml-2 flex-shrink-0">
              {analyzedText.createdAt.toLocaleDateString('pt-BR', { 
                day: '2-digit', 
                month: '2-digit' 
              })}
            </Badge>
          </div>

          {/* Summary preview */}
          <p className="text-sm text-muted-foreground line-clamp-2">
            {analyzedText.summary}
          </p>

          {/* Progress and stats */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Brain className="w-3 h-3" />
                {analyzedText.flashcards.length} flashcards
              </span>
              <span>{progress.learnedCards}/{progress.totalCards} aprendidos</span>
            </div>
            <Progress value={progress.percentage} className="h-1.5" />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(analyzedText);
              }}
              className="flex-1"
            >
              <Eye className="w-3 h-3 mr-1" />
              Ver detalhes
            </Button>
            
            {analyzedText.audioUrl && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(analyzedText.audioUrl, '_blank');
                }}
              >
                <Volume2 className="w-3 h-3" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function Dashboard() {
  const { state, dispatch } = useStudy();
  const analyzedTexts = state.analyzedTexts;
  const [selectedTextForDetails, setSelectedTextForDetails] = useState<AnalyzedText | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const handleSelectText = (text: AnalyzedText) => {
    dispatch({ type: 'SET_CURRENT_ANALYSIS', payload: text });
  };

  const handleViewDetails = (text: AnalyzedText) => {
    setSelectedTextForDetails(text);
    setIsDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedTextForDetails(null);
  };

  const handleReAnalyze = async (newText: string) => {
    if (!selectedTextForDetails) return;

    try {
      dispatch({ type: 'SET_LOADING_ANALYSIS', payload: true });

      // Call API to analyze new text
      const response = await apiService.analyzeText({ text: newText });

      // Extract keywords from the response (simple extraction from flashcard questions)
      const keywords = response.flashcards
        .flatMap(card => {
          const matches = card.question.match(/'([^']+)'/g);
          return matches ? matches.map(m => m.replace(/'/g, '')) : [];
        })
        .filter((keyword, index, arr) => arr.indexOf(keyword) === index)
        .slice(0, 5);

      // Create updated analyzed text
      const updatedText: AnalyzedText = {
        ...selectedTextForDetails,
        originalText: newText,
        summary: response.summary,
        flashcards: response.flashcards.map(card => ({
          ...card,
          isLearned: false // Reset learning status for new analysis
        })),
        keywords,
        title: newText.substring(0, 50) + (newText.length > 50 ? '...' : '')
      };

      // Update in context
      dispatch({ type: 'UPDATE_ANALYZED_TEXT', payload: updatedText });
      setSelectedTextForDetails(updatedText);

      toast.success('Texto re-analisado com sucesso!');
    } catch (error) {
      console.error('Error re-analyzing text:', error);
      toast.error('Erro ao re-analisar o texto. Tente novamente.');
    } finally {
      dispatch({ type: 'SET_LOADING_ANALYSIS', payload: false });
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Tem certeza que deseja limpar todos os dados? Esta ação não pode ser desfeita.')) {
      dispatch({ type: 'CLEAR_ALL_DATA' });
    }
  };

  // Calculate overall statistics
  const totalTexts = analyzedTexts.length;
  const totalFlashcards = analyzedTexts.reduce((sum, text) => sum + text.flashcards.length, 0);
  const totalLearnedCards = analyzedTexts.reduce((sum, text) => {
    return sum + text.flashcards.filter(card => card.isLearned).length;
  }, 0);
  const overallProgress = totalFlashcards > 0 ? Math.round((totalLearnedCards / totalFlashcards) * 100) : 0;

  if (analyzedTexts.length === 0) {
    return (
      <Card className="w-full shadow-soft">
        <CardContent className="p-8 text-center">
          <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Nenhum texto analisado ainda</h3>
          <p className="text-muted-foreground">
            Comece inserindo um texto acima para gerar resumos e flashcards.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full shadow-soft">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Meus Estudos ({totalTexts})
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearAll}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="w-3 h-3 mr-1" />
            Limpar tudo
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-muted p-3 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground mb-1">
              <FileText className="w-3 h-3" />
              Textos
            </div>
            <div className="text-2xl font-bold">{totalTexts}</div>
          </div>
          
          <div className="bg-muted p-3 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground mb-1">
              <Brain className="w-3 h-3" />
              Flashcards
            </div>
            <div className="text-2xl font-bold">{totalFlashcards}</div>
          </div>
          
          <div className="bg-muted p-3 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground mb-1">
              <TrendingUp className="w-3 h-3" />
              Progresso
            </div>
            <div className="text-2xl font-bold">{overallProgress}%</div>
          </div>
        </div>

        {/* Overall progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progresso geral</span>
            <span>{totalLearnedCards}/{totalFlashcards}</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </div>

        {/* List of analyzed texts */}
        <div className="space-y-3">
          {analyzedTexts.map((text) => (
            <DashboardItem
              key={text.id}
              analyzedText={text}
              onSelect={handleSelectText}
              onViewDetails={handleViewDetails}
            />
          ))}
        </div>
      </CardContent>

      {/* Text Details Modal */}
      {selectedTextForDetails && (
        <TextDetailsModal
          isOpen={isDetailsModalOpen}
          onClose={handleCloseDetailsModal}
          originalText={selectedTextForDetails.originalText}
          keywords={selectedTextForDetails.keywords}
          onReAnalyze={handleReAnalyze}
        />
      )}
    </Card>
  );
}