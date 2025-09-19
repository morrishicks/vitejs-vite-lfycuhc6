import React, { useState, useRef, useEffect } from 'react';
import { Search, Plus, Minus, Check, X } from 'lucide-react';
import RecentlyUsedSelect from './RecentlyUsedSelect';
import type { InventoryItem } from '../types/inventory';
import { useHaptics } from '../hooks/useHaptics';
import Tooltip from './Tooltip';
import { useRecentItems } from '../hooks/useRecentItems';

interface QuickMaterialEntryProps {
  items: InventoryItem[];
  onSubmit: (data: { itemId?: string; name: string; quantity: number; action: 'use' | 'add' }) => void;
  onClose: () => void;
}

const QuickMaterialEntry: React.FC<QuickMaterialEntryProps> = ({ items, onSubmit, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [action, setAction] = useState<'use' | 'add'>('use');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { triggerSuccess } = useHaptics();
  
  // Use shared recent items hook
  const { recentItems, addRecentItem, clearRecentItems } = useRecentItems('alokin-recent-items', 5);

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 5);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    if (selectedItem) {
      triggerSuccess();
      addRecentItem(selectedItem.name);
      onSubmit({
        itemId: selectedItem.id,
        name: selectedItem.name,
        quantity,
        action
      });
    } else if (searchTerm.trim()) {
      triggerSuccess();
      addRecentItem(searchTerm.trim());
      onSubmit({
        name: searchTerm.trim(),
        quantity,
        action
      });
    }
    onClose();
  };

  const handleRecentSelect = (name: string) => {
    const item = items.find(i => i.name === name);
    if (item) {
      handleItemSelect(item);
    } else {
      setSearchTerm(name);
      setSelectedItem(null);
      setShowSuggestions(false);
    }
  };

  const handleItemSelect = (item: InventoryItem) => {
    setSelectedItem(item);
    setSearchTerm(item.name);
    setShowSuggestions(false);
    inputRef.current?.blur();
  };

  const quickQuantities = [1, 2, 5, 10, 20];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-end backdrop-blur-sm">
      <div className="w-full bg-gray-800 rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-purple-500 rounded-full"></div>
            <h3 className="text-xl font-bold text-white">⚡ Quick Entry</h3>
          </div>
          <button
            onClick={onClose}
            className="p-3 text-gray-400 hover:text-white hover:bg-gray-700 rounded-xl transition-all"
          >
            <X size={24} />
          </button>
        </div>

        {/* Action Toggle */}
        <div className="flex bg-gray-700 rounded-2xl p-2 mb-6 shadow-inner">
          <button
            onClick={() => setAction('use')}
            className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-300 ${
              action === 'use'
                ? 'bg-red-600 text-white shadow-lg transform scale-105'
                : 'text-gray-300 hover:text-white hover:bg-gray-600'
            }`}
          >
            📤 Use Material
          </button>
          <button
            onClick={() => setAction('add')}
            className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-300 ${
              action === 'add'
                ? 'bg-green-600 text-white shadow-lg transform scale-105'
                : 'text-gray-300 hover:text-white hover:bg-gray-600'
            }`}
          >
            📥 Add Stock
          </button>
        </div>

        {/* Recent Items */}
        {recentItems.length > 0 && !searchTerm && (
          <RecentlyUsedSelect 
            recentItems={recentItems}
            onSelect={handleRecentSelect}
            onClear={clearRecentItems}
            title="Quick Select"
            maxItems={3}
            className="mb-6"
          />
        )}

        {/* Search Input */}
        <div className="relative mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
            Material Search
            <Tooltip text="Search for existing materials or type a new material name. Suggestions will appear as you type." variant="info" />
          </label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search or enter material name..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setSelectedItem(null);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              className="w-full pl-12 pr-4 py-4 bg-gray-700 border border-gray-600 rounded-xl text-white text-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Suggestions */}
          {showSuggestions && filteredItems.length > 0 && searchTerm && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-gray-700 rounded-xl border border-gray-600 shadow-xl z-10">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleItemSelect(item)}
                  className="w-full p-4 text-left hover:bg-gray-600 first:rounded-t-xl last:rounded-b-xl transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-white">{item.name}</p>
                      <p className="text-sm text-gray-400">{item.quantity} {item.unit} @ {item.location}</p>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${
                      item.quantity === 0 ? 'bg-red-500' :
                      item.minThreshold && item.quantity <= item.minThreshold ? 'bg-yellow-500' : 'bg-green-500'
                    }`}></div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected Item Info */}
        {selectedItem && (
          <div className="bg-gray-700 rounded-xl p-4 mb-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-white">{selectedItem.name}</p>
                <p className="text-sm text-gray-400">
                  {selectedItem.quantity} {selectedItem.unit} available @ {selectedItem.location}
                </p>
              </div>
              <div className={`w-4 h-4 rounded-full ${
                selectedItem.quantity === 0 ? 'bg-red-500' :
                selectedItem.minThreshold && selectedItem.quantity <= selectedItem.minThreshold ? 'bg-yellow-500' : 'bg-green-500'
              }`}></div>
            </div>
          </div>
        )}

        {/* Quantity Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-3 flex items-center">
            Quantity
            <Tooltip text="How many units to add or use. Use the buttons for quick selection or enter a custom amount." />
          </label>
          
          {/* Quick quantity buttons */}
          <div className="grid grid-cols-5 gap-2 mb-4">
            {quickQuantities.map((qty) => (
              <button
                key={qty}
                onClick={() => setQuantity(qty)}
                className={`py-3 px-2 rounded-lg font-medium transition-colors ${
                  quantity === qty
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {qty}
              </button>
            ))}
          </div>

          {/* Custom quantity input */}
          <div className="flex items-center bg-gray-700 rounded-xl">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="p-4 text-gray-300 hover:text-white"
            >
              <Minus size={20} />
            </button>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              className="flex-1 py-4 px-2 bg-transparent text-white text-center text-xl font-bold focus:outline-none"
              min="1"
            />
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="p-4 text-gray-300 hover:text-white"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={!searchTerm.trim()}
          className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-colors ${
            searchTerm.trim()
              ? action === 'use'
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-gray-600 text-gray-400 cursor-not-allowed'
          }`}
        >
          <div className="flex items-center justify-center">
            <Check size={20} className="mr-2" />
            {action === 'use' ? 'Use Material' : 'Add to Stock'}
          </div>
        </button>
      </div>
    </div>
  );
};

export default QuickMaterialEntry;