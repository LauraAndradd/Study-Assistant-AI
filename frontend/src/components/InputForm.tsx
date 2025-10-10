// Component for inputting text and generating analysis

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Send, FileText } from 'lucide-react';
import { useStudy } from '@/contexts/StudyContext';
import { apiService, ApiError } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

export function InputForm() {
  const [text, setText] = useState('');
  const { state, dispatch } = useStudy();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!text.trim()) {
      toast({
        title: "Texto necessário",
        description: "Por favor, insira um texto para análise.",
        variant: "destructive",
      });
      return;
    }

    dispatch({ type: 'SET_LOADING_ANALYSIS', payload: true });

    try {
      // Call the API to analyze text
      const response = await apiService.analyzeText({ text: text.trim() });

      // Extract keywords from the response (simple extraction from flashcard questions)
      const keywords = response.flashcards
        .flatMap(card => {
          const matches = card.question.match(/'([^']+)'/g);
          return matches ? matches.map(m => m.replace(/'/g, '')) : [];
        })
        .filter((keyword, index, arr) => arr.indexOf(keyword) === index)
        .slice(0, 5);

      // Create analyzed text object
      const analyzedText = {
        id: response.id || Date.now().toString(), // Use backend ID or fallback to timestamp
        originalText: text.trim(),
        summary: response.summary,
        flashcards: response.flashcards.map((card, index) => ({
          ...card,
          id: `${response.id || Date.now()}_${index}`,
          isLearned: false,
        })),
        keywords,
        createdAt: new Date(),
        title: text.trim().slice(0, 50) + (text.length > 50 ? '...' : ''),
      };

      // Add to store
      dispatch({ type: 'ADD_ANALYZED_TEXT', payload: analyzedText });
      
      // Clear input
      setText('');
      
      toast({
        title: "Análise concluída!",
        description: `Gerados ${response.flashcards.length} flashcards e resumo.`,
      });

    } catch (error) {
      console.error('Analysis failed:', error);
      
      const message = error instanceof ApiError 
        ? error.message 
        : 'Erro ao conectar com o servidor. Verifique se a API está rodando.';
        
      toast({
        title: "Erro na análise",
        description: message,
        variant: "destructive",
      });
    } finally {
      dispatch({ type: 'SET_LOADING_ANALYSIS', payload: false });
    }
  };

  return (
    <Card className="w-full shadow-soft">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Analisador de Texto
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Cole aqui o texto que você deseja estudar. Eu vou gerar um resumo e flashcards para você..."
              className="min-h-[120px] resize-none"
              disabled={state.loadingState.isAnalyzing}
            />
            <p className="text-sm text-muted-foreground mt-2">
              {text.length} caracteres
            </p>
          </div>
          
          <Button 
            type="submit" 
            variant="default"
            size="lg"
            disabled={!text.trim() || state.loadingState.isAnalyzing}
            className="w-full"
          >
            {state.loadingState.isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analisando texto...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Gerar resumo e flashcards
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}