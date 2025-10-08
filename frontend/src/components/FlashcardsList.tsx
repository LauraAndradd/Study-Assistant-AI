// Interactive flashcards component

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Eye, EyeOff, Check, X, RotateCcw, Brain } from 'lucide-react';
import { useStudy } from '@/contexts/StudyContext';
import { AnalyzedText } from '@/types';

interface FlashcardsListProps {
  analyzedText: AnalyzedText;
}

interface FlashcardItemProps {
  flashcard: any;
  index: number;
  textId: string;
  onToggleLearned: (index: number, isLearned: boolean) => void;
}

function FlashcardItem({ flashcard, index, textId, onToggleLearned }: FlashcardItemProps) {
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <Card className={`transition-all duration-300 ${flashcard.isLearned ? 'ring-2 ring-success/50 bg-success/5' : 'hover:shadow-medium'}`}>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Question */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Badge variant="outline" className="text-xs">
                Pergunta {index + 1}
              </Badge>
              {flashcard.isLearned && (
                <Badge variant="secondary" className="text-xs bg-success text-success-foreground">
                  Aprendido
                </Badge>
              )}
            </div>
            <h4 className="font-semibold text-base">{flashcard.question}</h4>
          </div>

          {/* Answer section */}
          <div className="space-y-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAnswer(!showAnswer)}
              className="flex items-center gap-2"
            >
              {showAnswer ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {showAnswer ? 'Esconder' : 'Mostrar'} Resposta
            </Button>

            {showAnswer && (
              <div className="bg-muted p-3 rounded-lg border-l-4 border-primary">
                <p className="text-sm">{flashcard.answer}</p>
              </div>
            )}
          </div>

          {/* Learning actions */}
          {showAnswer && (
            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onToggleLearned(index, true)}
                disabled={flashcard.isLearned}
                className="flex items-center gap-2 text-success hover:bg-success/10"
              >
                <Check className="w-4 h-4" />
                Aprendi
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => onToggleLearned(index, false)}
                disabled={!flashcard.isLearned}
                className="flex items-center gap-2 text-warning hover:bg-warning/10"
              >
                <RotateCcw className="w-4 h-4" />
                Revisar
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function FlashcardsList({ analyzedText }: FlashcardsListProps) {
  const { dispatch, getLearningProgress } = useStudy();
  const progress = getLearningProgress(analyzedText.id);

  const handleToggleLearned = (index: number, isLearned: boolean) => {
    dispatch({
      type: 'UPDATE_FLASHCARD_STATUS',
      payload: { textId: analyzedText.id, flashcardIndex: index, isLearned }
    });
  };

  const handleResetAll = () => {
    analyzedText.flashcards.forEach((_, index) => {
      dispatch({
        type: 'UPDATE_FLASHCARD_STATUS',
        payload: { textId: analyzedText.id, flashcardIndex: index, isLearned: false }
      });
    });
  };

  if (!analyzedText.flashcards.length) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Nenhum flashcard gerado ainda.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full shadow-soft">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Flashcards ({analyzedText.flashcards.length})
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetAll}
              className="text-xs"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              Resetar
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress tracking */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progresso do aprendizado</span>
            <span className="font-semibold">{progress.learnedCards}/{progress.totalCards}</span>
          </div>
          <Progress value={progress.percentage} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {progress.percentage}% concluído
          </p>
        </div>

        {/* Flashcards */}
        <div className="space-y-4">
          {analyzedText.flashcards.map((flashcard, index) => (
            <FlashcardItem
              key={flashcard.id || index}
              flashcard={flashcard}
              index={index}
              textId={analyzedText.id}
              onToggleLearned={handleToggleLearned}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}