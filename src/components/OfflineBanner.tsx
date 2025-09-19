import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';

interface OfflineBannerProps {
  onSync?: () => Promise<void>;
}

const OfflineBanner: React.FC<OfflineBannerProps> = ({ onSync }) => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showSyncButton, setShowSyncButton] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [pendingChanges, setPendingChanges] = useState(0);

  useEffect(() => {
    const goOnline = () => {
      setIsOffline(false);
      setShowSyncButton(true);
      setSyncStatus('idle');
      
      // Check for pending changes
      const hasChanges = checkForPendingChanges();
      if (hasChanges > 0) {
        setPendingChanges(hasChanges);
      }
    };

    const goOffline = () => {
      setIsOffline(true);
      setShowSyncButton(false);
      setSyncStatus('idle');
    };

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);

    // Initial check for pending changes
    if (!isOffline) {
      const changes = checkForPendingChanges();
      setPendingChanges(changes);
      if (changes > 0) {
        setShowSyncButton(true);
      }
    }

    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [isOffline]);

  const checkForPendingChanges = (): number => {
    try {
      // Check for items that have been modified recently (within last hour)
      const items = JSON.parse(localStorage.getItem('alokin-inventory-items') || '[]');
      const usage = JSON.parse(localStorage.getItem('alokin-usage-records') || '[]');
      const transfers = JSON.parse(localStorage.getItem('alokin-transfer-records') || '[]');
      
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      
      const recentItems = items.filter((item: any) => 
        item.lastUpdated && item.lastUpdated > oneHourAgo
      ).length;
      
      const recentUsage = usage.filter((record: any) => 
        record.date && record.date > oneHourAgo
      ).length;
      
      const recentTransfers = transfers.filter((record: any) => 
        record.date && record.date > oneHourAgo
      ).length;
      
      return recentItems + recentUsage + recentTransfers;
    } catch (error) {
      console.warn('Error checking for pending changes:', error);
      return 0;
    }
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    setSyncStatus('idle');
    
    try {
      if (onSync) {
        await onSync();
      } else {
        // Default sync simulation
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      setSyncStatus('success');
      setPendingChanges(0);
      
      // Hide sync button after successful sync
      setTimeout(() => {
        setShowSyncButton(false);
        setSyncStatus('idle');
      }, 3000);
      
    } catch (error) {
      console.error('Sync failed:', error);
      setSyncStatus('error');
    } finally {
      setIsSyncing(false);
    }
  };

  const getBannerContent = () => {
    if (isOffline) {
      return {
        icon: <WifiOff className="h-4 w-4" />,
        message: 'Offline Mode: Changes will sync when connection is restored.',
        bgColor: 'bg-yellow-600',
        textColor: 'text-black'
      };
    }

    if (syncStatus === 'success') {
      return {
        icon: <CheckCircle className="h-4 w-4" />,
        message: 'Sync completed successfully!',
        bgColor: 'bg-green-600',
        textColor: 'text-white'
      };
    }

    if (syncStatus === 'error') {
      return {
        icon: <AlertTriangle className="h-4 w-4" />,
        message: 'Sync failed. Please try again.',
        bgColor: 'bg-red-600',
        textColor: 'text-white'
      };
    }

    if (pendingChanges > 0) {
      return {
        icon: <Wifi className="h-4 w-4" />,
        message: `Back Online. ${pendingChanges} change${pendingChanges !== 1 ? 's' : ''} ready to sync.`,
        bgColor: 'bg-blue-600',
        textColor: 'text-white'
      };
    }

    return {
      icon: <Wifi className="h-4 w-4" />,
      message: 'Back Online. All data is up to date.',
      bgColor: 'bg-green-600',
      textColor: 'text-white'
    };
  };

  // Don't show banner if online with no pending changes and no recent status
  if (!isOffline && !showSyncButton && syncStatus === 'idle' && pendingChanges === 0) {
    return null;
  }

  const { icon, message, bgColor, textColor } = getBannerContent();

  return (
    <div className={`w-full ${bgColor} ${textColor} text-sm text-center py-3 z-50 flex items-center justify-center gap-4 shadow-lg`}>
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-medium">{message}</span>
      </div>
      
      {showSyncButton && !isOffline && (
        <button
          onClick={handleManualSync}
          disabled={isSyncing}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-semibold text-xs shadow-md transition-all duration-200 ${
            syncStatus === 'error' 
              ? 'bg-white text-red-600 hover:bg-gray-100' 
              : 'bg-black text-yellow-400 hover:bg-gray-900'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          <RefreshCw 
            className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} 
          />
          {isSyncing ? 'Syncing...' : 'Sync Now'}
        </button>
      )}
    </div>
  );
};

export default OfflineBanner;