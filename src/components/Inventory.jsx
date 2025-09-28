'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  Package, 
  Sword, 
  Shield, 
  FlaskConical as Potion, 
  Coins, 
  Search, 
  Plus,
  Trash2,
  Eye,
  Star
} from 'lucide-react';

const Inventory = ({ character, onItemUse, onItemAdd, onItemRemove }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const inventory = character?.inventory || [];
  const gold = character?.gold || 0;

  const categories = {
    all: { name: 'Todos', icon: Package },
    weapon: { name: 'Armas', icon: Sword },
    armor: { name: 'Armaduras', icon: Shield },
    potion: { name: 'Poções', icon: Potion },
    misc: { name: 'Diversos', icon: Star }
  };

  const getItemIcon = (item) => {
    const type = item.type || 'misc';
    const IconComponent = categories[type]?.icon || Package;
    return <IconComponent className="w-4 h-4" />;
  };

  const getItemRarity = (item) => {
    const rarities = {
      common: { color: 'text-gray-400', bg: 'bg-gray-500/20' },
      uncommon: { color: 'text-green-400', bg: 'bg-green-500/20' },
      rare: { color: 'text-blue-400', bg: 'bg-blue-500/20' },
      epic: { color: 'text-purple-400', bg: 'bg-purple-500/20' },
      legendary: { color: 'text-yellow-400', bg: 'bg-yellow-500/20' }
    };
    return rarities[item.rarity] || rarities.common;
  };

  const filteredItems = inventory.filter(item => {
    const matchesSearch = !searchTerm || 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || item.type === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const groupedItems = filteredItems.reduce((acc, item) => {
    const key = `${item.name}_${item.type}`;
    if (acc[key]) {
      acc[key].quantity = (acc[key].quantity || 1) + 1;
    } else {
      acc[key] = { ...item, quantity: item.quantity || 1 };
    }
    return acc;
  }, {});

  const uniqueItems = Object.values(groupedItems);

  return (
    <Card className="bg-black/40 border-purple-800/30 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-yellow-400">
          <Package className="w-5 h-5" />
          Inventário
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Moedas */}
        <div className="bg-slate-800/50 rounded p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="text-sm text-gray-300">Moedas de Ouro</span>
            </div>
            <span className="text-lg font-bold text-yellow-400">{gold}</span>
          </div>
        </div>

        {/* Filtros */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Buscar itens..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-slate-800/50 border-purple-800/30 text-white placeholder:text-gray-400"
            />
          </div>
          
          <div className="flex gap-1 flex-wrap">
            {Object.entries(categories).map(([key, category]) => {
              const Icon = category.icon;
              return (
                <Button
                  key={key}
                  variant={selectedCategory === key ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(key)}
                  className={`text-xs ${
                    selectedCategory === key 
                      ? 'bg-purple-600 hover:bg-purple-700' 
                      : 'border-purple-800/30 text-gray-300 hover:bg-purple-800/20'
                  }`}
                >
                  <Icon className="w-3 h-3 mr-1" />
                  {category.name}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Lista de Itens */}
        <ScrollArea className="h-64">
          {uniqueItems.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>Nenhum item encontrado</p>
              <p className="text-sm mt-1">
                {searchTerm ? 'Tente uma busca diferente' : 'Seu inventário está vazio'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {uniqueItems.map((item, index) => {
                const rarity = getItemRarity(item);
                
                return (
                  <div 
                    key={index}
                    className={`p-3 rounded-lg border border-purple-800/30 hover:bg-slate-800/50 transition-colors ${rarity.bg}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`p-2 rounded ${rarity.bg}`}>
                          {getItemIcon(item)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className={`text-sm font-semibold ${rarity.color}`}>
                              {item.name}
                            </h4>
                            {item.quantity > 1 && (
                              <Badge variant="secondary" className="text-xs">
                                x{item.quantity}
                              </Badge>
                            )}
                            {item.equipped && (
                              <Badge variant="default" className="text-xs bg-green-600">
                                Equipado
                              </Badge>
                            )}
                          </div>
                          
                          {item.description && (
                            <p className="text-xs text-gray-400 mb-2 line-clamp-2">
                              {item.description}
                            </p>
                          )}
                          
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            {item.damage && (
                              <span>Dano: {item.damage}</span>
                            )}
                            {item.ac && (
                              <span>CA: {item.ac}</span>
                            )}
                            {item.weight && (
                              <span>Peso: {item.weight}kg</span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-1 ml-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 hover:bg-blue-800/20"
                          onClick={() => {/* Ver detalhes */}}
                        >
                          <Eye className="w-3 h-3 text-blue-400" />
                        </Button>
                        
                        {item.usable && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 hover:bg-green-800/20"
                            onClick={() => onItemUse && onItemUse(item)}
                          >
                            <Plus className="w-3 h-3 text-green-400" />
                          </Button>
                        )}
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 hover:bg-red-800/20"
                          onClick={() => onItemRemove && onItemRemove(item)}
                        >
                          <Trash2 className="w-3 h-3 text-red-400" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>

        {/* Estatísticas do Inventário */}
        <div className="bg-slate-800/50 rounded p-3">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-gray-400">Total de Itens:</span>
              <span className="text-white ml-2 font-semibold">{inventory.length}</span>
            </div>
            <div>
              <span className="text-gray-400">Peso Total:</span>
              <span className="text-white ml-2 font-semibold">
                {inventory.reduce((total, item) => total + (item.weight || 0), 0).toFixed(1)}kg
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default Inventory;
