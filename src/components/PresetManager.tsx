import React, { useState } from 'react';
import { X, Plus, Edit2, Trash2, Save, Package, Search, Filter, Download, Upload } from 'lucide-react';
import RecentlyUsedSelect from './RecentlyUsedSelect';
import { materialCategories } from '../data/presets';
import { useRecentItems } from '../hooks/useRecentItems';

export interface PresetItem {
  id: string;
  name: string;
  unit: string;
  category: string;
  defaultMinThreshold?: number;
  defaultMaxLimit?: number;
  estimatedCost?: number;
}

interface PresetManagerProps {
  presets: PresetItem[];
  setPresets: (presets: PresetItem[]) => void;
  onClose: () => void;
}

const PresetManager: React.FC<PresetManagerProps> = ({ presets, setPresets, onClose }) => {
  const [editingItem, setEditingItem] = useState<PresetItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    unit: '',
    category: '',
    defaultMinThreshold: '',
    defaultMaxLimit: '',
    estimatedCost: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'category' | 'cost'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Use recent items for preset management
  const { recentItems: recentPresets, addRecentItem: addRecentPreset, clearRecentItems: clearRecentPresets } = 
    useRecentItems('alokin-recent-presets', 5);

  const handleEdit = (item: PresetItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      unit: item.unit,
      category: item.category,
      defaultMinThreshold: item.defaultMinThreshold?.toString() || '',
      defaultMaxLimit: item.defaultMaxLimit?.toString() || '',
      estimatedCost: item.estimatedCost?.toString() || ''
    });
    setShowAddForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.unit.trim() || !form.category) {
      alert('Please fill in all required fields (Name, Unit, Category)');
      return;
    }

    const newItem: PresetItem = {
      id: editingItem?.id || crypto.randomUUID(),
      name: form.name.trim(),
      unit: form.unit.trim(),
      category: form.category,
      defaultMinThreshold: form.defaultMinThreshold ? parseInt(form.defaultMinThreshold) : undefined,
      defaultMaxLimit: form.defaultMaxLimit ? parseInt(form.defaultMaxLimit) : undefined,
      estimatedCost: form.estimatedCost ? parseFloat(form.estimatedCost) : undefined
    };

    if (editingItem) {
      setPresets(presets.map(p => p.id === editingItem.id ? newItem : p));
    } else {
      setPresets([...presets, newItem]);
    }
    
    // Add to recent presets
    addRecentPreset(newItem.name);

    resetForm();
  };

  const handleRecentPresetSelect = (presetName: string) => {
    const preset = presets.find(p => p.name === presetName);
    if (preset) {
      handleEdit(preset);
    }
  };

  const handleDelete = (id: string) => {
    const preset = presets.find(p => p.id === id);
    if (window.confirm(`Are you sure you want to delete "${preset?.name}"? This action cannot be undone.`)) {
      setPresets(presets.filter(p => p.id !== id));
    }
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Are you sure you want to delete all ${filteredPresets.length} filtered presets? This action cannot be undone.`)) {
      const filteredIds = new Set(filteredPresets.map(p => p.id));
      setPresets(presets.filter(p => !filteredIds.has(p.id)));
    }
  };

  const resetForm = () => {
    setEditingItem(null);
    setShowAddForm(false);
    setForm({
      name: '',
      unit: '',
      category: '',
      defaultMinThreshold: '',
      defaultMaxLimit: '',
      estimatedCost: ''
    });
  };

  const exportPresets = () => {
    const dataStr = JSON.stringify(presets, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `material-presets-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importPresets = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedPresets = JSON.parse(e.target?.result as string);
        if (Array.isArray(importedPresets)) {
          // Merge with existing presets, avoiding duplicates
          const existingNames = new Set(presets.map(p => p.name.toLowerCase()));
          const newPresets = importedPresets.filter(p => 
            p.name && p.unit && p.category && !existingNames.has(p.name.toLowerCase())
          );
          
          if (newPresets.length > 0) {
            setPresets([...presets, ...newPresets.map(p => ({ ...p, id: crypto.randomUUID() }))]);
            alert(`Successfully imported ${newPresets.length} new presets!`);
          } else {
            alert('No new presets to import (all items already exist or are invalid).');
          }
        } else {
          alert('Invalid file format. Please select a valid JSON file.');
        }
      } catch (error) {
        alert('Error reading file. Please ensure it\'s a valid JSON file.');
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  const sortedAndFilteredPresets = presets
    .filter(preset => {
      const matchesSearch = preset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           preset.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || preset.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'category':
          aValue = a.category.toLowerCase();
          bValue = b.category.toLowerCase();
          break;
        case 'cost':
          aValue = a.estimatedCost || 0;
          bValue = b.estimatedCost || 0;
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  const filteredPresets = sortedAndFilteredPresets;

  const categoryStats = materialCategories.map(category => ({
    category,
    count: presets.filter(p => p.category === category).length
  })).filter(stat => stat.count > 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 text-white rounded-xl w-full max-w-6xl max-h-[95vh] flex flex-col border border-gray-700">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Manage Presets</h2>
              <p className="text-sm text-gray-400">
                {presets.length} total preset{presets.length !== 1 ? 's' : ''} • 
                {categoryStats.length} categor{categoryStats.length !== 1 ? 'ies' : 'y'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".json"
              onChange={importPresets}
              className="hidden"
              id="import-presets"
            />
            <label
              htmlFor="import-presets"
              className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer text-sm"
            >
              <Upload className="h-4 w-4" />
              Import
            </label>
            <button
              onClick={exportPresets}
              className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
            >
              <Download className="h-4 w-4" />
              Export
            </button>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Preset
            </button>
            <button 
              onClick={onClose} 
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="p-6 border-b border-gray-700 bg-gray-750">
            {/* Recent Presets */}
            {recentPresets.length > 0 && !editingItem && (
              <RecentlyUsedSelect 
                recentItems={recentPresets}
                onSelect={handleRecentPresetSelect}
                onClear={clearRecentPresets}
                title="Recently Modified Presets"
                maxItems={3}
                className="mb-4"
              />
            )}
            
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Save className="h-5 w-5 text-purple-400" />
              {editingItem ? 'Edit Preset' : 'Add New Preset'}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g., Romex 12/2 - 250ft Roll"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Unit *
                </label>
                <input
                  type="text"
                  placeholder="e.g., rolls, pieces, feet"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={form.unit}
                  onChange={e => setForm({ ...form, unit: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Category *
                </label>
                <select
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                >
                  <option value="">Select category</option>
                  {materialCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Estimated Cost ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={form.estimatedCost}
                  onChange={e => setForm({ ...form, estimatedCost: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Min Threshold
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="5"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={form.defaultMinThreshold}
                  onChange={e => setForm({ ...form, defaultMinThreshold: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Max Limit
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="50"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={form.defaultMaxLimit}
                  onChange={e => setForm({ ...form, defaultMaxLimit: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSave}
                className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                {editingItem ? 'Update' : 'Add'} Preset
              </button>
              <button
                onClick={resetForm}
                className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Search, Filters, and Controls */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search presets by name or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            
            {/* Category Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="pl-10 pr-8 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none"
              >
                <option value="All">All Categories</option>
                {materialCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Sort Controls */}
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'category' | 'cost')}
                className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="name">Sort by Name</option>
                <option value="category">Sort by Category</option>
                <option value="cost">Sort by Cost</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white hover:bg-gray-600 transition-colors"
                title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>

            {/* Bulk Actions */}
            {filteredPresets.length > 0 && filteredPresets.length < presets.length && (
              <button
                onClick={handleBulkDelete}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm"
              >
                Delete Filtered ({filteredPresets.length})
              </button>
            )}
          </div>
        </div>

        {/* Presets List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredPresets.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Package className="h-16 w-16 mx-auto mb-4 text-gray-600" />
              <p className="text-lg font-medium">No presets found</p>
              <p className="text-sm">
                {presets.length === 0 
                  ? 'Add your first preset to get started' 
                  : 'Try adjusting your search or category filter'
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredPresets.map(preset => (
                <div
                  key={preset.id}
                  className="bg-gray-700 border border-gray-600 rounded-lg p-4 hover:border-purple-500 transition-all duration-200 hover:shadow-lg"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-white text-lg truncate" title={preset.name}>
                        {preset.name}
                      </h4>
                      <p className="text-sm text-purple-400">{preset.category}</p>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <button
                        onClick={() => handleEdit(preset)}
                        className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-600 rounded-lg transition-colors"
                        title="Edit preset"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(preset.id)}
                        className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-600 rounded-lg transition-colors"
                        title="Delete preset"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Unit:</span>
                      <span className="text-white font-medium">{preset.unit}</span>
                    </div>
                    
                    {preset.estimatedCost && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">Cost:</span>
                        <span className="text-green-400 font-medium">${preset.estimatedCost.toFixed(2)}</span>
                      </div>
                    )}
                    
                    {(preset.defaultMinThreshold || preset.defaultMaxLimit) && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">Limits:</span>
                        <span className="text-white">
                          {preset.defaultMinThreshold || '—'} / {preset.defaultMaxLimit || '—'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700 bg-gray-750">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <div className="flex items-center gap-4">
              <span>
                Showing {filteredPresets.length} of {presets.length} preset{presets.length !== 1 ? 's' : ''}
              </span>
              {presets.length > 0 && (
                <span>
                  Total estimated value: ${presets.reduce((sum, p) => sum + (p.estimatedCost || 0), 0).toFixed(2)}
                </span>
              )}
            </div>
            <span className="text-xs">
              * Required fields: Name, Unit, Category
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PresetManager;