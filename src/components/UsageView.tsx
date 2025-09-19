import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useStickyField } from '../hooks/useStickyField';
import type { InventoryItem, UsageRecord } from '../types/inventory';
import { useUndo } from '../context/UndoContext';
import { useHaptics } from '../hooks/useHaptics';
import { Mic, Activity, Plus, User, Calendar, MapPin, FileText, Search } from 'lucide-react';
import useVoiceInput from '../hooks/useVoiceInput';
import AddFromPresetModal from './AddFromPresetModal';
import RecentlyUsedSelect from './RecentlyUsedSelect';
import Tooltip from './Tooltip';
import Fuse from 'fuse.js';
import { useRecentItems } from '../hooks/useRecentItems';

const UsageView: React.FC = () => {
  const [items, setItems] = useLocalStorage<InventoryItem[]>('alokin-inventory-items', []);
  const [usageRecords, setUsageRecords] = useLocalStorage<UsageRecord[]>('alokin-usage-records', []);

  // Use shared recent items hook
  const { recentItems, addRecentItem, clearRecentItems } = useRecentItems('alokin-recent-items', 5);

  const [selectedItemId, setSelectedItemId] = useState('');
  const [qty, setQty] = useState(1);
  const [technician, setTechnician] = useStickyField('last-usage-technician');
  const [jobName, setJobName] = useStickyField('last-job-name');
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState('');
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

  // Fuse.js search for usage records
  const recordsFuse = useMemo(() => new Fuse(usageRecords, {
    keys: ['technician', 'jobName', 'notes'],
    threshold: 0.4,
    includeScore: true
  }), [usageRecords]);

  const filteredItems = query.trim() ? itemsFuse.search(query).map(r => r.item) : items;
  const filteredRecords = query.trim() ? recordsFuse.search(query).map(r => r.item) : usageRecords;

  // Update notes when voice input is received
  useEffect(() => {
    if (transcript) {
      setNotes(transcript);
    }
  }, [transcript]);

  // Get unique locations from items
  const locations = [...new Set(items.map(item => item.location))];

  const generateId = () => {
    return crypto.randomUUID ? crypto.randomUUID() : 
           'usage-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  };

  const handleUsage = useCallback(() => {
    const item = items.find(i => i.id === selectedItemId);
    
    if (!item) {
      triggerError();
      alert('Please select an item');
      return;
    }

    if (item.quantity < qty) {
      triggerError();
      alert(`Insufficient quantity. Only ${item.quantity} available.`);
      return;
    }

    if (qty <= 0 || !technician.trim()) {
      triggerError();
      alert('Please fill in quantity and technician');
      return;
    }

    // Store original quantity for undo
    const originalQuantity = item.quantity;

    // Update item quantity
    const updatedItems = items.map(i => 
      i.id === selectedItemId 
        ? { ...i, quantity: i.quantity - qty, lastUpdated: new Date().toISOString() }
        : i
    );
    setItems(updatedItems);

    const newUsage: UsageRecord = {
      id: generateId(),
      itemId: selectedItemId,
      quantity: qty,
      technician: technician.trim(),
      date: new Date().toISOString(),
      jobName: jobName.trim() || undefined,
      notes: notes.trim() || undefined,
      location: location || item.location
    };

    const updatedUsage = [newUsage, ...usageRecords];
    setUsageRecords(updatedUsage);
    triggerSuccess();

    // Show undo option
    showUndo({
      action: `Used ${qty} ${item.unit} of "${item.name}"`,
      data: { usage: newUsage, originalQuantity },
      undoCallback: () => {
        setItems(prev => prev.map(i => 
          i.id === selectedItemId 
            ? { ...i, quantity: originalQuantity, lastUpdated: new Date().toISOString() }
            : i
        ));
        setUsageRecords(prev => prev.filter(u => u.id !== newUsage.id));
      }
    });

    // Update recent names
    const itemName = item.name;
    if (itemName) {
      addRecentItem(itemName);
    }

    // Reset form
    setSelectedItemId('');
    setQty(1);
    setNotes('');
    setLocation('');
  }, [items, selectedItemId, qty, technician, jobName, notes, location, triggerError, triggerSuccess, showUndo, addRecentItem, setItems, setUsageRecords]);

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
      // Also set the location if it's unique
      const itemsWithName = items.filter(i => i.name === name);
      if (itemsWithName.length === 1) {
        setLocation(itemsWithName[0].location);
      }
    }
  }, [items]);

  const getItemName = useCallback((itemId: string) => {
    const item = items.find(i => i.id === itemId);
    return item?.name || 'Unknown Item';
  }, [items]);

  return (
    <div className="p-4 fade-in">
      <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-600 rounded-lg">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Usage Tracking</h2>
            <p className="text-sm text-gray-400">Record material usage on jobs</p>
          </div>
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

      {/* Search Bar */}
      <div className="card">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          placeholder="Search materials, jobs, or technicians..."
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
        title="Recently Used Materials"
      />
      </div>

      {/* Usage Form */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Plus className="h-5 w-5 text-purple-400" />
          Record Usage
        </h3>

        <div className="space-y-4">
          {/* Material Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
              Material
              <Tooltip 
                text="Select the material you want to record usage for. Only items with available quantity are shown." 
                variant="info"
              />
            </label>
            <select
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={selectedItemId}
              onChange={e => setSelectedItemId(e.target.value)}
            >
              <option value="">Select material</option>
              {filteredItems.filter(item => item.quantity > 0).map(item => (
                <option key={`${item.id}-${item.location}`} value={item.id}>
                  {item.name} ({item.quantity} {item.unit} @ {item.location})
                </option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
              Quantity Used
              <Tooltip 
                text="How many units of this material were used. Cannot exceed available quantity." 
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
              max={items.find(item => item.id === selectedItemId)?.quantity || 1}
            />
          </div>

          {/* Technician */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
              Technician
              <Tooltip text="The technician responsible for this material usage. This field is required." />
            </label>
            <input
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Technician name"
              value={technician}
              onChange={e => setTechnician(e.target.value)}
            />
          </div>

          {/* Job Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
              Job Name (optional)
              <Tooltip text="Optional: Helps track where the material was used. Useful for job costing and project tracking." />
            </label>
            <input
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Job or project name"
              value={jobName}
              onChange={e => setJobName(e.target.value)}
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
              Location (optional)
              <Tooltip text="Where the material was used. If not specified, the item's current location will be used." />
            </label>
            <select
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={location}
              onChange={e => setLocation(e.target.value)}
            >
              <option value="">Use item's current location</option>
              {locations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* Notes with Voice Input */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
              Notes (optional)
              <Tooltip text="Additional details about the usage. You can use voice input by clicking the microphone icon." />
            </label>
            <div className="relative">
              <textarea
                className="w-full p-3 pr-12 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                placeholder="Additional notes about usage"
                value={notes}
                onChange={e => setNotes(e.target.value)}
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

          <button
            className="w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-lg text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            onClick={handleUsage}
            disabled={!selectedItemId || !technician.trim() || qty <= 0}
          >
            <div className="flex items-center justify-center gap-2">
              <Activity className="h-5 w-5" />
              Record Usage
            </div>
          </button>
        </div>
      </div>

      {/* Usage History */}
      <div className="card">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-purple-400" />
            Usage History ({filteredRecords.length})
          </h3>
        </div>

        <div className="divide-y divide-gray-700">
          {filteredRecords.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <Activity className="h-12 w-12 mx-auto mb-4 text-gray-600" />
              <p className="text-lg font-medium">No usage records found</p>
              <p className="text-sm">
                {query ? 'Try adjusting your search terms' : 'Start tracking material usage!'}
              </p>
            </div>
          ) : (
            filteredRecords.slice(0, 20).map((record) => (
              <div key={record.id} className="p-6 hover:bg-gray-700 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-white">
                        {getItemName(record.itemId)}
                      </h4>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-600 text-white">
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
                        {new Date(record.date).toLocaleDateString()}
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
                      <div className="mt-3 p-3 bg-gray-700 rounded-lg">
                        <p className="text-sm text-gray-300">
                          <span className="text-gray-400">📝 Notes:</span> {record.notes}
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

export default UsageView;