import React, { useState } from 'react';
import SmartMaterialForm from './SmartMaterialForm';
import BatchEntryForm from './BatchEntryForm';
import RecentlyUsedSelect from './RecentlyUsedSelect';
import type { InventoryItem, Van } from '../types/inventory';
import { useLocalStorage } from '../hooks/useLocalStorage';
import ScanModeView from './ScanModeView';
import { useRecentItems } from '../hooks/useRecentItems';

const InventoryView: React.FC = () => {
  const [items, setItems] = useLocalStorage<InventoryItem[]>('alokin-inventory-items', []);
  const [vans] = useLocalStorage<Van[]>('alokin-inventory-vans', [
    { id: 'warehouse', name: 'Warehouse' },
    { id: 'truck1', name: 'Truck 1', driver: 'John Smith' },
    { id: 'truck2', name: 'Truck 2', driver: 'Mike Johnson' }
  ]);
  const [filter, setFilter] = useState('');
  const [showScanMode, setShowScanMode] = useState(false);
  const [showBatchEntry, setShowBatchEntry] = useState(false);
  
  // Use shared recent items hook
  const { recentItems, addRecentItem, clearRecentItems } = useRecentItems('alokin-recent-items', 5);

  const handleAdd = (entry: { name: string; quantity: number; unit: string; location: string }) => {
    const { name, quantity, unit, location } = entry;
    const existing = items.find(item => 
      item.name.toLowerCase() === name.toLowerCase() && item.location === location
    );
    
    if (existing) {
      const updated = items.map(i => 
        i.id === existing.id 
          ? { ...i, quantity: i.quantity + quantity, lastUpdated: new Date().toISOString() }
          : i
      );
      setItems(updated);
    } else {
      const newItem: InventoryItem = {
        id: crypto.randomUUID(),
        name,
        quantity,
        unit,
        location,
        minThreshold: 5,
        maxLimit: 100,
        category: 'General',
        lastUpdated: new Date().toISOString()
      };
      setItems([...items, newItem]);
    }
    
    // Add to recent items
    addRecentItem(entry.name);
  };

  const handleScanAdd = (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    const existing = items.find(existingItem => 
      existingItem.name.toLowerCase() === item.name.toLowerCase() && 
      existingItem.location === item.location
    );
    
    if (existing) {
      const updated = items.map(i => 
        i.id === existing.id 
          ? { ...i, quantity: i.quantity + item.quantity, lastUpdated: new Date().toISOString() }
          : i
      );
      setItems(updated);
    } else {
      const newItem: InventoryItem = {
        ...item,
        id: crypto.randomUUID(),
        lastUpdated: new Date().toISOString()
      };
      setItems([...items, newItem]);
    }
  };

  const handleBatchAdd = (entries: Omit<InventoryItem, 'id' | 'lastUpdated'>[]) => {
    const newItems = entries.map(entry => ({
      ...entry,
      id: crypto.randomUUID(),
      lastUpdated: new Date().toISOString()
    }));
    setItems((prev: InventoryItem[]) => [...prev, ...newItems]);
    setShowBatchEntry(false);
  };

  const handleRecentSelect = (name: string) => {
    // For inventory view, we could scroll to the item or highlight it
    // For now, we'll just filter to show that item
    setFilter(name);
  };

  if (showScanMode) {
    return (
      <ScanModeView 
        items={items} 
        vans={vans} 
        onAdd={handleScanAdd}
      />
    );
  }

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(filter.toLowerCase()) ||
    item.location.toLowerCase().includes(filter.toLowerCase())
  );

  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity === 0) return { color: 'text-red-400', bg: 'bg-red-900/20' };
    if (item.minThreshold && item.quantity <= item.minThreshold) {
      return { color: 'text-yellow-400', bg: 'bg-yellow-900/20' };
    }
    return { color: 'text-green-400', bg: 'bg-green-900/20' };
  };

  return (
    <div className="space-section fade-in">
      <div className="text-center mb-12">
        <h1 className="heading-1 mb-4">📦 Inventory Management</h1>
        <p className="text-caption">Add and manage your electrical materials inventory</p>
      </div>

      <div className="card">
        {/* Recent Items */}
        <RecentlyUsedSelect 
          recentItems={recentItems}
          onSelect={handleRecentSelect}
          onClear={clearRecentItems}
          title="Recently Added Materials"
        />
      </div>

      <div className="card">
        {showBatchEntry ? (
          <BatchEntryForm 
            onSubmit={handleBatchAdd}
            onClose={() => setShowBatchEntry(false)}
          />
        ) : (
          <SmartMaterialForm items={items} vans={vans} onAdd={handleAdd} />
        )}
      </div>

      <div className="text-center">
        <div className="inline-flex bg-purple-800/30 backdrop-blur-sm rounded-2xl p-1 border border-purple-500/30">
          <button
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              !showBatchEntry 
                ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg' 
                : 'text-purple-200 hover:text-white'
            }`}
            onClick={() => setShowBatchEntry(false)}
          >
            Single Entry
          </button>
          <button
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              showBatchEntry 
                ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg' 
                : 'text-purple-200 hover:text-white'
            }`}
            onClick={() => setShowBatchEntry(!showBatchEntry)}
          >
            Batch Entry
          </button>
        </div>
      </div>

      <div className="card">
        <div className="mb-6">
          <label className="form-label">Search Inventory</label>
        <input
          type="text"
          placeholder="Search inventory..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="search-bar"
        />
        </div>
      </div>

      <div className="card">
        <h3 className="heading-3 mb-6">Current Inventory ({filteredItems.length} items)</h3>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map(item => {
            const status = getStockStatus(item);
            return (
              <details key={item.id} className={`inventory-card ${status.bg}`}>
                <summary className="font-semibold text-white cursor-pointer flex items-center justify-between">
                  <span className="text-title">{item.name}</span>
                  <span className={`pill ${status.color === 'text-red-400' ? 'pill-error' : status.color === 'text-yellow-400' ? 'pill-warning' : 'pill-success'}`}>
                    {item.quantity} {item.unit}
                  </span>
                </summary>
                <div className="mt-6 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-caption">Location</span>
                    <span className="font-medium text-white">{item.location}</span>
                  </div>
                  {item.category && (
                    <div className="flex justify-between items-center">
                      <span className="text-caption">Category</span>
                      <span className="font-medium text-white">{item.category}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-caption">Thresholds</span>
                    <span className="font-medium text-white">
                      Min: {item.minThreshold ?? 'N/A'} | Max: {item.maxLimit ?? 'N/A'}
                    </span>
                  </div>
                  {item.cost && (
                    <div className="flex justify-between items-center">
                      <span className="text-caption">Unit Cost</span>
                      <span className="font-medium text-green-300">${item.cost}</span>
                    </div>
                  )}
                  {item.supplier && (
                    <div className="flex justify-between items-center">
                      <span className="text-caption">Supplier</span>
                      <span className="font-medium text-white">{item.supplier}</span>
                    </div>
                  )}
                </div>
              </details>
            );
          })}
          {filteredItems.length === 0 && (
            <div className="col-span-full text-center py-12">
              <div className="p-6 bg-purple-800/30 backdrop-blur-sm rounded-2xl border border-purple-500/30 inline-block">
                <span className="text-6xl mb-4 block">📦</span>
                <p className="text-title text-white mb-2">No items found</p>
                <p className="text-caption">Try adjusting your search terms</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="fixed bottom-0 left-0 right-0 z-50 footer-modern flex justify-around py-4">
        <button className="text-white font-medium bg-purple-600/20 px-4 py-2 rounded-xl">📦 Inventory</button>
        <button 
          className="text-purple-200 hover:text-white transition-colors px-4 py-2 rounded-xl hover:bg-purple-600/20"
          onClick={() => window.location.href = '#transfers'}
        >
          🔄 Transfer
        </button>
        <button
          className="text-purple-200 hover:text-white transition-colors px-4 py-2 rounded-xl hover:bg-purple-600/20 relative"
          onClick={() => setShowScanMode(true)}
        >
          <span className="relative">
            📷 Scan
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
          </span>
        </button>
        <button 
          className="text-purple-200 hover:text-white transition-colors px-4 py-2 rounded-xl hover:bg-purple-600/20"
          onClick={() => window.location.href = '#reports'}
        >
          📊 Reports
        </button>
      </footer>
    </div>
  );
};

export default InventoryView;