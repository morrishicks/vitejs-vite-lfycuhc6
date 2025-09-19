import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Truck, User, Package } from 'lucide-react';
import Tooltip from './Tooltip';
import type { Van } from '../types/inventory';

interface VanManagementProps {
  vans: Van[];
  onAddVan: (van: Omit<Van, 'id'>) => void;
  onUpdateVan: (vanId: string, updates: Partial<Van>) => void;
  onDeleteVan: (vanId: string) => void;
}

export const VanManagement: React.FC<VanManagementProps> = ({
  vans,
  onAddVan,
  onUpdateVan,
  onDeleteVan
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingVan, setEditingVan] = useState<Van | null>(null);

  const handleSubmit = (formData: FormData) => {
    const vanData = {
      name: formData.get('name') as string,
      driver: (formData.get('driver') as string) || undefined,
      capacity: parseInt(formData.get('capacity') as string) || undefined,
    };

    if (editingVan) {
      onUpdateVan(editingVan.id, vanData);
      setEditingVan(null);
    } else {
      onAddVan(vanData);
      setShowAddForm(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center">
          <Truck className="h-8 w-8 text-purple-400 mr-3" />
          <div>
            <h2 className="text-2xl font-bold text-white">Van Management</h2>
            <p className="text-gray-400">Manage your fleet and drivers</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Van
        </button>
      </div>

      {/* Vans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vans.map((van) => (
          <div key={van.id} className="bg-gray-800 rounded-xl border border-gray-700 p-6 hover:border-purple-500 transition-colors">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center">
                <div className="p-3 bg-purple-600 rounded-lg mr-3">
                  <Truck className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-lg">{van.name}</h3>
                  <p className="text-sm text-gray-400">Vehicle</p>
                </div>
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => setEditingVan(van)}
                  className="p-2 text-gray-400 hover:text-purple-400 transition-colors"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onDeleteVan(van.id)}
                  className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {van.driver && (
                <div className="flex items-center text-gray-300">
                  <User className="h-4 w-4 mr-2 text-purple-400" />
                  <span className="text-sm">{van.driver}</span>
                </div>
              )}
              
              {van.capacity && (
                <div className="flex items-center text-gray-300">
                  <Package className="h-4 w-4 mr-2 text-purple-400" />
                  <span className="text-sm">Capacity: {van.capacity} items</span>
                </div>
              )}

              <div className="pt-3 border-t border-gray-700">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">Status:</span>
                  <span className="px-2 py-1 bg-green-600 text-white rounded-full text-xs">
                    Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Form Modal */}
      {(showAddForm || editingVan) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-xl shadow-xl max-w-md w-full border border-gray-700">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">
                {editingVan ? 'Edit Van' : 'Add New Van'}
              </h3>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                handleSubmit(new FormData(e.currentTarget));
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Van Name
                    <Tooltip text="Unique name or identifier for this vehicle (e.g., Truck 1, Service Van A, Main Warehouse)." />
                  </label>
                  <input
                    name="name"
                    type="text"
                    required
                    defaultValue={editingVan?.name}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                    placeholder="e.g., Truck 1, Service Van A"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Driver Name
                    <Tooltip text="Primary driver or person responsible for this vehicle. Optional field." />
                  </label>
                  <input
                    name="driver"
                    type="text"
                    defaultValue={editingVan?.driver}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                    placeholder="Driver's name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Capacity (items)
                    <Tooltip text="Maximum number of items this vehicle can carry. Used for load planning and optimization." />
                  </label>
                  <input
                    name="capacity"
                    type="number"
                    min="1"
                    defaultValue={editingVan?.capacity}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                    placeholder="Maximum number of items"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    {editingVan ? 'Update' : 'Add'} Van
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingVan(null);
                    }}
                    className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};