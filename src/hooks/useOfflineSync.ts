import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

interface SyncQueueItem {
  id: string;
  type: 'inventory' | 'usage' | 'transfer';
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: string;
}

interface UseOfflineSyncReturn {
  isOnline: boolean;
  pendingSync: number;
  syncData: () => Promise<void>;
  addToSyncQueue: (item: Omit<SyncQueueItem, 'id' | 'timestamp'>) => void;
  clearSyncQueue: () => void;
}

export const useOfflineSync = (): UseOfflineSyncReturn => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncQueue, setSyncQueue] = useLocalStorage<SyncQueueItem[]>('sync-queue', []);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const addToSyncQueue = useCallback((item: Omit<SyncQueueItem, 'id' | 'timestamp'>) => {
    const queueItem: SyncQueueItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString()
    };
    
    setSyncQueue(prev => [...prev, queueItem]);
  }, [setSyncQueue]);

  const clearSyncQueue = useCallback(() => {
    setSyncQueue([]);
  }, [setSyncQueue]);

  const syncData = useCallback(async () => {
    if (!isOnline || isSyncing || syncQueue.length === 0) {
      return;
    }

    setIsSyncing(true);

    try {
      // Simulate API calls for each queued item
      for (const item of syncQueue) {
        console.log(`Syncing ${item.type} ${item.action}:`, item.data);
        
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 200));
        
        // Here you would make actual API calls to your backend
        // Example:
        // await api.sync(item.type, item.action, item.data);
      }

      // Clear the queue after successful sync
      clearSyncQueue();
      
      console.log(`Successfully synced ${syncQueue.length} items`);
      
    } catch (error) {
      console.error('Sync failed:', error);
      throw error;
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing, syncQueue, clearSyncQueue]);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && syncQueue.length > 0 && !isSyncing) {
      // Delay auto-sync to allow UI to update
      const timer = setTimeout(() => {
        syncData().catch(console.error);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [isOnline, syncQueue.length, isSyncing, syncData]);

  return {
    isOnline,
    pendingSync: syncQueue.length,
    syncData,
    addToSyncQueue,
    clearSyncQueue
  };
};