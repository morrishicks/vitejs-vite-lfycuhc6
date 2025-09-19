import { useState, useEffect } from 'react';
import type { InventoryItem, Van, UsageRecord, TransferRecord, StockAlert } from '../types/inventory';
import { sampleItems, sampleVans, sampleUsageRecords, sampleTransferRecords, sampleAlerts } from '../utils/sampleData';
import { useUndo } from '../context/UndoContext';

export const useInventory = () => {
  const { showUndo } = useUndo();
  const [items, setItems] = useState<InventoryItem[]>(sampleItems);
  const [vans, setVans] = useState<Van[]>(sampleVans);
  const [usageRecords, setUsageRecords] = useState<UsageRecord[]>(sampleUsageRecords);
  const [transferRecords, setTransferRecords] = useState<TransferRecord[]>(sampleTransferRecords);
  const [alerts, setAlerts] = useState<StockAlert[]>(sampleAlerts);

  // Simulate offline storage
  const saveToLocalStorage = (key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  };

  const loadFromLocalStorage = (key: string, defaultValue: any) => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch (error) {
      console.warn('Failed to load from localStorage:', error);
      return defaultValue;
    }
  };

  // Load data from localStorage on mount
  useEffect(() => {
    setItems(loadFromLocalStorage('inventory-items', sampleItems));
    setVans(loadFromLocalStorage('inventory-vans', sampleVans));
    setUsageRecords(loadFromLocalStorage('inventory-usage', sampleUsageRecords));
    setTransferRecords(loadFromLocalStorage('inventory-transfers', sampleTransferRecords));
  }, []);

  // Save to localStorage when data changes
  useEffect(() => {
    saveToLocalStorage('inventory-items', items);
  }, [items]);

  useEffect(() => {
    saveToLocalStorage('inventory-vans', vans);
  }, [vans]);

  useEffect(() => {
    saveToLocalStorage('inventory-usage', usageRecords);
  }, [usageRecords]);

  useEffect(() => {
    saveToLocalStorage('inventory-transfers', transferRecords);
  }, [transferRecords]);

  const updateItemQuantity = (itemId: string, newQuantity: number) => {
    setItems(prev => prev.map(item => 
      item.id === itemId 
        ? { ...item, quantity: Math.max(0, newQuantity), lastUpdated: new Date().toISOString() }
        : item
    ));
  };

  const addUsageRecord = (record: Omit<UsageRecord, 'id'>) => {
    const newRecord = { ...record, id: crypto.randomUUID() };
    const item = items.find(item => item.id === record.itemId);
    const previousQuantity = item?.quantity || 0;
    
    setUsageRecords(prev => [newRecord, ...prev]);
    updateItemQuantity(record.itemId, previousQuantity - record.quantity);
    
    // Show undo option
    if (item) {
      showUndo({
        action: `Used ${record.quantity} ${item.unit} of "${item.name}"`,
        data: { record: newRecord, previousQuantity },
        undoCallback: () => {
          setUsageRecords(prev => prev.filter(r => r.id !== newRecord.id));
          updateItemQuantity(record.itemId, previousQuantity);
        }
      });
    }
  };

  const addTransferRecord = (record: Omit<TransferRecord, 'id'>) => {
    const newRecord = { ...record, id: crypto.randomUUID() };
    setTransferRecords(prev => [newRecord, ...prev]);
    
    if (record.status === 'completed') {
      // Update item location and quantity
      setItems(prev => prev.map(item => {
        if (item.id === record.itemId) {
          if (item.location === record.from) {
            return { 
              ...item, 
              quantity: item.quantity - record.quantity,
              lastUpdated: new Date().toISOString()
            };
          } else if (item.location === record.to) {
            return { 
              ...item, 
              quantity: item.quantity + record.quantity,
              lastUpdated: new Date().toISOString()
            };
          }
        }
        return item;
      }));
    }
  };

  const completeTransfer = (transferId: string) => {
    const transfer = transferRecords.find(t => t.id === transferId);
    if (!transfer) return;

    setTransferRecords(prev => prev.map(t => 
      t.id === transferId ? { ...t, status: 'completed' as const } : t
    ));

    // Update item quantities
    setItems(prev => prev.map(item => {
      if (item.id === transfer.itemId && item.location === transfer.from) {
        return { 
          ...item, 
          quantity: item.quantity - transfer.quantity,
          lastUpdated: new Date().toISOString()
        };
      }
      return item;
    }));

    // Add or update item in destination
    const destinationItem = items.find(item => 
      item.id === transfer.itemId && item.location === transfer.to
    );
    
    if (!destinationItem) {
      const sourceItem = items.find(item => item.id === transfer.itemId);
      if (sourceItem) {
        setItems(prev => [...prev, {
          ...sourceItem,
          id: crypto.randomUUID(),
          location: transfer.to,
          quantity: transfer.quantity,
          lastUpdated: new Date().toISOString()
        }]);
      }
    } else {
      setItems(prev => prev.map(item => 
        item.id === destinationItem.id 
          ? { ...item, quantity: item.quantity + transfer.quantity, lastUpdated: new Date().toISOString() }
          : item
      ));
    }
  };

  const addItem = (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    const newItem: InventoryItem = {
      ...item,
      id: crypto.randomUUID(),
      lastUpdated: new Date().toISOString()
    };
    setItems(prev => [...prev, newItem]);
    
    // Show undo option
    showUndo({
      action: `Added "${item.name}" to inventory`,
      data: newItem,
      undoCallback: () => {
        setItems(prev => prev.filter(i => i.id !== newItem.id));
      }
    });
  };

  const updateItem = (itemId: string, updates: Partial<InventoryItem>) => {
    const previousItem = items.find(item => item.id === itemId);
    
    setItems(prev => prev.map(item => 
      item.id === itemId 
        ? { ...item, ...updates, lastUpdated: new Date().toISOString() }
        : item
    ));
    
    // Show undo option for quantity changes
    if (previousItem && updates.quantity !== undefined && updates.quantity !== previousItem.quantity) {
      const quantityDiff = updates.quantity - previousItem.quantity;
      const action = quantityDiff > 0 ? 'Added' : 'Removed';
      const amount = Math.abs(quantityDiff);
      
      showUndo({
        action: `${action} ${amount} ${previousItem.unit} of "${previousItem.name}"`,
        data: { itemId, previousItem },
        undoCallback: () => {
          setItems(prev => prev.map(item => 
            item.id === itemId 
              ? { ...item, quantity: previousItem.quantity, lastUpdated: new Date().toISOString() }
              : item
          ));
        }
      });
    }
  };

  const deleteItem = (itemId: string) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
    setUsageRecords(prev => prev.filter(record => record.itemId !== itemId));
    setTransferRecords(prev => prev.filter(record => record.itemId !== itemId));
    setAlerts(prev => prev.filter(alert => alert.itemId !== itemId));
  };

  const addVan = (van: Omit<Van, 'id'>) => {
    const newVan: Van = {
      ...van,
      id: crypto.randomUUID()
    };
    setVans(prev => [...prev, newVan]);
  };

  const updateVan = (vanId: string, updates: Partial<Van>) => {
    setVans(prev => prev.map(van => 
      van.id === vanId ? { ...van, ...updates } : van
    ));
  };

  const deleteVan = (vanId: string) => {
    setVans(prev => prev.filter(van => van.id !== vanId));
  };

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  // Generate alerts based on current inventory
  useEffect(() => {
    const newAlerts: StockAlert[] = [];
    
    items.forEach(item => {
      if (item.quantity === 0) {
        newAlerts.push({
          id: `alert-${item.id}-out`,
          itemId: item.id,
          type: 'out',
          message: `${item.name} is out of stock`,
          severity: 'danger',
          date: new Date().toISOString()
        });
      } else if (item.minThreshold && item.quantity <= item.minThreshold) {
        newAlerts.push({
          id: `alert-${item.id}-low`,
          itemId: item.id,
          type: 'low',
          message: `${item.name} is running low (${item.quantity} remaining, minimum ${item.minThreshold})`,
          severity: 'warning',
          date: new Date().toISOString()
        });
      } else if (item.maxLimit && item.quantity > item.maxLimit) {
        newAlerts.push({
          id: `alert-${item.id}-over`,
          itemId: item.id,
          type: 'overstocked',
          message: `${item.name} is overstocked (${item.quantity} available, maximum ${item.maxLimit})`,
          severity: 'info',
          date: new Date().toISOString()
        });
      }
    });

    // Only update alerts if they've changed
    const existingAlertIds = alerts.map(a => a.id);
    const newAlertIds = newAlerts.map(a => a.id);
    
    if (JSON.stringify(existingAlertIds.sort()) !== JSON.stringify(newAlertIds.sort())) {
      setAlerts(newAlerts);
    }
  }, [items, alerts]);

  return {
    items,
    vans,
    usageRecords,
    transferRecords,
    alerts,
    updateItemQuantity,
    addUsageRecord,
    addTransferRecord,
    completeTransfer,
    addItem,
    updateItem,
    deleteItem,
    addVan,
    updateVan,
    deleteVan,
    dismissAlert
  };
};