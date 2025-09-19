import React, { useState } from 'react';
import { X } from 'lucide-react';
import { materialPresets, materialCategories } from '../data/presets';

interface AddFromPresetModalProps {
  onSelect: (name: string, unit: string) => void;
  onClose: () => void;
}

const AddFromPresetModal: React.FC<AddFromPresetModalProps> = ({ onSelect, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = materialPresets.filter(preset => {
    const matchesCategory = selectedCategory === 'All' || preset.category === selectedCategory;
    const matchesSearch = preset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         preset.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col border border-gray-700">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">Add From Preset</h2>
          <button 
            onClick={onClose} 
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        {/* Search */}
        <div className="p-6 border-b border-gray-700">
          <input
            type="text"
            placeholder="Search materials..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        
        {/* Category Filters */}
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-3">Categories</h3>
          <div className="flex flex-wrap gap-2">
            <button
              className={`text-sm px-3 py-1 rounded-full border transition-colors ${
                selectedCategory === 'All' 
                  ? 'bg-purple-600 text-white border-purple-600' 
                  : 'border-gray-600 text-gray-300 hover:border-gray-500 hover:text-white'
              }`}
              onClick={() => setSelectedCategory('All')}
            >
              All
            </button>
            {materialCategories.map(cat => (
              <button
                key={cat}
                className={`text-sm px-3 py-1 rounded-full border transition-colors ${
                  selectedCategory === cat 
                    ? 'bg-purple-600 text-white border-purple-600' 
                    : 'border-gray-600 text-gray-300 hover:border-gray-500 hover:text-white'
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        
        {/* Results */}
        <div className="flex-1 overflow-y-auto p-6">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p className="text-lg font-medium">No materials found</p>
              <p className="text-sm">Try adjusting your search or category filter</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map(item => (
                <div
                  key={item.id}
                  className="bg-gray-700 hover:bg-gray-600 p-4 rounded-lg cursor-pointer transition-colors border border-gray-600 hover:border-purple-500"
                  onClick={() => {
                    onSelect(item.name, item.unit);
                    onClose();
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold text-white mb-1">{item.name}</h4>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span>Unit: {item.unit}</span>
                        <span>•</span>
                        <span>{item.category}</span>
                        {item.estimatedCost && (
                          <>
                            <span>•</span>
                            <span>${item.estimatedCost}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="p-6 border-t border-gray-700 bg-gray-750">
          <p className="text-sm text-gray-400 text-center">
            {filtered.length} material{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>
      </div>
    </div>
  );
};

export default AddFromPresetModal;