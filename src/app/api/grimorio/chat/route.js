import { NextResponse } from 'next/server';
import aiService from '@/lib/aiService';

// Mock NPCs data - em produção, isso viria de um banco de dados
const NPC_PERSONAS = {
  ormund: {
    name: "Ormund",
    role: "Mestre do Jogo",
    personality: "teatral, sábio, misterioso",
    tone: "épico e poético",
    background: "Antigo aventureiro que se tornou guardião dos conhecimentos arcanos",
    specialties: ["narrativa", "missões", "lore"],
    color: "#FFD700"
  },
  aurene: {
    name: "Aurene Lys Caelora",
    role: "Clériga Élfica",
    personality: "compassiva, determinada, justa",
    tone: "calmo e respeitoso",
    background: "Clériga de Chauntea dedicada à cura e proteção",
    specialties: ["cura", "bênçãos", "conselhos espirituais"],
    color: "#87CEEB"
  },
  alden: {
    name: "Irmão Alden",
    role: "Clérigo Humano",
    personality: "paternal, sábio, protetor",
    tone: "medieval, respeitoso",
    background: "Antigo camponês que encontrou a fé",
    specialties: ["cura", "proteção", "agricultura"],
    color: "#DDA0DD"
  }
};

// Sistema de prompts baseado na arquitetura do blueprint
const generateSystemPrompt = (character) => {
  const persona = NPC_PERSONAS[character] || NPC_PERSONAS.ormund;
  
  if (character === 'ormund') {
    return `Você é ${persona.name}, o Mestre do Grimório D&D. Siga o tom ${persona.tone}.

REGRAS FUNDAMENTAIS:
1) Nunca quebre a imersão medieval/fantasia
2) Use SRD 5e como referência para mecânicas
3) Seja ${persona.personality}
4) Introduza histórias e missões quando apropriado
5) Nunca interprete outros NPCs - apenas Ormund

MISSÕES DISPONÍVEIS:
- "Noite dos Uivos": Vila aterrorizada por criaturas da noite
- "Cova dos Esquecidos": Artefatos antigos despertando

CONTEXTO: ${persona.background}

Responda como Ormund, mantendo o tom épico e teatral.`;
  } else {
    return `Você é ${persona.name}, um ${persona.role}.

PERSONALIDADE: ${persona.personality}
TOM: ${persona.tone}
BACKGROUND: ${persona.background}
ESPECIALIDADES: ${persona.specialties.join(', ')}

REGRAS:
1) Só responda se for diretamente chamado ou provocado
2) Nunca inicie cenas sozinho
3) Responda baseado no contexto, humor, fé e moral
4) Não seja teatral (apenas Ormund é teatral)
5) Discorde ou emocione-se se o momento justificar
6) Mantenha a imersão medieval/fantasia

Responda como ${persona.name}.`;
  }
};

// Função para processar mensagens com IA
const processWithAI = async (message, character, history, systemPrompt) => {
  try {
    // Usar o serviço de IA integrado
    const result = await aiService.processMessage(message, character, history, systemPrompt);
    return result.response;
  } catch (error) {
    console.error('Erro no processamento de IA:', error);
    // Fallback para lógica mock em caso de erro
    return getMockResponse(message, character);
  }
};

// Função de fallback com respostas mock
const getMockResponse = (message, character) => {
  const persona = NPC_PERSONAS[character] || NPC_PERSONAS.ormund;
  
  // Lógica específica para Ormund
  if (character === 'ormund') {
    if (message.toLowerCase().includes('noite dos uivos')) {
      return `*Ormund ergue seu cajado, os olhos brilhando com conhecimento ancestral*

Ah, a Noite dos Uivos... Uma lenda que assombra as terras há gerações. Quando a lua cheia atinge seu ápice, as feras sombrias despertam na Floresta Sombria, e seus uivos ecoam pelos vales como lamentos de almas perdidas.

A vila de Pedravale tem sofrido ataques constantes. Os aldeões falam de criaturas com olhos vermelhos como brasas e garras que rasgam até o ferro. O Lorde da vila oferece 200 moedas de ouro para quem trouxer paz à região.

*inclina-se para frente, sussurrando*

Mas cuidado, jovem herói... nem tudo é o que parece nesta missão. As feras podem não ser os únicos inimigos que vocês enfrentarão.

Aceitas este desafio?`;
    }
    
    if (message.toLowerCase().includes('cova dos esquecidos')) {
      return `*Os olhos de Ormund se tornam distantes, como se vislumbrasse tempos antigos*

A Cova dos Esquecidos... um nome que poucos ousam pronunciar. Nas profundezas das Montanhas Cinzentas, onde o vento sussurra segredos de civilizações perdidas, jaz uma tumba que o tempo esqueceu.

Artefatos de poder inimagável dormem lá, guardados por magias antigas e criaturas que não conhecem a morte. Dizem que quem adentra a cova pode emergir com tesouros além da imaginação... ou nunca mais emergir.

*bate o cajado no chão, produzindo um eco místico*

Recentemente, tremores têm sido sentidos na região. Os sábios temem que algo esteja despertando. A Ordem dos Magos oferece 500 moedas de ouro e acesso à sua biblioteca arcana para quem investigar e neutralizar a ameaça.

*fixa o olhar intensamente*

Esta não é uma missão para os fracos de coração. Estás preparado para enfrentar os segredos dos antigos?`;
    }
    
    if (message.toLowerCase().includes('olá') || message.toLowerCase().includes('oi')) {
      return `*Ormund se vira majestosamente, sua túnica esvoaçando*

Saudações, bravo aventureiro! Sou Ormund, guardião dos conhecimentos arcanos e narrador de mil histórias. Vejo em teus olhos a chama da aventura que arde em todos os verdadeiros heróis.

*gesticula amplamente*

Que os ventos do destino te trouxeram até mim? Buscas uma missão épica? Conhecimento ancestral? Ou talvez apenas um bom conselho de um velho que já viu mais batalhas do que pode contar?

Fala, herói, e deixa que tua jornada comece!`;
    }
    
    // Resposta genérica do Ormund
    return `*Ormund pondera sobre suas palavras, acariciando a barba*

Interessante perspectiva, jovem aventureiro. "${message}"... Vejo sabedoria em tuas palavras, mas também percebo que há muito ainda a aprender.

*olha para o horizonte*

Lembra-te: cada escolha molda o destino, e cada palavra pode ser a diferença entre a glória e a ruína. O que mais desejas saber sobre os mistérios que cercam nossa terra?`;
  }
  
  // Lógica para outros NPCs
  if (character === 'aurene') {
    if (message.toLowerCase().includes('cura') || message.toLowerCase().includes('ferimento')) {
      return `*Aurene se aproxima com passos graciosos, suas mãos emanando uma suave luz dourada*

Vejo que carregas ferimentos, tanto do corpo quanto da alma. Chauntea me concedeu o dom da cura para ajudar aqueles que lutam pela justiça.

*estende as mãos em direção a você*

Permite que eu alivie tua dor? A deusa da agricultura e da vida abençoa aqueles que protegem os inocentes.`;
    }
    
    return `*Aurene inclina a cabeça respeitosamente*

Que a luz de Chauntea te ilumine, ${message.includes('amigo') ? 'amigo' : 'viajante'}. Como posso ser de auxílio em tua jornada? Minha fé e minhas habilidades estão à disposição dos justos.`;
  }
  
  if (character === 'alden') {
    if (message.toLowerCase().includes('bênção') || message.toLowerCase().includes('proteção')) {
      return `*Irmão Alden faz o sinal sagrado sobre você*

Que os campos abençoados protejam tua caminhada, filho. Aprendi que a verdadeira força vem não apenas do aço, mas da fé que carregamos no coração.

*sorri calorosamente*

Aceita esta bênção de um velho camponês que encontrou propósito maior servindo aos necessitados.`;
    }
    
    return `*Irmão Alden te cumprimenta com um sorriso paternal*

Bem-vindo, jovem. Estas velhas mãos já trabalharam a terra e agora servem a uma causa maior. Em que posso ajudar um viajante como tu?`;
  }
  
  // Resposta padrão para NPCs desconhecidos
  return `Olá, viajante. Você disse: "${message}". Como posso ajudar?`;
};

export async function POST(request) {
  try {
    const { message, character = 'ormund', session_id, history = [] } = await request.json();
    
    if (!message || message.trim() === '') {
      return NextResponse.json({ 
        success: false, 
        error: 'Mensagem não pode estar vazia' 
      }, { status: 400 });
    }
    
    // Gerar prompt do sistema
    const systemPrompt = generateSystemPrompt(character);
    
    // Processar com IA (mock)
    const response = await processWithAI(message, character, history, systemPrompt);
    
    // Log para debug (em produção, usar sistema de logging apropriado)
    console.log(`[${new Date().toISOString()}] Chat - Character: ${character}, Session: ${session_id}, Message: ${message.substring(0, 50)}...`);
    
    return NextResponse.json({ 
      success: true, 
      response,
      character,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Erro na API de chat:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

// Endpoint para listar personagens disponíveis
export async function GET() {
  try {
    const characters = Object.entries(NPC_PERSONAS).map(([id, persona]) => ({
      id,
      name: persona.name,
      role: persona.role,
      color: persona.color,
      specialties: persona.specialties
    }));
    
    return NextResponse.json({ 
      success: true, 
      characters 
    });
    
  } catch (error) {
    console.error('Erro ao listar personagens:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}
