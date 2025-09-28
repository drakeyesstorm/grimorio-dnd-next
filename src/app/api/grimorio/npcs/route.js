import { NextResponse } from 'next/server';

// NPCs detalhados baseados no sistema do Grimório D&D
const NPCS_DATABASE = {
  ormund: {
    id: 'ormund',
    name: 'Ormund',
    class: 'Mestre do Jogo',
    race: 'Humano',
    level: 20,
    alignment: 'Neutro Bom',
    color: '#FFD700',
    avatar: '/avatars/ormund.png',
    background: 'Sábio',
    personality: ['teatral', 'sábio', 'misterioso', 'protetor'],
    stats: {
      str: 12, dex: 14, con: 16, int: 20, wis: 18, cha: 16
    },
    skills: ['Arcana', 'História', 'Investigação', 'Percepção', 'Persuasão'],
    spells: ['Detectar Magia', 'Identificar', 'Bola de Fogo', 'Teletransporte'],
    equipment: ['Cajado Arcano', 'Túnica de Proteção', 'Amuleto da Sabedoria'],
    description: 'Antigo aventureiro que se tornou guardião dos conhecimentos arcanos. Ormund é o narrador das grandes histórias e guia dos heróis em suas jornadas épicas.',
    relationships: {
      allies: ['Aurene Lys Caelora', 'Irmão Alden'],
      neutral: ['Conselho de Magos'],
      enemies: ['Cultistas das Sombras']
    },
    quests: ['Noite dos Uivos', 'Cova dos Esquecidos'],
    location: 'Torre do Conhecimento',
    status: 'ativo'
  },
  
  aurene: {
    id: 'aurene',
    name: 'Aurene Lys Caelora',
    class: 'Clériga',
    race: 'Elfa',
    level: 8,
    alignment: 'Neutro Bom',
    color: '#87CEEB',
    avatar: '/avatars/aurene.png',
    background: 'Acólita',
    personality: ['compassiva', 'determinada', 'justa', 'paciente'],
    stats: {
      str: 10, dex: 14, con: 12, int: 13, wis: 18, cha: 15
    },
    skills: ['Medicina', 'Religião', 'Percepção', 'Intuição', 'Persuasão'],
    spells: ['Curar Ferimentos', 'Bênção', 'Luz Sagrada', 'Proteção contra o Mal'],
    equipment: ['Símbolo Sagrado de Chauntea', 'Armadura de Escamas', 'Escudo'],
    description: 'Clériga élfica dedicada a Chauntea, deusa da agricultura e vida. Aurene dedica sua existência à cura e proteção dos inocentes.',
    relationships: {
      allies: ['Ormund', 'Irmão Alden', 'Druidas da Floresta'],
      neutral: ['Outros Clérigos'],
      enemies: ['Mortos-vivos', 'Cultistas']
    },
    deity: 'Chauntea',
    location: 'Templo da Colheita',
    status: 'ativo'
  },
  
  alden: {
    id: 'alden',
    name: 'Irmão Alden',
    class: 'Clérigo',
    race: 'Humano',
    level: 6,
    alignment: 'Leal Bom',
    color: '#DDA0DD',
    avatar: '/avatars/alden.png',
    background: 'Camponês',
    personality: ['paternal', 'sábio', 'protetor', 'humilde'],
    stats: {
      str: 14, dex: 10, con: 15, int: 12, wis: 16, cha: 13
    },
    skills: ['Medicina', 'Religião', 'Sobrevivência', 'Trato com Animais'],
    spells: ['Curar Ferimentos', 'Bênção', 'Criar Água', 'Detectar Veneno'],
    equipment: ['Símbolo Sagrado', 'Armadura de Couro', 'Martelo de Guerra'],
    description: 'Antigo camponês que encontrou a fé após uma experiência divina. Alden serve aos necessitados com humildade e sabedoria.',
    relationships: {
      allies: ['Ormund', 'Aurene Lys Caelora', 'Camponeses locais'],
      neutral: ['Outros Clérigos'],
      enemies: ['Bandidos', 'Criaturas malignas']
    },
    deity: 'Chauntea',
    location: 'Capela Rural',
    status: 'ativo'
  },
  
  thalindra: {
    id: 'thalindra',
    name: 'Thalindra Vex',
    class: 'Feiticeira',
    race: 'Meio-Elfa',
    level: 7,
    alignment: 'Caótico Neutro',
    color: '#8A2BE2',
    avatar: '/avatars/thalindra.png',
    background: 'Eremita',
    personality: ['misteriosa', 'independente', 'curiosa', 'impulsiva'],
    stats: {
      str: 8, dex: 14, con: 13, int: 12, wis: 10, cha: 18
    },
    skills: ['Arcana', 'Enganação', 'Intimidação', 'Persuasão'],
    spells: ['Mísseis Mágicos', 'Escudo', 'Teia', 'Bola de Fogo'],
    equipment: ['Foco Arcano', 'Adaga Élfica', 'Manto da Proteção'],
    description: 'Feiticeira meio-elfa com poderes inatos. Thalindra busca compreender a origem de sua magia enquanto explora os mistérios arcanos.',
    relationships: {
      allies: ['Outros magos'],
      neutral: ['Ormund', 'Aventureiros'],
      enemies: ['Caçadores de magos']
    },
    location: 'Torre Abandonada',
    status: 'ativo'
  },
  
  grak: {
    id: 'grak',
    name: 'Grak Stonehand',
    class: 'Guerreiro',
    race: 'Meio-Orc',
    level: 9,
    alignment: 'Leal Neutro',
    color: '#B22222',
    avatar: '/avatars/grak.png',
    background: 'Soldado',
    personality: ['honrado', 'direto', 'leal', 'protetor'],
    stats: {
      str: 18, dex: 12, con: 16, int: 10, wis: 13, cha: 8
    },
    skills: ['Atletismo', 'Intimidação', 'Percepção', 'Sobrevivência'],
    spells: [],
    equipment: ['Machado de Guerra', 'Armadura de Placas', 'Escudo'],
    description: 'Guerreiro meio-orc veterano de muitas batalhas. Grak luta pela justiça e protege os fracos com sua força incomparável.',
    relationships: {
      allies: ['Companheiros de armas', 'Guardas da cidade'],
      neutral: ['Aventureiros', 'Mercadores'],
      enemies: ['Bandidos', 'Orcs selvagens']
    },
    location: 'Quartel da Guarda',
    status: 'ativo'
  }
};

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const npcId = searchParams.get('id');
    const includeDetails = searchParams.get('details') === 'true';
    
    // Se um ID específico foi solicitado
    if (npcId) {
      const npc = NPCS_DATABASE[npcId];
      if (!npc) {
        return NextResponse.json({ 
          success: false, 
          error: 'NPC não encontrado' 
        }, { status: 404 });
      }
      
      return NextResponse.json({ 
        success: true, 
        npc: includeDetails ? npc : {
          id: npc.id,
          name: npc.name,
          class: npc.class,
          color: npc.color,
          level: npc.level,
          status: npc.status
        }
      });
    }
    
    // Retornar lista de NPCs
    const npcs = Object.values(NPCS_DATABASE).map(npc => ({
      id: npc.id,
      name: npc.name,
      class: npc.class,
      race: npc.race,
      level: npc.level,
      color: npc.color,
      status: npc.status,
      location: npc.location,
      ...(includeDetails && {
        personality: npc.personality,
        description: npc.description,
        alignment: npc.alignment
      })
    }));
    
    return NextResponse.json({ 
      success: true, 
      npcs,
      total: npcs.length
    });
    
  } catch (error) {
    console.error('Erro na API de NPCs:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

// Endpoint para atualizar status de NPC (para admins)
export async function PATCH(request) {
  try {
    const { id, status, location } = await request.json();
    
    if (!NPCS_DATABASE[id]) {
      return NextResponse.json({ 
        success: false, 
        error: 'NPC não encontrado' 
      }, { status: 404 });
    }
    
    // Atualizar dados (em produção, isso seria salvo no banco de dados)
    if (status) NPCS_DATABASE[id].status = status;
    if (location) NPCS_DATABASE[id].location = location;
    
    return NextResponse.json({ 
      success: true, 
      message: 'NPC atualizado com sucesso',
      npc: NPCS_DATABASE[id]
    });
    
  } catch (error) {
    console.error('Erro ao atualizar NPC:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}
