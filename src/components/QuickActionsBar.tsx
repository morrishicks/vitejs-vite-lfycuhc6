import React from 'react';
import { ScanLine, PlusCircle, RefreshCw, ClipboardList } from 'lucide-react';

interface QuickActionsBarProps {
  setCurrentView: (view: string) => void;
  currentView: string;
}

const QuickActionsBar: React.FC<QuickActionsBarProps> = ({ setCurrentView, currentView }) => {
  const actions = [
    { id: 'inventory-view', icon: ScanLine, label: 'Scan', view: 'inventory-view' },
    { id: 'usage', icon: ClipboardList, label: 'Use', view: 'usage' },
    { id: 'inventory', icon: PlusCircle, label: 'Add', view: 'inventory' },
    { id: 'transfers', icon: RefreshCw, label: 'Transfer', view: 'transfers' }
  ];

  return (
    <div className="fixed bottom-0 w-full z-50 bg-zinc-900 text-white flex justify-around items-center h-16 border-t border-zinc-700">
      {actions.map(({ id, icon: Icon, label, view }) => (
        <button
          key={id}
          onClick={() => setCurrentView(view)}
          className={`flex flex-col items-center transition-colors ${
            currentView === view ? 'text-purple-400' : 'text-white hover:text-purple-300'
          }`}
        >
          <Icon size={22} />
          <span className="text-xs mt-1">{label}</span>
        </button>
      ))}
    </div>
  );
};

export default QuickActionsBar;