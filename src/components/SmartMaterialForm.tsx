import React, { useState } from 'react';
import { Plus, Package } from 'lucide-react';
import Tooltip from './Tooltip';
import RecentlyUsedSelect from './RecentlyUsedSelect';
import type { InventoryItem, Van } from '../types/inventory';
import { useRecentItems } from '../hooks/useRecentItems';

interface SmartMaterialFormProps {
  items: InventoryItem[];
  vans: Van[];
  onAdd: (entry: { name: string; quantity: number; unit: string; location: string }) => void;
}

const SmartMaterialForm: React.FC<SmartMaterialFormProps> = ({ items, vans, onAdd }) => {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState('pcs');
  const [location, setLocation] = useState('');
  const [showForm, setShowForm] = useState(false);
  
  // Use shared recent items hook
  const { recentItems, addRecentItem, clearRecentItems } = useRecentItems('alokin-recent-items', 5);

  // Get unique units from existing items
  const units = [...new Set(items.map(item => item.unit).filter(Boolean))];
  if (!units.includes('pcs')) units.push('pcs');

  // Get locations from vans
  const locations = vans.map(van => van.name);
  if (!locations.includes('Warehouse')) locations.push('Warehouse');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location) return;

    // Add to recent items
    addRecentItem(name.trim());

    onAdd({
      name: name.trim(),
      quantity,
      unit,
      location
    });

    // Reset form
    setName('');
    setQuantity(1);
    setUnit('pcs');
    setLocation('');
    setShowForm(false);
  };

  const handleRecentSelect = (itemName: string) => {
    setName(itemName);
    // Try to find existing item to pre-fill unit and location
    const existingItem = items.find(item => item.name === itemName);
    if (existingItem) {
      setUnit(existingItem.unit);
      setLocation(existingItem.location);
    }
  };

  if (!showForm) {
    return (
      <div className="text-center">
        <div className="mb-4">
          <div className="inline-flex items-center gap-2 bg-purple-600/20 px-4 py-2 rounded-full text-purple-300 text-sm">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            Ready to add materials
          </div>
        </div>
        <button
        onClick={() => setShowForm(true)}
        className="btn-gradient inline-flex items-center gap-3 text-lg px-8 py-4 shadow-2xl hover:shadow-purple-500/50 transform hover:scale-105 active:scale-95 quick-action-pulse"
      >
        <Plus size={28} />
        ⚡ Add Material
      </button>
      </div>
    );
  }

  return (
    <div className="space-component">
      {/* Recent Items */}
      {recentItems.length > 0 && (
        <RecentlyUsedSelect 
          recentItems={recentItems}
          onSelect={handleRecentSelect}
          onClear={clearRecentItems}
          title="Recently Added"
          maxItems={5}
        />
      )}
      
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-3 mb-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl">
            <Package className="h-6 w-6 text-white" />
          </div>
          <h3 className="heading-3">Add New Material</h3>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-element">
        <div className="form-group">
          <label className="form-label flex items-center">
            Material Name
            <Tooltip text="Enter the name of the material you're adding to inventory. Be specific for easy identification." />
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter material name..."
            className="form-input"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="form-group">
            <label className="form-label flex items-center">
              Quantity
              <Tooltip text="How many units you're adding to inventory." />
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label flex items-center">
              Unit
              <Tooltip text="Unit of measurement (pieces, rolls, feet, etc.)." />
            </label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="form-select"
            >
              {units.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label flex items-center">
            Location
            <Tooltip text="Where this material will be stored or is currently located." />
          </label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="form-select"
            required
          >
            <option value="">Select location...</option>
            {locations.map(loc => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-4 pt-6">
          <button
            type="submit"
            className="btn-gradient flex-1"
          >
            Add Material
          </button>
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="btn-glass flex-1"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default SmartMaterialForm;