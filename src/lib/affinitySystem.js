// Sistema de Afinidade e Tendência Afetiva Dinâmica - Grimório D&D
// Baseado no sistema original do arquivo fornecido

class AffinitySystem {
  constructor() {
    this.affinities = {
      caelum: 0,
      borgram: 0,
      naevys: 0,
      thalindra: 0,
      lyric: 0,
      dorn: 0,
      selene: 0,
      seraltei: 0,
      aurene: 0
    };
    
    this.eventImpacts = {
      elogio: 1,
      toque: 2,
      defesa: 1,
      provocacao: 1,
      discordancia: -1,
      traicao: -3,
      ajuda: 2,
      insulto: -2,
      presente: 3,
      mentira: -2,
      protecao: 2,
      abandono: -3
    };
    
    this.loadFromStorage();
  }
  
  // Registra um evento que afeta a afinidade
  registerEvent(npcId, eventType, customImpact = null) {
    if (this.affinities[npcId] === undefined) {
      console.warn(`NPC ${npcId} não encontrado no sistema de afinidade`);
      return;
    }
    
    const impact = customImpact || this.eventImpacts[eventType] || 0;
    this.affinities[npcId] += impact;
    
    // Limitar afinidade entre -10 e 10
    this.affinities[npcId] = Math.max(-10, Math.min(10, this.affinities[npcId]));
    
    this.saveToStorage();
    
    console.log(`Afinidade com ${npcId}: ${this.affinities[npcId]} (${eventType}: ${impact > 0 ? '+' : ''}${impact})`);
  }
  
  // Retorna o NPC com maior afinidade
  getCurrentAffinityFocus() {
    return Object.entries(this.affinities).reduce((a, b) => a[1] >= b[1] ? a : b)[0];
  }
  
  // Retorna o nível de afinidade de um NPC específico
  getAffinity(npcId) {
    return this.affinities[npcId] || 0;
  }
  
  // Retorna todas as afinidades
  getAllAffinities() {
    return { ...this.affinities };
  }
  
  // Retorna o status da relação baseado na afinidade
  getRelationshipStatus(npcId) {
    const affinity = this.getAffinity(npcId);
    
    if (affinity >= 8) return 'Devotado';
    if (affinity >= 5) return 'Amigo Próximo';
    if (affinity >= 2) return 'Amigável';
    if (affinity >= -1) return 'Neutro';
    if (affinity >= -4) return 'Desconfiado';
    if (affinity >= -7) return 'Hostil';
    return 'Inimigo';
  }
  
  // Retorna a cor da relação baseada na afinidade
  getRelationshipColor(npcId) {
    const affinity = this.getAffinity(npcId);
    
    if (affinity >= 5) return '#00FF00'; // Verde
    if (affinity >= 2) return '#90EE90'; // Verde claro
    if (affinity >= -1) return '#FFFFFF'; // Branco
    if (affinity >= -4) return '#FFA500'; // Laranja
    if (affinity >= -7) return '#FF4500'; // Vermelho laranja
    return '#FF0000'; // Vermelho
  }
  
  // Analisa uma mensagem para detectar eventos automáticos
  analyzeMessage(message, npcId) {
    const lowerMessage = message.toLowerCase();
    
    // Detectar elogios
    if (lowerMessage.includes('obrigado') || lowerMessage.includes('parabéns') || 
        lowerMessage.includes('incrível') || lowerMessage.includes('excelente')) {
      this.registerEvent(npcId, 'elogio');
    }
    
    // Detectar provocações
    if (lowerMessage.includes('idiota') || lowerMessage.includes('burro') || 
        lowerMessage.includes('inútil')) {
      this.registerEvent(npcId, 'insulto');
    }
    
    // Detectar pedidos de ajuda
    if (lowerMessage.includes('ajuda') || lowerMessage.includes('socorro') || 
        lowerMessage.includes('preciso de você')) {
      this.registerEvent(npcId, 'ajuda');
    }
    
    // Detectar discordância
    if (lowerMessage.includes('discordo') || lowerMessage.includes('não concordo') || 
        lowerMessage.includes('está errado')) {
      this.registerEvent(npcId, 'discordancia');
    }
  }
  
  // Reseta todas as afinidades
  resetAffinities() {
    Object.keys(this.affinities).forEach(npc => {
      this.affinities[npc] = 0;
    });
    this.saveToStorage();
  }
  
  // Salva no localStorage
  saveToStorage() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('grimorio_affinities', JSON.stringify(this.affinities));
    }
  }
  
  // Carrega do localStorage
  loadFromStorage() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('grimorio_affinities');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          this.affinities = { ...this.affinities, ...parsed };
        } catch (error) {
          console.error('Erro ao carregar afinidades:', error);
        }
      }
    }
  }
  
  // Gera relatório de afinidades
  generateAffinityReport() {
    const report = Object.entries(this.affinities)
      .map(([npc, affinity]) => ({
        npc,
        affinity,
        status: this.getRelationshipStatus(npc),
        color: this.getRelationshipColor(npc)
      }))
      .sort((a, b) => b.affinity - a.affinity);
    
    return report;
  }
}

// Instância singleton
let affinitySystemInstance = null;

export const getAffinitySystem = () => {
  if (!affinitySystemInstance) {
    affinitySystemInstance = new AffinitySystem();
  }
  return affinitySystemInstance;
};

export default AffinitySystem;
