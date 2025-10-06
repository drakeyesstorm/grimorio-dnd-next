import { NextResponse } from 'next/server';
import { getCachedNPCs, cacheNPCs } from '@/lib/cache';

// NPCs baseados nas fichas fornecidas pelo usuário - FichasdosNPCs-GrimórioD&D.md
const NPCS_DATABASE = {
  ormund: {
    id: 'ormund',
    name: 'Ormund',
    class: 'Mestre do Jogo',
    race: 'Humano',
    level: 20,
    alignment: 'Neutro Bom',
    color: '#FFD700', // Dourado
    personality: ['teatral', 'sábio', 'misterioso', 'narrativo'],
    description: 'Mestre do jogo teatral e narrativo. Introduz histórias e missões épicas.',
    location: 'Torre do Conhecimento',
    status: 'ativo'
  },
  
  caelum: {
    id: 'caelum',
    name: 'Caelum Graveshand',
    class: 'Guerreiro',
    race: 'Meio-Orc',
    level: 1,
    alignment: 'Neutro Bom',
    color: '#C0C0C0', // Prata
    age: 30,
    height: '1,95 m',
    weight: '115 kg',
    personality: ['honrado', 'direto', 'protetor', 'determinado'],
    description: 'Guerreiro meio-orc com cicatriz vertical na sobrancelha esquerda. Dreadlocks pretos e pele cinza esverdeada.',
    attributes: {
      strength: 17,
      dexterity: 13,
      constitution: 16,
      intelligence: 10,
      wisdom: 12,
      charisma: 8
    },
    equipment: ['Espada Longa', 'Armadura de Couro', 'Escudo'],
    location: 'Taverna do Javali Dourado',
    status: 'ativo'
  },
  
  borgram: {
    id: 'borgram',
    name: 'Borgram Piedrator',
    class: 'Bárbaro',
    race: 'Goliath',
    level: 1,
    alignment: 'Neutro',
    color: '#C0C0C0', // Prata
    age: 35,
    height: '2,30 m',
    weight: '150 kg',
    personality: ['selvagem', 'tribal', 'forte', 'instintivo'],
    description: 'Bárbaro goliath das Montanhas Uthgardt. Careca com barba espessa e marcas tribais escuras.',
    attributes: {
      strength: 18,
      dexterity: 14,
      constitution: 16,
      intelligence: 8,
      wisdom: 12,
      charisma: 10
    },
    equipment: ['Machado Bárbaro', 'Peles Tribais'],
    location: 'Montanhas Uthgardt',
    status: 'ativo'
  },
  
  naevys: {
    id: 'naevys',
    name: 'Naevys Daar',
    class: 'Maga',
    race: 'Dragonborn (Dourada)',
    level: 1,
    alignment: 'Neutra Boa',
    color: '#FFD700', // Dourado
    age: 26,
    height: '1,90 m',
    weight: '105 kg',
    personality: ['erudita', 'orgulhosa', 'sábia', 'dracônica'],
    description: 'Dragonborn dourada com escamas reluzentes e chifres curvos. Ancestralidade dracônica de ouro.',
    attributes: {
      strength: 10,
      dexterity: 14,
      constitution: 14,
      intelligence: 17,
      wisdom: 12,
      charisma: 13
    },
    spells: ['Mísseis Mágicos', 'Detectar Magia', 'Sopro de Fogo'],
    equipment: ['Cajado Arcano', 'Túnica de Mago', 'Grimório'],
    location: 'Torre Arcana',
    status: 'ativo'
  },
  
  thalindra: {
    id: 'thalindra',
    name: 'Thalindra Vex',
    class: 'Ladina',
    race: 'Tiefling',
    level: 1,
    alignment: 'Neutra',
    color: '#9370DB', // Roxo
    age: 26,
    height: '1,75 m',
    weight: '58 kg',
    personality: ['sarcástica', 'sombria', 'independente', 'elegante'],
    description: 'Tiefling de pele violeta profunda com chifres curvos e olhos prateados brilhantes. Especialista em sombras e sarcasmo.',
    attributes: {
      strength: 8,
      dexterity: 17,
      constitution: 14,
      intelligence: 13,
      wisdom: 12,
      charisma: 15
    },
    skills: ['Furtividade', 'Enganação', 'Acrobacia', 'Ladinagem'],
    equipment: ['Espada Curta', 'Adagas', 'Armadura de Couro', 'Kit de Ladrão'],
    location: 'Becos da Cidade Baixa',
    status: 'ativo'
  },
  
  lyric: {
    id: 'lyric',
    name: 'Lyric Andelore',
    class: 'Bardo',
    race: 'Halfling',
    level: 1,
    alignment: 'Caótico Bom',
    color: '#8B4513', // Marrom
    age: 28,
    height: '1,00 m',
    weight: '23 kg',
    personality: ['carismático', 'musical', 'alegre', 'inspirador'],
    description: 'Halfling bardo devoto de Milil. Cabelos castanhos ondulados e personalidade carismática.',
    attributes: {
      strength: 8,
      dexterity: 16,
      constitution: 14,
      intelligence: 12,
      wisdom: 10,
      charisma: 18
    },
    spells: ['Inspiração Bárdica', 'Curar Ferimentos Leves'],
    equipment: ['Alaúde', 'Rapier', 'Armadura de Couro', 'Kit de Entretenimento'],
    deity: 'Milil',
    location: 'Taverna do Bardo Cantante',
    status: 'ativo'
  },
  
  dorn: {
    id: 'dorn',
    name: 'Dorn Stormelter',
    class: 'Paladino',
    race: 'Anão das Colinas',
    level: 1,
    alignment: 'Leal Bom',
    color: '#C0C0C0', // Prata
    age: 65,
    height: '1,35 m',
    weight: '85 kg',
    personality: ['devoto', 'honrado', 'protetor', 'forjador'],
    description: 'Paladino anão de Moradin. Barba trançada com anéis dourados sagrados e olhos âmbar-dourados.',
    attributes: {
      strength: 16,
      dexterity: 10,
      constitution: 15,
      intelligence: 10,
      wisdom: 13,
      charisma: 14
    },
    spells: ['Sentido Divino', 'Imposição das Mãos'],
    equipment: ['Martelo de Guerra', 'Escudo Sagrado', 'Cota de Malha', 'Símbolo de Moradin'],
    deity: 'Moradin',
    location: 'Forja Sagrada',
    status: 'ativo'
  },
  
  selene: {
    id: 'selene',
    name: 'Selene Elarisyl',
    class: 'Ranger',
    race: 'Elfa da Floresta',
    level: 1,
    alignment: 'Neutra Boa',
    color: '#228B22', // Verde
    age: 118,
    height: '1,75 m',
    weight: '55 kg',
    personality: ['silenciosa', 'contemplativa', 'natural', 'protetora'],
    description: 'Ranger élfica com cabelos prateados e olhos verdes claros. Guardiã das florestas ancestrais.',
    attributes: {
      strength: 10,
      dexterity: 17,
      constitution: 14,
      intelligence: 12,
      wisdom: 14,
      charisma: 13
    },
    skills: ['Furtividade', 'Percepção', 'Sobrevivência', 'Trato com Animais'],
    equipment: ['Arco Longo Élfico', 'Espada Curta', 'Armadura de Couro', 'Kit de Explorador'],
    location: 'Floresta Élfica',
    status: 'ativo'
  },
  
  seraltei: {
    id: 'seraltei',
    name: 'Seraltei Greenveil',
    class: 'Druida',
    race: 'Meio-Elfo',
    level: 1,
    alignment: 'Neutro',
    color: '#90EE90', // Verde claro
    age: 30,
    height: '1,75 m',
    weight: '60 kg',
    personality: ['equilibrado', 'natural', 'sábio', 'andrógino'],
    description: 'Druida meio-elfo andrógino com cabelos castanhos cacheados. Vive em harmonia com a natureza.',
    attributes: {
      strength: 10,
      dexterity: 14,
      constitution: 13,
      intelligence: 12,
      wisdom: 16,
      charisma: 14
    },
    spells: ['Conjurar Chamas', 'Cura', 'Falar com Animais'],
    equipment: ['Cajado de Madeira Viva', 'Túnica Natural', 'Kit de Herbalismo'],
    location: 'Bosque Sagrado',
    status: 'ativo'
  },
  
  aurene: {
    id: 'aurene',
    name: 'Aurene Lys Caelora',
    class: 'Clériga',
    race: 'Humana',
    level: 1,
    alignment: 'Leal Boa',
    color: '#FFD700', // Dourado
    age: 28,
    height: '1,68 m',
    weight: '62 kg',
    personality: ['compassiva', 'devota', 'curadora', 'protetora'],
    description: 'Clériga humana devota com cabelos dourados e olhos azuis claros. Especialista em cura e proteção divina.',
    attributes: {
      strength: 12,
      dexterity: 14,
      constitution: 15,
      intelligence: 13,
      wisdom: 17,
      charisma: 16
    },
    spells: ['Curar Ferimentos', 'Bênção', 'Luz Sagrada'],
    equipment: ['Símbolo Sagrado', 'Martelo Leve', 'Armadura de Escamas', 'Kit de Cura'],
    location: 'Templo da Luz',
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
    
    // Retornar lista de NPCs (excluindo Ormund da lista principal)
    const npcs = Object.values(NPCS_DATABASE)
      .filter(npc => npc.id !== 'ormund')
      .map(npc => ({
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
          alignment: npc.alignment,
          attributes: npc.attributes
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

// Endpoint para buscar NPC específico com detalhes completos
export async function POST(request) {
  try {
    const { npcId } = await request.json();
    
    const npc = NPCS_DATABASE[npcId];
    
    if (!npc) {
      return NextResponse.json({
        success: false,
        error: 'NPC não encontrado'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      npc: npc,
      message: `Informações completas de ${npc.name} carregadas`
    });
  } catch (error) {
    console.error('Erro ao buscar NPC:', error);
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor'
    }, { status: 500 });
  }
}
