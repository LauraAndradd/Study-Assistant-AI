# StudyAI - Plataforma Inteligente de Estudos

## 🧠 Sobre o Projeto

StudyAI é um frontend React completo e moderno que consome uma API ASP.NET Core Web API para transformar textos em resumos inteligentes e flashcards interativos. A aplicação integra tecnologias de IA como OpenAI para análise de texto e ElevenLabs para geração de áudio.

### ✨ Funcionalidades

- **📝 Análise Inteligente de Texto**: Insira qualquer texto e receba resumos automáticos
- **🎯 Flashcards Interativos**: Cartões de estudo gerados automaticamente com perguntas e respostas
- **🔊 Áudio Sintetizado**: Ouça seus resumos com voz natural via ElevenLabs
- **📊 Progresso de Aprendizado**: Acompanhe seu progresso marcando flashcards como aprendidos
- **💾 Dashboard Completo**: Gerencie todos os seus textos analisados em um só lugar
- **📱 Design Responsivo**: Interface moderna e adaptável para todos os dispositivos

## 🚀 Tecnologias Utilizadas

- **React 18** com TypeScript
- **Tailwind CSS** para estilização
- **shadcn/ui** para componentes UI
- **React Context** para gerenciamento de estado
- **Lucide React** para ícones
- **Vite** para build e desenvolvimento

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** (versão 18 ou superior)
- **npm** ou **yarn**
- **API Backend** rodando (ASP.NET Core Web API)

## 🛠️ Instalação e Configuração

### 1. Clone o repositório
```bash
git clone <seu-repositorio>
cd studyai-frontend
```

### 2. Instale as dependências
```bash
npm install
# ou
yarn install
```

### 3. Configure a API Backend

No arquivo `src/services/api.ts`, altere a URL base da API:

```typescript
const API_BASE_URL = 'http://localhost:5000/api'; // Altere para sua URL da API
```

### 4. Execute o projeto
```bash
npm run dev
# ou
yarn dev
```

A aplicação estará disponível em `http://localhost:8080`

## 🔌 Integração com Backend

A aplicação está preparada para consumir os seguintes endpoints da API:

### POST /api/text/analyze
```json
{
  "text": "Seu texto aqui"
}
```
**Resposta:**
```json
{
  "summary": "Resumo gerado pela IA",
  "flashcards": [
    {
      "question": "Pergunta gerada",
      "answer": "Resposta correspondente"
    }
  ],
  "id": "id-unico-do-texto"
}
```

### GET /api/flashcards/{id}
**Resposta:** Lista de flashcards para o texto especificado

### GET /api/audio/{id}
**Resposta:**
```json
{
  "audioUrl": "https://url-do-audio-gerado.mp3"
}
```

## 📁 Estrutura do Projeto

```
src/
├── components/           # Componentes React
│   ├── ui/              # Componentes shadcn/ui
│   ├── AudioPlayer.tsx  # Player de áudio
│   ├── Dashboard.tsx    # Dashboard de textos
│   ├── FlashcardsList.tsx # Lista de flashcards interativos
│   ├── InputForm.tsx    # Formulário de entrada
│   └── SummaryDisplay.tsx # Exibição de resumos
├── contexts/            # Context do React
│   └── StudyContext.tsx # Estado global da aplicação
├── services/            # Serviços de API
│   └── api.ts          # Cliente da API
├── types/              # Tipos TypeScript
│   └── index.ts        # Interfaces e tipos
├── pages/              # Páginas
│   └── Index.tsx       # Página principal
└── hooks/              # Hooks personalizados
    └── use-toast.ts    # Hook para notificações
```

## 🎨 Sistema de Design

A aplicação utiliza um sistema de design consistente baseado em:

- **Cores Semânticas**: Todas as cores são definidas em HSL no `index.css`
- **Tokens de Design**: Gradientes, sombras e transições padronizadas
- **Componentes Reutilizáveis**: Variantes customizáveis para diferentes contextos
- **Responsividade**: Grid system adaptável para desktop e mobile

### Paleta de Cores

- **Primary**: Azul educacional (#4F87FF)
- **Secondary**: Verde para progresso (#4ADE80)  
- **Accent**: Laranja para destaques (#FF8A50)
- **Success**: Verde para flashcards aprendidos
- **Muted**: Cinza para texto secundário

## 🚦 Como Usar

### 1. **Inserir Texto**
   - Cole ou digite seu texto na área de entrada
   - Clique em "Gerar resumo e flashcards"
   - Aguarde a análise ser processada

### 2. **Estudar com Flashcards**
   - Clique em "Mostrar Resposta" para ver a resposta
   - Marque como "Aprendi" quando dominar o conteúdo
   - Use "Revisar" para voltar ao estado não aprendido

### 3. **Ouvir Áudio**
   - Clique em "Gerar áudio do resumo"
   - Use os controles de play/pause
   - Faça download do áudio se necessário

### 4. **Gerenciar Estudos**
   - Visualize todos os textos no Dashboard
   - Acompanhe o progresso de aprendizado
   - Acesse textos anteriores facilmente

## 🔧 Configuração da API Backend

Certifique-se de que sua API backend esteja configurada com:

- **CORS** habilitado para o frontend
- **Chaves da OpenAI** configuradas
- **Chaves do ElevenLabs** configuradas  
- **MongoDB** conectado para persistência

## 📈 Próximas Funcionalidades

- [ ] Categorização de textos
- [ ] Exportação de flashcards
- [ ] Modo escuro/claro
- [ ] Compartilhamento de estudos
- [ ] Estatísticas detalhadas de aprendizado
- [ ] Integração com calendário de estudos

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🆘 Suporte

Se encontrar algum problema:

1. Verifique se a API backend está rodando
2. Confirme as configurações de CORS
3. Verifique as chaves de API (OpenAI/ElevenLabs)
4. Consulte os logs do console do navegador

---

**StudyAI** - Potencialize seus estudos com inteligência artificial 🚀
