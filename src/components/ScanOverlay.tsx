import React from 'react';

interface Props {
  onClose: () => void;
  onFlashToggle: () => void;
  onManualEntry: () => void;
  isFlashOn: boolean;
}

const ScanOverlay: React.FC<Props> = ({ onClose, onFlashToggle, onManualEntry, isFlashOn }) => {
  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center p-6 bg-gray-900/90 backdrop-blur-sm">
        <h2 className="text-white text-xl font-bold">📷 Scanner Mode</h2>
        <button 
          className="p-3 bg-gray-700 hover:bg-gray-600 rounded-xl transition-all text-white"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      {/* Camera Area */}
      <div className="flex-1 flex items-center justify-center relative bg-black">
        <div className="relative w-80 h-80 border-4 border-purple-500 rounded-3xl overflow-hidden">
          <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-pulse">📷</div>
              <p className="text-white text-lg font-medium">Scanning for barcodes...</p>
              <p className="text-gray-400 text-sm mt-2">Position barcode within frame</p>
            </div>
          </div>
          
          {/* Scanning animation overlay */}
          <div className="absolute inset-0 border-4 border-transparent">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-purple-400 rounded-tl-2xl"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-purple-400 rounded-tr-2xl"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-purple-400 rounded-bl-2xl"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-purple-400 rounded-br-2xl"></div>
          </div>
          
          {/* Scanning line */}
          <div className="absolute inset-x-0 top-1/2 h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent animate-pulse"></div>
        </div>
        
        {/* Instructions */}
        <div className="absolute bottom-32 left-0 right-0 text-center">
          <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl px-6 py-4 mx-6">
            <p className="text-white font-medium">📱 Hold steady and center the barcode</p>
            <p className="text-gray-400 text-sm mt-1">Scanner will automatically detect codes</p>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="bg-gray-900/95 backdrop-blur-sm p-6">
        <div className="flex items-center justify-center gap-8">
          <button 
            className={`p-4 rounded-2xl transition-all duration-300 ${
              isFlashOn 
                ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/50' 
                : 'bg-gray-700 text-white hover:bg-gray-600'
            }`}
            onClick={onFlashToggle}
          >
            <span className="text-2xl">{isFlashOn ? '🔆' : '🔦'}</span>
          </button>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mb-2 animate-pulse">
              <span className="text-white text-2xl font-bold">SCAN</span>
            </div>
            <p className="text-gray-400 text-xs">Auto-detecting</p>
          </div>
          
          <button 
            className="p-4 bg-gray-700 hover:bg-gray-600 rounded-2xl transition-all duration-300"
            onClick={onManualEntry}
          >
            <span className="text-2xl">⌨️</span>
          </button>
        </div>
        
        <div className="mt-4 text-center">
          <button
            onClick={onManualEntry}
            className="text-purple-400 hover:text-purple-300 text-sm font-medium"
          >
            Can't scan? Enter manually →
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScanOverlay;