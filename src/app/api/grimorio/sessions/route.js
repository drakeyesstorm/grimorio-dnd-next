import { NextResponse } from 'next/server';

// Mock database para sessões (em produção, usar banco de dados real)
let SESSIONS_DATABASE = {
  'session_001': {
    id: 'session_001',
    title: 'A Taverna Sombria',
    status: 'active',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    duration: 120, // em minutos
    summary: 'Os heróis investigam estranhos acontecimentos na taverna local.',
    characters: [
      { id: 'char_001', name: 'Aelindra Pedraverde', class: 'Ranger', level: 3 }
    ],
    quests: [
      { id: 'quest_001', title: 'Investigar a Taverna', status: 'active', description: 'Descobrir o que está causando os eventos estranhos' },
      { id: 'quest_002', title: 'Encontrar o Barman Desaparecido', status: 'pending', description: 'O barman sumiu há três dias' }
    ],
    npcs_encountered: ['ormund', 'alden'],
    location: 'Vila de Pedravale',
    notes: 'Sessão focada em investigação e roleplay',
    player_count: 1,
    dm: 'ormund'
  },
  'session_002': {
    id: 'session_002',
    title: 'Noite dos Uivos',
    status: 'completed',
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    duration: 180,
    summary: 'Uma vila aterrorizada por criaturas da noite foi salva pelos heróis.',
    characters: [
      { id: 'char_001', name: 'Aelindra Pedraverde', class: 'Ranger', level: 3 }
    ],
    quests: [
      { id: 'quest_003', title: 'Defender a Vila', status: 'completed', description: 'Proteger os aldeões dos ataques noturnos' },
      { id: 'quest_004', title: 'Derrotar o Alfa', status: 'completed', description: 'Eliminar o líder das criaturas sombrias' }
    ],
    npcs_encountered: ['ormund', 'aurene', 'grak'],
    location: 'Floresta Sombria',
    notes: 'Sessão com foco em combate e exploração',
    player_count: 1,
    dm: 'ormund',
    rewards: {
      xp: 1200,
      gold: 200,
      items: ['Poção de Cura Superior', 'Amuleto de Proteção']
    }
  }
};

// Função para gerar ID único de sessão
const generateSessionId = () => {
  return 'session_' + Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// GET - Listar sessões ou obter sessão específica
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('id');
    const status = searchParams.get('status');
    const playerId = searchParams.get('player_id');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    // Obter sessão específica
    if (sessionId) {
      const session = SESSIONS_DATABASE[sessionId];
      if (!session) {
        return NextResponse.json({ 
          success: false, 
          error: 'Sessão não encontrada' 
        }, { status: 404 });
      }
      
      return NextResponse.json({ 
        success: true, 
        session 
      });
    }
    
    // Listar sessões com filtros
    let sessions = Object.values(SESSIONS_DATABASE);
    
    // Filtrar por status
    if (status) {
      sessions = sessions.filter(session => session.status === status);
    }
    
    // Filtrar por player (simulado - em produção, usar relacionamento real)
    if (playerId) {
      sessions = sessions.filter(session => 
        session.characters.some(char => char.id.includes(playerId))
      );
    }
    
    // Ordenar por data de atualização (mais recente primeiro)
    sessions.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    
    // Paginação
    const total = sessions.length;
    const paginatedSessions = sessions.slice(offset, offset + limit);
    
    return NextResponse.json({ 
      success: true, 
      sessions: paginatedSessions,
      pagination: {
        total,
        limit,
        offset,
        has_more: offset + limit < total
      }
    });
    
  } catch (error) {
    console.error('Erro ao obter sessões:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

// POST - Criar nova sessão
export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      title, 
      characters = [], 
      location = 'Local Desconhecido',
      notes = '',
      player_count = 1 
    } = body;
    
    if (!title || title.trim() === '') {
      return NextResponse.json({ 
        success: false, 
        error: 'Título da sessão é obrigatório' 
      }, { status: 400 });
    }
    
    const sessionId = generateSessionId();
    const now = new Date().toISOString();
    
    const newSession = {
      id: sessionId,
      title: title.trim(),
      status: 'active',
      created_at: now,
      updated_at: now,
      duration: 0,
      summary: '',
      characters,
      quests: [],
      npcs_encountered: ['ormund'], // Ormund sempre presente
      location,
      notes,
      player_count,
      dm: 'ormund'
    };
    
    SESSIONS_DATABASE[sessionId] = newSession;
    
    console.log(`[SESSION CREATED] ${sessionId}: ${title}`);
    
    return NextResponse.json({ 
      success: true, 
      session: newSession,
      message: 'Sessão criada com sucesso'
    }, { status: 201 });
    
  } catch (error) {
    console.error('Erro ao criar sessão:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

// PATCH - Atualizar sessão existente
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { 
      id, 
      title, 
      status, 
      summary, 
      duration, 
      quests, 
      npcs_encountered, 
      location, 
      notes,
      rewards 
    } = body;
    
    if (!id) {
      return NextResponse.json({ 
        success: false, 
        error: 'ID da sessão é obrigatório' 
      }, { status: 400 });
    }
    
    const session = SESSIONS_DATABASE[id];
    if (!session) {
      return NextResponse.json({ 
        success: false, 
        error: 'Sessão não encontrada' 
      }, { status: 404 });
    }
    
    // Atualizar campos fornecidos
    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (status !== undefined) updates.status = status;
    if (summary !== undefined) updates.summary = summary;
    if (duration !== undefined) updates.duration = duration;
    if (quests !== undefined) updates.quests = quests;
    if (npcs_encountered !== undefined) updates.npcs_encountered = npcs_encountered;
    if (location !== undefined) updates.location = location;
    if (notes !== undefined) updates.notes = notes;
    if (rewards !== undefined) updates.rewards = rewards;
    
    // Sempre atualizar timestamp
    updates.updated_at = new Date().toISOString();
    
    // Aplicar atualizações
    Object.assign(SESSIONS_DATABASE[id], updates);
    
    console.log(`[SESSION UPDATED] ${id}: ${Object.keys(updates).join(', ')}`);
    
    return NextResponse.json({ 
      success: true, 
      session: SESSIONS_DATABASE[id],
      message: 'Sessão atualizada com sucesso'
    });
    
  } catch (error) {
    console.error('Erro ao atualizar sessão:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

// DELETE - Excluir sessão
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('id');
    
    if (!sessionId) {
      return NextResponse.json({ 
        success: false, 
        error: 'ID da sessão é obrigatório' 
      }, { status: 400 });
    }
    
    if (!SESSIONS_DATABASE[sessionId]) {
      return NextResponse.json({ 
        success: false, 
        error: 'Sessão não encontrada' 
      }, { status: 404 });
    }
    
    const deletedSession = SESSIONS_DATABASE[sessionId];
    delete SESSIONS_DATABASE[sessionId];
    
    console.log(`[SESSION DELETED] ${sessionId}: ${deletedSession.title}`);
    
    return NextResponse.json({ 
      success: true, 
      message: 'Sessão excluída com sucesso',
      deleted_session: {
        id: deletedSession.id,
        name: deletedSession.title,
        status: deletedSession.status
      }
    });
    
  } catch (error) {
    console.error('Erro ao excluir sessão:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

