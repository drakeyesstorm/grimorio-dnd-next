'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { History, ChevronDown, ChevronUp, Calendar, Clock } from 'lucide-react';

const SessionHistory = ({ sessions = [], onLoadSession }) => {
  const [expandedSession, setExpandedSession] = useState(null);

  const toggleSession = (sessionId) => {
    setExpandedSession(expandedSession === sessionId ? null : sessionId);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSessionStatus = (session) => {
    if (session.status === 'active') return { text: 'Ativa', color: 'bg-green-500' };
    if (session.status === 'completed') return { text: 'Concluída', color: 'bg-blue-500' };
    return { text: 'Pausada', color: 'bg-yellow-500' };
  };

  if (!sessions || sessions.length === 0) {
    return (
      <Card className="bg-black/40 border-purple-800/30 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-yellow-400">
            <History className="w-5 h-5" />
            Histórico de Sessões
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center text-gray-400">
          <p>Nenhuma sessão encontrada</p>
          <p className="text-sm mt-1">Suas aventuras aparecerão aqui</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-black/40 border-purple-800/30 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-yellow-400">
          <History className="w-5 h-5" />
          Histórico de Sessões
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64">
          <div className="space-y-3">
            {sessions.map((session) => {
              const status = getSessionStatus(session);
              const isExpanded = expandedSession === session.id;
              
              return (
                <div key={session.id} className="border border-purple-800/30 rounded-lg overflow-hidden">
                  {/* Header da Sessão */}
                  <div 
                    className="p-3 bg-slate-800/50 cursor-pointer hover:bg-slate-800/70 transition-colors"
                    onClick={() => toggleSession(session.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-semibold text-white">
                            {session.title || `Sessão ${session.id.slice(-6)}`}
                          </h4>
                          <Badge 
                            variant="secondary" 
                            className={`text-xs ${status.color} text-white`}
                          >
                            {status.text}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDate(session.created_at)}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTime(session.created_at)}
                          </div>
                          {session.duration && (
                            <div>
                              Duração: {Math.floor(session.duration / 60)}min
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {session.status === 'active' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-green-500/30 text-green-400 hover:bg-green-800/20"
                            onClick={(e) => {
                              e.stopPropagation();
                              onLoadSession && onLoadSession(session);
                            }}
                          >
                            Continuar
                          </Button>
                        )}
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Detalhes Expandidos */}
                  {isExpanded && (
                    <div className="p-3 bg-slate-900/50 border-t border-purple-800/30">
                      <div className="space-y-2">
                        {/* Resumo da Sessão */}
                        {session.summary && (
                          <div>
                            <h5 className="text-xs font-semibold text-gray-300 mb-1">Resumo:</h5>
                            <p className="text-xs text-gray-400">{session.summary}</p>
                          </div>
                        )}

                        {/* Personagens Participantes */}
                        {session.characters && session.characters.length > 0 && (
                          <div>
                            <h5 className="text-xs font-semibold text-gray-300 mb-1">Personagens:</h5>
                            <div className="flex flex-wrap gap-1">
                              {session.characters.map((char, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {char.name}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Missões/Quests */}
                        {session.quests && session.quests.length > 0 && (
                          <div>
                            <h5 className="text-xs font-semibold text-gray-300 mb-1">Missões:</h5>
                            <div className="space-y-1">
                              {session.quests.map((quest, index) => (
                                <div key={index} className="text-xs text-gray-400 flex items-center gap-2">
                                  <div 
                                    className={`w-2 h-2 rounded-full ${
                                      quest.status === 'completed' ? 'bg-green-500' :
                                      quest.status === 'active' ? 'bg-yellow-500' : 'bg-gray-500'
                                    }`}
                                  />
                                  {quest.title}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Ações */}
                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-purple-800/30 text-purple-400 hover:bg-purple-800/20"
                            onClick={() => onLoadSession && onLoadSession(session)}
                          >
                            Carregar
                          </Button>
                          {session.status !== 'active' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-blue-800/30 text-blue-400 hover:bg-blue-800/20"
                            >
                              Exportar
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default SessionHistory;
