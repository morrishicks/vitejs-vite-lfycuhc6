import React, { useState } from 'react';
import { Plus, User, Calendar, MapPin, FileText } from 'lucide-react';
import Tooltip from './Tooltip';
import type { InventoryItem, UsageRecord, Van } from '../types/inventory';
import { format } from 'date-fns';

interface UsageTrackingProps {
  items: InventoryItem[];
  usageRecords: UsageRecord[];
  vans: Van[];
  onAddUsage: (record: Omit<UsageRecord, 'id'>) => void;
}

export const UsageTracking: React.FC<UsageTrackingProps> = ({
  items,
  usageRecords,
  vans,
  onAddUsage
}) => {
  const [showAddForm, setShowAddForm] = useState(false);

  const handleSubmit = (formData: FormData) => {
    const usageData = {
      itemId: formData.get('itemId') as string,
      quantity: parseInt(formData.get('quantity') as string),
      technician: formData.get('technician') as string,
      date: new Date().toISOString(),
      jobName: formData.get('jobName') as string,
      notes: formData.get('notes') as string,
      location: formData.get('location') as string,
    };

    onAddUsage(usageData);
    setShowAddForm(false);
  };

  const getItemName = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    return item?.name || 'Unknown Item';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Record Usage
        </button>
      </div>

      {/* Usage Records */}
      <div className="bg-gray-800 rounded-xl border border-gray-700">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white">Recent Usage Records</h3>
        </div>
        
        <div className="divide-y divide-gray-700">
          {usageRecords.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-600" />
              <p>No usage records yet. Start tracking material usage!</p>
            </div>
          ) : (
            usageRecords.map((record) => (
              <div key={record.id} className="p-6 hover:bg-gray-700 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <h4 className="font-semibold text-white mr-3">
                        {getItemName(record.itemId)}
                      </h4>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-600 text-white">
                        -{record.quantity} used
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-400">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-2" />
                        {record.technician}
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        {format(new Date(record.date), 'MMM d, yyyy')}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        {record.location}
                      </div>
                      {record.jobName && (
                        <div className="flex items-center">
                          <FileText className="h-4 w-4 mr-2" />
                          {record.jobName}
                        </div>
                      )}
                    </div>
                    
                    {record.notes && (
                      <p className="mt-2 text-sm text-gray-300 bg-gray-700 p-2 rounded">
                        {record.notes}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Usage Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-xl shadow-xl max-w-md w-full border border-gray-700">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Record Material Usage</h3>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                handleSubmit(new FormData(e.currentTarget));
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Item
                    <Tooltip text="Select the material that was used. Only items with available quantity are shown." variant="info" />
                  </label>
                  <select
                    name="itemId"
                    required
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  >
                    <option value="">Select Item</option>
                    {items.filter(item => item.quantity > 0).map(item => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.quantity} {item.unit} available)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Quantity Used
                    <Tooltip text="How many units of this material were consumed. Cannot exceed available quantity." variant="warning" />
                  </label>
                  <input
                    name="quantity"
                    type="number"
                    required
                    min="1"
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Technician
                    <Tooltip text="The technician responsible for using this material. Required for tracking and accountability." />
                  </label>
                  <input
                    name="technician"
                    type="text"
                    required
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Location
                    <Tooltip text="Where the material was used. Helps track usage by location and job site." />
                  </label>
                  <select
                    name="location"
                    required
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  >
                    <option value="">Select Location</option>
                    {vans.map(van => (
                      <option key={van.id} value={van.name}>{van.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Job Name (Optional)
                    <Tooltip text="Optional: Name or identifier of the job where material was used. Useful for job costing and project tracking." />
                  </label>
                  <input
                    name="jobName"
                    type="text"
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Notes (Optional)
                    <Tooltip text="Additional details about the material usage, installation notes, or special circumstances." />
                  </label>
                  <textarea
                    name="notes"
                    rows={3}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Record Usage
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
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