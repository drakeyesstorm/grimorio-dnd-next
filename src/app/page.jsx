'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, Send, Users, Scroll, Sparkles, Menu, X, Package, History } from 'lucide-react';
import CharacterSheet from '@/components/CharacterSheet';
import SessionHistory from '@/components/SessionHistory';
import Inventory from '@/components/Inventory';
import './globals.css';
import { useGameState } from '@/hooks/useGameState';

export default function Home() {
  // Estados locais da UI
  const [input, setInput] = useState('');
  const [selectedNpc, setSelectedNpc] = useState(null);
  const [activeTab, setActiveTab] = useState('chat');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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
      // Aqui você poderia mostrar um toast ou notificação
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

  const getDiceIcon = (sides) => {
    const icons = {
      4: Dice1, 6: Dice2, 8: Dice3, 10: Dice4, 12: Dice5, 20: Dice6
    };
    const Icon = icons[sides] || Dice1;
    return <Icon className="w-4 h-4" />;
  };

  const handleStatRoll = async (stat, modifier) => {
    const rollMessage = {
      id: Date.now(),
      text: `🎲 Teste de ${stat.toUpperCase()}: Rolou 1d20${modifier >= 0 ? '+' : ''}${modifier}`,
      sender: 'system',
      color: '#C0C0C0',
      timestamp: new Date().toLocaleTimeString()
    };
    setMessages(prev => [...prev, rollMessage]);
  };

  const handleLoadSession = async (session) => {
    await loadSession(session);
  };

  const handleItemUse = async (item) => {
    await useItem(item);
  };

  const handleItemRemove = (item) => {
    // Implementar remoção de item
    console.log('Removendo item:', item);
  };

  const tabs = [
    { id: 'chat', name: 'Chat', icon: Scroll },
    { id: 'character', name: 'Personagem', icon: Users },
    { id: 'inventory', name: 'Inventário', icon: Package },
    { id: 'history', name: 'Histórico', icon: History }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-purple-800/30 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-yellow-400" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-purple-400 bg-clip-text text-transparent">
              🔮 Grimório D&D
            </h1>
            <Badge variant="secondary" className="ml-auto">
              Jogo Interativo
            </Badge>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-120px)]">
          
          {/* Mobile Menu Button */}
          <div className="lg:hidden fixed top-4 right-4 z-50">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="border-purple-800/30 text-yellow-400 hover:bg-purple-800/20"
            >
              {isSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </Button>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3">
            <Card className="h-full bg-black/40 border-purple-800/30 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-yellow-400">
                  <Scroll className="w-5 h-5" />
                  Aventura em Andamento
                </CardTitle>
              </CardHeader>
              <CardContent className="h-full flex flex-col">
                
                {/* Messages Display */}
                <ScrollArea className="flex-1 mb-4 pr-4">
                  <div className="space-y-3">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] p-3 rounded-lg ${
                            msg.sender === 'user'
                              ? 'bg-purple-600/80 text-white'
                              : 'bg-slate-800/80 border border-purple-800/30'
                          }`}
                          style={{ 
                            color: msg.sender !== 'user' ? msg.color : undefined,
                            borderLeft: msg.sender !== 'user' ? `4px solid ${msg.color}` : undefined
                          }}
                        >
                          <div className="text-sm font-medium mb-1">
                            {msg.sender === 'user' ? 'Você' : 
                             msg.sender === 'system' ? 'Sistema' : 
                             msg.character || 'Narrador'}
                          </div>
                          <div className="text-sm opacity-90 whitespace-pre-wrap">
                            {msg.text}
                          </div>
                          <div className="text-xs opacity-60 mt-1">
                            {msg.timestamp}
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-slate-800/80 border border-purple-800/30 p-3 rounded-lg">
                          <div className="flex items-center gap-2 text-yellow-400">
                            <div className="animate-spin w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full"></div>
                            <span className="text-sm">Digitando...</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div ref={messagesEndRef} />
                </ScrollArea>

                {/* Input Area */}
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Digite sua ação ou fala..."
                    disabled={isLoading}
                    className="flex-1 bg-slate-800/50 border-purple-800/30 text-white placeholder:text-gray-400"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleSendMessage();
                      }
                    }}
                  />
                  <Button 
                    onClick={handleSendMessage} 
                    disabled={isLoading || !input.trim()}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>

                {/* Dice Roller */}
                <div className="flex gap-2 mt-3 flex-wrap">
                  {[4, 6, 8, 10, 12, 20].map((sides) => (
                    <Button
                      key={sides}
                      variant="outline"
                      size="sm"
                      onClick={() => handleRollDice(sides)}
                      className="border-purple-800/30 text-yellow-400 hover:bg-purple-800/20"
                    >
                      {getDiceIcon(sides)}
                      d{sides}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className={`${isSidebarOpen ? 'block' : 'hidden'} lg:block space-y-6 lg:relative fixed inset-y-0 right-0 w-80 lg:w-auto bg-slate-900/95 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none z-40 p-4 lg:p-0 overflow-y-auto`}>
            
            {/* Tab Navigation */}
            <div className="flex lg:hidden mb-4 bg-slate-800/50 rounded-lg p-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 text-xs ${
                      activeTab === tab.id 
                        ? 'bg-purple-600 hover:bg-purple-700' 
                        : 'hover:bg-purple-800/20'
                    }`}
                  >
                    <Icon className="w-3 h-3 mr-1" />
                    {tab.name}
                  </Button>
                );
              })}
            </div>

            {/* Tab Content */}
            {activeTab === 'chat' && (
              <>
                {/* NPCs */}
                <Card className="bg-black/40 border-purple-800/30 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-yellow-400">
                      <Users className="w-5 h-5" />
                      Personagens
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {npcs.map((npc) => (
                        <Button
                          key={npc.id}
                          variant="ghost"
                          className="w-full justify-start text-left h-auto p-3 hover:bg-purple-800/20"
                          onClick={() => handleNpcClick(npc)}
                          disabled={isLoading}
                        >
                          <div className="flex flex-col items-start">
                            <div 
                              className="font-medium text-sm"
                              style={{ color: npc.color }}
                            >
                              {npc.name}
                            </div>
                            <div className="text-xs text-gray-400">
                              {npc.class}
                            </div>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Game Controls */}
                <Card className="bg-black/40 border-purple-800/30 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-yellow-400">Controles</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button 
                      variant="outline" 
                      className="w-full border-purple-800/30 text-yellow-400 hover:bg-purple-800/20"
                    >
                      Salvar Progresso
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full border-purple-800/30 text-yellow-400 hover:bg-purple-800/20"
                    >
                      Resetar Afinidades
                    </Button>
                  </CardContent>
                </Card>

                {/* Game Info */}
                <Card className="bg-black/40 border-purple-800/30 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-yellow-400">Missões</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="p-2 bg-slate-800/50 rounded border-l-4 border-yellow-400">
                      <div className="font-medium text-yellow-400">Noite dos Uivos</div>
                      <div className="text-gray-300 text-xs">Vila aterrorizada por criaturas</div>
                    </div>
                    <div className="p-2 bg-slate-800/50 rounded border-l-4 border-purple-400">
                      <div className="font-medium text-purple-400">Cova dos Esquecidos</div>
                      <div className="text-gray-300 text-xs">Artefatos antigos despertando</div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'character' && (
              <CharacterSheet 
                character={currentCharacter} 
                onStatRoll={handleStatRoll}
              />
            )}

            {activeTab === 'inventory' && (
              <Inventory 
                character={currentCharacter}
                onItemUse={handleItemUse}
                onItemRemove={handleItemRemove}
              />
            )}

            {activeTab === 'history' && (
              <SessionHistory 
                sessions={sessions}
                onLoadSession={handleLoadSession}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
