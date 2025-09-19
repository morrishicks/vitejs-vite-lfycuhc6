import React, { useState, useEffect, useRef } from 'react';
import type { InventoryItem, Van } from '../types/inventory';
import { Html5QrcodeScanner } from 'html5-qrcode';
import SmartMaterialForm from './SmartMaterialForm';

interface ScanModeViewProps {
  items: InventoryItem[];
  vans: Van[];
  onAdd: (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => void;
}

const ScanModeView: React.FC<ScanModeViewProps> = ({ items, vans, onAdd }) => {
  const [scannedCode, setScannedCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  const handleScan = (text: string) => {
    setScannedCode(text);
    setScanning(false);
    // Clean up scanner
    if (scannerRef.current) {
      scannerRef.current.clear();
      scannerRef.current = null;
    }
  };

  const startScanner = () => {
    if (scanning) return;
    setScanning(true);
    
    const scanner = new Html5QrcodeScanner(
      'scanner',
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      },
      false
    );
    
    scannerRef.current = scanner;
    
    scanner.render(
      (result) => handleScan(result),
      (error) => {
        console.warn('Scanner error:', error);
      }
    );
  };

  const handleMaterialAdd = (entry: { name: string; quantity: number; unit: string; location: string }) => {
    // Convert SmartMaterialForm data to InventoryItem format
    const newItem: Omit<InventoryItem, 'id' | 'lastUpdated'> = {
      name: entry.name,
      quantity: entry.quantity,
      unit: entry.unit,
      location: entry.location,
      category: 'Scanned Item',
      minThreshold: 5,
      maxLimit: 100
    };
    
    onAdd(newItem);
    setScannedCode(''); // Clear scanned code after adding
  };

  // Cleanup scanner on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear();
      }
    };
  }, []);

  return (
    <div className="p-4 pb-24 space-y-4 bg-gray-900 min-h-screen">
      <h2 className="text-xl font-bold text-purple-400">📷 Scan Mode</h2>
      
      {!scanning && !scannedCode && (
        <button
          onClick={startScanner}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-4 rounded-xl font-medium transition-colors"
        >
          ▶️ Start Scanner
        </button>
      )}

      {scanning && (
        <div className="space-y-4">
          <div className="bg-gray-800 rounded-xl p-4">
            <p className="text-white text-center mb-4">Position barcode within the frame</p>
            <div id="scanner" className="w-full mx-auto max-w-sm" />
          </div>
          <button
            onClick={() => {
              setScanning(false);
              if (scannerRef.current) {
                scannerRef.current.clear();
                scannerRef.current = null;
              }
            }}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-xl transition-colors"
          >
            Cancel Scan
          </button>
        </div>
      )}

      {scannedCode && (
        <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
          <div className="mb-4">
            <p className="text-sm text-gray-400">Scanned Code:</p>
            <p className="text-purple-300 font-mono text-lg break-all">{scannedCode}</p>
          </div>
          
          <SmartMaterialForm
            items={items}
            vans={vans}
            onAdd={handleMaterialAdd}
          />
          
          <button
            onClick={() => setScannedCode('')}
            className="w-full mt-3 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition-colors"
          >
            Clear & Scan Again
          </button>
        </div>
      )}

      <footer className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-900 border-t border-zinc-700 flex justify-around py-3">
        <button className="text-white">📦 Inventory</button>
        <button className="text-white">🔄 Transfer</button>
        <button className="text-purple-400 font-bold">📷 Scan</button>
        <button className="text-white">📊 Reports</button>
      </footer>
    </div>
  );
};

export default ScanModeView;