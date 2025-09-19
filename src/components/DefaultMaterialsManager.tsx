import React, { useState } from 'react';
import { Plus, Package, MapPin, Search, Filter, CheckCircle, X } from 'lucide-react';
import { defaultMaterials } from '../data/defaultMaterials';
import type { InventoryItem } from '../types/inventory';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface DefaultMaterialsManagerProps {
  onClose: () => void;
  onAddMaterials: (materials: Omit<InventoryItem, 'id' | 'lastUpdated'>[]) => void;
}

const DefaultMaterialsManager: React.FC<DefaultMaterialsManagerProps> = ({ onClose, onAddMaterials }) => {
  const [items] = useLocalStorage<InventoryItem[]>('alokin-inventory-items', []);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [targetLocation, setTargetLocation] = useState('Truck 1');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [defaultQuantity, setDefaultQuantity] = useState(1);

  // Get unique locations from existing items
  const existingLocations = [...new Set(items.map(item => item.location))];
  const allLocations = [...new Set([...existingLocations, 'Warehouse', 'Truck 1', 'Truck 2', 'Storage Room'])];

  // Get unique categories from default materials
  const categories = [...new Set(defaultMaterials.map(material => material.category))];

  // Filter materials
  const filteredMaterials = defaultMaterials.filter(material => {
    const matchesSearch = material.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         material.partNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || material.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Check if material already exists in inventory
  const materialExists = (materialName: string, location: string) => {
    return items.some(item => 
      item.name.toLowerCase() === materialName.toLowerCase() && 
      item.location === location
    );
  };

  const handleMaterialToggle = (materialId: string) => {
    setSelectedMaterials(prev => 
      prev.includes(materialId) 
        ? prev.filter(id => id !== materialId)
        : [...prev, materialId]
    );
  };

  const handleSelectAll = () => {
    const availableMaterials = filteredMaterials.filter(material => 
      !materialExists(material.name, targetLocation)
    );
    setSelectedMaterials(availableMaterials.map(m => m.id));
  };

  const handleDeselectAll = () => {
    setSelectedMaterials([]);
  };

  const handleAddSelected = () => {
    const materialsToAdd = defaultMaterials
      .filter(material => selectedMaterials.includes(material.id))
      .map(material => ({
        name: material.name,
        quantity: defaultQuantity,
        unit: material.unit === 'nan' ? 'Each' : material.unit,
        location: targetLocation,
        category: material.category,
        partNumber: material.partNumber,
        minThreshold: 5,
        maxLimit: 50
      }));

    onAddMaterials(materialsToAdd);
    onClose();
  };

  const selectedCount = selectedMaterials.length;
  const availableCount = filteredMaterials.filter(material => 
    !materialExists(material.name, targetLocation)
  ).length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-6xl max-h-[95vh] flex flex-col border border-gray-700">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Add Default Materials</h2>
              <p className="text-sm text-gray-400">
                Select materials to add to your inventory • {selectedCount} selected • {availableCount} available
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Controls */}
        <div className="p-6 border-b border-gray-700 bg-gray-750">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search materials..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            {/* Target Location */}
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                value={targetLocation}
                onChange={(e) => setTargetLocation(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none"
              >
                {allLocations.map(location => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>

            {/* Default Quantity */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Default Quantity</label>
              <input
                type="number"
                min="0"
                value={defaultQuantity}
                onChange={(e) => setDefaultQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full py-2 px-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Bulk Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleSelectAll}
              disabled={availableCount === 0}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm"
            >
              Select All Available ({availableCount})
            </button>
            <button
              onClick={handleDeselectAll}
              disabled={selectedCount === 0}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm"
            >
              Deselect All
            </button>
          </div>
        </div>

        {/* Materials List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredMaterials.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Package className="h-16 w-16 mx-auto mb-4 text-gray-600" />
              <p className="text-lg font-medium">No materials found</p>
              <p className="text-sm">Try adjusting your search or category filter</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMaterials.map(material => {
                const exists = materialExists(material.name, targetLocation);
                const isSelected = selectedMaterials.includes(material.id);
                
                return (
                  <div
                    key={material.id}
                    className={`relative p-4 rounded-lg border transition-all duration-200 ${
                      exists 
                        ? 'bg-gray-700 border-gray-600 opacity-50' 
                        : isSelected
                        ? 'bg-purple-600 border-purple-500 shadow-lg'
                        : 'bg-gray-700 border-gray-600 hover:border-purple-500 cursor-pointer'
                    }`}
                    onClick={() => !exists && handleMaterialToggle(material.id)}
                  >
                    {/* Selection indicator */}
                    <div className="absolute top-2 right-2">
                      {exists ? (
                        <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                          <CheckCircle className="h-4 w-4 text-white" />
                        </div>
                      ) : isSelected ? (
                        <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                          <CheckCircle className="h-4 w-4 text-purple-600" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 border-2 border-gray-500 rounded-full"></div>
                      )}
                    </div>

                    <div className="pr-8">
                      <h4 className="font-semibold text-white mb-1 text-sm">{material.name}</h4>
                      <div className="space-y-1 text-xs text-gray-400">
                        <p>Part: {material.partNumber}</p>
                        <p>Category: {material.category}</p>
                        <p>Unit: {material.unit === 'nan' ? 'Each' : material.unit}</p>
                      </div>
                      
                      {exists && (
                        <div className="mt-2 text-xs text-green-400 font-medium">
                          Already exists in {targetLocation}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700 bg-gray-750">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-400">
              {selectedCount} material{selectedCount !== 1 ? 's' : ''} selected for {targetLocation}
              {selectedCount > 0 && (
                <span className="ml-2">
                  • {selectedCount * defaultQuantity} total units
                </span>
              )}
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddSelected}
                disabled={selectedCount === 0}
                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add {selectedCount} Material{selectedCount !== 1 ? 's' : ''}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DefaultMaterialsManager;