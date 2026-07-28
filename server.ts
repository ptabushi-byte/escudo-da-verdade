import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { searchBibleKeyword, BIBLE_BOOKS, getChapterVerses } from './src/data/bibleData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Gemini Client
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('A chave GEMINI_API_KEY não foi configurada no ambiente.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Bible Books Metadata API
app.get('/api/bible/books', (req, res) => {
  res.json(BIBLE_BOOKS);
});

// Bible Chapter Verses API
app.get('/api/bible/:bookId/:chapter', (req, res) => {
  const { bookId, chapter } = req.params;
  const chapterNum = parseInt(chapter, 10) || 1;
  const verses = getChapterVerses(bookId, chapterNum);
  res.json({ bookId, chapterNumber: chapterNum, verses });
});

// Fast Keyword Search Endpoint
app.post('/api/bible/search', (req, res) => {
  const { query } = req.body;
  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Termo de pesquisa inválido.' });
  }

  const results = searchBibleKeyword(query);
  res.json({ query, totalCount: results.length, results });
});

// Gemini Theological Doubt Q&A Endpoint
app.post('/api/ai/ask', async (req, res) => {
  try {
    const { question, contextPassage, chatHistory } = req.body;

    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Pergunta é obrigatória.' });
    }

    const ai = getGeminiClient();

    const systemPrompt = `Você é o "Mestre Bíblico IA", um conselheiro e teólogo cristão sábio, respeitoso, erudito e acolhedor.
Sua missão é responder dúvidas sobre a Bíblia Sagrada, exegese bíblica, contexto histórico-cultural, vocábula em grego (Novo Testamento) e hebraico (Antigo Testamento), e aplicação prática para a vida cristã.

REGRAS:
1. Responda em Português do Brasil com clareza, formatação rica (use marcadores, negritos e títulos).
2. Cite sempre os versículos bíblicos relevantes para embasamento.
3. Se a pergunta for sobre um termo específico (ex: "Metanoia", "Agape", "Shalom"), forneça o termo original e seu significado profundo.
4. Mantenha um tom pastoral, respeitoso com diferentes tradições cristãs e espiritualmente edificante.
5. No final da resposta, inclua 2 ou 3 perguntas de acompanhamento ou reflexão (formato: "Perguntas para aprofundar:").`;

    let userPrompt = question;
    if (contextPassage) {
      userPrompt = `Passagem de Contexto: "${contextPassage}"\n\nDúvida do estudante: ${question}`;
    }

    const promptWithHistory = chatHistory && chatHistory.length > 0
      ? `Histórico recente da conversa:\n${chatHistory.slice(-4).map((m: any) => `${m.role === 'user' ? 'Estudante' : 'Mestre'}: ${m.content}`).join('\n')}\n\nNova Pergunta: ${userPrompt}`
      : userPrompt;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptWithHistory,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7
      }
    });

    const answerText = response.text || 'Não foi possível gerar a resposta no momento. Tente novamente.';

    // Extract verse citations mentioned in response
    const citationMatches = answerText.match(/([123]?\s?[A-Z][a-zà-ú]+)\s+\d+:\d+(-\d+)?/g) || [];
    const uniqueCitations = Array.from(new Set(citationMatches));

    res.json({
      answer: answerText,
      citations: uniqueCitations,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('Error in /api/ai/ask:', error);
    res.status(500).json({
      error: 'Erro ao processar dúvida bíblica com Gemini.',
      details: error.message || 'Erro interno no servidor.'
    });
  }
});

// Gemini Topic-based Custom Devotional Generator
app.post('/api/ai/devotional', async (req, res) => {
  try {
    const { theme, userPrayerRequest } = req.body;
    const ai = getGeminiClient();

    const topicPrompt = `Gere um devocional cristão robusto, profundo e inspirador voltado para os princípios do homem de fé sobre o tema: "${theme || 'Liderança e Firmeza Espiritual'}".
${userPrayerRequest ? `Pedido ou momento pessoal do usuário: "${userPrayerRequest}"` : ''}

DIRETRIZES DE CONTEÚDO:
1. O texto deve ser MAIOR e mais aprofundado do que um devocional comum, com ensinamento bíblico denso (3 a 4 parágrafos completos e articulados).
2. Aborde princípios bíblicos masculinos: firmeza de caráter, responsabilidade de liderança, integridade no trabalho, domínio próprio, proteção da família e vida de oração vigorosa.
3. Use linguagem nobre, encorajadora, digna e respeitosa.

Retorne estritamente um objeto JSON com os seguintes campos:
- title (string): Título edificante e forte
- theme (string): O tema principal
- keyVerse (object): { reference: "Livro Cáp:Verso" (Ex: "1 Coríntios 16:13"), text: "Texto do versículo na íntegra em português" }
- teaching (string): Explicação bíblica profunda e aplicação prática contextualizada (3 a 4 parágrafos separados por duas quebras de linha \\n\\n)
- reflectionPoints (array de strings): 3 a 4 perguntas para autoexame masculino e reflexão sincera
- practicalApplication (string): 1 desafio prático de honra e ação para o dia
- prayer (string): Uma oração sincera e firme do guerreiro da fé`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: topicPrompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            theme: { type: Type.STRING },
            keyVerse: {
              type: Type.OBJECT,
              properties: {
                reference: { type: Type.STRING },
                text: { type: Type.STRING }
              },
              required: ['reference', 'text']
            },
            teaching: { type: Type.STRING },
            reflectionPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            practicalApplication: { type: Type.STRING },
            prayer: { type: Type.STRING }
          },
          required: ['title', 'theme', 'keyVerse', 'teaching', 'reflectionPoints', 'practicalApplication', 'prayer']
        },
        temperature: 0.8
      }
    });

    const jsonStr = response.text ? response.text.trim() : '{}';
    const devotionalData = JSON.parse(jsonStr);

    res.json({
      ...devotionalData,
      id: `ai_dev_${Date.now()}`,
      date: new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    });

  } catch (error: any) {
    console.error('Error in /api/ai/devotional:', error);
    res.status(500).json({
      error: 'Erro ao gerar devocional com IA.',
      details: error.message || 'Erro interno no servidor.'
    });
  }
});

// Vite Integration & Static Assets Handler
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
