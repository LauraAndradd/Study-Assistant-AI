// Component for displaying the generated summary

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollText, Calendar } from 'lucide-react';
import { AnalyzedText } from '@/types';

interface SummaryDisplayProps {
  analyzedText: AnalyzedText;
}

export function SummaryDisplay({ analyzedText }: SummaryDisplayProps) {
  return (
    <Card className="w-full shadow-soft">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ScrollText className="w-5 h-5" />
            Resumo Gerado
          </div>
          <Badge variant="outline" className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {analyzedText.createdAt.toLocaleDateString('pt-BR')}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Original text preview */}
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-2">
            Texto Original:
          </h4>
          <div className="bg-muted p-3 rounded-lg text-sm">
            <p className="line-clamp-3">{analyzedText.originalText}</p>
            {analyzedText.originalText.length > 150 && (
              <span className="text-muted-foreground">...</span>
            )}
          </div>
        </div>

        {/* Generated summary */}
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-2">
            Resumo:
          </h4>
          <div className="bg-gradient-to-r from-primary/5 to-accent/5 p-4 rounded-lg border border-primary/20">
            <p className="text-base leading-relaxed">{analyzedText.summary}</p>
          </div>
        </div>

        {/* Statistics */}
        <div className="flex gap-4 pt-2 text-sm text-muted-foreground">
          <span>{analyzedText.flashcards.length} flashcards gerados</span>
          <span>•</span>
          <span>{analyzedText.originalText.split(' ').length} palavras no original</span>
        </div>
      </CardContent>
    </Card>
  );
}