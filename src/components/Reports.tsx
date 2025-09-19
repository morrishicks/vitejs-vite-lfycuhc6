import React from 'react';
import { BarChart3, TrendingUp, TrendingDown, Calendar, Package, Activity } from 'lucide-react';
import Tooltip from './Tooltip';
import type { InventoryItem, UsageRecord, TransferRecord } from '../types/inventory';
import { format, subDays, isAfter } from 'date-fns';

interface ReportsProps {
  items: InventoryItem[];
  usageRecords: UsageRecord[];
  transferRecords: TransferRecord[];
}

export const Reports: React.FC<ReportsProps> = ({
  items,
  usageRecords,
  transferRecords
}) => {
  const last30Days = subDays(new Date(), 30);
  const recentUsage = usageRecords.filter(record => 
    isAfter(new Date(record.date), last30Days)
  );
  const recentTransfers = transferRecords.filter(record => 
    isAfter(new Date(record.date), last30Days)
  );

  const totalValue = items.reduce((sum, item) => sum + (item.cost || 0) * item.quantity, 0);
  const lowStockItems = items.filter(item => 
    item.minThreshold && item.quantity <= item.minThreshold
  ).length;

  const mostUsedItems = items
    .map(item => ({
      ...item,
      usageCount: recentUsage.filter(usage => usage.itemId === item.id).length
    }))
    .sort((a, b) => b.usageCount - a.usageCount)
    .slice(0, 5);

  const categoryStats = items.reduce((acc, item) => {
    const category = item.category ?? 'Uncategorized';
    acc[category] = (acc[category] || 0) + item.quantity;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center mb-6">
        <BarChart3 className="h-8 w-8 text-purple-400 mr-3" />
        <div>
          <h2 className="text-2xl font-bold text-white">Reports & Analytics</h2>
          <p className="text-gray-400">Insights into your inventory performance</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 flex items-center">
                Total Inventory Value
                <Tooltip text="Combined value of all inventory items based on their unit cost and current quantity." variant="info" />
              </p>
              <p className="text-3xl font-bold text-green-400">${totalValue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-green-600 rounded-lg">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 flex items-center">
                Items Used (30d)
                <Tooltip text="Number of usage records created in the last 30 days. Shows material consumption activity." variant="info" />
              </p>
              <p className="text-3xl font-bold text-blue-400">{recentUsage.length}</p>
            </div>
            <div className="p-3 bg-blue-600 rounded-lg">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 flex items-center">
                Transfers (30d)
                <Tooltip text="Number of material transfers between locations in the last 30 days." variant="info" />
              </p>
              <p className="text-3xl font-bold text-purple-400">{recentTransfers.length}</p>
            </div>
            <div className="p-3 bg-purple-600 rounded-lg">
              <Package className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 flex items-center">
                Low Stock Items
                <Tooltip text="Number of items currently below their minimum threshold. These need attention for reordering." variant="warning" />
              </p>
              <p className="text-3xl font-bold text-red-400">{lowStockItems}</p>
            </div>
            <div className="p-3 bg-red-600 rounded-lg">
              <TrendingDown className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Most Used Items */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Activity className="h-5 w-5 text-purple-400 mr-2" />
          Most Used Items (Last 30 Days)
        </h3>
        <div className="space-y-3">
          {mostUsedItems.map((item, index) => (
            <div key={item.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
              <div className="flex items-center">
                <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
                  {index + 1}
                </span>
                <div>
                  <p className="font-medium text-white">{item.name}</p>
                  <p className="text-sm text-gray-400">{item.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-purple-400">{item.usageCount} uses</p>
                <p className="text-sm text-gray-400">{item.quantity} in stock</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Package className="h-5 w-5 text-purple-400 mr-2" />
          Inventory by Category
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(categoryStats).map(([category, count]) => (
            <div key={category} className="flex items-center p-4 bg-gray-700 rounded-lg">
              <div className="p-2 bg-purple-600 rounded-lg mr-3">
                <Package className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-white">{category}</p>
                <p className="text-sm text-gray-400">{count} items</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Calendar className="h-5 w-5 text-purple-400 mr-2" />
          Recent Activity
        </h3>
        <div className="space-y-3">
          {[...recentUsage, ...recentTransfers]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 10)
            .map((record, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <div className="flex items-center">
                  <div className={`p-2 rounded-lg mr-3 ${
                    'technician' in record && 'location' in record ? 'bg-blue-600' : 'bg-green-600'
                  }`}>
                    {'technician' in record && 'location' in record ? 
                      <Activity className="h-4 w-4 text-white" /> : 
                      <Package className="h-4 w-4 text-white" />
                    }
                  </div>
                  <div>
                    <p className="font-medium text-white">
                      {'technician' in record && 'location' in record ? 'Usage' : 'Transfer'} - {record.quantity} items
                    </p>
                    <p className="text-sm text-gray-400">
                      {'technician' in record && 'location' in record ? record.technician : (record as TransferRecord).technician || 'System'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-400">
                    {format(new Date(record.date), 'MMM d, yyyy')}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};