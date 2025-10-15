import { NextResponse } from 'next/server';

// Mock database para personagens (em produção, usar banco de dados real)
let CHARACTERS_DATABASE = {
  'char_001': {
    id: 'char_001',
    player_id: 'player_001',
    name: 'Aelindra Pedraverde',
    class: 'Ranger',
    race: 'Elfa',
    level: 3,
    background: 'Explorador',
    alignment: 'Neutro Bom',
    hp_current: 24,
    hp_max: 30,
    ac: 14,
    speed: 30,
    proficiency_bonus: 2,
    stats: {
      str: 14,
      dex: 16,
      con: 13,
      int: 12,
      wis: 15,
      cha: 10
    },
    saving_throws: {
      str: 2,
      dex: 5,
      con: 1,
      int: 1,
      wis: 2,
      cha: 0
    },
    skills: {
      'Sobrevivência': 4,
      'Percepção': 4,
      'Furtividade': 5,
      'Trato com Animais': 4,
      'Natureza': 3
    },
    inventory: [
      { 
        id: 'item_001',
        name: 'Arco Longo Élfico', 
        type: 'weapon', 
        rarity: 'uncommon', 
        damage: '1d8+3',
        range: '150/600',
        properties: ['Munição', 'Pesada', 'Duas Mãos'],
        equipped: true,
        weight: 2,
        value: 50
      },
      { 
        id: 'item_002',
        name: 'Armadura de Couro', 
        type: 'armor', 
        rarity: 'common', 
        ac: 11,
        equipped: true,
        weight: 10,
        value: 10
      },
      { 
        id: 'item_003',
        name: 'Poção de Cura', 
        type: 'potion', 
        rarity: 'common', 
        usable: true, 
        quantity: 3,
        effect: 'Restaura 2d4+2 pontos de vida',
        weight: 0.5,
        value: 50
      },
      { 
        id: 'item_004',
        name: 'Corda de Seda', 
        type: 'misc', 
        rarity: 'common', 
        weight: 2,
        length: '50 pés',
        value: 10
      },
      { 
        id: 'item_005',
        name: 'Kit de Sobrevivência', 
        type: 'misc', 
        rarity: 'common', 
        weight: 4,
        description: 'Inclui pederneira, mapa, armadilha pequena, agulha e linha, rede, ração (5 dias), corda de cânhamo (50 pés), saco de dormir, tenda para duas pessoas, whetstone',
        value: 25
      }
    ],
    spells: [
      {
        name: 'Marca do Caçador',
        level: 1,
        school: 'Divination',
        casting_time: '1 ação bônus',
        range: '90 pés',
        duration: 'Concentração, até 1 hora',
        description: 'Você escolhe uma criatura que possa ver dentro do alcance e a marca misticamente como sua presa.'
      }
    ],
    gold: 127,
    xp: 900,
    xp_next_level: 2700,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    notes: 'Ranger élfica especializada em rastreamento e combate à distância',
    backstory: 'Nascida nas florestas élficas, Aelindra sempre teve uma conexão especial com a natureza. Após sua vila ser atacada por criaturas sombrias, ela jurou proteger os inocentes.',
    personality_traits: ['Curiosa sobre outras culturas', 'Prefere a companhia de animais'],
    ideals: ['Natureza - O mundo natural é mais importante que as construções da civilização'],
    bonds: ['Minha vila natal foi destruída, mas eu carrego suas memórias'],
    flaws: ['Tenho dificuldade em confiar em pessoas de grandes cidades']
  }
};

// Função para calcular modificadores de atributo
const getModifier = (stat) => Math.floor((stat - 10) / 2);

// Função para gerar ID único de personagem
const generateCharacterId = () => {
  return 'char_' + Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// GET - Listar personagens ou obter personagem específico
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const characterId = searchParams.get('id');
    const playerId = searchParams.get('player_id');
    const includeInventory = searchParams.get('include_inventory') === 'true';
    const includeSpells = searchParams.get('include_spells') === 'true';
    
    // Obter personagem específico
    if (characterId) {
      const character = CHARACTERS_DATABASE[characterId];
      if (!character) {
        return NextResponse.json({ 
          success: false, 
          error: 'Personagem não encontrado' 
        }, { status: 404 });
      }
      
      // Calcular modificadores dinamicamente
      const modifiers = {};
      Object.entries(character.stats).forEach(([stat, value]) => {
        modifiers[stat] = getModifier(value);
      });
      
      const responseCharacter = {
        ...character,
        modifiers,
        ...(includeInventory ? {} : { inventory: character.inventory.length }),
        ...(includeSpells ? {} : { spells: character.spells.length })
      };
      
      return NextResponse.json({ 
        success: true, 
        character: responseCharacter 
      });
    }
    
    // Listar personagens
    let characters = Object.values(CHARACTERS_DATABASE);
    
    // Filtrar por player
    if (playerId) {
      characters = characters.filter(char => char.player_id === playerId);
    }
    
    // Simplificar dados para listagem
    const simplifiedCharacters = characters.map(char => ({
      id: char.id,
      name: char.name,
      class: char.class,
      race: char.race,
      level: char.level,
      hp_current: char.hp_current,
      hp_max: char.hp_max,
      ac: char.ac,
      player_id: char.player_id,
      updated_at: char.updated_at
    }));
    
    return NextResponse.json({ 
      success: true, 
      characters: simplifiedCharacters,
      total: characters.length
    });
    
  } catch (error) {
    console.error('Erro ao obter personagens:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

// POST - Criar novo personagem
export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      player_id,
      name, 
      class: characterClass,
      race,
      background = 'Forasteiro',
      alignment = 'Neutro',
      stats = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      level = 1
    } = body;
    
    // Validações básicas
    if (!player_id || !name || !characterClass || !race) {
      return NextResponse.json({ 
        success: false, 
        error: 'player_id, name, class e race são obrigatórios' 
      }, { status: 400 });
    }
    
    if (name.trim().length < 2) {
      return NextResponse.json({ 
        success: false, 
        error: 'Nome deve ter pelo menos 2 caracteres' 
      }, { status: 400 });
    }
    
    // Calcular HP baseado na classe e constituição
    const classHitDie = {
      'Bárbaro': 12, 'Guerreiro': 10, 'Paladino': 10, 'Ranger': 10,
      'Bardo': 8, 'Clérigo': 8, 'Druida': 8, 'Ladino': 8, 'Warlock': 8,
      'Feiticeiro': 6, 'Mago': 6
    };
    
    const hitDie = classHitDie[characterClass] || 8;
    const conModifier = getModifier(stats.con);
    const hp_max = hitDie + conModifier + ((level - 1) * (Math.floor(hitDie / 2) + 1 + conModifier));
    
    // Calcular AC baseado na classe (valor base sem equipamentos)
    const baseAC = 10 + getModifier(stats.dex);
    
    const characterId = generateCharacterId();
    const now = new Date().toISOString();
    
    const newCharacter = {
      id: characterId,
      player_id,
      name: name.trim(),
      class: characterClass,
      race,
      level,
      background,
      alignment,
      hp_current: hp_max,
      hp_max,
      ac: baseAC,
      speed: 30, // Padrão para a maioria das raças
      proficiency_bonus: Math.ceil(level / 4) + 1,
      stats,
      saving_throws: {
        str: getModifier(stats.str),
        dex: getModifier(stats.dex),
        con: getModifier(stats.con),
        int: getModifier(stats.int),
        wis: getModifier(stats.wis),
        cha: getModifier(stats.cha)
      },
      skills: {},
      inventory: [
        {
          id: 'starter_weapon',
          name: 'Adaga',
          type: 'weapon',
          rarity: 'common',
          damage: '1d4',
          properties: ['Finesse', 'Leve', 'Arremesso'],
          equipped: true,
          weight: 1,
          value: 2
        }
      ],
      spells: [],
      gold: 50, // Ouro inicial
      xp: 0,
      xp_next_level: level === 1 ? 300 : [300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000][level - 1],
      created_at: now,
      updated_at: now,
      notes: '',
      backstory: '',
      personality_traits: [],
      ideals: [],
      bonds: [],
      flaws: []
    };
    
    CHARACTERS_DATABASE[characterId] = newCharacter;
    
    console.log(`[CHARACTER CREATED] ${characterId}: ${name} (${characterClass} ${race})`);
    
    return NextResponse.json({ 
      success: true, 
      character: newCharacter,
      message: 'Personagem criado com sucesso'
    }, { status: 201 });
    
  } catch (error) {
    console.error('Erro ao criar personagem:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

// PATCH - Atualizar personagem existente
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    
    if (!id) {
      return NextResponse.json({ 
        success: false, 
        error: 'ID do personagem é obrigatório' 
      }, { status: 400 });
    }
    
    const character = CHARACTERS_DATABASE[id];
    if (!character) {
      return NextResponse.json({ 
        success: false, 
        error: 'Personagem não encontrado' 
      }, { status: 404 });
    }
    
    // Campos que podem ser atualizados
    const allowedUpdates = [
      'name', 'level', 'hp_current', 'hp_max', 'ac', 'stats', 'inventory', 
      'spells', 'gold', 'xp', 'notes', 'backstory', 'personality_traits', 
      'ideals', 'bonds', 'flaws', 'skills', 'saving_throws'
    ];
    
    const validUpdates = {};
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        validUpdates[key] = updates[key];
      }
    });
    
    // Sempre atualizar timestamp
    validUpdates.updated_at = new Date().toISOString();
    
    // Recalcular modificadores se stats foram atualizados
    if (validUpdates.stats) {
      const newSavingThrows = {};
      Object.entries(validUpdates.stats).forEach(([stat, value]) => {
        newSavingThrows[stat] = getModifier(value);
      });
      validUpdates.saving_throws = { ...character.saving_throws, ...newSavingThrows };
    }
    
    // Aplicar atualizações
    Object.assign(CHARACTERS_DATABASE[id], validUpdates);
    
    console.log(`[CHARACTER UPDATED] ${id}: ${Object.keys(validUpdates).join(', ')}`);
    
    return NextResponse.json({ 
      success: true, 
      character: CHARACTERS_DATABASE[id],
      message: 'Personagem atualizado com sucesso'
    });
    
  } catch (error) {
    console.error('Erro ao atualizar personagem:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

// DELETE - Excluir personagem
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const characterId = searchParams.get('id');
    
    if (!characterId) {
      return NextResponse.json({ 
        success: false, 
        error: 'ID do personagem é obrigatório' 
      }, { status: 400 });
    }
    
    if (!CHARACTERS_DATABASE[characterId]) {
      return NextResponse.json({ 
        success: false, 
        error: 'Personagem não encontrado' 
      }, { status: 404 });
    }
    
    const deletedCharacter = CHARACTERS_DATABASE[characterId];
    delete CHARACTERS_DATABASE[characterId];
    
    console.log(`[CHARACTER DELETED] ${characterId}: ${deletedCharacter.name}`);
    
    return NextResponse.json({ 
      success: true, 
      message: 'Personagem excluído com sucesso',
      deleted_character: {
        id: deletedCharacter.id,
        name: deletedCharacter.name,
        class: deletedCharacter.class
      }
    });
    
  } catch (error) {
    console.error('Erro ao excluir personagem:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

