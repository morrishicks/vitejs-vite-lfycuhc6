import React, { useState, useCallback } from 'react';
import { Plus, Trash2, Upload, Download, Save, X, Copy, Package } from 'lucide-react';
import Tooltip from './Tooltip';
import type { InventoryItem } from '../types/inventory';
import { materialPresets } from '../data/presets';
import { useHaptics } from '../hooks/useHaptics';

interface BatchEntry {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  location: string;
  category: string;
  minThreshold?: number;
  maxLimit?: number;
  cost?: number;
  supplier?: string;
}

interface BatchEntryFormProps {
  onSubmit: (entries: Omit<InventoryItem, 'id' | 'lastUpdated'>[]) => void;
  onClose: () => void;
}

const BatchEntryForm: React.FC<BatchEntryFormProps> = ({ onSubmit, onClose }) => {
  const [entries, setEntries] = useState<BatchEntry[]>([
    {
      id: crypto.randomUUID(),
      name: '',
      quantity: 0,
      unit: 'pcs',
      location: 'Warehouse',
      category: 'General'
    }
  ]);

  const { triggerSuccess, triggerError } = useHaptics();

  const commonUnits = ['pcs', 'rolls', 'feet', 'meters', 'boxes', 'packages', 'spools', 'pairs'];
  const commonLocations = ['Warehouse', 'Truck 1', 'Truck 2', 'Storage Room', 'Shop'];
  const commonCategories = ['Wire & Cable', 'Conduit & Fittings', 'Outlets & Switches', 'Panel Components', 'Connectors', 'Tools', 'Safety Equipment', 'Lighting', 'Hardware', 'General'];

  const addEntry = () => {
    const lastEntry = entries[entries.length - 1];
    const newEntry: BatchEntry = {
      id: crypto.randomUUID(),
      name: '',
      quantity: 0,
      unit: lastEntry?.unit || 'pcs',
      location: lastEntry?.location || 'Warehouse',
      category: lastEntry?.category || 'General'
    };
    setEntries([...entries, newEntry]);
  };

  const removeEntry = (id: string) => {
    if (entries.length > 1) {
      setEntries(entries.filter(entry => entry.id !== id));
    }
  };

  const updateEntry = (id: string, field: keyof BatchEntry, value: any) => {
    setEntries(entries.map(entry => 
      entry.id === id ? { ...entry, [field]: value } : entry
    ));
  };

  const duplicateEntry = (id: string) => {
    const entryToDuplicate = entries.find(entry => entry.id === id);
    if (entryToDuplicate) {
      const duplicated: BatchEntry = {
        ...entryToDuplicate,
        id: crypto.randomUUID(),
        name: `${entryToDuplicate.name} (Copy)`
      };
      const index = entries.findIndex(entry => entry.id === id);
      const newEntries = [...entries];
      newEntries.splice(index + 1, 0, duplicated);
      setEntries(newEntries);
    }
  };

  const loadFromPreset = (entryId: string, presetName: string) => {
    const preset = materialPresets.find(p => p.name === presetName);
    if (preset) {
      updateEntry(entryId, 'name', preset.name);
      updateEntry(entryId, 'unit', preset.unit);
      updateEntry(entryId, 'category', preset.category);
      updateEntry(entryId, 'minThreshold', preset.defaultMinThreshold);
      updateEntry(entryId, 'maxLimit', preset.defaultMaxLimit);
      updateEntry(entryId, 'cost', preset.estimatedCost);
    }
  };

  const handleSubmit = useCallback(() => {
    const validEntries = entries.filter(entry => 
      entry.name.trim() && entry.quantity > 0
    );

    if (validEntries.length === 0) {
      triggerError();
      alert('Please add at least one valid entry with name and quantity.');
      return;
    }

    const itemsToAdd = validEntries.map(entry => ({
      name: entry.name.trim(),
      quantity: entry.quantity,
      unit: entry.unit,
      location: entry.location,
      category: entry.category,
      minThreshold: entry.minThreshold,
      maxLimit: entry.maxLimit,
      cost: entry.cost,
      supplier: entry.supplier
    }));

    triggerSuccess();
    onSubmit(itemsToAdd);
  }, [entries, triggerError, triggerSuccess, onSubmit]);

  const exportTemplate = useCallback(() => {
    const csvContent = [
      'Name,Quantity,Unit,Location,Category,Min Threshold,Max Limit,Cost,Supplier',
      ...entries.map(entry => 
        `"${entry.name}",${entry.quantity},"${entry.unit}","${entry.location}","${entry.category}",${entry.minThreshold || ''},${entry.maxLimit || ''},${entry.cost || ''},"${entry.supplier || ''}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `batch-inventory-template-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [entries]);

  const importFromCSV = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csv = e.target?.result as string;
        const lines = csv.split('\n');
        
        const importedEntries: BatchEntry[] = [];
        
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;
          
          const values = line.split(',').map(v => v.replace(/"/g, '').trim());
          
          if (values.length >= 4) {
            importedEntries.push({
              id: crypto.randomUUID(),
              name: values[0] || '',
              quantity: parseInt(values[1]) || 0,
              unit: values[2] || 'pcs',
              location: values[3] || 'Warehouse',
              category: values[4] || 'General',
              minThreshold: values[5] ? parseInt(values[5]) : undefined,
              maxLimit: values[6] ? parseInt(values[6]) : undefined,
              cost: values[7] ? parseFloat(values[7]) : undefined,
              supplier: values[8] || undefined
            });
          }
        }
        
        if (importedEntries.length > 0) {
          setEntries(importedEntries);
          triggerSuccess();
        } else {
          triggerError();
          alert('No valid entries found in the CSV file.');
        }
      } catch (error) {
        triggerError();
        alert('Error reading CSV file. Please check the format.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }, [triggerSuccess, triggerError]);

  const validEntryCount = entries.filter(entry => entry.name.trim() && entry.quantity > 0).length;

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
              <h2 className="text-xl font-bold text-white">Batch Entry Mode</h2>
              <p className="text-sm text-gray-400">
                Add multiple items at once • {validEntryCount} valid entr{validEntryCount !== 1 ? 'ies' : 'y'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".csv"
              onChange={importFromCSV}
              className="hidden"
              id="import-csv"
            />
            <label
              htmlFor="import-csv"
              className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer text-sm"
            >
              <Upload className="h-4 w-4" />
              Import CSV
            </label>
            
            <button
              onClick={exportTemplate}
              className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
            >
              <Download className="h-4 w-4" />
              Export Template
            </button>
            
            <button 
              onClick={onClose} 
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Entries List */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {entries.map((entry, index) => (
              <div key={entry.id} className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-300">Item #{index + 1}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => duplicateEntry(entry.id)}
                      className="p-1 text-gray-400 hover:text-white transition-colors"
                      title="Duplicate entry"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    {entries.length > 1 && (
                      <button
                        onClick={() => removeEntry(entry.id)}
                        className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                        title="Remove entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Name with Preset Selection */}
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-medium text-gray-300 mb-1 flex items-center">
                      Item Name *
                      <Tooltip text="Enter the material name or select from presets. Be specific for easy identification." />
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={entry.name}
                        onChange={(e) => updateEntry(entry.id, 'name', e.target.value)}
                        placeholder="Enter item name..."
                        className="flex-1 p-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            loadFromPreset(entry.id, e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="p-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="">Load Preset</option>
                        {materialPresets.map(preset => (
                          <option key={preset.id} value={preset.name}>{preset.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Quantity */}
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1 flex items-center">
                      Quantity *
                      <Tooltip text="Initial quantity for this item. Must be greater than 0." variant="warning" />
                    </label>
                    <input
                      type="number"
                      value={entry.quantity}
                      onChange={(e) => updateEntry(entry.id, 'quantity', Math.max(0, parseInt(e.target.value) || 0))}
                      min="0"
                      className="w-full p-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  {/* Unit */}
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1 flex items-center">
                      Unit
                      <Tooltip text="Unit of measurement (pieces, rolls, feet, etc.)" />
                    </label>
                    <select
                      value={entry.unit}
                      onChange={(e) => updateEntry(entry.id, 'unit', e.target.value)}
                      className="w-full p-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      {commonUnits.map(unit => (
                        <option key={unit} value={unit}>{unit}</option>
                      ))}
                    </select>
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1 flex items-center">
                      Location
                      <Tooltip text="Where this material will be stored initially." />
                    </label>
                    <select
                      value={entry.location}
                      onChange={(e) => updateEntry(entry.id, 'location', e.target.value)}
                      className="w-full p-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      {commonLocations.map(location => (
                        <option key={location} value={location}>{location}</option>
                      ))}
                    </select>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1 flex items-center">
                      Category
                      <Tooltip text="Material category for organization and reporting." />
                    </label>
                    <select
                      value={entry.category}
                      onChange={(e) => updateEntry(entry.id, 'category', e.target.value)}
                      className="w-full p-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      {commonCategories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  {/* Min Threshold */}
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1 flex items-center">
                      Min Threshold
                      <Tooltip text="Minimum quantity before low stock alert. Leave empty to disable." />
                    </label>
                    <input
                      type="number"
                      value={entry.minThreshold || ''}
                      onChange={(e) => updateEntry(entry.id, 'minThreshold', e.target.value ? parseInt(e.target.value) : undefined)}
                      min="0"
                      placeholder="Optional"
                      className="w-full p-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  {/* Cost */}
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1 flex items-center">
                      Cost ($)
                      <Tooltip text="Cost per unit for inventory valuation and job costing." />
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={entry.cost || ''}
                      onChange={(e) => updateEntry(entry.id, 'cost', e.target.value ? parseFloat(e.target.value) : undefined)}
                      min="0"
                      placeholder="Optional"
                      className="w-full p-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add Entry Button */}
          <button
            onClick={addEntry}
            className="w-full mt-4 p-3 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:text-white hover:border-gray-500 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Add Another Item
          </button>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700 bg-gray-750">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-400">
              {validEntryCount} of {entries.length} entries are valid and will be added
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={validEntryCount === 0}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                Add {validEntryCount} Item{validEntryCount !== 1 ? 's' : ''}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatchEntryForm;