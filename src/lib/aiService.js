// Serviço de integração com IA para o Grimório D&D
// Suporta OpenAI GPT e Google Gemini conforme especificado no blueprint

class AIService {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.geminiApiKey = process.env.GEMINI_API_KEY;
    this.preferredModel = process.env.AI_MODEL || 'openai'; // 'openai' ou 'gemini'
    this.maxTokens = 500;
    this.temperature = 0.8; // Mais criativo para RPG
  }

  // Função principal para processar mensagens com IA
  async processMessage(message, character, history = [], systemPrompt = '') {
    try {
      // Tentar com o modelo preferido primeiro
      if (this.preferredModel === 'gemini' && this.geminiApiKey) {
        return await this.callGemini(message, character, history, systemPrompt);
      } else if (this.preferredModel === 'openai' && this.openaiApiKey) {
        return await this.callOpenAI(message, character, history, systemPrompt);
      }
      
      // Fallback para o outro modelo se o preferido falhar
      if (this.openaiApiKey) {
        return await this.callOpenAI(message, character, history, systemPrompt);
      } else if (this.geminiApiKey) {
        return await this.callGemini(message, character, history, systemPrompt);
      }
      
      // Se nenhuma API estiver disponível, usar respostas mock
      console.warn('Nenhuma API de IA configurada, usando respostas mock');
      return this.getMockResponse(message, character);
      
    } catch (error) {
      console.error('Erro no processamento de IA:', error);
      
      // Tentar fallback se o modelo principal falhar
      try {
        if (this.preferredModel === 'openai' && this.geminiApiKey) {
          return await this.callGemini(message, character, history, systemPrompt);
        } else if (this.preferredModel === 'gemini' && this.openaiApiKey) {
          return await this.callOpenAI(message, character, history, systemPrompt);
        }
      } catch (fallbackError) {
        console.error('Erro no fallback de IA:', fallbackError);
      }
      
      // Último recurso: resposta mock
      return this.getMockResponse(message, character);
    }
  }

  // Integração com OpenAI GPT
  async callOpenAI(message, character, history, systemPrompt) {
    if (!this.openaiApiKey) {
      throw new Error('OpenAI API key não configurada');
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-10), // Últimas 10 mensagens para contexto
      { role: 'user', content: message }
    ];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        presence_penalty: 0.6, // Evita repetição
        frequency_penalty: 0.3,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0]?.message?.content?.trim();
    
    if (!aiResponse) {
      throw new Error('Resposta vazia da OpenAI');
    }

    return {
      response: aiResponse,
      model: 'openai-gpt-3.5-turbo',
      tokens_used: data.usage?.total_tokens || 0,
      timestamp: new Date().toISOString()
    };
  }

  // Integração com Google Gemini
  async callGemini(message, character, history, systemPrompt) {
    if (!this.geminiApiKey) {
      throw new Error('Gemini API key não configurada');
    }

    // Construir contexto para Gemini
    const contextMessages = history.slice(-10).map(msg => 
      `${msg.role === 'user' ? 'Jogador' : 'Assistente'}: ${msg.content}`
    ).join('\n');

    const fullPrompt = `${systemPrompt}

CONTEXTO DA CONVERSA:
${contextMessages}

MENSAGEM ATUAL DO JOGADOR: ${message}

Responda como ${character}:`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.geminiApiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: fullPrompt
          }]
        }],
        generationConfig: {
          temperature: this.temperature,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: this.maxTokens,
        },
        safetySettings: [
          {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_HATE_SPEECH',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          }
        ]
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Gemini API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    
    if (!aiResponse) {
      throw new Error('Resposta vazia do Gemini');
    }

    return {
      response: aiResponse,
      model: 'gemini-pro',
      tokens_used: data.usageMetadata?.totalTokenCount || 0,
      timestamp: new Date().toISOString()
    };
  }

  // Respostas mock para quando a IA não estiver disponível
  getMockResponse(message, character) {
    const mockResponses = {
      ormund: {
        default: `*Ormund pondera sobre suas palavras, acariciando a barba*\n\nInteressante perspectiva, jovem aventureiro. "${message}"... Vejo sabedoria em tuas palavras, mas também percebo que há muito ainda a aprender.\n\n*olha para o horizonte*\n\nLembra-te: cada escolha molda o destino, e cada palavra pode ser a diferença entre a glória e a ruína. O que mais desejas saber sobre os mistérios que cercam nossa terra?`,
        greeting: `*Ormund se vira majestosamente, sua túnica esvoaçando*\n\nSaudações, bravo aventureiro! Sou Ormund, guardião dos conhecimentos arcanos e narrador de mil histórias. Vejo em teus olhos a chama da aventura que arde em todos os verdadeiros heróis.\n\n*gesticula amplamente*\n\nQue os ventos do destino te trouxeram até mim? Buscas uma missão épica? Conhecimento ancestral? Ou talvez apenas um bom conselho de um velho que já viu mais batalhas do que pode contar?\n\nFala, herói, e deixa que tua jornada comece!`,
        noite_uivos: `*Ormund ergue seu cajado, os olhos brilhando com conhecimento ancestral*\n\nAh, a Noite dos Uivos... Uma lenda que assombra as terras há gerações. Quando a lua cheia atinge seu ápice, as feras sombrias despertam na Floresta Sombria, e seus uivos ecoam pelos vales como lamentos de almas perdidas.\n\nA vila de Pedravale tem sofrido ataques constantes. Os aldeões falam de criaturas com olhos vermelhos como brasas e garras que rasgam até o ferro. O Lorde da vila oferece 200 moedas de ouro para quem trouxer paz à região.\n\n*inclina-se para frente, sussurrando*\n\nMas cuidado, jovem herói... nem tudo é o que parece nesta missão. As feras podem não ser os únicos inimigos que vocês enfrentarão.\n\nAceitas este desafio?`,
        cova_esquecidos: `*Os olhos de Ormund se tornam distantes, como se vislumbrasse tempos antigos*\n\nA Cova dos Esquecidos... um nome que poucos ousam pronunciar. Nas profundezas das Montanhas Cinzentas, onde o vento sussurra segredos de civilizações perdidas, jaz uma tumba que o tempo esqueceu.\n\nArtefatos de poder inimagável dormem lá, guardados por magias antigas e criaturas que não conhecem a morte. Dizem que quem adentra a cova pode emergir com tesouros além da imaginação... ou nunca mais emergir.\n\n*bate o cajado no chão, produzindo um eco místico*\n\nRecentemente, tremores têm sido sentidos na região. Os sábios temem que algo esteja despertando. A Ordem dos Magos oferece 500 moedas de ouro e acesso à sua biblioteca arcana para quem investigar e neutralizar a ameaça.\n\n*fixa o olhar intensamente*\n\nEsta não é uma missão para os fracos de coração. Estás preparado para enfrentar os segredos dos antigos?`
      },
      aurene: {
        default: `*Aurene inclina a cabeça respeitosamente*\n\nQue a luz de Chauntea te ilumine, viajante. Como posso ser de auxílio em tua jornada? Minha fé e minhas habilidades estão à disposição dos justos.`,
        healing: `*Aurene se aproxima com passos graciosos, suas mãos emanando uma suave luz dourada*\n\nVejo que carregas ferimentos, tanto do corpo quanto da alma. Chauntea me concedeu o dom da cura para ajudar aqueles que lutam pela justiça.\n\n*estende as mãos em direção a você*\n\nPermite que eu alivie tua dor? A deusa da agricultura e da vida abençoa aqueles que protegem os inocentes.`
      },
      alden: {
        default: `*Irmão Alden te cumprimenta com um sorriso paternal*\n\nBem-vindo, jovem. Estas velhas mãos já trabalharam a terra e agora servem a uma causa maior. Em que posso ajudar um viajante como tu?`,
        blessing: `*Irmão Alden faz o sinal sagrado sobre você*\n\nQue os campos abençoados protejam tua caminhada, filho. Aprendi que a verdadeira força vem não apenas do aço, mas da fé que carregamos no coração.\n\n*sorri calorosamente*\n\nAceita esta bênção de um velho camponês que encontrou propósito maior servindo aos necessitados.`
      }
    };

    const characterResponses = mockResponses[character] || mockResponses.ormund;
    
    // Detectar tipo de mensagem para resposta apropriada
    const lowerMessage = message.toLowerCase();
    
    if (character === 'ormund') {
      if (lowerMessage.includes('olá') || lowerMessage.includes('oi') || lowerMessage.includes('saudações')) {
        return {
          response: characterResponses.greeting,
          model: 'mock',
          tokens_used: 0,
          timestamp: new Date().toISOString()
        };
      }
      if (lowerMessage.includes('noite dos uivos')) {
        return {
          response: characterResponses.noite_uivos,
          model: 'mock',
          tokens_used: 0,
          timestamp: new Date().toISOString()
        };
      }
      if (lowerMessage.includes('cova dos esquecidos')) {
        return {
          response: characterResponses.cova_esquecidos,
          model: 'mock',
          tokens_used: 0,
          timestamp: new Date().toISOString()
        };
      }
    }
    
    if (character === 'aurene' && (lowerMessage.includes('cura') || lowerMessage.includes('ferimento'))) {
      return {
        response: characterResponses.healing,
        model: 'mock',
        tokens_used: 0,
        timestamp: new Date().toISOString()
      };
    }
    
    if (character === 'alden' && (lowerMessage.includes('bênção') || lowerMessage.includes('proteção'))) {
      return {
        response: characterResponses.blessing,
        model: 'mock',
        tokens_used: 0,
        timestamp: new Date().toISOString()
      };
    }

    return {
      response: characterResponses.default,
      model: 'mock',
      tokens_used: 0,
      timestamp: new Date().toISOString()
    };
  }

  // Função para gerar resumos de sessão
  async generateSessionSummary(messages, sessionTitle) {
    const prompt = `Baseado nas seguintes mensagens de uma sessão de D&D intitulada "${sessionTitle}", crie um resumo conciso (máximo 2 parágrafos) dos eventos principais:

${messages.slice(-20).map(msg => `${msg.sender}: ${msg.text}`).join('\n')}

Resumo:`;

    try {
      const result = await this.processMessage(prompt, 'ormund', [], 'Você é um narrador experiente de D&D. Crie resumos concisos e envolventes das sessões.');
      return result.response;
    } catch (error) {
      console.error('Erro ao gerar resumo:', error);
      return 'Sessão de aventura com eventos diversos e interações entre personagens.';
    }
  }

  // Função para detectar se uma mensagem requer processamento mecânico (dados, combate, etc.)
  isMechanicalAction(message) {
    const mechanicalKeywords = [
      'rolar', 'dado', 'teste', 'ataque', 'dano', 'iniciativa', 
      'percepção', 'furtividade', 'persuasão', 'intimidação',
      'd4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'
    ];
    
    const lowerMessage = message.toLowerCase();
    return mechanicalKeywords.some(keyword => lowerMessage.includes(keyword));
  }
}

// Instância singleton do serviço
const aiService = new AIService();

export default aiService;
