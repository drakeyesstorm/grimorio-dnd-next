
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useGameState } from '@/hooks/useGameState';
import DiceRoller from '@/components/DiceRoller';
import CharacterSheet from '@/components/CharacterSheet';
import SessionHistory from '@/components/SessionHistory';
import './grimorio.css';

export default function Home() {
  const [input, setInput] = useState('');
  const [selectedNpc, setSelectedNpc] = useState(null);
  const [selectedCharacterId, setSelectedCharacterId] = useState('char_001'); // Default character for now
  const [selectedSessionId, setSelectedSessionId] = useState('session_001'); // Default session for now
  const messagesEndRef = useRef(null);

  const {
    currentSession,
    currentCharacter,
    messages,
    npcs,
    sessions,
    isLoading,
    error,
    sendMessage,
    rollDice,
    interactWithNPC,
    loadSession,
    useItem,
    clearError,
    fetchNpcs,
    fetchCharacters,
    fetchSessions
  } = useGameState();

  useEffect(() => {
    fetchNpcs();
    fetchCharacters();
    fetchSessions();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (error) {
      console.error('Game Error:', error);
      // Optionally display error to user
    }
  }, [error]);

  const handleSendMessage = async () => {
    if (input.trim() !== '' && !isLoading) {
      const messageText = input;
      setInput('');
      await sendMessage(messageText, selectedNpc?.id || 'ormund', selectedCharacterId, selectedSessionId);
    }
  };

  const handleRollDice = async (diceExpression, reason = 'rolagem manual') => {
    await rollDice(diceExpression, reason, selectedCharacterId, selectedSessionId);
  };

  const handleNpcClick = async (npc) => {
    setSelectedNpc(npc);
    // The interactWithNPC is now handled by sendMessage based on selectedNpc
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="grimorio-container">
      <header className="grimorio-header">
        <h1 className="grimorio-title">🔮 Grimório D&D - Jogo Interativo</h1>
      </header>

      <main className="grimorio-main">
        <div className="grimorio-chat-area">
          <div className="grimorio-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`grimorio-message ${msg.sender} ${msg.character ? `npc-${msg.character}` : ''}`}
                style={{ 
                  color: msg.color,
                  borderLeftColor: msg.color
                }}
              >
                <div className="message-content">
                  {msg.text}
                </div>
                <div className="message-time">
                  {msg.timestamp}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="grimorio-message system grimorio-loading">
                <div className="grimorio-typing">
                  <em>Digitando...</em>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <div className="grimorio-input-area">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Fale com ${selectedNpc ? selectedNpc.name : 'Ormund'} ou digite sua ação...`}
              disabled={isLoading}
              onKeyPress={handleKeyPress}
              className="grimorio-input"
            />
            <button 
              onClick={handleSendMessage} 
              disabled={isLoading || !input.trim()}
              className="grimorio-send-btn"
            >
              {isLoading ? 'Enviando...' : 'Enviar'}
            </button>
          </div>

          <DiceRoller onRoll={handleRollDice} isLoading={isLoading} />
        </div>

        <aside className="grimorio-sidebar">
          <CharacterSheet characterId={selectedCharacterId} onStatRoll={handleRollDice} />

          <div className="grimorio-sidebar-section">
            <h2 className="grimorio-sidebar-title">NPCs</h2>
            <div className="grimorio-npc-list">
              {npcs.map((npc) => (
                <button
                  key={npc.id}
                  className={`grimorio-npc-btn npc-${npc.id} ${selectedNpc?.id === npc.id ? 'active' : ''}`}
                  onClick={() => handleNpcClick(npc)}
                  disabled={isLoading}
                  style={{ 
                    borderLeftColor: npc.color,
                    borderLeftWidth: '3px',
                    borderLeftStyle: 'solid'
                  }}
                >
                  <div className="npc-name" style={{ color: npc.color }}>
                    {npc.name}
                  </div>
                  <div className="npc-class" style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                    {npc.class}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <SessionHistory sessionId={selectedSessionId} />

          <div className="grimorio-controls grimorio-sidebar-section">
            <h2 className="grimorio-sidebar-title">Controles</h2>
            <button className="grimorio-control-btn">
              Salvar Progresso
            </button>
            <button className="grimorio-control-btn">
              Resetar Afinidades
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}

