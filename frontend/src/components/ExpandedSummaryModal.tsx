import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Copy,
  FileText,
  Hash,
  Eye,
  Maximize2
} from "lucide-react";
import { toast } from "sonner";

interface ExpandedSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  summary: string;
  originalText: string;
  title?: string;
}

export const ExpandedSummaryModal = ({
  isOpen,
  onClose,
  summary,
  originalText,
  title = "Resumo Expandido"
}: ExpandedSummaryModalProps) => {
  const [viewMode, setViewMode] = useState<'summary' | 'original'>('summary');

  // Calculate summary statistics
  const summaryWords = summary.trim().split(/\s+/).length;
  const originalWords = originalText.trim().split(/\s+/).length;
  const compressionRatio = Math.round((1 - summaryWords / originalWords) * 100);

  const handleCopy = async () => {
    try {
      const textToCopy = viewMode === 'summary' ? summary : originalText;
      await navigator.clipboard.writeText(textToCopy);
      toast.success(`${viewMode === 'summary' ? 'Resumo' : 'Texto original'} copiado!`);
    } catch (error) {
      toast.error("Erro ao copiar texto");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {title}
          </DialogTitle>
          <DialogDescription>
            Versão expandida do resumo com controles de visualização
          </DialogDescription>
        </DialogHeader>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{summaryWords}</div>
            <div className="text-sm text-muted-foreground">Palavras no resumo</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{originalWords}</div>
            <div className="text-sm text-muted-foreground">Palavras originais</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{compressionRatio}%</div>
            <div className="text-sm text-muted-foreground">Redução</div>
          </div>
        </div>

        <Separator />

        {/* View Mode Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'summary' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('summary')}
            >
              <Eye className="h-4 w-4 mr-2" />
              Ver Resumo
            </Button>
            <Button
              variant={viewMode === 'original' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('original')}
            >
              <Maximize2 className="h-4 w-4 mr-2" />
              Texto Original
            </Button>
          </div>

          <Button variant="outline" size="sm" onClick={handleCopy}>
            <Copy className="h-4 w-4 mr-2" />
            Copiar {viewMode === 'summary' ? 'Resumo' : 'Original'}
          </Button>
        </div>

        {/* Content Display */}
        <ScrollArea className="h-[400px] w-full rounded-md border p-6">
          {viewMode === 'summary' ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-4">
                <Hash className="h-4 w-4" />
                Resumo Inteligente
              </div>
              <div className="prose dark:prose-invert max-w-none leading-relaxed">
                <p className="text-base leading-relaxed whitespace-pre-wrap">
                  {summary}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-4">
                <FileText className="h-4 w-4" />
                Texto Original Completo
              </div>
              <div className="prose dark:prose-invert max-w-none leading-relaxed">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {originalText}
                </p>
              </div>
            </div>
          )}
        </ScrollArea>

        {/* Footer Info */}
        <div className="text-xs text-muted-foreground text-center">
          {viewMode === 'summary'
            ? `Este resumo captura os pontos mais importantes do texto original`
            : `Texto original com ${originalWords} palavras`
          }
        </div>
      </DialogContent>
    </Dialog>
  );
};