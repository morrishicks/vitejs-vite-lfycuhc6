import React from 'react';
import { AlertTriangle, XCircle, CheckCircle, Package, TrendingDown } from 'lucide-react';
import type { InventoryItem } from '../types/inventory';
import { useLocalStorage } from '../hooks/useLocalStorage';

const LowStockInventoryView: React.FC = () => {
  const [items] = useLocalStorage<InventoryItem[]>('alokin-inventory-items', []);

  const lowStockItems = items.filter(item => 
    item.minThreshold && item.quantity > 0 && item.quantity <= item.minThreshold
  );

  const outOfStockItems = items.filter(item => item.quantity === 0);

  const totalLowStock = lowStockItems.length;
  const totalOutOfStock = outOfStockItems.length;
  const totalItems = items.length;

  return (
    <div className="p-4 fade-in">
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-red-600 rounded-lg">
            <AlertTriangle className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Low Stock Alert</h2>
            <p className="text-sm text-gray-400">Items that need attention</p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-red-900/20 rounded-xl border border-red-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-400">Out of Stock</p>
                <p className="text-3xl font-bold text-red-400">{totalOutOfStock}</p>
              </div>
              <div className="p-3 bg-red-600 rounded-lg">
                <XCircle className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-yellow-900/20 rounded-xl border border-yellow-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-400">Low Stock</p>
                <p className="text-3xl font-bold text-yellow-400">{totalLowStock}</p>
              </div>
              <div className="p-3 bg-yellow-600 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-blue-900/20 rounded-xl border border-blue-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-400">Total Items</p>
                <p className="text-3xl font-bold text-blue-400">{totalItems}</p>
              </div>
              <div className="p-3 bg-blue-600 rounded-lg">
                <Package className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Low Stock Items */}
      <div className="card">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-400" />
            Low Stock Items ({totalLowStock})
          </h3>
        </div>
        
        <div className="divide-y divide-gray-700">
          {lowStockItems.length === 0 ? (
            <div className="p-8 text-center text-gray-400 bg-gray-700 rounded-lg">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-400" />
              <p className="text-lg font-medium text-green-400">All Good!</p>
              <p className="text-sm">No items are currently low on stock.</p>
            </div>
          ) : (
            lowStockItems.map((item) => (
              <div key={item.id} className="p-6 hover:bg-gray-600 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <h4 className="font-semibold text-white mr-3">{item.name}</h4>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-600 text-white">
                        {item.quantity} {item.unit} remaining
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-400">
                      <div>Location: {item.location}</div>
                      <div>Category: {item.category || 'N/A'}</div>
                      <div>Min Threshold: {item.minThreshold}</div>
                    </div>
                    
                    {item.cost && (
                      <p className="mt-2 text-sm text-gray-300">
                        Unit Cost: ${item.cost}
                      </p>
                    )}
                  </div>
                  
                  <div className="ml-4">
                    <div className="p-2 bg-yellow-600 rounded-lg">
                      <TrendingDown className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Out of Stock Items */}
      <div className="card">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <XCircle className="h-5 w-5 text-red-400" />
            Out of Stock Items ({totalOutOfStock})
          </h3>
        </div>
        
        <div className="divide-y divide-gray-700">
          {outOfStockItems.length === 0 ? (
            <div className="p-8 text-center text-gray-400 bg-gray-700 rounded-lg">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-400" />
              <p className="text-lg font-medium text-green-400">All Stocked!</p>
              <p className="text-sm">No items are currently out of stock.</p>
            </div>
          ) : (
            outOfStockItems.map((item) => (
              <div key={item.id} className="p-6 hover:bg-gray-600 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <h4 className="font-semibold text-white mr-3">{item.name}</h4>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-600 text-white">
                        Out of Stock
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-400">
                      <div>Location: {item.location}</div>
                      <div>Category: {item.category || 'N/A'}</div>
                      <div>Last Updated: {item.lastUpdated ? new Date(item.lastUpdated).toLocaleDateString() : 'N/A'}</div>
                    </div>
                    
                    {item.cost && (
                      <p className="mt-2 text-sm text-gray-300">
                        Unit Cost: ${item.cost}
                      </p>
                    )}
                  </div>
                  
                  <div className="ml-4">
                    <div className="p-2 bg-red-600 rounded-lg">
                      <XCircle className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LowStockInventoryView;