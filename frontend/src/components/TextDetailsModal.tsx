import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import {
  Search,
  Copy,
  FileText,
  Clock,
  Hash,
  Eye,
  Edit3,
  CheckCircle,
  RotateCcw
} from "lucide-react";
import { toast } from "sonner";

interface TextDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalText: string;
  keywords?: string[];
  onReAnalyze?: (newText: string) => void;
}

export const TextDetailsModal = ({
  isOpen,
  onClose,
  originalText,
  keywords = [],
  onReAnalyze
}: TextDetailsModalProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(originalText);

  // Calculate text statistics
  const stats = useMemo(() => {
    const words = originalText.trim().split(/\s+/).filter(word => word.length > 0);
    const characters = originalText.length;
    const charactersNoSpaces = originalText.replace(/\s/g, '').length;
    const sentences = originalText.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const paragraphs = originalText.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    const avgWordsPerSentence = Math.round(words.length / Math.max(sentences.length, 1));
    const readingTime = Math.max(1, Math.ceil(words.length / 200)); // 200 words per minute

    return {
      words: words.length,
      characters,
      charactersNoSpaces,
      sentences: sentences.length,
      paragraphs: paragraphs.length,
      avgWordsPerSentence,
      readingTime
    };
  }, [originalText]);

  // Highlight text with search term and keywords
  const highlightedText = useMemo(() => {
    let text = originalText;

    if (searchTerm) {
      const regex = new RegExp(`(${searchTerm})`, 'gi');
      text = text.replace(regex, '<mark class="bg-yellow-300 dark:bg-yellow-600 px-1 rounded">$1</mark>');
    }

    // Highlight keywords
    keywords.forEach(keyword => {
      if (keyword !== searchTerm) { // Avoid double highlighting
        const regex = new RegExp(`\\b(${keyword})\\b`, 'gi');
        text = text.replace(regex, '<span class="bg-blue-200 dark:bg-blue-800 px-1 rounded font-medium">$1</span>');
      }
    });

    return text;
  }, [originalText, searchTerm, keywords]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(originalText);
      toast.success("Texto copiado para a área de transferência!");
    } catch (error) {
      toast.error("Erro ao copiar texto");
    }
  };

  const handleSaveEdit = () => {
    if (onReAnalyze && editedText.trim() !== originalText.trim()) {
      onReAnalyze(editedText);
      toast.success("Texto atualizado! Re-analisando...");
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedText(originalText);
    setIsEditing(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Detalhes do Texto Original
          </DialogTitle>
          <DialogDescription>
            Visualize o texto completo, estatísticas e funcionalidades extras
          </DialogDescription>
        </DialogHeader>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.words}</div>
            <div className="text-sm text-muted-foreground">Palavras</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.sentences}</div>
            <div className="text-sm text-muted-foreground">Frases</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.characters}</div>
            <div className="text-sm text-muted-foreground">Caracteres</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.readingTime}min</div>
            <div className="text-sm text-muted-foreground">Leitura</div>
          </div>
        </div>

        {/* Keywords */}
        {keywords.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Hash className="h-4 w-4" />
              Palavras-chave identificadas
            </div>
            <div className="flex flex-wrap gap-2">
              {keywords.map((keyword, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {keyword}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <Separator />

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {!isEditing && (
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar no texto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          )}

          <div className="flex gap-2">
            {!isEditing ? (
              <>
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copiar
                </Button>
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  <Edit3 className="h-4 w-4 mr-2" />
                  Editar
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={handleCancelEdit}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Cancelar
                </Button>
                <Button size="sm" onClick={handleSaveEdit}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Salvar e Re-analisar
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Text Content */}
        <ScrollArea className="h-[400px] w-full rounded-md border p-4">
          {isEditing ? (
            <Textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              className="min-h-[380px] resize-none border-none p-0 focus-visible:ring-0"
              placeholder="Digite seu texto aqui..."
            />
          ) : (
            <div
              className="prose dark:prose-invert max-w-none text-sm leading-relaxed whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: highlightedText }}
            />
          )}
        </ScrollArea>

        {/* Additional Stats */}
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span>{stats.paragraphs} parágrafos</span>
          <span>{stats.charactersNoSpaces} caracteres (sem espaços)</span>
          <span>≈ {stats.avgWordsPerSentence} palavras por frase</span>
        </div>
      </DialogContent>
    </Dialog>
  );
};