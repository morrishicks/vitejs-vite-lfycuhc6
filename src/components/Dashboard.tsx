import React from 'react';
import { useState } from 'react';
import { TrendingUp, AlertTriangle, Package, Activity, ArrowRight, Download, Plus } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import QuickMaterialSetup from './QuickMaterialSetup';
import type { InventoryItem, UsageRecord, TransferRecord } from '../types/inventory';

interface DashboardProps {
  onNavigate: (view: string) => void;
  onAddItem: (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, onAddItem }) => {
  const [items] = useLocalStorage<InventoryItem[]>('alokin-inventory-items', []);
  const [usageRecords] = useLocalStorage<UsageRecord[]>('alokin-usage-records', []);
  const [transferRecords] = useLocalStorage<TransferRecord[]>('alokin-transfer-records', []);
  const [showQuickSetup, setShowQuickSetup] = useState(false);

  const totalItems = items.length;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockCount = items.filter(i => i.minThreshold && i.quantity < i.minThreshold).length;
  const outOfStockCount = items.filter(i => i.quantity === 0).length;
  const vanCount = [...new Set(items.map(item => item.location))].length;
  const totalValue = items.reduce((sum, item) => sum + (item.cost || 0) * item.quantity, 0);
  
  // Recent activity (last 7 days)
  const recentUsage = usageRecords.filter(record => {
    const recordDate = new Date(record.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return recordDate >= weekAgo;
  }).length;
  
  const recentTransfers = transferRecords.filter(record => {
    const recordDate = new Date(record.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return recordDate >= weekAgo;
  }).length;

  const handleInventoryClick = () => {
    onNavigate('inventory');
  };

  const handleUsageClick = () => {
    onNavigate('usage');
  };

  const handleTransfersClick = () => {
    onNavigate('transfers');
  };

  const handleReportsClick = () => {
    onNavigate('reports');
  };

  const handleAddMaterials = (materials: Omit<InventoryItem, 'id' | 'lastUpdated'>[]) => {
    materials.forEach(material => onAddItem(material));
    setShowQuickSetup(false);
  };

  return (
    <>
      <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4" style={{ color: 'var(--text-color)' }}>
          📊 Dashboard Overview
        </h1>
        <p className="text-lg" style={{ color: 'var(--text-color)', opacity: 0.8 }}>
          Monitor your inventory performance and key metrics
        </p>
      </div>

      {/* Quick Setup Banner */}
      {totalItems === 0 && (
        <div className="card" style={{ borderColor: 'rgba(139, 92, 246, 0.5)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-600 rounded-lg">
                <Download className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Get Started Quickly</h3>
                <p className="text-sm" style={{ color: 'var(--text-color)', opacity: 0.7 }}>
                  Add all default electrical materials to your inventory with one click
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowQuickSetup(true)}
              className="btn-primary flex items-center gap-2"
              style={{ 
                backgroundColor: 'var(--primary-purple)',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '0.75rem',
                cursor: 'pointer',
                fontWeight: '600',
                transition: 'all 0.3s ease'
              }}
            >
              <Plus className="h-4 w-4" />
              Quick Setup
            </button>
          </div>
        </div>
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-color)', opacity: 0.7 }}>
                Total Items
              </p>
              <p className="text-3xl font-bold" style={{ color: 'var(--text-color)' }}>
                {totalItems}
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-color)', opacity: 0.6 }}>
                {totalQuantity} units total
              </p>
            </div>
            <div className="p-4 rounded-2xl" style={{ backgroundColor: 'var(--primary-purple)' }}>
              <Package className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>

        <div className="card hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-color)', opacity: 0.7 }}>
                Stock Alerts
              </p>
              <p className="text-3xl font-bold text-amber-400">
                {lowStockCount + outOfStockCount}
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-color)', opacity: 0.6 }}>
                {outOfStockCount} out of stock
              </p>
            </div>
            <div className="p-4 bg-amber-600 rounded-2xl">
              <AlertTriangle className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>

        <div className="card hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-color)', opacity: 0.7 }}>
                Recent Activity
              </p>
              <p className="text-3xl font-bold text-green-400">
                {recentUsage + recentTransfers}
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-color)', opacity: 0.6 }}>
                Last 7 days
              </p>
            </div>
            <div className="p-4 bg-green-600 rounded-2xl">
              <Activity className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>

        <div className="card hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-color)', opacity: 0.7 }}>
                Inventory Value
              </p>
              <p className="text-3xl font-bold" style={{ color: 'var(--primary-purple)' }}>
                ${totalValue.toLocaleString()}
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-color)', opacity: 0.6 }}>
                {vanCount} locations
              </p>
            </div>
            <div className="p-4 rounded-2xl" style={{ backgroundColor: 'var(--primary-purple)' }}>
              <TrendingUp className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div 
          className="card hover-glow cursor-pointer group"
          onClick={handleInventoryClick}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold group-hover:text-purple-300 transition-colors" style={{ color: 'var(--text-color)' }}>
              📦 Inventory Management
            </h2>
            <div className="p-3 rounded-2xl group-hover:scale-110 transition-transform" style={{ backgroundColor: 'var(--primary-purple)' }}>
              <ArrowRight className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Total Items</span>
              <span className="font-semibold" style={{ color: 'var(--text-color)' }}>{totalItems}</span>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Low Stock Alerts</span>
              <span className="pill pill-warning">{lowStockCount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Total Value</span>
              <span className="font-semibold" style={{ color: 'var(--primary-purple)' }}>
                ${totalValue.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div 
          className="card hover-glow cursor-pointer group"
          onClick={handleUsageClick}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold group-hover:text-purple-300 transition-colors" style={{ color: 'var(--text-color)' }}>
              ✅ Usage Tracking
            </h2>
            <div className="p-3 bg-green-600 rounded-2xl group-hover:scale-110 transition-transform">
              <ArrowRight className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Total Records</span>
              <span className="font-semibold" style={{ color: 'var(--text-color)' }}>{usageRecords.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Recent Usage</span>
              <span className="pill pill-success">{recentUsage}</span>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Status</span>
              <span className="pill pill-success">Active</span>
            </div>
          </div>
        </div>

        <div 
          className="card hover-glow cursor-pointer group"
          onClick={handleTransfersClick}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold group-hover:text-purple-300 transition-colors" style={{ color: 'var(--text-color)' }}>
              🔁 Material Transfers
            </h2>
            <div className="p-3 rounded-2xl group-hover:scale-110 transition-transform" style={{ backgroundColor: 'var(--primary-purple)' }}>
              <ArrowRight className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Total Transfers</span>
              <span className="font-semibold" style={{ color: 'var(--text-color)' }}>{transferRecords.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Recent Activity</span>
              <span className="pill pill-info">{recentTransfers}</span>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Status</span>
              <span className="pill pill-info">Operational</span>
            </div>
          </div>
        </div>

        <div 
          className="card hover-glow cursor-pointer group"
          onClick={handleReportsClick}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold group-hover:text-purple-300 transition-colors" style={{ color: 'var(--text-color)' }}>
              📄 Reports & Analytics
            </h2>
            <div className="p-3 bg-amber-600 rounded-2xl group-hover:scale-110 transition-transform">
              <ArrowRight className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Export Options</span>
              <span className="font-semibold" style={{ color: 'var(--text-color)' }}>Available</span>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Data Analysis</span>
              <span className="pill pill-info">Ready</span>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'var(--text-color)', opacity: 0.7 }}>Locations</span>
              <span className="font-semibold" style={{ color: 'var(--text-color)' }}>{vanCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="card animate-pulse" style={{ borderColor: 'rgba(245, 158, 11, 0.8)', boxShadow: '0 0 20px rgba(245, 158, 11, 0.3)' }}>
          <div className="flex items-center mb-4">
            <AlertTriangle className="h-6 w-6 text-amber-400 mr-3" />
            <h3 className="text-lg font-semibold text-amber-400">🚨 Urgent: Stock Issues</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {outOfStockCount > 0 && (
              <div className="flex items-center justify-between p-4 bg-red-900/30 rounded-xl border-2 border-red-500/50 hover:bg-red-900/40 transition-all">
                <span style={{ color: 'var(--text-color)' }}>Out of Stock Items</span>
                <span className="pill pill-error text-lg font-bold">{outOfStockCount}</span>
              </div>
            )}
            {lowStockCount > 0 && (
              <div className="flex items-center justify-between p-4 bg-amber-900/30 rounded-xl border-2 border-amber-500/50 hover:bg-amber-900/40 transition-all">
                <span style={{ color: 'var(--text-color)' }}>Low Stock Items</span>
                <span className="pill pill-warning text-lg font-bold">{lowStockCount}</span>
              </div>
            )}
          </div>
          <button
            onClick={() => onNavigate('low-stock')}
            className="mt-6 btn-primary text-lg py-4 px-8 shadow-xl hover:shadow-2xl transform hover:scale-105"
            style={{ 
              backgroundColor: 'var(--primary-purple)',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              fontWeight: '600',
              transition: 'all 0.3s ease'
            }}
          >
            🔍 Fix Stock Issues Now
          </button>
        </div>
      )}
    </div>

      {/* Quick Material Setup Modal */}
      {showQuickSetup && (
        <QuickMaterialSetup
          onAddMaterials={handleAddMaterials}
          onClose={() => setShowQuickSetup(false)}
        />
      )}
    </>
  );
};

export default Dashboard;