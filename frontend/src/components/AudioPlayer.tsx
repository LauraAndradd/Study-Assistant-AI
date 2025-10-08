// Audio player component for listening to summaries and flashcards

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Play, Pause, Volume2, Loader2, Download } from 'lucide-react';
import { useStudy } from '@/contexts/StudyContext';
import { apiService, ApiError } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
import { AnalyzedText } from '@/types';

interface AudioPlayerProps {
  analyzedText: AnalyzedText;
}

export function AudioPlayer({ analyzedText }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const { state, dispatch } = useStudy();
  const { toast } = useToast();

  const handleGenerateAudio = async () => {
    if (analyzedText.audioUrl) {
      // Audio already exists, just play it
      handlePlayPause();
      return;
    }

    dispatch({ type: 'SET_LOADING_AUDIO', payload: true });

    try {
      const response = await apiService.getAudio(analyzedText.id);
      
      // Update the analyzed text with audio URL
      dispatch({
        type: 'SET_AUDIO_URL',
        payload: { textId: analyzedText.id, audioUrl: response.audioUrl }
      });

      toast({
        title: "Áudio gerado!",
        description: "O áudio do resumo foi gerado com sucesso.",
      });

      // Start playing after generation
      setTimeout(() => handlePlayPause(), 500);

    } catch (error) {
      console.error('Audio generation failed:', error);
      
      const message = error instanceof ApiError 
        ? error.message 
        : 'Erro ao gerar áudio. Verifique se a API ElevenLabs está configurada.';
        
      toast({
        title: "Erro ao gerar áudio",
        description: message,
        variant: "destructive",
      });
    } finally {
      dispatch({ type: 'SET_LOADING_AUDIO', payload: false });
    }
  };

  const handlePlayPause = () => {
    if (!audioRef.current || !analyzedText.audioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <Card className="w-full shadow-soft">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Volume2 className="w-5 h-5" />
          Player de Áudio
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!analyzedText.audioUrl ? (
          <div className="text-center py-4">
            <p className="text-muted-foreground mb-4">
              Gere o áudio do resumo para ouvir o conteúdo
            </p>
            <Button
              onClick={handleGenerateAudio}
              disabled={state.loadingState.isLoadingAudio}
              className="w-full"
            >
              {state.loadingState.isLoadingAudio ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Gerando áudio...
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 mr-2" />
                  Gerar áudio do resumo
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Audio element */}
            <audio
              ref={audioRef}
              src={analyzedText.audioUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={handleEnded}
              className="hidden"
            />

            {/* Progress bar */}
            <div className="space-y-2">
              <div className="w-full bg-muted rounded-full h-2 cursor-pointer">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-100"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={handlePlayPause}
                className="w-12 h-12"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6" />
                )}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(analyzedText.audioUrl, '_blank')}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}