import React, { useState } from 'react';
import { Plus, ArrowRight, Clock, CheckCircle, XCircle, User, Calendar } from 'lucide-react';
import Tooltip from './Tooltip';
import type { InventoryItem, TransferRecord, Van } from '../types/inventory';
import { format } from 'date-fns';

interface TransferManagementProps {
  items: InventoryItem[];
  transferRecords: TransferRecord[];
  vans: Van[];
  onAddTransfer: (record: Omit<TransferRecord, 'id'>) => void;
  onCompleteTransfer: (transferId: string) => void;
}

export const TransferManagement: React.FC<TransferManagementProps> = ({
  items,
  transferRecords,
  vans,
  onAddTransfer,
  onCompleteTransfer
}) => {
  const [showAddForm, setShowAddForm] = useState(false);

  const handleSubmit = (formData: FormData) => {
    const transferData = {
      itemId: formData.get('itemId') as string,
      from: formData.get('from') as string,
      to: formData.get('to') as string,
      quantity: parseInt(formData.get('quantity') as string),
      date: new Date().toISOString(),
      technician: formData.get('technician') as string,
      reason: formData.get('reason') as string,
      status: 'pending' as const,
    };

    onAddTransfer(transferData);
    setShowAddForm(false);
  };

  const getItemName = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    return item?.name || 'Unknown Item';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-400" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-900/20 text-green-400';
      case 'cancelled':
        return 'bg-red-900/20 text-red-400';
      default:
        return 'bg-yellow-900/20 text-yellow-400';
    }
  };

  const pendingTransfers = transferRecords.filter(t => t.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Transfer
        </button>
      </div>

      {/* Pending Transfers */}
      {pendingTransfers.length > 0 && (
        <div className="bg-gray-800 rounded-xl border border-gray-700">
          <div className="p-6 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white flex items-center">
              <Clock className="h-5 w-5 text-yellow-400 mr-2" />
              Pending Transfers ({pendingTransfers.length})
            </h3>
          </div>
          
          <div className="divide-y divide-gray-700">
            {pendingTransfers.map((transfer) => (
              <div key={transfer.id} className="p-6 hover:bg-gray-700 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-3">
                      <h4 className="font-semibold text-white mr-3">
                        {getItemName(transfer.itemId)}
                      </h4>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-600 text-white">
                        {transfer.quantity} units
                      </span>
                    </div>
                    
                    <div className="flex items-center mb-3">
                      <span className="px-3 py-1 bg-gray-700 rounded-lg text-sm font-medium text-white">
                        {transfer.from}
                      </span>
                      <ArrowRight className="h-4 w-4 mx-3 text-gray-400" />
                      <span className="px-3 py-1 bg-purple-600 rounded-lg text-sm font-medium text-white">
                        {transfer.to}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-400">
                      {transfer.technician && (
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-2" />
                          {transfer.technician}
                        </div>
                      )}
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        {format(new Date(transfer.date), 'MMM d, yyyy')}
                      </div>
                      <div className="flex items-center">
                        {getStatusIcon(transfer.status)}
                        <span className="ml-2 capitalize">{transfer.status}</span>
                      </div>
                    </div>
                    
                    {transfer.reason && (
                      <p className="mt-2 text-sm text-gray-300 bg-gray-700 p-2 rounded">
                        {transfer.reason}
                      </p>
                    )}
                  </div>
                  
                  <div className="ml-4">
                    <button
                      onClick={() => onCompleteTransfer(transfer.id)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      Complete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transfer History */}
      <div className="bg-gray-800 rounded-xl border border-gray-700">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white">Transfer History</h3>
        </div>
        
        <div className="divide-y divide-gray-700">
          {transferRecords.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <ArrowRight className="h-12 w-12 mx-auto mb-4 text-gray-600" />
              <p>No transfers recorded yet. Start moving inventory between locations!</p>
            </div>
          ) : (
            transferRecords.slice(0, 10).map((transfer) => (
              <div key={transfer.id} className="p-6 hover:bg-gray-700 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <h4 className="font-semibold text-white mr-3">
                        {getItemName(transfer.itemId)}
                      </h4>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-600 text-white">
                        {transfer.quantity} units
                      </span>
                      <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(transfer.status)}`}>
                        {transfer.status}
                      </span>
                    </div>
                    
                    <div className="flex items-center mb-3">
                      <span className="px-3 py-1 bg-gray-700 rounded-lg text-sm font-medium text-white">
                        {transfer.from}
                      </span>
                      <ArrowRight className="h-4 w-4 mx-3 text-gray-400" />
                      <span className="px-3 py-1 bg-purple-600 rounded-lg text-sm font-medium text-white">
                        {transfer.to}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-400">
                      {transfer.technician && (
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-2" />
                          {transfer.technician}
                        </div>
                      )}
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        {format(new Date(transfer.date), 'MMM d, yyyy')}
                      </div>
                      <div className="flex items-center">
                        {getStatusIcon(transfer.status)}
                        <span className="ml-2 capitalize">{transfer.status}</span>
                      </div>
                    </div>
                    
                    {transfer.reason && (
                      <p className="mt-2 text-sm text-gray-300 bg-gray-700 p-2 rounded">
                        {transfer.reason}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Transfer Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-xl shadow-xl max-w-md w-full border border-gray-700">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Create Transfer Request</h3>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                handleSubmit(new FormData(e.currentTarget));
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Item
                    <Tooltip text="Select the material to transfer. Shows current quantity and location for each item." variant="info" />
                  </label>
                  <select
                    name="itemId"
                    required
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  >
                    <option value="">Select Item</option>
                    {items.filter(item => item.quantity > 0).map(item => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.quantity} {item.unit} at {item.location})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                      From
                      <Tooltip text="Source location where the material is currently stored." />
                    </label>
                    <select
                      name="from"
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                    >
                      <option value="">Select Source</option>
                      {vans.map(van => (
                        <option key={van.id} value={van.name}>{van.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                      To
                      <Tooltip text="Destination location where the material will be moved. Must be different from source." />
                    </label>
                    <select
                      name="to"
                      required
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                    >
                      <option value="">Select Destination</option>
                      {vans.map(van => (
                        <option key={van.id} value={van.name}>{van.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Quantity
                    <Tooltip text="How many units to transfer. Cannot exceed available quantity at source location." variant="warning" />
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
                    <Tooltip text="Optional: The technician responsible for this transfer. Helps track who moved materials." />
                  </label>
                  <input
                    name="technician"
                    type="text"
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                    Reason
                    <Tooltip text="Optional: Why the material is being transferred. Useful for tracking and audit purposes." />
                  </label>
                  <textarea
                    name="reason"
                    rows={3}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Create Transfer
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