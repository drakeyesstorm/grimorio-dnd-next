// Sistema de cache simples em memória para otimizar API responses
class MemoryCache {
  constructor() {
    this.cache = new Map();
    this.ttl = new Map(); // Time to live
    
    // Limpeza automática a cada 5 minutos
    setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }
  
  set(key, value, ttlMs = 60000) { // TTL padrão de 1 minuto
    const expiresAt = Date.now() + ttlMs;
    this.cache.set(key, value);
    this.ttl.set(key, expiresAt);
  }
  
  get(key) {
    const expiresAt = this.ttl.get(key);
    
    if (!expiresAt || Date.now() > expiresAt) {
      this.delete(key);
      return null;
    }
    
    return this.cache.get(key);
  }
  
  delete(key) {
    this.cache.delete(key);
    this.ttl.delete(key);
  }
  
  clear() {
    this.cache.clear();
    this.ttl.clear();
  }
  
  cleanup() {
    const now = Date.now();
    for (const [key, expiresAt] of this.ttl.entries()) {
      if (now > expiresAt) {
        this.delete(key);
      }
    }
  }
  
  size() {
    return this.cache.size;
  }
  
  // Estatísticas do cache
  getStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
      memoryUsage: this.estimateMemoryUsage()
    };
  }
  
  estimateMemoryUsage() {
    let totalSize = 0;
    for (const [key, value] of this.cache.entries()) {
      totalSize += JSON.stringify(key).length;
      totalSize += JSON.stringify(value).length;
    }
    return `${(totalSize / 1024).toFixed(2)} KB`;
  }
}

// Instância singleton do cache
const cache = new MemoryCache();

// Função helper para cache de API responses
export const withCache = (key, fn, ttl = 60000) => {
  const cached = cache.get(key);
  if (cached) {
    return Promise.resolve(cached);
  }
  
  return Promise.resolve(fn()).then(result => {
    cache.set(key, result, ttl);
    return result;
  });
};

// Cache específico para NPCs (cache mais longo pois dados são estáticos)
export const cacheNPCs = (npcs) => {
  cache.set('npcs', npcs, 10 * 60 * 1000); // 10 minutos
};

export const getCachedNPCs = () => {
  return cache.get('npcs');
};

// Cache para dados de personagens
export const cacheCharacter = (characterId, data) => {
  cache.set(`character:${characterId}`, data, 5 * 60 * 1000); // 5 minutos
};

export const getCachedCharacter = (characterId) => {
  return cache.get(`character:${characterId}`);
};

// Cache para sessões
export const cacheSessions = (sessions) => {
  cache.set('sessions', sessions, 2 * 60 * 1000); // 2 minutos
};

export const getCachedSessions = () => {
  return cache.get('sessions');
};

// Função para limpar cache específico
export const clearCache = (pattern) => {
  if (pattern) {
    for (const key of cache.cache.keys()) {
      if (key.includes(pattern)) {
        cache.delete(key);
      }
    }
  } else {
    cache.clear();
  }
};

// Função para obter estatísticas do cache
export const getCacheStats = () => {
  return cache.getStats();
};

export default cache;
