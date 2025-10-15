
'use client';

import { useState, useEffect, useCallback } from 'react';
import { getAffinitySystem } from '@/lib/affinitySystem';

// Hook personalizado para gerenciar o estado do jogo Grimório D&D
export const useGameState = () => {
  // Estados principais
  const [currentSession, setCurrentSession] = useState(null);
  const [currentCharacter, setCurrentCharacter] = useState(null);
  const [messages, setMessages] = useState([]);
  const [npcs, setNpcs] = useState([]);
  const [characters, setCharacters] = useState([]); // Adicionado estado para lista de personagens
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Configurações da API
  const API_BASE_URL = process.env.NODE_ENV === 'production' 
    ? '/api/grimorio' 
    : '/api/grimorio';

  // Função para fazer requisições à API
  const apiRequest = useCallback(async (endpoint, options = {}) => {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }, [API_BASE_URL]);

  // Funções para buscar dados das APIs
  const fetchNpcs = useCallback(async () => {
    try {
      const npcsData = await apiRequest('/npcs');
      if (npcsData.success) {
        setNpcs(npcsData.npcs);
      }
    } catch (err) {
      setError('Erro ao carregar NPCs: ' + err.message);
    }
  }, [apiRequest]);

  const fetchCharacters = useCallback(async () => {
    try {
      const charactersData = await apiRequest('/characters');
      if (charactersData.success) {
        setCharacters(charactersData.characters); // Atualiza a lista de personagens
        // Define o primeiro personagem como currentCharacter se não houver um
        if (!currentCharacter && charactersData.characters.length > 0) {
          const charDetails = await apiRequest(`/characters?id=${charactersData.characters[0].id}&include_inventory=true&include_spells=true`);
          if (charDetails.success) {
            setCurrentCharacter(charDetails.character);
          }
        }
      }
    } catch (err) {
      setError('Erro ao carregar personagens: ' + err.message);
    }
  }, [apiRequest, currentCharacter]);

  const fetchSessions = useCallback(async () => {
    try {
      const sessionsData = await apiRequest('/sessions');
      if (sessionsData.success) {
        setSessions(sessionsData.sessions);
        // Define a primeira sessão como currentSession se não houver uma
        if (!currentSession && sessionsData.sessions.length > 0) {
          setCurrentSession(sessionsData.sessions[0]);
        }
      }
    } catch (err) {
      setError('Erro ao carregar sessões: ' + err.message);
    }
  }, [apiRequest, currentSession]);

  // Carregar dados iniciais
  useEffect(() => {
    const initializeGame = async () => {
      setIsLoading(true);
      await Promise.all([
        fetchNpcs(),
        fetchCharacters(),
        fetchSessions()
      ]);
      addOrmundIntroduction();
      setIsLoading(false);
    };

    initializeGame();
  }, [fetchNpcs, fetchCharacters, fetchSessions]);

  // Adicionar mensagem inicial de Ormund
  const addOrmundIntroduction = useCallback(() => {
    const introMessage = {
      id: Date.now(),
      text: "🎭 Ormund: Bem-vindos ao Grimório D&D! Sou Ormund, seu Mestre do Jogo. Que aventura desejam viver hoje? Temos a 'Noite dos Uivos' ou a 'Cova dos Esquecidos' disponíveis. Escolham sabiamente, heróis!",
      sender: 'ormund',
      character: 'ormund',
      color: '#FFD700',
      timestamp: new Date().toLocaleTimeString()
    };
    setMessages([introMessage]);
  }, []);

  // Enviar mensagem para o chat
  const sendMessage = useCallback(async (messageText, targetNpcId = 'ormund', characterId, sessionId) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: messageText,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiRequest('/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: messageText,
          npcId: targetNpcId,
          characterId: characterId || currentCharacter?.id || 'default_character',
          sessionId: sessionId || currentSession?.id || 'default_session',
          history: messages.slice(-10).map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text
          }))
        }),
      });

      if (response.success) {
        const aiMessage = {
          id: Date.now() + 1,
          text: response.response.response,
          sender: targetNpcId,
          character: targetNpcId,
          color: npcs.find(npc => npc.id === targetNpcId)?.color || '#FFD700',
          timestamp: new Date().toLocaleTimeString()
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      setError('Erro ao enviar mensagem: ' + error.message);
      const errorMessage = {
        id: Date.now() + 1,
        text: `Erro: ${error.message}`,
        sender: 'system',
        color: '#FF0000',
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [apiRequest, currentSession, currentCharacter, messages, npcs, isLoading]);

  // Rolar dados
  const rollDice = useCallback(async (diceExpression, reason = 'rolagem manual', characterId, sessionId) => {
    try {
      setIsLoading(true);
      
      const body = {
        expression: diceExpression,
        reason,
        character_id: characterId || currentCharacter?.id,
        session_id: sessionId || currentSession?.id
      };

      const response = await apiRequest('/dice/expression', {
        method: 'POST',
        body: JSON.stringify(body),
      });

      if (response.success) {
        const rollMessage = {
          id: Date.now(),
          text: `🎲 ${diceExpression}: ${response.roll}${response.critical ? ` (${response.critical === 'critical_success' ? 'CRÍTICO!' : 'Falha Crítica!'})` : ''}`,
          sender: 'system',
          color: response.critical === 'critical_success' ? '#00FF00' : response.critical === 'critical_failure' ? '#FF0000' : '#C0C0C0',
          timestamp: new Date().toLocaleTimeString(),
          details: response.details
        };
        setMessages(prev => [...prev, rollMessage]);
        return response;
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      setError('Erro ao rolar dados: ' + error.message);
      const errorMessage = {
        id: Date.now(),
        text: `Erro ao rolar dados: ${error.message}`,
        sender: 'system',
        color: '#FF0000',
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [apiRequest, currentCharacter, currentSession]);

  // Carregar sessão
  const loadSession = useCallback(async (sessionId) => {
    try {
      setIsLoading(true);
      
      const response = await apiRequest(`/sessions?id=${sessionId}`);
      if (response.success) {
        setCurrentSession(response.session);
        // Aqui você poderia carregar as mensagens da sessão se estivessem armazenadas
        setMessages([]);
        addOrmundIntroduction();
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      setError('Erro ao carregar sessão: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  }, [apiRequest, addOrmundIntroduction]);

  // Criar nova sessão
  const createSession = useCallback(async (title, characters = []) => {
    try {
      setIsLoading(true);
      
      const response = await apiRequest('/sessions', {
        method: 'POST',
        body: JSON.stringify({
          title,
          characters,
          player_count: 1
        }),
      });

      if (response.success) {
        setCurrentSession(response.session);
        setSessions(prev => [response.session, ...prev]);
        setMessages([]);
        addOrmundIntroduction();
        return response.session;
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      setError('Erro ao criar sessão: ' + error.message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [apiRequest, addOrmundIntroduction]);

  // Usar item do inventário
  const useItem = useCallback(async (item) => {
    if (!currentCharacter) return;

    try {
      // Simular uso do item (em produção, isso seria processado pelo backend)
      const useMessage = {
        id: Date.now(),
        text: `🎒 ${currentCharacter.name} usou: ${item.name}${item.effect ? ` - ${item.effect}` : ''}`,
        sender: 'system',
        color: '#00FF00',
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, useMessage]);

      // Se for uma poção de cura, simular cura
      if (item.type === 'potion' && item.name.toLowerCase().includes('cura')) {
        const healAmount = Math.floor(Math.random() * 8) + 3; // 2d4+2 simulado
        const newHp = Math.min(currentCharacter.hp_current + healAmount, currentCharacter.hp_max);
        
        setCurrentCharacter(prev => ({
          ...prev,
          hp_current: newHp
        }));

        const healMessage = {
          id: Date.now() + 1,
          text: `💚 ${currentCharacter.name} recuperou ${healAmount} pontos de vida! (${newHp}/${currentCharacter.hp_max})`,
          sender: 'system',
          color: '#00FF00',
          timestamp: new Date().toLocaleTimeString()
        };
        setMessages(prev => [...prev, healMessage]);
      }

    } catch (error) {
      setError('Erro ao usar item: ' + error.message);
    }
  }, [currentCharacter]);

  // Limpar erro
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // Estados
    currentSession,
    currentCharacter,
    messages,
    npcs,
    characters, // Retorna a lista de personagens
    sessions,
    isLoading,
    error,

    // Ações
    sendMessage,
    rollDice,
    loadSession,
    createSession,
    useItem,
    clearError,
    fetchNpcs, // Retorna as funções de fetch
    fetchCharacters,
    fetchSessions,

    // Setters para casos especiais
    setCurrentCharacter,
    setMessages,
    setSessions
  };
};

