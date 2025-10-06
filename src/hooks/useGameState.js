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

  // Carregar dados iniciais
  useEffect(() => {
    const initializeGame = async () => {
      try {
        setIsLoading(true);
        
        // Carregar NPCs
        const npcsData = await apiRequest('/npcs');
        if (npcsData.success) {
          setNpcs(npcsData.npcs);
        }

        // Carregar sessões
        const sessionsData = await apiRequest('/sessions');
        if (sessionsData.success) {
          setSessions(sessionsData.sessions);
        }

        // Carregar personagem padrão (simulado)
        const charactersData = await apiRequest('/characters');
        if (charactersData.success && charactersData.characters.length > 0) {
          const characterDetails = await apiRequest(`/characters?id=${charactersData.characters[0].id}&include_inventory=true&include_spells=true`);
          if (characterDetails.success) {
            setCurrentCharacter(characterDetails.character);
          }
        }

        // Adicionar mensagem inicial de Ormund
        addOrmundIntroduction();

      } catch (error) {
        setError('Erro ao carregar dados do jogo: ' + error.message);
      } finally {
        setIsLoading(false);
      }
    };

    initializeGame();
  }, [apiRequest]);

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
  const sendMessage = useCallback(async (messageText, targetCharacter = 'ormund') => {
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
          character: targetCharacter,
          session_id: currentSession?.id || 'default_session',
          history: messages.slice(-10).map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text
          }))
        }),
      });

      if (response.success) {
        const aiMessage = {
          id: Date.now() + 1,
          text: response.response,
          sender: targetCharacter,
          character: targetCharacter,
          color: npcs.find(npc => npc.id === targetCharacter)?.color || '#FFD700',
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
  }, [apiRequest, currentSession, messages, npcs, isLoading]);

  // Rolar dados
  const rollDice = useCallback(async (diceType, expression = null, reason = 'rolagem manual') => {
    try {
      setIsLoading(true);
      
      const endpoint = expression ? '/dice/expression' : `/dice/${diceType}`;
      const body = expression 
        ? { expression, reason, character_id: currentCharacter?.id, session_id: currentSession?.id }
        : { reason, character_id: currentCharacter?.id, session_id: currentSession?.id };

      const response = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      if (response.success) {
        const rollMessage = {
          id: Date.now(),
          text: `🎲 ${expression || `d${diceType}`}: ${response.roll}${response.critical ? ` (${response.critical === 'critical_success' ? 'CRÍTICO!' : 'Falha Crítica!'})` : ''}`,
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

  // Interagir com NPC
  const interactWithNPC = useCallback(async (npc) => {
    if (isLoading) return;

    try {
      setIsLoading(true);
      
      const response = await apiRequest('/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: `Olá ${npc.name}`,
          character: npc.id,
          session_id: currentSession?.id || 'default_session',
          history: messages.slice(-10).map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text
          }))
        }),
      });

      if (response.success) {
        const npcMessage = {
          id: Date.now(),
          text: response.response,
          sender: 'npc',
          character: npc.id,
          color: npc.color,
          timestamp: new Date().toLocaleTimeString()
        };
        setMessages(prev => [...prev, npcMessage]);
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      setError('Erro ao interagir com NPC: ' + error.message);
      const errorMessage = {
        id: Date.now(),
        text: `Erro ao interagir com ${npc.name}: ${error.message}`,
        sender: 'system',
        color: '#FF0000',
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [apiRequest, currentSession, messages, isLoading]);

  // Carregar sessão
  const loadSession = useCallback(async (session) => {
    try {
      setIsLoading(true);
      
      const response = await apiRequest(`/sessions?id=${session.id}`);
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
    sessions,
    isLoading,
    error,

    // Ações
    sendMessage,
    rollDice,
    interactWithNPC,
    loadSession,
    createSession,
    useItem,
    clearError,

    // Setters para casos especiais
    setCurrentCharacter,
    setMessages,
    setSessions
  };
};
