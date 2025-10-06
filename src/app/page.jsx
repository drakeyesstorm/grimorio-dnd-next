'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useGameState } from '@/hooks/useGameState';
import './grimorio.css';

export default function Home() {
  // Estados locais da UI
  const [input, setInput] = useState('');
  const [selectedNpc, setSelectedNpc] = useState(null);
  const messagesEndRef = useRef(null);

  // Estado do jogo via hook personalizado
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
    clearError
  } = useGameState();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mostrar erro se houver
  useEffect(() => {
    if (error) {
      console.error('Game Error:', error);
    }
  }, [error]);

  const handleSendMessage = async () => {
    if (input.trim() !== '' && !isLoading) {
      const messageText = input;
      setInput('');
      await sendMessage(messageText);
    }
  };

  const handleRollDice = async (diceType) => {
    await rollDice(diceType);
  };

  const handleNpcClick = async (npc) => {
    setSelectedNpc(npc);
    await interactWithNPC(npc);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="grimorio-container">
      {/* Cabeçalho */}
      <header className="grimorio-header">
        <h1 className="grimorio-title">🔮 Grimório D&D - Jogo Interativo</h1>
      </header>

      {/* Layout principal */}
      <main className="grimorio-main">
        {/* Área de chat */}
        <div className="grimorio-chat-area">
          {/* Display de mensagens */}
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
                  <em>Digitando</em>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Área de input */}
          <div className="grimorio-input-area">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite sua ação ou fala..."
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

          {/* Rolador de dados */}
          <div className="grimorio-dice-area">
            {[4, 6, 8, 10, 12, 20].map((sides) => (
              <button
                key={sides}
                onClick={() => handleRollDice(sides)}
                className="grimorio-dice-btn"
                disabled={isLoading}
              >
                d{sides}
              </button>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="grimorio-sidebar">
          {/* NPCs */}
          <div>
            <h2 className="grimorio-sidebar-title">Personagens</h2>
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

          {/* Controles */}
          <div className="grimorio-controls">
            <h2 className="grimorio-sidebar-title">Controles</h2>
            <button className="grimorio-control-btn">
              Salvar Progresso
            </button>
            <button className="grimorio-control-btn">
              Resetar Afinidades
            </button>
          </div>

          {/* Missões */}
          <div style={{ marginTop: '20px' }}>
            <h2 className="grimorio-sidebar-title">Missões</h2>
            <div style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
              <div style={{ 
                padding: '8px 12px', 
                marginBottom: '8px', 
                background: 'linear-gradient(135deg, #2a2a1a 0%, #1a1a2a 100%)',
                borderRadius: '6px',
                borderLeft: '3px solid #FFD700'
              }}>
                <div style={{ color: '#FFD700', fontWeight: 'bold' }}>Noite dos Uivos</div>
                <div style={{ color: '#ccc', fontSize: '0.75rem' }}>Vila aterrorizada por criaturas</div>
              </div>
              <div style={{ 
                padding: '8px 12px', 
                background: 'linear-gradient(135deg, #2a1a2a 0%, #1a2a1a 100%)',
                borderRadius: '6px',
                borderLeft: '3px solid #9370DB'
              }}>
                <div style={{ color: '#9370DB', fontWeight: 'bold' }}>Cova dos Esquecidos</div>
                <div style={{ color: '#ccc', fontSize: '0.75rem' }}>Artefatos antigos despertando</div>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
