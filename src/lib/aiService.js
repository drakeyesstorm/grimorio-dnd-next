// Serviço de integração com IA para o Grimório D&D
// Suporta OpenAI GPT e Google Gemini conforme especificado no blueprint

class AIService {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.geminiApiKey = process.env.GEMINI_API_KEY;
    this.preferredModel = process.env.NEXT_PUBLIC_AI_MODEL || 'gemini'; // 'openai' ou 'gemini'
    this.maxTokens = 500;
    this.temperature = 0.8; // Mais criativo para RPG
  }

  // Função principal para processar mensagens com IA
  async processMessage(message, character, history = [], systemPrompt = '') {
    let response = null;
    let error = null;

    // Tentar com o modelo preferido primeiro
    if (this.preferredModel === 'gemini' && this.geminiApiKey) {
      try {
        response = await this.callGemini(message, character, history, systemPrompt);
      } catch (e) {
        console.error('Erro ao chamar Gemini (preferido):', e);
        error = e;
      }
    } else if (this.preferredModel === 'openai' && this.openaiApiKey) {
      try {
        response = await this.callOpenAI(message, character, history, systemPrompt);
      } catch (e) {
        console.error('Erro ao chamar OpenAI (preferido):', e);
        error = e;
      }
    }

    // Se o modelo preferido falhou ou não estava configurado, tentar o outro modelo como fallback
    if (!response) {
      if (this.preferredModel === 'openai' && this.geminiApiKey) {
        try {
          response = await this.callGemini(message, character, history, systemPrompt);
        } catch (e) {
          console.error('Erro ao chamar Gemini (fallback):', e);
          error = e;
        }
      } else if (this.preferredModel === 'gemini' && this.openaiApiKey) {
        try {
          response = await this.callOpenAI(message, character, history, systemPrompt);
        } catch (e) {
          console.error('Erro ao chamar OpenAI (fallback):', e);
          error = e;
        }
      }
    }

    if (response) {
      return response;
    } else {
      // Se todas as tentativas falharem, usar respostas mock como fallback
      console.warn('Todas as APIs de IA falharam ou não estão configuradas, usando respostas mock:', error);
      return this.getMockResponse(message, character.name.toLowerCase());
    }
  }

  // Integração com OpenAI GPT
  async callOpenAI(message, character, history, systemPrompt) {
    if (!this.openaiApiKey) {
      throw new Error('OpenAI API key não configurada');
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-10).map(msg => ({ role: msg.sender === 'user' ? 'user' : 'assistant', content: msg.text })),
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
    const contextMessages = history.slice(-10).map(msg => {
      if (msg.sender === 'user') return `Jogador: ${msg.text}`;
      return `${msg.character}: ${msg.text}`;
    }).join('\n');

    const fullPrompt = `${systemPrompt}\n\nCONTEXTO DA CONVERSA:\n${contextMessages}\n\nMENSAGEM ATUAL DO JOGADOR: ${message}\n\nResponda como ${character.name}:`;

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

  // Função para gerar resumos de sessão
  async generateSessionSummary(messages, sessionTitle) {
    const prompt = `Baseado nas seguintes mensagens de uma sessão de D&D intitulada "${sessionTitle}", crie um resumo conciso (máximo 2 parágrafos) dos eventos principais:\n\n${messages.slice(-20).map(msg => `${msg.sender}: ${msg.text}`).join('\n')}\n\nResumo:`;

    try {
      const result = await this.processMessage(prompt, { name: 'ormund' }, [], 'Você é um narrador experiente de D&D. Crie resumos concisos e envolventes das sessões.');
      return result.response;
    } catch (error) {
      console.error('Erro ao gerar resumo:', error);
      return 'Sessão de aventura com eventos diversos e interações entre personagens.';
    }
  }

  // Respostas mock para quando a IA não estiver disponível
  getMockResponse(message, characterName) {
    const mockResponses = {
      ormund: {
        default: `*Ormund pondera sobre suas palavras, acariciando a barba*\n\nInteressante perspectiva, jovem aventureiro. "${message}"... Vejo sabedoria em tuas palavras, mas também percebo que há muito ainda a aprender.\n\n*olha para o horizonte*\n\nLembra-te: cada escolha molda o destino, e cada palavra pode ser a diferença entre a glória e a ruína. O que mais desejas saber sobre os mistérios que cercam nossa terra?`,
        greeting: `*Ormund se vira majestosamente, sua túnica esvoaçando*\n\nSaudações, bravo aventureiro! Sou Ormund, guardião dos conhecimentos arcanos e narrador de mil histórias. Vejo em teus olhos a chama da aventura que arde em todos os verdadeiros heróis.\n\n*gesticula amplamente*\n\nQue os ventos do destino te trouxeram até mim? Buscas uma missão épica? Conhecimento ancestral? Ou talvez apenas um bom conselho de um velho que já viu mais batalhas do que pode contar?\n\nFala, herói, e deixa que tua jornada comece!`,
        noite_uivos: `*Ormund ergue seu cajado, os olhos brilhando com conhecimento ancestral*\n\nAh, a Noite dos Uivos... Uma lenda que assombra as terras há gerações. Quando a lua cheia atinge seu ápice, as feras sombrias despertam na Floresta Sombria, e seus uivos ecoam pelos vales como lamentos de almas perdidas.\n\nA vila de Pedravale tem sofrido ataques constantes. Os aldeões falam de criaturas com olhos vermelhos como brasas e garras que rasgam até o ferro. O Lorde da vila oferece 200 moedas de ouro para quem trouxer paz à região.\n\n*inclina-se para frente, sussurrando*\n\nMas cuidado, jovem herói... nem tudo é o que parece nesta missão. As feras podem não ser os únicos inimigos que vocês enfrentarão.\n\nAceitas este desafio?`,
        cova_esquecidos: `*Os olhos de Ormund se tornam distantes, como se vislumbrasse tempos antigos*\n\nA Cova dos Esquecidos... um nome que poucos ousam pronunciar. Nas profundezas das Montanhas Cinzentas, onde o vento sussurra segredos de civilizações perdidas, jaz uma tumba que o tempo esqueceu.\n\nArtefatos de poder inimagável dormem lá, guardados por magias antigas e criaturas que não conhecem a morte. Dizem que quem adentra a cova pode emergir com tesouros além da imaginação... ou nunca mais emergir.\n\n*bate o cajado no chão, produzindo um eco místico*\n\nRecentemente, tremores têm sido sentidos na região. Os sábios temem que algo esteja despertando. A Ordem dos Magos oferece 500 moedas de ouro e acesso à sua biblioteca arcana para quem investigar e neutralizar a ameaça.\n\n*fixa o olhar intensamente*\n\nEsta não é uma missão para os fracos de coração. Estás preparado para enfrentar os segredos dos antigos?`,
        missoes: `*Ormund abre um pergaminho antigo, seus olhos brilhando com sabedoria ancestral*\n\nAh, buscas aventura, jovem herói! O destino sussurra de duas grandes missões que aguardam almas corajosas:\n\n**A Noite dos Uivos** - A vila de Pedravale clama por socorro. Criaturas sombrias aterrorizam os aldeões quando a lua cheia se ergue. Lobisomens e cultistas sombrios espalham o medo. Recompensa: 200 moedas de ouro.\n\n**A Cova dos Esquecidos** - Nas Montanhas Cinzentas, artefatos antigos despertam. Goblins corrompidos e magia ancestral ameaçam o equilíbrio. A Ordem dos Magos oferece 500 moedas de ouro e acesso à biblioteca arcana.\n\n*fecha o pergaminho solenemente*\n\nQual caminho chama teu coração, aventureiro? Cada escolha moldará teu destino!`
      },
      aurene: {
        default: `*Aurene inclina a cabeça respeitosamente*\n\nQue a luz de Chauntea te ilumine, viajante. Como posso ser de auxílio em tua jornada? Minha fé e minhas habilidades estão à disposição dos justos.`,
        healing: `*Aurene se aproxima com passos graciosos, suas mãos emanando uma suave luz dourada*\n\nVejo que carregas ferimentos, tanto do corpo quanto da alma. Chauntea me concedeu o dom da cura para ajudar aqueles que lutam pela justiça.\n\n*estende as mãos em direção a você*\n\nPermite que eu alivie tua dor? A deusa da agricultura e da vida abençoa aqueles que protegem os inocentes.`
      }
    };

    const characterResponses = mockResponses[characterName] || mockResponses.ormund;
    
    // Detectar tipo de mensagem para resposta apropriada
    const lowerMessage = message.toLowerCase();
    
    if (characterName === 'ormund') {
      if (lowerMessage.includes('olá') || lowerMessage.includes('oi') || lowerMessage.includes('saudações')) {
        return {
          response: characterResponses.greeting,
          model: 'mock',
          tokens_used: 0,
          timestamp: new Date().toISOString()
        };
      }
      if (lowerMessage.includes('missão') || lowerMessage.includes('missões') || lowerMessage.includes('aventura') || lowerMessage.includes('disponível')) {
        return {
          response: characterResponses.missoes,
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
    
    if (characterName === 'aurene' && (lowerMessage.includes('cura') || lowerMessage.includes('ferimento'))) {
      return {
        response: characterResponses.healing,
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

