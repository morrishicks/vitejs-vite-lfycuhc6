import React, { useState } from 'react';
import type { MaterialBundle, MaterialBundleItem } from '../types/MaterialBundle';

interface BundleEditorProps {
  initialBundle: MaterialBundle;
  onSave: (bundle: MaterialBundle) => void;
}

const BundleEditor: React.FC<BundleEditorProps> = ({ initialBundle, onSave }) => {
  const [bundle, setBundle] = useState<MaterialBundle>(initialBundle);

  const addItem = () => {
    const newItem: MaterialBundleItem = {
      id: crypto.randomUUID(),
      name: '',
      quantity: 1,
      unit: 'pieces'
    };
    setBundle(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
  };

  const updateItem = (itemId: string, field: keyof MaterialBundleItem, value: string | number) => {
    setBundle(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId ? { ...item, [field]: value } : item
      )
    }));
  };

  const removeItem = (itemId: string) => {
    setBundle(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId)
    }));
  };

  const handleSave = () => {
    if (!bundle.name.trim()) {
      alert('Please enter a bundle name');
      return;
    }
    
    const validItems = bundle.items.filter(item => item.name.trim() && item.quantity > 0);
    if (validItems.length === 0) {
      alert('Please add at least one valid item');
      return;
    }

    const bundleToSave = {
      ...bundle,
      id: bundle.id || crypto.randomUUID(),
      items: validItems
    };

    onSave(bundleToSave);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 fade-in">
      <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-white mb-4">
          {bundle.id ? 'Edit Bundle' : 'Create New Bundle'}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Bundle Name
            </label>
            <input
              type="text"
              value={bundle.name}
              onChange={(e) => setBundle(prev => ({ ...prev, name: e.target.value }))}
              className="w-full p-3 rounded-lg bg-gray-600 border border-gray-500 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter bundle name..."
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-300">
                Items ({bundle.items.length})
              </label>
              <button
                onClick={addItem}
                className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm transition-colors"
              >
                + Add Item
              </button>
            </div>

            <div className="space-y-2">
              {bundle.items.map((item) => (
                <div key={item.id} className="bg-gray-600 p-3 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                      placeholder="Item name"
                      className="bg-gray-500 border border-gray-400 rounded px-2 py-1 text-white text-sm"
                    />
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                      min="1"
                      className="bg-gray-500 border border-gray-400 rounded px-2 py-1 text-white text-sm"
                    />
                    <input
                      type="text"
                      value={item.unit}
                      onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                      placeholder="Unit"
                      className="bg-gray-500 border border-gray-400 rounded px-2 py-1 text-white text-sm"
                    />
                    <button
                      onClick={() => removeItem(item.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-sm transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleSave}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors"
            >
              Save Bundle
            </button>
            <button
              onClick={() => onSave(initialBundle)}
              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BundleEditor;