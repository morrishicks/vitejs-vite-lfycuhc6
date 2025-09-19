import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import { InventoryList } from './components/InventoryList';
import { UsageTracking } from './components/UsageTracking';
import { TransferManagement } from './components/TransferManagement';
import { VanManagement } from './components/VanManagement';
import { Reports } from './components/Reports';
import InventoryView from './components/InventoryView';
import BundlesView from './components/BundlesView';
import LowStockInventoryView from './components/LowStockInventoryView';
import ProjectSheetView from './components/ProjectSheetView';
import FooterActionBar from './components/FooterActionBar';
import ScanOverlay from './components/ScanOverlay';
import QuickMaterialEntry from './components/QuickMaterialEntry';
import UndoToast from './components/UndoToast';
import { useInventory } from './hooks/useInventory';
import { useUndo } from './context/UndoContext';
import { useOfflineSync } from './hooks/useOfflineSync';
import './index.css';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  
  useUndo();
  const { syncData } = useOfflineSync();
  
  const {
    items,
    vans,
    usageRecords,
    transferRecords,
    addUsageRecord,
    addTransferRecord,
    completeTransfer,
    addItem,
    updateItem,
    deleteItem,
    addVan,
    updateVan,
    deleteVan
  } = useInventory();

  const getTitle = () => {
    switch (currentView) {
      case 'dashboard': return 'Dashboard';
      case 'inventory': return 'Inventory Management';
      case 'inventory-view': return 'Inventory View';
      case 'projects': return 'Project Sheets';
      case 'vans': return 'Van Management';
      case 'usage': return 'Usage Tracking';
      case 'transfers': return 'Transfer Management';
      case 'reports': return 'Reports & Analytics';
      default: return '';
    }
  };

  const handleScanClick = () => {
    setCameraActive(true);
    console.log('Camera activated for scanning');
  };

  const handleCloseScan = () => {
    setCameraActive(false);
    setFlashlightOn(false); // Turn off flash when closing
    console.log('Scan overlay closed');
  };

  const handleManualEntryClick = () => {
    setShowManualInput(true);
    console.log('Manual entry mode activated');
    // TODO: Open manual item entry form
  };

  const handleManualEntryFromScan = () => {
    setCameraActive(false);
    setShowManualInput(true);
    console.log('Switched from scan to manual entry');
  };

  const handleQuickEntrySubmit = (itemData: {
    itemId?: string;
    name: string;
    quantity: number;
    action: 'use' | 'add';
  }) => {
    if (itemData.itemId) {
      // Handle existing item update
      const item = items.find(i => i.id === itemData.itemId);
      if (item) {
        if (itemData.action === 'use') {
          updateItem(itemData.itemId, { quantity: Math.max(0, item.quantity - itemData.quantity) });
        } else {
          updateItem(itemData.itemId, { quantity: item.quantity + itemData.quantity });
        }
      }
    } else {
      // Handle new item creation
      addItem({
        name: itemData.name,
        quantity: itemData.quantity,
        unit: 'pcs',
        location: 'Warehouse',
        category: 'General'
      });
    }
    setShowManualInput(false);
    console.log('Quick entry submitted:', itemData);
  };

  const handleCloseQuickEntry = () => {
    setShowManualInput(false);
    console.log('Quick entry closed');
  };

  const handleToggleFlash = () => {
    setFlashlightOn(!flashlightOn);
    console.log('Flashlight toggled:', !flashlightOn);
    // TODO: Implement actual flashlight toggle functionality
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard onNavigate={setCurrentView} onAddItem={addItem} />
        );
      case 'inventory':
        return (
          <InventoryList
            items={items}
            onUpdateItem={updateItem}
            onDeleteItem={deleteItem}
            onAddItem={addItem}
          />
        );
      case 'inventory-view':
        return (
          <InventoryView />
        );
      case 'projects':
        return (
          <ProjectSheetView />
        );
      case 'vans':
        return (
          <VanManagement
            vans={vans}
            onAddVan={addVan}
            onUpdateVan={updateVan}
            onDeleteVan={deleteVan}
          />
        );
      case 'usage':
        return (
          <UsageTracking
            items={items}
            usageRecords={usageRecords}
            vans={vans}
            onAddUsage={addUsageRecord}
          />
        );
      case 'transfers':
        return (
          <TransferManagement
            items={items}
            transferRecords={transferRecords}
            vans={vans}
            onAddTransfer={addTransferRecord}
            onCompleteTransfer={completeTransfer}
          />
        );
      case 'reports':
        return (
          <Reports
            items={items}
            usageRecords={usageRecords}
            transferRecords={transferRecords}
          />
        );
      case 'bundles':
        return <BundlesView />;
      case 'low-stock':
        return <LowStockInventoryView />;
      default:
        return null;
    }
  };

  return (
    <>
      <Layout
        title={getTitle()}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        setCurrentView={setCurrentView}
        currentView={currentView}
        onSync={syncData}
      >
        {renderContent()}
      </Layout>
      
      {/* Show FooterActionBar only on inventory-view */}
      {currentView === 'inventory-view' && (
        <FooterActionBar
          onScanClick={handleScanClick}
          onManualEntryClick={handleManualEntryClick}
          onToggleFlash={handleToggleFlash}
        />
      )}

      {/* Show ScanOverlay when camera is active */}
      {cameraActive && (
        <ScanOverlay
          onClose={handleCloseScan}
          onFlashToggle={handleToggleFlash}
          onManualEntry={handleManualEntryFromScan}
          isFlashOn={flashlightOn}
        />
      )}

      {/* Show QuickMaterialEntry when manual input is active */}
      {showManualInput && (
        <QuickMaterialEntry
          items={items}
          onSubmit={handleQuickEntrySubmit}
          onClose={handleCloseQuickEntry}
        />
      )}

      {/* Undo Toast */}
      <UndoToast />
    </>
  );
}

export default App;