// StudyAI - Plataforma inteligente de estudos com IA

import React from 'react';
import { InputForm } from '@/components/InputForm';
import { SummaryDisplay } from '@/components/SummaryDisplay';
import { FlashcardsList } from '@/components/FlashcardsList';
import { AudioPlayer } from '@/components/AudioPlayer';
import { Dashboard } from '@/components/Dashboard';
import { useStudy } from '@/contexts/StudyContext';
import { Card, CardContent } from '@/components/ui/card';
import { Brain, Sparkles } from 'lucide-react';

const Index = () => {
  const { state } = useStudy();
  const { currentAnalysis } = state;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-soft">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">StudyAI</h1>
              <p className="text-sm text-muted-foreground">
                Transforme textos em resumos e flashcards inteligentes
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Input and Dashboard */}
          <div className="space-y-8">
            {/* Input Form */}
            <InputForm />
            
            {/* Dashboard */}
            <Dashboard />
          </div>

          {/* Right Column - Analysis Results */}
          <div className="space-y-8">
            {currentAnalysis ? (
              <>
                {/* Summary Display */}
                <SummaryDisplay analyzedText={currentAnalysis} />
                
                {/* Audio Player */}
                <AudioPlayer analyzedText={currentAnalysis} />
                
                {/* Flashcards */}
                <FlashcardsList analyzedText={currentAnalysis} />
              </>
            ) : (
              /* Welcome Message */
              <Card className="shadow-soft">
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-8 h-8 text-primary" />
                  </div>
                  <h2 className="text-xl font-semibold mb-3">
                    Bem-vindo ao StudyAI!
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Cole um texto no campo à esquerda para começar. Nossa IA irá gerar automaticamente:
                  </p>
                  <div className="mt-6 space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                      <span>Resumo inteligente do conteúdo</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-1.5 h-1.5 bg-secondary rounded-full"></div>
                      <span>Flashcards para fixação</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-1.5 h-1.5 bg-accent rounded-full"></div>
                      <span>Áudio narrado com ElevenLabs</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            StudyAI - Potencialize seus estudos com inteligência artificial
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
