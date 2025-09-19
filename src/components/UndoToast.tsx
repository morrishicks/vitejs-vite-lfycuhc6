import React from 'react';
import { Undo2, X } from 'lucide-react';
import { useUndo } from '../context/UndoContext';
import { useHaptics } from '../hooks/useHaptics';

const UndoToast: React.FC = () => {
  const { undoItem, clearUndo } = useUndo();
  const { triggerSuccess } = useHaptics();

  if (!undoItem) return null;

  const handleUndo = () => {
    undoItem.undoCallback();
    triggerSuccess();
    clearUndo();
  };

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 animate-slide-up">
      <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <Undo2 className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-white font-medium">{undoItem.action}</p>
              <p className="text-gray-400 text-sm">Tap to undo this action</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleUndo}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Undo
            </button>
            <button
              onClick={clearUndo}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="mt-3 w-full bg-gray-700 rounded-full h-1">
          <div 
            className="bg-purple-600 h-1 rounded-full transition-all duration-5000 ease-linear"
            style={{ 
              animation: 'shrink 5000ms linear forwards',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default UndoToast;