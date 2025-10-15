
'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, Shield, Sword, Eye, Brain, Zap, ScrollText, Backpack, BookOpen } from 'lucide-react';

const CharacterSheet = ({ characterId, onStatRoll }) => {
  const [character, setCharacter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!characterId) {
      setCharacter(null);
      setLoading(false);
      return;
    }

    const fetchCharacter = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/grimorio/characters?id=${characterId}&include_inventory=true&include_spells=true`);
        if (!response.ok) {
          throw new Error(`Erro ao buscar personagem: ${response.statusText}`);
        }
        const data = await response.json();
        if (data.success) {
          setCharacter(data.character);
        } else {
          setError(data.error || 'Erro desconhecido ao buscar personagem');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCharacter();
  }, [characterId]);

  if (loading) {
    return (
      <Card className="bg-black/40 border-purple-800/30 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-yellow-400">Personagem</CardTitle>
        </CardHeader>
        <CardContent className="text-center text-gray-400">
          <p>Carregando personagem...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-black/40 border-purple-800/30 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-yellow-400">Personagem</CardTitle>
        </CardHeader>
        <CardContent className="text-center text-red-400">
          <p>Erro: {error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!character) {
    return (
      <Card className="bg-black/40 border-purple-800/30 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-yellow-400">Personagem</CardTitle>
        </CardHeader>
        <CardContent className="text-center text-gray-400">
          <p>Nenhum personagem selecionado</p>
        </CardContent>
      </Card>
    );
  }

  const stats = character.stats || {
    str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10
  };

  const getModifier = (stat) => Math.floor((stat - 10) / 2);
  const formatModifier = (mod) => mod >= 0 ? `+${mod}` : `${mod}`;

  const statIcons = {
    str: Sword,
    dex: Zap,
    con: Heart,
    int: Brain,
    wis: Eye,
    cha: Shield
  };

  const statNames = {
    str: 'Força',
    dex: 'Destreza', 
    con: 'Constituição',
    int: 'Inteligência',
    wis: 'Sabedoria',
    cha: 'Carisma'
  };

  return (
    <Card className="bg-black/40 border-purple-800/30 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-yellow-400">Personagem</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Informações Básicas */}
        <div className="text-center">
          <h3 className="text-lg font-bold text-white">{character.name}</h3>
          <div className="flex justify-center gap-2 mt-1">
            <Badge variant="secondary" className="text-xs">
              {character.class} ({character.race})
            </Badge>
            <Badge variant="outline" className="text-xs border-yellow-400 text-yellow-400">
              Nível {character.level || 1}
            </Badge>
          </div>
          <p className="text-xs text-gray-400 mt-1">{character.background} | {character.alignment}</p>
        </div>

        {/* HP e AC */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-800/50 rounded p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Pontos de Vida</span>
              <Heart className="w-4 h-4 text-red-400" />
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-red-500 h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${Math.max(0, (character.hp_current || character.hp_max || 20) / (character.hp_max || 20) * 100)}%` 
                  }}
                />
              </div>
              <span className="text-sm text-white font-mono">
                {character.hp_current || character.hp_max || 20}/{character.hp_max || 20}
              </span>
            </div>
          </div>
          <div className="bg-slate-800/50 rounded p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">CA</span>
              <Shield className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-center text-2xl font-bold text-white">
              {character.ac || 10}
            </div>
          </div>
        </div>

        {/* Atributos */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-gray-300 mb-2">Atributos</h4>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(stats).map(([stat, value]) => {
              const Icon = statIcons[stat];
              const modifier = getModifier(value);
              
              return (
                <Button
                  key={stat}
                  variant="ghost"
                  size="sm"
                  className="h-auto p-2 flex flex-col items-center hover:bg-purple-800/20"
                  onClick={() => onStatRoll && onStatRoll(stat, modifier)}
                >
                  <div className="flex items-center gap-1 mb-1">
                    <Icon className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-400 uppercase">
                      {stat}
                    </span>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-bold text-white">{value}</div>
                    <div className="text-xs text-gray-400">
                      {formatModifier(modifier)}
                    </div>
                  </div>
                </Button>
              );
            })}
          </div>
        </div>

        {/* Inventário Resumido */}
        {character.inventory && character.inventory.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-300 flex items-center gap-2"><Backpack className="w-4 h-4"/> Inventário</h4>
            <div className="bg-slate-800/50 rounded p-2 max-h-20 overflow-y-auto">
              {character.inventory.slice(0, 3).map((item, index) => (
                <div key={index} className="text-xs text-gray-300 py-1">
                  • {item.name || item}
                </div>
              ))}
              {character.inventory.length > 3 && (
                <div className="text-xs text-gray-400 italic">
                  +{character.inventory.length - 3} itens...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Magias Resumidas */}
        {character.spells && character.spells.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-300 flex items-center gap-2"><BookOpen className="w-4 h-4"/> Magias</h4>
            <div className="bg-slate-800/50 rounded p-2 max-h-20 overflow-y-auto">
              {character.spells.slice(0, 3).map((spell, index) => (
                <div key={index} className="text-xs text-gray-300 py-1">
                  • {spell.name || spell}
                </div>
              ))}
              {character.spells.length > 3 && (
                <div className="text-xs text-gray-400 italic">
                  +{character.spells.length - 3} magias...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Ações Rápidas */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-gray-300 flex items-center gap-2"><ScrollText className="w-4 h-4"/> Ações Rápidas</h4>
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant="outline" 
              size="sm"
              className="border-purple-800/30 text-yellow-400 hover:bg-purple-800/20"
              onClick={() => onStatRoll && onStatRoll('initiative', character.modifiers?.dex || getModifier(stats.dex))}
            >
              Iniciativa
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="border-purple-800/30 text-yellow-400 hover:bg-purple-800/20"
              onClick={() => onStatRoll && onStatRoll('perception', character.modifiers?.wis || getModifier(stats.wis))}
            >
              Percepção
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CharacterSheet;

