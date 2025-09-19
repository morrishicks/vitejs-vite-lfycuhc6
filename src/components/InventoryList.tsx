import React, { useState } from 'react';
import { Search, Filter, Plus, Edit2, Trash2, Package, AlertTriangle } from 'lucide-react';
import Tooltip from './Tooltip';
import DefaultMaterialsManager from './DefaultMaterialsManager';
import type { InventoryItem } from '../types/inventory';
import { format } from 'date-fns';

interface InventoryListProps {
  items: InventoryItem[];
  onUpdateItem: (itemId: string, updates: Partial<InventoryItem>) => void;
  onDeleteItem: (itemId: string) => void;
  onAddItem: (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => void;
}

export const InventoryList: React.FC<InventoryListProps> = ({
  items,
  onUpdateItem,
  onDeleteItem,
  onAddItem
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [showDefaultMaterials, setShowDefaultMaterials] = useState(false);

  const locations = [...new Set(items.map(item => item.location))];
  const categories = [...new Set(items.map(item => item.category).filter((cat): cat is string => Boolean(cat)))];

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.category || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = !filterLocation || item.location === filterLocation;
    const matchesCategory = !filterCategory || item.category === filterCategory;
    
    return matchesSearch && matchesLocation && matchesCategory;
  });

  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity === 0) return { status: 'out', color: 'text-red-400', bg: 'bg-red-900/20' };
    if (item.minThreshold && item.quantity <= item.minThreshold) {
      return { status: 'low', color: 'text-yellow-400', bg: 'bg-yellow-900/20' };
    }
    return { status: 'good', color: 'text-green-400', bg: 'bg-green-900/20' };
  };

  const handleSubmit = (formData: FormData) => {
    const itemData = {
      name: formData.get('name') as string,
      quantity: parseInt(formData.get('quantity') as string),
      unit: formData.get('unit') as string,
      location: formData.get('location') as string,
      minThreshold: parseInt(formData.get('minThreshold') as string) || undefined,
      maxLimit: parseInt(formData.get('maxLimit') as string) || undefined,
      category: formData.get('category') as string,
      cost: parseFloat(formData.get('cost') as string) || undefined,
      supplier: formData.get('supplier') as string,
      partNumber: formData.get('partNumber') as string,
    };

    if (editingItem) {
      onUpdateItem(editingItem.id, itemData);
      setEditingItem(null);
    } else {
      onAddItem(itemData);
      setShowAddForm(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-color)' }}>
            Inventory Management
          </h2>
          <p style={{ color: 'var(--text-color)', opacity: 0.7 }}>
            Manage your electrical materials and supplies
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          style={{ 
            backgroundColor: 'var(--primary-purple)',
            color: 'white',
            border: 'none'
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-5 w-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">Smart Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="🔍 Search items, categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-10 focus-ring-enhanced"
            />
          </div>
          
          <select
            value={filterLocation}
            onChange={(e) => setFilterLocation(e.target.value)}
            className="form-select focus-ring-enhanced"
          >
            <option value="">📍 All Locations</option>
            {locations.map(location => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="form-select focus-ring-enhanced"
          >
            <option value="">🏷️ All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <div className="flex items-center justify-between bg-gray-700/50 rounded-xl px-4 py-3">
            <Filter className="h-4 w-4 mr-2" />
            <span className="text-sm font-medium" style={{ color: 'var(--text-color)', opacity: 0.9 }}>
              {filteredItems.length} of {items.length} items
            </span>
            {(searchTerm || filterLocation || filterCategory) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterLocation('');
                  setFilterCategory('');
                }}
                className="text-xs text-purple-400 hover:text-purple-300 ml-2"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => {
          const stockStatus = getStockStatus(item);
          return (
            <div key={item.id} className="card hover-lift">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className={`p-2 rounded-lg mr-3 ${stockStatus.bg}`}>
                    <Package className={`h-5 w-5 ${stockStatus.color}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--text-color)' }}>{item.name}</h3>
                    <p className="text-xs" style={{ color: 'var(--text-color)', opacity: 0.6 }}>{item.category}</p>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => setEditingItem(item)}
                    className="p-1 text-gray-400 hover:text-purple-400 transition-colors"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: 'var(--text-color)', opacity: 0.7 }}>Quantity:</span>
                  <span className={`font-semibold ${stockStatus.color}`}>
                    {item.quantity} {item.unit}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: 'var(--text-color)', opacity: 0.7 }}>Location:</span>
                  <span className="text-sm font-medium" style={{ color: 'var(--text-color)' }}>{item.location}</span>
                </div>

                {item.cost && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm" style={{ color: 'var(--text-color)', opacity: 0.7 }}>Unit Cost:</span>
                    <span className="text-sm font-medium" style={{ color: 'var(--text-color)' }}>${item.cost}</span>
                  </div>
                )}

                {item.minThreshold && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm" style={{ color: 'var(--text-color)', opacity: 0.7 }}>Min Threshold:</span>
                    <span className="text-sm" style={{ color: 'var(--text-color)' }}>{item.minThreshold}</span>
                  </div>
                )}

                {stockStatus.status !== 'good' && (
                  <div className={`flex items-center p-2 rounded-lg ${stockStatus.bg} mt-3`}>
                    <AlertTriangle className={`h-4 w-4 mr-2 ${stockStatus.color}`} />
                    <span className={`text-xs font-medium ${stockStatus.color}`}>
                      {stockStatus.status === 'out' ? 'Out of Stock' : 'Low Stock'}
                    </span>
                  </div>
                )}

                {item.lastUpdated && (
                  <p className="text-xs mt-2" style={{ color: 'var(--text-color)', opacity: 0.5 }}>
                    Updated: {format(new Date(item.lastUpdated), 'MMM d, yyyy')}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Form Modal */}
      {(showAddForm || editingItem) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="modal-content max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-color)' }}>
                {editingItem ? 'Edit Item' : 'Add New Item'}
              </h3>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                handleSubmit(new FormData(e.currentTarget));
              }} className="space-y-4">
                <div>
                  <label className="form-label flex items-center">
                    Name
                    <Tooltip text="The name or description of the inventory item. Be specific for easy identification." />
                  </label>
                  <input
                    name="name"
                    type="text"
                    required
                    defaultValue={editingItem?.name}
                    className="form-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label flex items-center">
                      Quantity
                      <Tooltip text="Current quantity in stock. This will be updated as materials are used or transferred." />
                    </label>
                    <input
                      name="quantity"
                      type="number"
                      required
                      min="0"
                      defaultValue={editingItem?.quantity}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label flex items-center">
                      Unit
                      <Tooltip text="Unit of measurement (e.g., pieces, rolls, feet, meters, boxes)." />
                    </label>
                    <input
                      name="unit"
                      type="text"
                      required
                      defaultValue={editingItem?.unit}
                      className="form-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label flex items-center">
                    Location
                    <Tooltip text="Where this item is stored (e.g., Warehouse, Truck 1, Storage Room)." />
                  </label>
                  <select
                    name="location"
                    required
                    defaultValue={editingItem?.location}
                    className="form-select"
                  >
                    <option value="">Select Location</option>
                    {locations.map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label flex items-center">
                    Category
                    <Tooltip text="Item category for organization and reporting (e.g., Wire & Cable, Tools, Safety Equipment)." />
                  </label>
                  <input
                    name="category"
                    type="text"
                    defaultValue={editingItem?.category}
                    className="form-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label flex items-center">
                      Min Threshold
                      <Tooltip text="Minimum quantity before low stock alert. Leave empty to disable alerts." />
                    </label>
                    <input
                      name="minThreshold"
                      type="number"
                      min="0"
                      defaultValue={editingItem?.minThreshold}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label flex items-center">
                      Max Limit
                      <Tooltip text="Maximum recommended quantity. Helps prevent overstocking." />
                    </label>
                    <input
                      name="maxLimit"
                      type="number"
                      min="0"
                      defaultValue={editingItem?.maxLimit}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label flex items-center">
                      Cost ($)
                      <Tooltip text="Cost per unit. Used for inventory valuation and job costing calculations." />
                    </label>
                    <input
                      name="cost"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={editingItem?.cost}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label flex items-center">
                      Supplier
                      <Tooltip text="Supplier or vendor name. Helpful for reordering and vendor management." />
                    </label>
                    <input
                      name="supplier"
                      type="text"
                      defaultValue={editingItem?.supplier}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
                    style={{ 
                      backgroundColor: 'var(--primary-purple)',
                      color: 'white',
                      border: 'none'
                    }}
                  >
                    {editingItem ? 'Update' : 'Add'} Item
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingItem(null);
                    }}
                    className="flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300"
                    style={{ 
                      backgroundColor: 'var(--charcoal-gray)',
                      color: 'var(--text-color)',
                      border: '1px solid rgba(155, 93, 229, 0.3)'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Default Materials Manager Modal */}
      {showDefaultMaterials && (
        <DefaultMaterialsManager
          onClose={() => setShowDefaultMaterials(false)}
          onAddMaterials={(materials) => {
            materials.forEach(material => onAddItem(material));
            setShowDefaultMaterials(false);
          }}
        />
      )}
    </div>
  );
};