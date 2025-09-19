import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useStickyField } from '../hooks/useStickyField';
import type { InventoryItem, TransferRecord } from '../types/inventory';
import { useUndo } from '../context/UndoContext';
import { useHaptics } from '../hooks/useHaptics';
import { Mic, ArrowRight, Plus, Clock, CheckCircle, XCircle, User, Calendar, Search, Zap } from 'lucide-react';
import useVoiceInput from '../hooks/useVoiceInput';
import AddFromPresetModal from './AddFromPresetModal';
import RecentlyUsedSelect from './RecentlyUsedSelect';
import Fuse from 'fuse.js';
import Tooltip from './Tooltip';
import { useRecentItems } from '../hooks/useRecentItems';

const TransfersView: React.FC = () => {
  const [items, setItems] = useLocalStorage<InventoryItem[]>('alokin-inventory-items', []);
  const [transferRecords, setTransferRecords] = useLocalStorage<TransferRecord[]>('alokin-transfer-records', []);

  // Use shared recent items hook
  const { recentItems, addRecentItem, clearRecentItems } = useRecentItems('alokin-recent-items', 5);

  const [selectedItemId, setSelectedItemId] = useState('');
  const [qty, setQty] = useState(1);
  const [from, setFrom] = useStickyField('last-transfer-from');
  const [to, setTo] = useStickyField('last-transfer-to');
  const [technician, setTechnician] = useStickyField('last-technician');
  const [reason, setReason] = useState('');
  const [quickMode, setQuickMode] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [query, setQuery] = useState('');

  const { isSupported, transcript, isListening, startListening } = useVoiceInput();
  const { showUndo } = useUndo();
  const { triggerSuccess, triggerError } = useHaptics();

  // Fuse.js search for items
  const itemsFuse = useMemo(() => new Fuse(items, {
    keys: ['name', 'location', 'category'],
    threshold: 0.4,
    includeScore: true
  }), [items]);

  // Fuse.js search for transfer records
  const recordsFuse = useMemo(() => new Fuse(transferRecords, {
    keys: ['technician', 'reason'],
    threshold: 0.4,
    includeScore: true
  }), [transferRecords]);

  const filteredItems = query.trim() ? itemsFuse.search(query).map(r => r.item) : items;
  const filteredRecords = query.trim() ? recordsFuse.search(query).map(r => r.item) : transferRecords;

  // Update reason when voice input is received
  useEffect(() => {
    if (transcript) {
      setReason(transcript);
    }
  }, [transcript]);

  // Get unique locations from items
  const locations = [...new Set(items.map(item => item.location))];

  const generateId = () => {
    return crypto.randomUUID ? crypto.randomUUID() : 
           'transfer-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  };

  const handleTransfer = useCallback(() => {
    const sourceItem = items.find(i => i.id === selectedItemId && i.location === from);
    
    if (!sourceItem) {
      triggerError();
      alert('Item not found at source location');
      return;
    }

    if (sourceItem.quantity < qty) {
      triggerError();
      alert(`Insufficient quantity. Only ${sourceItem.quantity} available.`);
      return;
    }

    if (qty <= 0 || !from || !to || from === to) {
      triggerError();
      alert('Please fill in all required fields and ensure from/to locations are different');
      return;
    }

    const updatedItems = [...items];
    const sourceIndex = updatedItems.findIndex(i => i.id === selectedItemId && i.location === from);
    const destIndex = updatedItems.findIndex(i => i.id === selectedItemId && i.location === to);

    // Store original state for undo
    const originalItems = [...items];

    // Update source item
    updatedItems[sourceIndex] = {
      ...updatedItems[sourceIndex],
      quantity: updatedItems[sourceIndex].quantity - qty,
      lastUpdated: new Date().toISOString()
    };

    // Update or create destination item
    if (destIndex === -1) {
      // Create new item at destination
      updatedItems.push({
        ...updatedItems[sourceIndex],
        id: generateId(),
        location: to,
        quantity: qty,
        lastUpdated: new Date().toISOString()
      });
    } else {
      // Update existing item at destination
      updatedItems[destIndex] = {
        ...updatedItems[destIndex],
        quantity: updatedItems[destIndex].quantity + qty,
        lastUpdated: new Date().toISOString()
      };
    }

    setItems(updatedItems);

    const newTransfer: TransferRecord = {
      id: generateId(),
      itemId: selectedItemId,
      from,
      to,
      quantity: qty,
      date: new Date().toISOString(),
      technician: technician || undefined,
      reason: reason || undefined,
      status: 'completed'
    };

    const updatedTransfers = [newTransfer, ...transferRecords];
    setTransferRecords(updatedTransfers);
    triggerSuccess();

    // Show undo option
    showUndo({
      action: `Transferred ${qty} ${sourceItem.unit} from ${from} to ${to}`,
      data: { transfer: newTransfer, originalItems },
      undoCallback: () => {
        setItems(originalItems);
        setTransferRecords(prev => prev.filter(t => t.id !== newTransfer.id));
      }
    });

    // Update recent names
    const itemName = sourceItem.name;
    if (itemName) {
      addRecentItem(itemName);
    }

    // Reset form
    setSelectedItemId('');
    setQty(1);
    setReason('');
  }, [items, selectedItemId, from, to, qty, triggerError, triggerSuccess, technician, reason, transferRecords, showUndo, addRecentItem, setItems, setTransferRecords]);

  const addFromPreset = useCallback((name: string, unit: string) => {
    const newItem: InventoryItem = {
      id: generateId(),
      name,
      unit,
      quantity: 0,
      location: 'Warehouse',
      category: 'General',
      lastUpdated: new Date().toISOString()
    };
    setItems(prev => [...prev, newItem]);
    setSelectedItemId(newItem.id);
  }, [setItems]);

  const handleRecentSelect = useCallback((name: string) => {
    const match = items.find(i => i.name === name);
    if (match) {
      setSelectedItemId(match.id);
      // Auto-set the from location if there's only one location for this item
      const itemsWithName = items.filter(i => i.name === name && i.quantity > 0);
      if (itemsWithName.length === 1) {
        setFrom(itemsWithName[0].location);
      }
    }
  }, [items, setFrom]);

  const getItemName = useCallback((itemId: string) => {
    const item = items.find(i => i.id === itemId);
    return item?.name || 'Unknown Item';
  }, [items]);

  const getStatusIcon = useCallback((status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-400" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-400" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-400" />;
    }
  }, []);

  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-900/20 text-green-400 border-green-500/30';
      case 'cancelled':
        return 'bg-red-900/20 text-red-400 border-red-500/30';
      default:
        return 'bg-yellow-900/20 text-yellow-400 border-yellow-500/30';
    }
  }, []);

  return (
    <div className="p-4 fade-in">
      <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-600 rounded-lg">
            <ArrowRight className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Transfer Material</h2>
            <p className="text-sm text-gray-400">Move inventory between locations</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="quickMode"
              checked={quickMode}
              onChange={() => setQuickMode(!quickMode)}
              className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"
            />
            <label htmlFor="quickMode" className="text-sm text-gray-300 flex items-center gap-1">
              <Zap className="h-4 w-4" />
              Quick Mode
            </label>
          </div>
          <button
            className="text-sm bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2"
            onClick={() => setShowModal(true)}
          >
            <Plus className="h-4 w-4" />
            From Preset
          </button>
        </div>
      </div>
      </div>

      {/* Search Bar */}
      <div className="card">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="Search transferred items, technicians, or reasons..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      {/* Recent Items Bar */}
      <div className="card">
        <RecentlyUsedSelect 
        recentItems={recentItems}
        onSelect={handleRecentSelect}
        onClear={clearRecentItems}
        title="Recently Transferred Materials"
      />
      </div>

      {/* Transfer Form */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Plus className="h-5 w-5 text-purple-400" />
          Create Transfer
        </h3>

        <div className="space-y-4">
          {/* Material Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
              Material
              <Tooltip 
                text="Select the material to transfer. Shows current quantity and location for each item." 
                variant="info"
              />
            </label>
            <select
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={selectedItemId}
              onChange={e => setSelectedItemId(e.target.value)}
            >
              <option value="">Select material</option>
              {filteredItems.map(item => (
                <option key={`${item.id}-${item.location}`} value={item.id}>
                  {item.name} ({item.quantity} {item.unit} @ {item.location})
                </option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
              Quantity
              <Tooltip 
                text="How many units are being transferred. Cannot exceed available quantity at source location." 
                variant="warning"
              />
            </label>
            <input
              type="number"
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter quantity"
              value={qty}
              onChange={e => setQty(Math.max(1, Number(e.target.value)))}
              min="1"
            />
          </div>

          {!quickMode && (
            <>
              {/* From Location */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  From Location
                  <Tooltip text="Where the material is coming from. Only locations with available inventory are shown." />
                </label>
                <select
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={from}
                  onChange={e => setFrom(e.target.value)}
                >
                  <option value="">Select source location</option>
                  {locations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>

              {/* To Location */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  To Location
                  <Tooltip text="Where the material is being transferred to. Must be different from source location." />
                </label>
                <select
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={to}
                  onChange={e => setTo(e.target.value)}
                >
                  <option value="">Select destination location</option>
                  {locations.filter(loc => loc !== from).map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>

              {/* Technician */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  Technician (optional)
                  <Tooltip text="The technician responsible for this transfer. Helps track who moved materials." />
                </label>
                <input
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Technician name"
                  value={technician}
                  onChange={e => setTechnician(e.target.value)}
                />
              </div>

              {/* Reason with Voice Input */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  Reason (optional)
                  <Tooltip text="Why the material is being transferred. Use voice input by clicking the microphone icon." />
                </label>
                <div className="relative">
                  <textarea
                    className="w-full p-3 pr-12 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                    placeholder="Transfer reason"
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    rows={3}
                  />
                  {isSupported && (
                    <button
                      onClick={startListening}
                      className={`absolute right-3 top-3 p-2 rounded-lg transition-colors ${
                        isListening ? 'text-red-400 bg-red-900/20' : 'text-gray-400 hover:text-white hover:bg-gray-600'
                      }`}
                      title="Voice Input"
                    >
                      <Mic size={18} />
                    </button>
                  )}
                </div>
                {isListening && (
                  <p className="text-sm text-red-400 mt-1">🎤 Listening...</p>
                )}
              </div>
            </>
          )}

          <button
            className="w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-lg text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            onClick={handleTransfer}
            disabled={!selectedItemId || !from || !to || qty <= 0}
          >
            <div className="flex items-center justify-center gap-2">
              <ArrowRight className="h-5 w-5" />
              {quickMode ? 'Quick Transfer' : 'Confirm Transfer'}
            </div>
          </button>
        </div>
      </div>

      {/* Transfer History */}
      <div className="card">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Clock className="h-5 w-5 text-purple-400" />
            Transfer History ({filteredRecords.length})
          </h3>
        </div>

        <div className="divide-y divide-gray-700">
          {filteredRecords.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <ArrowRight className="h-12 w-12 mx-auto mb-4 text-gray-600" />
              <p className="text-lg font-medium">No transfers found</p>
              <p className="text-sm">
                {query ? 'Try adjusting your search terms' : 'Start moving inventory between locations!'}
              </p>
            </div>
          ) : (
            filteredRecords.slice(0, 20).map((transfer) => (
              <div key={transfer.id} className="p-6 hover:bg-gray-700 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-white">
                        {getItemName(transfer.itemId)}
                      </h4>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-600 text-white">
                        {transfer.quantity} units
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(transfer.status)}`}>
                        {getStatusIcon(transfer.status)}
                        <span className="ml-1">{transfer.status}</span>
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-3 py-1 bg-gray-700 rounded-lg text-sm font-medium text-white">
                        {transfer.from}
                      </span>
                      <ArrowRight className="h-4 w-4 text-gray-400" />
                      <span className="px-3 py-1 bg-purple-600 rounded-lg text-sm font-medium text-white">
                        {transfer.to}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-400">
                      {transfer.technician && (
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-2" />
                          {transfer.technician}
                        </div>
                      )}
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        {new Date(transfer.date).toLocaleDateString()} at {new Date(transfer.date).toLocaleTimeString()}
                      </div>
                    </div>
                    
                    {transfer.reason && (
                      <div className="mt-3 p-3 bg-gray-700 rounded-lg">
                        <p className="text-sm text-gray-300">
                          <span className="text-gray-400">📌 Reason:</span> {transfer.reason}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add From Preset Modal */}
      {showModal && (
        <AddFromPresetModal
          onSelect={addFromPreset}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default TransfersView;