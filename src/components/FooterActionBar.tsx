import React from 'react';

interface Props {
  onScanClick: () => void;
  onManualEntryClick: () => void;
  onToggleFlash: () => void;
}

const FooterActionBar: React.FC<Props> = ({ onScanClick, onManualEntryClick, onToggleFlash }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-xl border-t border-purple-500/30 px-6 py-4">
      <div className="flex items-center justify-center gap-6 max-w-md mx-auto">
        <button 
          className="p-4 bg-gray-700 hover:bg-gray-600 rounded-2xl transition-all duration-300 hover:scale-110 active:scale-95"
          onClick={onToggleFlash}
        >
          <span className="text-2xl">🔦</span>
        </button>
        <button 
          className="px-8 py-4 bg-purple-600 hover:bg-purple-700 rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl"
          onClick={onScanClick}
        >
          <span className="text-white font-bold text-lg">📷 SCAN</span>
        </button>
        <button 
          className="p-4 bg-gray-700 hover:bg-gray-600 rounded-2xl transition-all duration-300 hover:scale-110 active:scale-95"
          onClick={onManualEntryClick}
        >
          <span className="text-2xl">⌨️</span>
        </button>
      </div>
    </div>
  );
};

export default FooterActionBar;