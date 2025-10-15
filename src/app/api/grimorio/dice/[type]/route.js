import { NextResponse } from 'next/server';

// Tipos de dados válidos no D&D 5e
const VALID_DICE_TYPES = [4, 6, 8, 10, 12, 20, 100];

// Função para gerar seed determinístico (para replay de sessões)
const generateSeed = () => {
  return Math.random().toString(36).substring(2, 15);
};

// Função para rolar dados com seed (para testes e replay)
const rollWithSeed = (sides, seed = null) => {
  if (seed) {
    // Implementação simples de PRNG com seed para replay
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      const char = seed.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    const normalized = Math.abs(hash) / 2147483648; // Normalize to 0-1
    return Math.floor(normalized * sides) + 1;
  }
  
  return Math.floor(Math.random() * sides) + 1;
};

// Função para interpretar expressões de dados (ex: "2d6+3", "1d20", "3d8-1")
const parseDiceExpression = (expression) => {
  const cleanExpression = expression.replace(/\s/g, '').toLowerCase();
  
  // Regex para capturar expressões como "2d6+3", "1d20", "d4", etc.
  const diceRegex = /^(\d*)d(\d+)([+-]\d+)?$/;
  const match = cleanExpression.match(diceRegex);
  
  if (!match) {
    throw new Error('Expressão de dados inválida');
  }
  
  const quantity = parseInt(match[1] || '1', 10);
  const sides = parseInt(match[2], 10);
  const modifier = parseInt(match[3] || '0', 10);
  
  if (quantity < 1 || quantity > 20) {
    throw new Error('Quantidade de dados deve estar entre 1 e 20');
  }
  
  if (!VALID_DICE_TYPES.includes(sides)) {
    throw new Error(`Tipo de dado inválido: d${sides}`);
  }
  
  return { quantity, sides, modifier };
};

export async function POST(request, { params }) {
  try {
    const { type } = params;
    const body = await request.json().catch(() => ({}));
    const { 
      expression, 
      reason = 'rolagem manual', 
      character_id, 
      session_id,
      seed = null 
    } = body;
    
    let rollResult;
    let rollDetails;
    
    // Se uma expressão foi fornecida, use ela; senão, use o tipo da URL
    if (expression) {
      const { quantity, sides, modifier } = parseDiceExpression(expression);
      
      const rolls = [];
      const rollSeed = seed || generateSeed();
      
      for (let i = 0; i < quantity; i++) {
        rolls.push(rollWithSeed(sides, `${rollSeed}_${i}`));
      }
      
      const total = rolls.reduce((sum, roll) => sum + roll, 0) + modifier;
      
      rollDetails = {
        expression,
        quantity,
        sides,
        modifier,
        rolls,
        total,
        seed: rollSeed
      };
      
      rollResult = total;
    } else {
      // Rolagem simples usando o tipo da URL
      const diceType = parseInt(type, 10);
      
      if (isNaN(diceType) || !VALID_DICE_TYPES.includes(diceType)) {
        return NextResponse.json({ 
          success: false, 
          error: `Tipo de dado inválido: d${type}. Tipos válidos: ${VALID_DICE_TYPES.join(', ')}` 
        }, { status: 400 });
      }
      
      const rollSeed = seed || generateSeed();
      const roll = rollWithSeed(diceType, rollSeed);
      
      rollDetails = {
        expression: `1d${diceType}`,
        quantity: 1,
        sides: diceType,
        modifier: 0,
        rolls: [roll],
        total: roll,
        seed: rollSeed
      };
      
      rollResult = roll;
    }
    
    // Log da rolagem (em produção, salvar no banco de dados)
    const logEntry = {
      timestamp: new Date().toISOString(),
      character_id,
      session_id,
      reason,
      ...rollDetails
    };
    
    console.log(`[DICE ROLL] ${JSON.stringify(logEntry)}`);
    
    // Determinar se foi um sucesso crítico ou falha crítica (para d20)
    let criticalResult = null;
    if (rollDetails.sides === 20 && rollDetails.quantity === 1) {
      if (rollResult === 20) {
        criticalResult = 'critical_success';
      } else if (rollResult === 1) {
        criticalResult = 'critical_failure';
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      roll: rollResult,
      details: rollDetails,
      critical: criticalResult,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Erro na API de dados:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

// Endpoint GET para obter informações sobre tipos de dados
export async function GET(request, { params }) {
  try {
    const { type } = params;
    
    if (type === 'info') {
      return NextResponse.json({
        success: true,
        valid_dice_types: VALID_DICE_TYPES,
        expression_examples: [
          '1d20',
          '2d6+3',
          '3d8-1',
          '4d6',
          '1d100'
        ],
        usage: {
          simple: 'POST /api/grimorio/dice/20',
          expression: 'POST /api/grimorio/dice/expression com body: {"expression": "2d6+3"}'
        }
      });
    }
    
    const diceType = parseInt(type, 10);
    
    if (isNaN(diceType) || !VALID_DICE_TYPES.includes(diceType)) {
      return NextResponse.json({ 
        success: false, 
        error: `Tipo de dado inválido: d${type}` 
      }, { status: 400 });
    }
    
    return NextResponse.json({
      success: true,
      dice_type: `d${diceType}`,
      min_value: 1,
      max_value: diceType,
      description: `Dado de ${diceType} faces`
    });
    
  } catch (error) {
    console.error('Erro na API de dados (GET):', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erro interno do servidor' 
    }, { status: 500 });
  }
}

