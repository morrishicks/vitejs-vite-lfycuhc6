import React, { useState } from 'react';
import { Package, MapPin, Plus, CheckCircle, X } from 'lucide-react';
import { defaultMaterials } from '../data/defaultMaterials';
import type { InventoryItem } from '../types/inventory';

interface QuickMaterialSetupProps {
  onAddMaterials: (materials: Omit<InventoryItem, 'id' | 'lastUpdated'>[]) => void;
  onClose: () => void;
}

const QuickMaterialSetup: React.FC<QuickMaterialSetupProps> = ({ onAddMaterials, onClose }) => {
  const [selectedLocation, setSelectedLocation] = useState('Truck 1');
  const [isAdding, setIsAdding] = useState(false);

  const locations = ['Warehouse', 'Truck 1', 'Truck 2', 'Storage Room', 'Shop'];
  const categories = [...new Set(defaultMaterials.map(m => m.category))];

  const handleQuickSetup = async () => {
    setIsAdding(true);
    
    // Convert default materials to inventory items
    const materialsToAdd = defaultMaterials.map(material => ({
      name: material.name,
      quantity: 0, // Start with 0 quantity
      unit: material.unit === 'nan' ? 'Each' : material.unit,
      location: selectedLocation,
      category: material.category,
      partNumber: material.partNumber,
      minThreshold: 5,
      maxLimit: 50
    }));

    // Simulate a brief delay for better UX
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    onAddMaterials(materialsToAdd);
    setIsAdding(false);
  };

  const materialsByCategory = categories.map(category => ({
    category,
    materials: defaultMaterials.filter(m => m.category === category)
  }));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-700">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Quick Material Setup</h2>
              <p className="text-sm text-gray-400">
                Add all {defaultMaterials.length} default materials to get started quickly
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

        {/* Location Selection */}
        <div className="p-6 border-b border-gray-700 bg-gray-750">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-purple-400" />
              <label className="text-sm font-medium text-gray-300">
                Add materials to location:
              </label>
            </div>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {locations.map(location => (
                <option key={location} value={location}>{location}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Materials Preview */}
        <div className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Materials to be added:</h3>
          
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {materialsByCategory.map(({ category, materials }) => (
              <div key={category} className="bg-gray-700 rounded-lg p-4">
                <h4 className="font-medium text-purple-400 mb-3 flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  {category} ({materials.length} items)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {materials.map(material => (
                    <div key={material.id} className="flex items-center gap-2 text-sm text-gray-300">
                      <CheckCircle className="h-3 w-3 text-green-400" />
                      <span>{material.name}</span>
                      <span className="text-gray-500">({material.partNumber})</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700 bg-gray-750">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-400">
              <p>All materials will be added with:</p>
              <ul className="mt-1 space-y-1">
                <li>• Initial quantity: 0</li>
                <li>• Location: {selectedLocation}</li>
                <li>• Min threshold: 5</li>
                <li>• Max limit: 50</li>
              </ul>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleQuickSetup}
                disabled={isAdding}
                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
              >
                {isAdding ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Add All {defaultMaterials.length} Materials
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickMaterialSetup;