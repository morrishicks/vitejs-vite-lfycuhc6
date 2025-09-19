import React, { useState } from 'react';
import { Search, Filter, SlidersHorizontal, Package } from 'lucide-react';
import type { InventoryItem } from '../types/inventory';
import SwipeableCard from './SwipeableCard';
import QuickMaterialEntry from './QuickMaterialEntry';
import PullToRefresh from './PullToRefresh';
import QuickActionFAB from './QuickActionFAB';

interface MobileInventoryViewProps {
  items: InventoryItem[];
  onUpdateItem: (id: string, updates: Partial<InventoryItem>) => void;
  onAddItem: (item: Omit<InventoryItem, 'id'>) => void;
  onDeleteItem: (id: string) => void;
}

const MobileInventoryView: React.FC<MobileInventoryViewProps> = ({
  items,
  onUpdateItem,
  onAddItem,
  onDeleteItem
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showQuickEntry, setShowQuickEntry] = useState(false);

  const locations = [...new Set(items.map(item => item.location))];

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.category || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = !filterLocation || item.location === filterLocation;
    return matchesSearch && matchesLocation;
  });

  const handleQuickEntry = (data: { itemId?: string; name: string; quantity: number; action: 'use' | 'add' }) => {
    if (data.itemId) {
      const item = items.find(i => i.id === data.itemId);
      if (item) {
        if (data.action === 'use') {
          onUpdateItem(data.itemId, { quantity: Math.max(0, item.quantity - data.quantity) });
        } else {
          onUpdateItem(data.itemId, { quantity: item.quantity + data.quantity });
        }
      }
    } else {
      // Create new item
      onAddItem({
        name: data.name,
        quantity: data.quantity,
        unit: 'pcs',
        location: 'Warehouse',
        category: 'General',
        lastUpdated: new Date().toISOString()
      });
    }
  };

  const handleRefresh = async () => {
    // Simulate refresh delay
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Search Bar */}
      <div className="p-4 border-b border-gray-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search inventory..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-800 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="px-4 py-2 border-b border-gray-800">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center text-gray-400 text-sm"
          >
            <Filter className="h-4 w-4 mr-1" />
            Filters
          </button>
          <button className="text-gray-400">
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>

        {showFilters && (
          <div className="mt-3 space-y-2">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Location</label>
              <select
                value={filterLocation}
                onChange={(e) => setFilterLocation(e.target.value)}
                className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Locations</option>
                {locations.map(location => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Items List */}
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="px-4 pb-20">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <Package size={48} className="mb-4" />
              <p className="text-lg font-medium">No items found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="space-y-1 pt-4">
              {filteredItems.map((item) => (
                <SwipeableCard
                  key={item.id}
                  item={item}
                  onEdit={(item) => console.log('Edit:', item)}
                  onDelete={onDeleteItem}
                />
              ))}
            </div>
          )}
        </div>
      </PullToRefresh>

      {/* Quick Action FAB */}
      <QuickActionFAB
        onQuickUse={() => {
          setShowQuickEntry(true);
        }}
        onQuickAdd={() => {
          setShowQuickEntry(true);
        }}
        onQuickTransfer={() => console.log('Quick transfer')}
        onScan={() => console.log('Scan')}
      />

      {/* Quick Entry Modal */}
      {showQuickEntry && (
        <QuickMaterialEntry
          items={items}
          onSubmit={handleQuickEntry}
          onClose={() => setShowQuickEntry(false)}
        />
      )}
    </div>
  );
};

export default MobileInventoryView;